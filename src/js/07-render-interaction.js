/* =========================================================================
   XML VALIDATOR & RENDERING
========================================================================= */
function validateSvgXml(svgStr) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgStr, "image/svg+xml");
  const errNode = doc.querySelector("parsererror");
  const pill = document.getElementById("xmlStatusPill");
  const errBox = document.getElementById("xmlErrorBox");
  if (errNode) {
    const msg = errNode.textContent.replace(/\s+/g, " ").trim().slice(0, 220);
    pill.className = "status-pill warn";
    pill.textContent = "⚠ XML Error";
    errBox.style.display = "block";
    errBox.textContent = `SVG/XML Syntax Warning: ${msg}`;
    return false;
  } else {
    pill.className = "status-pill ok";
    pill.textContent = "✓ Valid SVG";
    errBox.style.display = "none";
    return true;
  }
}

function updateMarkdownSnippets(exportSvg) {
  const fn = (state.fileName || "github-banner.svg").trim() || "github-banner.svg";
  document.getElementById("mdSnippetResponsive").textContent =
`<p align="center">
  <img src="./${fn}" width="100%" alt="GitHub Profile Banner" />
</p>`;
  document.getElementById("mdSnippetBasic").textContent =
`![GitHub Profile Banner](./${fn})`;
  document.getElementById("mdSnippetPicture").textContent =
`<p align="center">
  <picture>
<source media="(prefers-color-scheme: dark)" srcset="./${fn}" />
<source media="(prefers-color-scheme: light)" srcset="./${fn}" />
<img src="./${fn}" width="100%" alt="GitHub Profile Banner" />
  </picture>
</p>`;
  if (exportSvg) {
    const uri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(exportSvg);
    document.getElementById("mdSnippetDataUri").textContent = uri;
  }
}

function updateSelectionOverlay() {
  const svg = document.querySelector("#svgPreviewMount svg");
  if (!svg) return;
  const box = svg.getElementById("bs-sel-box");
  if (!box) return;
  if (!selectedLayerId || rawCodeMode) {
    box.setAttribute("opacity", "0");
    return;
  }
  const b = lastMeasuredBoxes[selectedLayerId];
  if (!b || (b.width === 0 && b.height === 0)) {
    box.setAttribute("opacity", "0");
    return;
  }
  const pad = 5;
  box.setAttribute("x", (b.x - pad).toFixed(1));
  box.setAttribute("y", (b.y - pad).toFixed(1));
  box.setAttribute("width", (b.width + pad * 2).toFixed(1));
  box.setAttribute("height", (b.height + pad * 2).toFixed(1));
  box.setAttribute("opacity", "1");
}

function render() {
  const mount = document.getElementById("svgPreviewMount");
  const codeOut = document.getElementById("svgCodeOutput");

  if (rawCodeMode) {
    mount.innerHTML = rawSvgBuffer;
    if (codeOut.value !== rawSvgBuffer) codeOut.value = rawSvgBuffer;
    validateSvgXml(rawSvgBuffer);
    updateMarkdownSnippets(rawSvgBuffer);
    evaluateLayoutHealth();
    document.getElementById("canvasMetaInfo").textContent = `RAW CODE MODE · ${(rawSvgBuffer.length / 1024).toFixed(1)} KB`;
    return;
  }

  const exportSvg = buildSvg({ interactive: false });
  const previewSvg = buildSvg({ interactive: true });
  mount.innerHTML = previewSvg;
  codeOut.value = exportSvg;
  validateSvgXml(exportSvg);
  updateMarkdownSnippets(exportSvg);

  if (previewPaused) {
    const svgEl = mount.querySelector("svg");
    svgEl?.pauseAnimations?.();
  }

  const kb = (new Blob([exportSvg]).size / 1024).toFixed(1);
  document.getElementById("canvasMetaInfo").textContent =
    `${state.svgWidth} × ${state.svgHeight} · ${state.responsiveSvg ? "Responsive 100%" : "Fixed px"} · ${kb} KB`;

  requestAnimationFrame(() => {
    evaluateLayoutHealth();
    updateSelectionOverlay();
  });
}

/* =========================================================================
   CANVAS DIRECT MANIPULATION (SAFE-CLAMPED DRAG + ANTI-OVERLAP + NUDGE)
========================================================================= */
let dragInfo = null;

function clientToSvgPoint(svgEl, clientX, clientY) {
  const pt = svgEl.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svgEl.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const p = pt.matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

function switchInspectorTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === `pane-${tabName}`));
}

document.getElementById("svgPreviewMount").addEventListener("pointerdown", (e) => {
  if (rawCodeMode) return;
  const svg = document.querySelector("#svgPreviewMount svg");
  if (!svg) return;
  const layerG = e.target.closest("[data-layer-id]");
  if (!layerG) {
    selectedLayerId = null;
    renderLayerList();
    renderLayerEditor();
    updateSelectionOverlay();
    return;
  }
  const lid = layerG.getAttribute("data-layer-id");
  const layer = state.layers.find(l => l.id === lid);
  if (!layer) return;

  selectedLayerId = lid;
  switchInspectorTab("layers");
  renderLayerList();
  renderLayerEditor();
  updateSelectionOverlay();

  if (!dragMode || layer.locked) return;

  e.preventDefault();
  layerG.setPointerCapture?.(e.pointerId);
  const startPt = clientToSvgPoint(svg, e.clientX, e.clientY);
  const bb = lastMeasuredBoxes[lid] || layerG.getBBox();
  const others = Object.values(lastMeasuredBoxes).filter(b => b.layer.id !== lid && !b.layer.allowOverlap);

  dragInfo = {
    svg,
    layerG,
    layer,
    startPt,
    origX: Number(layer.x) || 0,
    origY: Number(layer.y) || 0,
    bb: { x: bb.x, y: bb.y, width: bb.width, height: bb.height },
    others,
    dx: 0,
    dy: 0,
    moved: false
  };
});

// Double-click any text/header/badge on canvas to jump right into its text input
document.getElementById("svgPreviewMount").addEventListener("dblclick", (e) => {
  if (rawCodeMode) return;
  const layerG = e.target.closest("[data-layer-id]");
  if (!layerG) return;
  const firstInput = document.querySelector('#layerEditorMount input[data-lk="titleText"], #layerEditorMount input[data-lk="text"]');
  if (firstInput) { firstInput.focus(); firstInput.select(); }
});

window.addEventListener("pointermove", (e) => {
  if (!dragInfo) return;
  const curPt = clientToSvgPoint(dragInfo.svg, e.clientX, e.clientY);
  let dx = curPt.x - dragInfo.startPt.x;
  let dy = curPt.y - dragInfo.startPt.y;
  if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) dragInfo.moved = true;

  // Center snap guides
  const guideV = dragInfo.svg.getElementById("bs-guide-v");
  const guideH = dragInfo.svg.getElementById("bs-guide-h");
  let snappedV = false, snappedH = false;

  const halfW = state.svgWidth / 2;
  const halfH = state.svgHeight / 2;
  const candCenterX = dragInfo.bb.x + dragInfo.bb.width / 2 + dx;
  const candCenterY = dragInfo.bb.y + dragInfo.bb.height / 2 + dy;
  if (Math.abs(candCenterX - halfW) < 7) {
    dx += halfW - candCenterX;
    snappedV = true;
  }
  if (Math.abs(candCenterY - halfH) < 7) {
    dy += halfH - candCenterY;
    snappedH = true;
  }

  // Anti-Overlap: clamp inside safe frame bounds AND prevent sliding directly over neighbors
  if (guardOverlap && !dragInfo.layer.allowOverlap) {
    const lim = dragInfo.layer.type === "custom-html" ? getSafeBounds(true) : getSafeBounds(false);
    const minDx = lim.x - dragInfo.bb.x;
    const maxDx = lim.right - (dragInfo.bb.x + dragInfo.bb.width);
    const minDy = lim.y - dragInfo.bb.y;
    const maxDy = lim.bottom - (dragInfo.bb.y + dragInfo.bb.height);
    if (minDx <= maxDx) dx = Math.max(minDx, Math.min(maxDx, dx));
    if (minDy <= maxDy) dy = Math.max(minDy, Math.min(maxDy, dy));

    const gap = 6;
    for (const other of dragInfo.others) {
      const bx = dragInfo.bb.x + dx;
      const by = dragInfo.bb.y + dy;
      const br = bx + dragInfo.bb.width;
      const bb = by + dragInfo.bb.height;
      const ox = Math.min(br, other.right) - Math.max(bx, other.x) + gap;
      const oy = Math.min(bb, other.bottom) - Math.max(by, other.y) + gap;
      if (ox > 0 && oy > 0) {
        if (oy < ox) {
          const pushY = (by + dragInfo.bb.height / 2 < other.y + other.height / 2) ? -oy : oy;
          const nextDy = dy + pushY;
          if (minDy <= maxDy && nextDy >= minDy && nextDy <= maxDy) dy = nextDy;
        } else {
          const pushX = (bx + dragInfo.bb.width / 2 < other.x + other.width / 2) ? -ox : ox;
          const nextDx = dx + pushX;
          if (minDx <= maxDx && nextDx >= minDx && nextDx <= maxDx) dx = nextDx;
        }
      }
    }
  }

  if (guideV) guideV.setAttribute("opacity", snappedV ? "0.9" : "0");
  if (guideH) guideH.setAttribute("opacity", snappedH ? "0.9" : "0");

  dx = Math.round(dx);
  dy = Math.round(dy);
  dragInfo.dx = dx;
  dragInfo.dy = dy;
  dragInfo.layerG.setAttribute("transform", `translate(${dx}, ${dy})`);

  const box = dragInfo.svg.getElementById("bs-sel-box");
  if (box) {
    box.setAttribute("x", (dragInfo.bb.x - 5 + dx).toFixed(1));
    box.setAttribute("y", (dragInfo.bb.y - 5 + dy).toFixed(1));
  }

  const xInp = document.getElementById("le_x");
  const yInp = document.getElementById("le_y");
  if (xInp) xInp.value = Math.round(dragInfo.origX + dx);
  if (yInp) yInp.value = Math.round(dragInfo.origY + dy);
});

window.addEventListener("pointerup", () => {
  if (!dragInfo) return;
  const info = dragInfo;
  dragInfo = null;
  const guideV = info.svg.getElementById("bs-guide-v");
  const guideH = info.svg.getElementById("bs-guide-h");
  if (guideV) guideV.setAttribute("opacity", "0");
  if (guideH) guideH.setAttribute("opacity", "0");

  if (info.moved) {
    info.layer.x = Math.round(info.origX + info.dx);
    info.layer.y = Math.round(info.origY + info.dy);
    pushHistory();
    render();
    renderLayerEditor();
  }
});

// Keyboard shortcuts (Undo/Redo + Arrow Nudge + Delete)
window.addEventListener("keydown", (e) => {
  const tag = (e.target.tagName || "").toLowerCase();
  const inInput = tag === "input" || tag === "textarea" || tag === "select";

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !inInput) {
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y" && !inInput) {
    e.preventDefault();
    redo();
    return;
  }

  if (inInput || rawCodeMode || !selectedLayerId) return;
  const layer = state.layers.find(l => l.id === selectedLayerId);
  if (!layer || layer.locked) return;

  const step = e.shiftKey ? 10 : 2;
  if (e.key === "ArrowLeft") { e.preventDefault(); layer.x -= step; pushHistory(); render(); renderLayerEditor(); }
  else if (e.key === "ArrowRight") { e.preventDefault(); layer.x += step; pushHistory(); render(); renderLayerEditor(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); layer.y -= step; pushHistory(); render(); renderLayerEditor(); }
  else if (e.key === "ArrowDown") { e.preventDefault(); layer.y += step; pushHistory(); render(); renderLayerEditor(); }
  else if (e.key === "Delete" || e.key === "Backspace") {
    e.preventDefault();
    deleteLayer(layer.id);
  }
});

/* =========================================================================
   LAYER CRUD & ALIGNMENT (USING SMART NON-OVERLAPPING PLACEMENT)
========================================================================= */
function addLayer(type, customPayload = {}) {
  const id = nextId("L");
  const safe = getSafeBounds(false);
  let layer;

  if (type === "header") {
    const pos = findSafePlacement(290, 44, "center");
    layer = { id, type, name: "Title Block", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, layout: "inline", align: "center", badgeText: "#1", titleText: "BUILDER", subText: "// DEV", showDot: true, titleSize: 24, subSize: 12, badgeBg: "theme", badgeTextColor: "#0b0e14", titleColor: "theme", subColor: "#8b949e", dotColor: "accent", fontFamily: "'JetBrains Mono', monospace", opacity: 1 };
  } else if (type === "text") {
    const pos = findSafePlacement(190, 28, "baseline-left");
    layer = { id, type, name: "New Text", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, text: "HEADING", fontSize: 22, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 2, color: "theme", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 0, animation: "none", applyFrameFilter: false };
  } else if (type === "badge") {
    const pos = findSafePlacement(126, 26, "top-left");
    layer = { id, type, name: "Badge", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, width: 0, height: 26, radius: 13, text: "OPEN SOURCE", bgColor: "theme", textColor: "#090c10", borderColor: "none", borderWidth: 0, fontSize: 10.5, fontWeight: 800, dot: true, dotColor: "#090c10", opacity: 1 };
  } else if (type === "ring") {
    const pos = findSafePlacement(78, 78, "center");
    layer = { id, type, name: "Emblem Ring", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, radius: 34, text: "DEV", subText: "", primaryColor: "theme", secondaryColor: "#30363d", textColor: "#f0f6fc", bgFill: state.bgColor1, outerStyle: "dashed", innerStyle: "segmented", spinSpeed: 18, glow: 0.1, opacity: 1 };
  } else if (type === "bars") {
    const pos = findSafePlacement(250, 56, "top-left");
    layer = {
      id, type, name: "Skill Bars", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, barWidth: 150, rowHeight: 9, rowGap: 24, trackColor: "#161b22", labelWidth: 54, fontSize: 11, showIndex: true, showPercent: true, shimmer: true, opacity: 1,
      items: [
        { label: "RUST", percent: 95, color: "theme", highlight: true },
        { label: "TS", percent: 80, color: "#38bdf8", highlight: false }
      ]
    };
  } else if (type === "tags") {
    const pos = findSafePlacement(260, 26, "top-left");
    layer = { id, type, name: "Tech Tags", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, items: "Rust, TypeScript, WebGL", gap: 8, rowGap: 6, maxWidth: Math.max(180, safe.right - pos.x), padX: 10, height: 24, radius: 6, fontSize: 11, style: "tinted", color: "theme", textColor: "#e6edf3", opacity: 1 };
  } else if (type === "terminal") {
    const w = Math.min(340, safe.w);
    const pos = findSafePlacement(w, 48, "top-left");
    layer = { id, type, name: "Terminal", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, width: w, height: 48, prompt: "$", command: "cargo build --release", output: "✓ Compiled in 0.42s", bgColor: "#090d14", borderColor: "theme", promptColor: "theme", textColor: "#e6edf3", fontSize: 11, showDots: true, cursor: true, opacity: 1 };
  } else if (type === "shape") {
    const pos = findSafePlacement(110, 42, "top-left");
    layer = { id, type, name: "Shape", visible: true, locked: false, allowOverlap: false, shapeType: "rect", x: pos.x, y: pos.y, width: 110, height: 42, radius: 10, fill: "theme", fillOpacity: 0.15, stroke: "theme", strokeWidth: 1.5, rotation: 0, blur: 0, opacity: 1, applyFrameFilter: false };
  } else if (type === "custom-svg") {
    const pos = findSafePlacement(52, 52, "top-left");
    layer = { id, type, name: customPayload.name || "Custom SVG", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, scale: 1, rotation: 0, opacity: 1, applyFrameFilter: false, svgCode: customPayload.svgCode || SVG_SNIPPETS.bolt.code };
  } else if (type === "custom-html") {
    const hasOtherLayers = state.layers.some(l => l.visible);
    if (!hasOtherLayers) {
      const lim = getSafeBounds(true);
      layer = { id, type, name: "Custom HTML/CSS", visible: true, locked: false, allowOverlap: false, x: lim.x, y: lim.y, width: lim.w, height: lim.h, opacity: 1, autoXhtml: true, html: HTML_SNIPPETS.glassCard.html, css: HTML_SNIPPETS.glassCard.css };
    } else {
      const boxW = Math.min(270, safe.w);
      const boxH = Math.min(38, safe.h);
      const pos = findSafePlacement(boxW, boxH, "top-left");
      layer = { id, type, name: "Custom HTML/CSS", visible: true, locked: false, allowOverlap: false, x: pos.x, y: pos.y, width: boxW, height: boxH, opacity: 1, autoXhtml: true, html: HTML_SNIPPETS.badgesRow.html, css: HTML_SNIPPETS.badgesRow.css };
    }
  }

  state.layers.push(layer);
  selectedLayerId = id;
  pushHistory();
  renderLayerList();
  renderLayerEditor();
  render();
  showToast(`+ Added ${layer.name}`);
}

function deleteLayer(id) {
  const idx = state.layers.findIndex(l => l.id === id);
  if (idx === -1) return;
  state.layers.splice(idx, 1);
  if (selectedLayerId === id) {
    selectedLayerId = state.layers[Math.max(0, idx - 1)]?.id || null;
  }
  pushHistory();
  renderLayerList();
  renderLayerEditor();
  render();
}

function duplicateLayer(id) {
  const orig = state.layers.find(l => l.id === id);
  if (!orig) return;
  const copy = JSON.parse(JSON.stringify(orig));
  copy.id = nextId("L");
  copy.name = orig.name + " Copy";
  const origBox = lastMeasuredBoxes[id];
  const pos = findSafePlacement(origBox ? Math.round(origBox.width) : 120, origBox ? Math.round(origBox.height) : 40, "top-left");
  if (origBox) {
    copy.x = Math.round(orig.x + (pos.x - origBox.x));
    copy.y = Math.round(orig.y + (pos.y - origBox.y));
  } else {
    copy.x = (Number(copy.x) || 0) + 20;
    copy.y = (Number(copy.y) || 0) + 18;
  }
  state.layers.push(copy);
  selectedLayerId = copy.id;
  pushHistory();
  renderLayerList();
  renderLayerEditor();
  render();
}

function moveLayer(id, dir) {
  const idx = state.layers.findIndex(l => l.id === id);
  const next = idx + dir;
  if (idx === -1 || next < 0 || next >= state.layers.length) return;
  const [item] = state.layers.splice(idx, 1);
  state.layers.splice(next, 0, item);
  pushHistory();
  renderLayerList();
  render();
}

function alignSelectedLayer(mode) {
  const layer = state.layers.find(l => l.id === selectedLayerId);
  if (!layer) return;
  const lim = layer.type === "custom-html" ? getSafeBounds(true) : getSafeBounds(false);
  const bb = lastMeasuredBoxes[layer.id];
  const W = Number(state.svgWidth), H = Number(state.svgHeight);
  if (bb && bb.width > 0) {
    if (mode === "left") layer.x = Math.round(layer.x + (lim.x - bb.x));
    if (mode === "centerH") layer.x = Math.round(layer.x + (W / 2 - (bb.x + bb.width / 2)));
    if (mode === "right") layer.x = Math.round(layer.x + (lim.right - bb.right));
    if (mode === "top") layer.y = Math.round(layer.y + (lim.y - bb.y));
    if (mode === "centerV") layer.y = Math.round(layer.y + (H / 2 - (bb.y + bb.height / 2)));
    if (mode === "bottom") layer.y = Math.round(layer.y + (lim.bottom - bb.bottom));
  } else {
    if (mode === "centerH") layer.x = Math.round(W / 2);
    if (mode === "centerV") layer.y = Math.round(H / 2);
  }
  pushHistory();
  render();
  renderLayerEditor();
}
