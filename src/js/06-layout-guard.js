/* =========================================================================
   ANTI-OVERLAP DETECTION, SMART PLACEMENT & AUTO-FIX ENGINE
========================================================================= */
function measureVisibleLayers() {
  const svg = document.querySelector("#svgPreviewMount svg");
  const boxes = {};
  if (!svg) return boxes;
  state.layers.forEach(layer => {
    if (!layer.visible) return;
    const el = svg.querySelector(`[data-layer-id="${CSS.escape(layer.id)}"]`);
    if (!el) return;
    if (layer.type === "custom-html") {
      const x = Number(layer.x) || 0;
      const y = Number(layer.y) || 0;
      const w = Math.max(20, Number(layer.width) || 200);
      const h = Math.max(20, Number(layer.height) || 80);
      boxes[layer.id] = { x, y, width: w, height: h, right: x + w, bottom: y + h, layer };
      return;
    }
    try {
      const bb = el.getBBox();
      if (bb.width > 0 || bb.height > 0) {
        boxes[layer.id] = {
          x: bb.x,
          y: bb.y,
          width: bb.width,
          height: bb.height,
          right: bb.x + bb.width,
          bottom: bb.y + bb.height,
          layer
        };
      }
    } catch (_) {}
  });
  return boxes;
}

function boxesIntersect(a, b, pad = 2) {
  return (
    Math.min(a.right, b.right) - Math.max(a.x, b.x) > -pad &&
    Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) > -pad
  );
}

function evaluateLayoutHealth() {
  lastMeasuredBoxes = measureVisibleLayers();
  lastCollisionSet = new Set();
  const svg = document.querySelector("#svgPreviewMount svg");
  const colGroup = svg?.getElementById("bs-collision-overlay");
  if (colGroup) colGroup.innerHTML = "";

  const pill = document.getElementById("layoutStatusPill");
  const fixBtn = document.getElementById("quickFixLayoutBtn");
  if (rawCodeMode) {
    pill.style.display = "none";
    fixBtn.style.display = "none";
    return;
  }
  pill.style.display = "inline-flex";

  const entries = Object.values(lastMeasuredBoxes).filter(b => !b.layer.allowOverlap);
  const safeStd = getSafeBounds(false);
  const safeHtml = getSafeBounds(true);
  let issueCount = 0;

  // 1. Check Layer vs Frame Safe Bounds
  entries.forEach(b => {
    const lim = b.layer.type === "custom-html" ? safeHtml : safeStd;
    const tol = 5;
    if (b.x < lim.x - tol || b.right > lim.right + tol || b.y < lim.y - tol || b.bottom > lim.bottom + tol) {
      lastCollisionSet.add(b.layer.id);
      issueCount++;
    }
  });

  // 2. Check Layer vs Layer Overlap
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i], b = entries[j];
      const ox = Math.min(a.right, b.right) - Math.max(a.x, b.x);
      const oy = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
      if (ox > 3 && oy > 3) {
        lastCollisionSet.add(a.layer.id);
        lastCollisionSet.add(b.layer.id);
        issueCount++;
      }
    }
  }

  if (colGroup && lastCollisionSet.size > 0) {
    lastCollisionSet.forEach(id => {
      const b = lastMeasuredBoxes[id];
      if (!b) return;
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", (b.x - 3).toFixed(1));
      rect.setAttribute("y", (b.y - 3).toFixed(1));
      rect.setAttribute("width", (b.width + 6).toFixed(1));
      rect.setAttribute("height", (b.height + 6).toFixed(1));
      rect.setAttribute("rx", "4");
      rect.setAttribute("fill", "rgba(210, 153, 34, 0.08)");
      rect.setAttribute("stroke", "#d29922");
      rect.setAttribute("stroke-width", "1.3");
      rect.setAttribute("stroke-dasharray", "4 3");
      colGroup.appendChild(rect);
    });
  }

  if (issueCount === 0) {
    pill.className = "status-pill ok";
    pill.textContent = "✓ Clean Layout";
    fixBtn.style.display = "none";
  } else {
    pill.className = "status-pill warn";
    pill.textContent = `⚠ ${issueCount} Overlap${issueCount > 1 ? "s" : ""}`;
    fixBtn.style.display = "inline-flex";
  }

  // Highlight overlapping items in the layer list subtly
  document.querySelectorAll(".layer-item[data-lid]").forEach(el => {
    el.classList.toggle("has-overlap", lastCollisionSet.has(el.dataset.lid));
  });
}

function findSafePlacement(estW, estH, anchorMode = "top-left") {
  const safe = getSafeBounds(false);
  const existing = Object.values(measureVisibleLayers()).filter(b => !b.layer.allowOverlap);
  const w = Math.min(estW, safe.w);
  const h = Math.min(estH, safe.h);

  const toAnchor = (bx, by) => {
    if (anchorMode === "center") return { x: Math.round(bx + w / 2), y: Math.round(by + h / 2) };
    if (anchorMode === "baseline-left") return { x: Math.round(bx), y: Math.round(by + h * 0.8) };
    if (anchorMode === "baseline-center") return { x: Math.round(bx + w / 2), y: Math.round(by + h * 0.8) };
    return { x: Math.round(bx), y: Math.round(by) };
  };

  // If canvas is empty, center nicely
  if (existing.length === 0) {
    return toAnchor(safe.x + (safe.w - w) / 2, safe.y + (safe.h - h) / 2);
  }

  // Build candidate boxes (scan safe grid with 12px step)
  let bestPos = null;
  let bestScore = Infinity;
  const stepX = 16;
  const stepY = 12;

  for (let y = safe.y; y <= safe.bottom - h; y += stepY) {
    for (let x = safe.x; x <= safe.right - w; x += stepX) {
      const cand = { x, y, right: x + w, bottom: y + h };
      let overlapArea = 0;
      for (const ex of existing) {
        const ox = Math.max(0, Math.min(cand.right, ex.right) - Math.max(cand.x, ex.x) + 8);
        const oy = Math.max(0, Math.min(cand.bottom, ex.bottom) - Math.max(cand.y, ex.y) + 6);
        if (ox > 0 && oy > 0) overlapArea += ox * oy;
      }
      // Slight preference for balanced vertical centering when overlap is 0
      const centerBias = Math.abs((y + h / 2) - (safe.y + safe.h / 2)) * 0.05;
      const score = overlapArea * 100 + centerBias;
      if (score < bestScore) {
        bestScore = score;
        bestPos = { x, y };
        if (overlapArea === 0 && centerBias < 0.8) break;
      }
    }
    if (bestScore < 1) break;
  }

  const chosen = bestPos || { x: safe.x, y: safe.y };
  return toAnchor(chosen.x, chosen.y);
}

function autoFixOverlaps() {
  if (rawCodeMode) return;
  const safeStd = getSafeBounds(false);
  const safeHtml = getSafeBounds(true);

  // Pass 1: Resize oversized boxes (HTML, Terminal, Bars, Tags, Text) & clamp inside safe frame bounds
  state.layers.forEach(layer => {
    if (!layer.visible || layer.locked || layer.allowOverlap) return;
    const lim = layer.type === "custom-html" ? safeHtml : safeStd;
    if (layer.type === "custom-html") {
      layer.width = Math.min(Number(layer.width) || 300, lim.w);
      layer.height = Math.min(Number(layer.height) || 100, lim.h);
    } else if (layer.type === "terminal") {
      layer.width = Math.min(Number(layer.width) || 340, lim.w);
      layer.height = Math.min(Number(layer.height) || 46, lim.h);
    } else if (layer.type === "bars") {
      const extra = (layer.showIndex ? 24 : 0) + (Number(layer.labelWidth) || 56) + (layer.showPercent ? 44 : 8);
      layer.barWidth = Math.max(70, Math.min(Number(layer.barWidth) || 180, lim.w - extra));
    } else if (layer.type === "tags") {
      layer.maxWidth = Math.max(120, Math.min(Number(layer.maxWidth) || lim.w, lim.w));
    }
  });

  // Re-render once to measure exact updated SVG bounding boxes
  render();
  let boxes = measureVisibleLayers();

  const clampBox = (b) => {
    const lim = b.layer.type === "custom-html" ? safeHtml : safeStd;
    let dx = 0, dy = 0;
    if (b.x < lim.x) dx = lim.x - b.x;
    else if (b.right > lim.right) dx = lim.right - b.right;
    if (b.y < lim.y) dy = lim.y - b.y;
    else if (b.bottom > lim.bottom) dy = lim.bottom - b.bottom;
    if (dx !== 0 || dy !== 0) {
      b.layer.x = Math.round(b.layer.x + dx);
      b.layer.y = Math.round(b.layer.y + dy);
      b.x += dx; b.right += dx; b.y += dy; b.bottom += dy;
    }
  };

  const active = Object.values(boxes).filter(b => !b.layer.locked && !b.layer.allowOverlap);
  active.forEach(clampBox);

  // Pass 2: Iterative pairwise separation with minimum 8px gap
  const gap = 8;
  for (let iter = 0; iter < 18; iter++) {
    let movedAny = false;
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i], b = active[j];
        const ox = Math.min(a.right, b.right) - Math.max(a.x, b.x) + gap;
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) + gap;
        if (ox > 0 && oy > 0) {
          movedAny = true;
          const aCx = a.x + a.width / 2, bCx = b.x + b.width / 2;
          const aCy = a.y + a.height / 2, bCy = b.y + b.height / 2;
          if (oy <= ox * 0.9) {
            const dir = bCy >= aCy ? 1 : -1;
            const shift = Math.ceil(oy / 2);
            b.layer.y = Math.round(b.layer.y + dir * shift);
            b.y += dir * shift; b.bottom += dir * shift;
            a.layer.y = Math.round(a.layer.y - dir * (oy - shift));
            a.y -= dir * (oy - shift); a.bottom -= dir * (oy - shift);
          } else {
            const dir = bCx >= aCx ? 1 : -1;
            const shift = Math.ceil(ox / 2);
            b.layer.x = Math.round(b.layer.x + dir * shift);
            b.x += dir * shift; b.right += dir * shift;
            a.layer.x = Math.round(a.layer.x - dir * (ox - shift));
            a.x -= dir * (ox - shift); a.right -= dir * (ox - shift);
          }
          clampBox(a);
          clampBox(b);
        }
      }
    }
    if (!movedAny) break;
  }

  // Pass 3: If still colliding because canvas is simply too short/narrow for all layers, cleanly expand/distribute
  render();
  evaluateLayoutHealth();
  if (lastCollisionSet.size > 0 && active.length >= 2) {
    // Vertical stack fallback inside safe area if horizontal crowding remains
    let curY = safeStd.y;
    const totalNeedH = active.reduce((acc, b) => acc + b.height + 10, -10);
    if (totalNeedH > safeStd.h) {
      state.svgHeight = Math.min(800, Math.ceil((state.framePad + 16) * 2 + totalNeedH + 12));
    }
    const refreshedSafe = getSafeBounds(false);
    active.sort((a, b) => (a.y - b.y) || (a.x - b.x)).forEach(b => {
      const dy = Math.round(curY - b.y);
      b.layer.y += dy;
      const dx = b.x < refreshedSafe.x ? Math.round(refreshedSafe.x - b.x) : (b.right > refreshedSafe.right ? Math.round(refreshedSafe.right - b.right) : 0);
      b.layer.x += dx;
      curY += b.height + 10;
    });
  }

  pushHistory();
  syncAllUI();
  render();
  showToast("✨ Layout auto-fixed — overlaps resolved");
}

function reflowOnCanvasResize(oldW, oldH, newW, newH) {
  if (!document.getElementById("autoReflowOnResize")?.checked) return;
  const pad = Number(state.framePad) || 22;
  const oldInnerW = Math.max(80, oldW - pad * 2);
  const oldInnerH = Math.max(40, oldH - pad * 2);
  const newInnerW = Math.max(80, newW - pad * 2);
  const newInnerH = Math.max(40, newH - pad * 2);
  const sx = newInnerW / oldInnerW;
  const sy = newInnerH / oldInnerH;

  state.layers.forEach(layer => {
    if (layer.locked) return;
    layer.x = Math.round(pad + (layer.x - pad) * sx);
    layer.y = Math.round(pad + (layer.y - pad) * sy);
    if (layer.type === "custom-html") {
      layer.width = Math.max(80, Math.round(layer.width * sx));
      layer.height = Math.max(40, Math.round(layer.height * sy));
    } else if (layer.type === "terminal") {
      layer.width = Math.max(150, Math.min(newInnerW - 24, Math.round(layer.width * sx)));
    } else if (layer.type === "tags") {
      layer.maxWidth = Math.max(120, newInnerW - (layer.x - pad) - 16);
    } else if (layer.type === "bars") {
      layer.barWidth = Math.max(70, Math.min(340, Math.round(layer.barWidth * sx)));
    }
  });
}
