/* =========================================================================
   MODULAR LAYER RENDERER (WITH AUTO-SPACING & INTERNAL CLIPPING)
========================================================================= */
function estimateTextWidth(text, fontSize, letterSpacing = 0) {
  const s = String(text || "");
  return Math.round(s.length * (fontSize * 0.62 + letterSpacing));
}

function buildLayerMarkup(layer, idx, activeFilterId, interactive) {
  if (!layer.visible) return { defs: "", css: "", markup: "" };
  const wrapOpen = interactive
    ? `  <g data-layer-id="${escapeXml(layer.id)}" class="bs-studio-layer" opacity="${layer.opacity ?? 1}">`
    : `  <g opacity="${layer.opacity ?? 1}">`;
  const wrapClose = `  </g>\n`;
  const fxAttr = layer.applyFrameFilter && activeFilterId ? ` filter="url(#${activeFilterId})"` : "";
  const safe = getSafeBounds(false);

  let defs = "";
  let css = "";
  let inner = "";

  if (layer.type === "header") {
    // Dynamic non-overlapping Title Block (Badge + Main Title + Subtitle + Status Dot)
    const ff = escapeXml(layer.fontFamily || "'JetBrains Mono', monospace");
    const tSize = Number(layer.titleSize) || 26;
    const sSize = Number(layer.subSize) || 12.5;
    const hasBadge = Boolean(String(layer.badgeText || "").trim());
    const hasSub = Boolean(String(layer.subText || "").trim());
    const badgeW = hasBadge ? Math.max(42, Math.round(layer.badgeText.length * 10.5 + 20)) : 0;
    const badgeH = Math.round(tSize * 1.15);
    const titleW = estimateTextWidth(layer.titleText, tSize, 2.8);
    const subW = hasSub ? estimateTextWidth(layer.subText, sSize, 1.4) : 0;

    const badgeFill = resolveColorToken(layer.badgeBg);
    const badgeTxtCol = resolveColorToken(layer.badgeTextColor);
    const titleCol = resolveColorToken(layer.titleColor);
    const subCol = resolveColorToken(layer.subColor);
    const dotCol = resolveColorToken(layer.dotColor);

    if (layer.layout === "stacked") {
      const row1W = (hasBadge ? badgeW + 12 : 0) + titleW;
      const startX = layer.align === "center" ? layer.x - row1W / 2 : layer.x;
      const titleX = startX + (hasBadge ? badgeW + 12 : 0);
      const badgeEl = hasBadge
        ? `    <rect x="${startX.toFixed(1)}" y="${(layer.y - badgeH * 0.72).toFixed(1)}" width="${badgeW}" height="${badgeH}" rx="7" fill="${badgeFill}" />
<text x="${(startX + badgeW / 2).toFixed(1)}" y="${(layer.y - badgeH * 0.72 + badgeH * 0.68).toFixed(1)}" text-anchor="middle" fill="${badgeTxtCol}" font-family="${ff}" font-size="${Math.round(tSize * 0.58)}" font-weight="900">${escapeXml(layer.badgeText)}</text>\n`
        : "";
      const subX = layer.align === "center" ? layer.x : startX;
      const subAnchor = layer.align === "center" ? "middle" : "start";
      const subEl = hasSub
        ? `\n    <text x="${subX.toFixed(1)}" y="${(layer.y + sSize + 12).toFixed(1)}" text-anchor="${subAnchor}" fill="${subCol}" font-family="${ff}" font-size="${sSize}" font-weight="600" letter-spacing="1.4">${escapeXml(layer.subText)}</text>`
        : "";
      const dotX = layer.align === "center" ? subX + subW / 2 + 12 : subX + subW + 12;
      const dotEl = layer.showDot
        ? `\n    <circle cx="${(hasSub ? dotX : titleX + titleW + 12).toFixed(1)}" cy="${(hasSub ? layer.y + sSize + 8 : layer.y - 6).toFixed(1)}" r="3.5" fill="${dotCol}" class="bs-anim-pulse" />`
        : "";
      inner = `${badgeEl}    <text x="${titleX.toFixed(1)}" y="${(layer.y + 4).toFixed(1)}" fill="${titleCol}" font-family="${ff}" font-size="${tSize}" font-weight="800" letter-spacing="2.8">${escapeXml(layer.titleText)}</text>${subEl}${dotEl}`;
    } else {
      // Inline mode — auto-computes exact non-overlapping horizontal offsets!
      const gap1 = hasBadge ? 14 : 0;
      const gap2 = hasSub ? 14 : 0;
      const gap3 = layer.showDot ? 12 : 0;
      const totalW = badgeW + gap1 + titleW + gap2 + subW + gap3 + (layer.showDot ? 8 : 0);
      let curX = layer.align === "center" ? layer.x - totalW / 2 : layer.x;
      const parts = [];
      if (hasBadge) {
        parts.push(`    <rect x="${curX.toFixed(1)}" y="${(layer.y - badgeH / 2).toFixed(1)}" width="${badgeW}" height="${badgeH}" rx="7" fill="${badgeFill}" />`);
        parts.push(`    <text x="${(curX + badgeW / 2).toFixed(1)}" y="${(layer.y + tSize * 0.2).toFixed(1)}" text-anchor="middle" fill="${badgeTxtCol}" font-family="${ff}" font-size="${Math.round(tSize * 0.58)}" font-weight="900">${escapeXml(layer.badgeText)}</text>`);
        curX += badgeW + gap1;
      }
      parts.push(`    <text x="${curX.toFixed(1)}" y="${(layer.y + tSize * 0.34).toFixed(1)}" fill="${titleCol}" font-family="${ff}" font-size="${tSize}" font-weight="800" letter-spacing="2.8">${escapeXml(layer.titleText)}</text>`);
      curX += titleW + gap2;
      if (hasSub) {
        parts.push(`    <text x="${curX.toFixed(1)}" y="${(layer.y + sSize * 0.36).toFixed(1)}" fill="${subCol}" font-family="${ff}" font-size="${sSize}" font-weight="600" letter-spacing="1.4">${escapeXml(layer.subText)}</text>`);
        curX += subW + gap3;
      }
      if (layer.showDot) {
        parts.push(`    <circle cx="${(curX + 4).toFixed(1)}" cy="${(layer.y + 1).toFixed(1)}" r="3.5" fill="${dotCol}" class="bs-anim-pulse" />`);
      }
      inner = parts.join("\n");
    }
  }

  else if (layer.type === "text") {
    const col = resolveColorToken(layer.color);
    const content = layer.uppercase ? String(layer.text || "").toUpperCase() : String(layer.text || "");
    let filterRef = fxAttr;
    if (!layer.applyFrameFilter && Number(layer.glow) > 0) {
      const gid = `bs-tg-${idx}`;
      defs += `    <filter id="${gid}" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="${layer.glow}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>\n`;
      filterRef = ` filter="url(#${gid})"`;
    }
    const animClass = layer.animation && layer.animation !== "none" ? ` class="bs-anim-${layer.animation}"` : "";
    inner = `    <text x="${layer.x}" y="${layer.y}" fill="${col}" font-family="${escapeXml(layer.fontFamily)}" font-size="${layer.fontSize}" font-weight="${layer.fontWeight}" letter-spacing="${layer.letterSpacing}" text-anchor="${layer.anchor || "start"}"${layer.italic ? ' font-style="italic"' : ""}${animClass}${filterRef}>${escapeXml(content)}</text>`;
  }

  else if (layer.type === "badge") {
    const bg = resolveColorToken(layer.bgColor);
    const tc = resolveColorToken(layer.textColor);
    const bc = layer.borderColor && layer.borderColor !== "none" ? resolveColorToken(layer.borderColor) : "none";
    const autoW = Math.max(44, Math.round(String(layer.text || "").length * (layer.fontSize * 0.68) + (layer.dot ? 36 : 24)));
    const bw = Number(layer.width) > 0 ? Math.max(Number(layer.width), autoW - 8) : autoW;
    const bh = Number(layer.height) || 28;
    const textX = layer.x + bw / 2 + (layer.dot ? 5 : 0);
    const textY = layer.y + bh / 2 + layer.fontSize * 0.35;
    const dotEl = layer.dot
      ? `\n    <circle cx="${layer.x + 12}" cy="${layer.y + bh / 2}" r="3.5" fill="${resolveColorToken(layer.dotColor)}" class="bs-anim-pulse" />`
      : "";
    inner = `    <rect x="${layer.x}" y="${layer.y}" width="${bw}" height="${bh}" rx="${layer.radius}" fill="${bg}"${bc !== "none" && layer.borderWidth > 0 ? ` stroke="${bc}" stroke-width="${layer.borderWidth}"` : ""} />${dotEl}
<text x="${textX.toFixed(1)}" y="${textY.toFixed(1)}" text-anchor="middle" fill="${tc}" font-family="'JetBrains Mono', monospace" font-size="${layer.fontSize}" font-weight="${layer.fontWeight}">${escapeXml(layer.text)}</text>`;
  }

  else if (layer.type === "ring") {
    const pc = resolveColorToken(layer.primaryColor);
    const sc = resolveColorToken(layer.secondaryColor);
    const r = Number(layer.radius) || 36;
    const rIn = Math.max(10, Math.round(r * 0.76));
    const rCore = Math.max(8, Math.round(r * 0.56));
    const sp = Math.max(2, Number(layer.spinSpeed) || 18);
    const clsOut = `bs-ring-o-${idx}`;
    const clsIn = `bs-ring-i-${idx}`;
    css += `      .${clsOut} { transform-origin: ${layer.x}px ${layer.y}px; animation: bsSpin ${(sp * 1.35).toFixed(1)}s linear infinite; }
  .${clsIn} { transform-origin: ${layer.x}px ${layer.y}px; animation: bsSpinRev ${sp.toFixed(1)}s linear infinite; }\n`;

    const outerSw = layer.outerStyle === "ticks" ? "3.5" : "1.5";
    const outerDash = layer.outerStyle === "dashed" ? ' stroke-dasharray="4 6"' :
                      layer.outerStyle === "dotted" ? ' stroke-dasharray="2 6" stroke-linecap="round"' :
                      layer.outerStyle === "ticks" ? ' stroke-dasharray="2 8"' : "";
    const innerDash = layer.innerStyle === "segmented" ? ' stroke-dasharray="18 7"' :
                      layer.innerStyle === "dashed" ? ' stroke-dasharray="7 5"' : "";
    const outerEl = layer.outerStyle !== "none"
      ? `\n    <g class="${clsOut}"><circle cx="${layer.x}" cy="${layer.y}" r="${r}" stroke="${sc}" stroke-width="${outerSw}"${outerDash} fill="none" /></g>`
      : "";
    const innerEl = layer.innerStyle !== "none"
      ? `\n    <g class="${clsIn}"><circle cx="${layer.x}" cy="${layer.y}" r="${rIn}" stroke="${pc}" stroke-width="3"${innerDash} fill="none" /></g>`
      : "";
    const hasSub = Boolean(String(layer.subText || "").trim());
    const mainY = hasSub ? layer.y + 1 : layer.y + Math.round(r * 0.18);
    const subEl = hasSub
      ? `\n    <text x="${layer.x}" y="${layer.y + Math.round(r * 0.34)}" text-anchor="middle" fill="${pc}" font-family="'JetBrains Mono', monospace" font-size="${Math.max(8, Math.round(r * 0.22))}" font-weight="700" letter-spacing="1">${escapeXml(layer.subText)}</text>`
      : "";

    inner = `    <circle cx="${layer.x}" cy="${layer.y}" r="${Math.round(r * 1.14)}" fill="${pc}" opacity="${layer.glow ?? 0.09}" />${outerEl}${innerEl}
<circle cx="${layer.x}" cy="${layer.y}" r="${rCore}" fill="${layer.bgFill || state.bgColor1}" stroke="${pc}" stroke-width="1.5" />
<text x="${layer.x}" y="${mainY}" text-anchor="middle" fill="${layer.textColor || "#f0f6fc"}" font-family="'JetBrains Mono', monospace" font-size="${Math.max(11, Math.round(r * (hasSub ? 0.36 : 0.48)))}" font-weight="800" letter-spacing="1">${escapeXml(layer.text)}</text>${subEl}`;
  }

  else if (layer.type === "bars") {
    // Compute safe label width from longest label so label and bar NEVER collide
    const fs = Number(layer.fontSize) || 11;
    const maxLabelChars = Math.max(3, ...(layer.items || []).map(it => String(it.label || "").length));
    const autoLabelW = Math.max(Number(layer.labelWidth) || 48, Math.round(maxLabelChars * fs * 0.72 + 12));
    const rows = (layer.items || []).map((item, i) => {
      const yOff = i * (Number(layer.rowGap) || 28);
      const pct = Math.max(0, Math.min(100, Number(item.percent) || 0));
      const bw = Number(layer.barWidth) || 190;
      const rh = Number(layer.rowHeight) || 10;
      const idxW = layer.showIndex ? 24 : 0;
      const barX = idxW + autoLabelW;
      const fillW = Math.round((bw * pct) / 100);
      const fillCol = item.color === "theme" ? "url(#bs-frame-grad)" : resolveColorToken(item.color);
      const idxTxt = layer.showIndex
        ? `<text x="0" y="${yOff + rh}" fill="${item.highlight ? state.primaryColor : "#484f58"}" font-family="'JetBrains Mono', monospace" font-size="${fs}" font-weight="800">${String(i + 1).padStart(2, "0")}</text>`
        : "";
      const pctTxt = layer.showPercent
        ? `<text x="${barX + bw + 8}" y="${yOff + rh}" fill="#8b949e" font-family="'JetBrains Mono', monospace" font-size="${fs}" font-weight="700">${pct}%</text>`
        : "";
      return `      ${idxTxt}
  <text x="${idxW}" y="${yOff + rh}" fill="${item.highlight ? "#e6edf3" : "#8b949e"}" font-family="'JetBrains Mono', monospace" font-size="${fs}" font-weight="700" letter-spacing="0.8">${escapeXml(item.label)}</text>
  <rect x="${barX}" y="${yOff + 1}" width="${bw}" height="${rh}" rx="${Math.round(rh / 2)}" fill="${layer.trackColor || "#161b22"}" />
  <rect x="${barX}" y="${yOff + 1}" width="${fillW}" height="${rh}" rx="${Math.round(rh / 2)}" fill="${fillCol}"${layer.shimmer && item.highlight ? ' class="bs-anim-shimmer"' : ""} />
  ${pctTxt}`;
    }).join("\n");
    inner = `    <g transform="translate(${layer.x}, ${layer.y})">\n${rows}\n    </g>`;
  }

  else if (layer.type === "tags") {
    // Multi-line auto-wrapping tags so chips NEVER overflow past the right frame border!
    const list = String(layer.items || "").split(",").map(s => s.trim()).filter(Boolean);
    const gap = Number(layer.gap) || 8;
    const rowGap = Number(layer.rowGap) || 6;
    const padX = Number(layer.padX) || 10;
    const h = Number(layer.height) || 24;
    const fs = Number(layer.fontSize) || 11;
    const availW = Math.max(120, safe.right - layer.x);
    const maxW = Number(layer.maxWidth) > 0 ? Math.min(Number(layer.maxWidth), availW) : availW;
    const col = resolveColorToken(layer.color);
    const tc = resolveColorToken(layer.textColor);
    let curX = 0, curY = 0;

    const pills = list.map(label => {
      const w = Math.max(36, Math.round(label.length * fs * 0.64 + padX * 2));
      if (curX > 0 && curX + w > maxW) {
        curX = 0;
        curY += h + rowGap;
      }
      let fill = col, fillOp = "0.14", stroke = col, strokeOp = "0.65", textFill = tc;
      if (layer.style === "solid") { fill = col; fillOp = "1"; stroke = "none"; textFill = "#090c10"; }
      else if (layer.style === "outline") { fill = "none"; fillOp = "0"; stroke = col; strokeOp = "0.85"; }
      else if (layer.style === "dark") { fill = "#161b22"; fillOp = "0.95"; stroke = "#30363d"; strokeOp = "1"; }
      const el = `      <rect x="${curX}" y="${curY}" width="${w}" height="${h}" rx="${layer.radius}" fill="${fill}" fill-opacity="${fillOp}"${stroke !== "none" ? ` stroke="${stroke}" stroke-opacity="${strokeOp}" stroke-width="1"` : ""} />
  <text x="${curX + w / 2}" y="${(curY + h / 2 + fs * 0.35).toFixed(1)}" text-anchor="middle" fill="${textFill}" font-family="'JetBrains Mono', monospace" font-size="${fs}" font-weight="700">${escapeXml(label)}</text>`;
      curX += w + gap;
      return el;
    }).join("\n");
    inner = `    <g transform="translate(${layer.x}, ${layer.y})">\n${pills}\n    </g>`;
  }

  else if (layer.type === "terminal") {
    const w = Number(layer.width) || 380;
    const h = Number(layer.height) || 48;
    const fs = Number(layer.fontSize) || 11.5;
    const clipId = `bs-term-clip-${idx}`;
    defs += `    <clipPath id="${clipId}"><rect x="4" y="2" width="${Math.max(20, w - 8)}" height="${Math.max(16, h - 4)}" rx="6" /></clipPath>\n`;
    const dots = layer.showDots
      ? `\n      <circle cx="14" cy="11" r="3" fill="#ff5f56" /><circle cx="25" cy="11" r="3" fill="#ffbd2e" /><circle cx="36" cy="11" r="3" fill="#27c93f" />`
      : "";
    const line1Y = layer.showDots ? 28 : 19;
    const line2Y = line1Y + fs + 5;
    const hasOut = Boolean(String(layer.output || "").trim());
    const promptStr = layer.prompt || "$";
    const cmdX = 12 + promptStr.length * fs * 0.66 + 7;
    const cursorX = Math.min(w - 16, cmdX + String(layer.command || "").length * fs * 0.62 + 5);
    const cursorEl = layer.cursor
      ? `\n        <rect x="${cursorX.toFixed(1)}" y="${(line1Y - fs + 2).toFixed(1)}" width="6.5" height="${fs}" fill="${resolveColorToken(layer.promptColor)}" class="bs-anim-blink" />`
      : "";
    const outEl = hasOut
      ? `\n        <text x="12" y="${line2Y}" fill="#8b949e" font-family="'JetBrains Mono', monospace" font-size="${(fs * 0.9).toFixed(1)}">${escapeXml(layer.output)}</text>`
      : "";
    inner = `    <g transform="translate(${layer.x}, ${layer.y})">
  <rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="${layer.bgColor || "#090d14"}" stroke="${resolveColorToken(layer.borderColor)}" stroke-opacity="0.65" stroke-width="1" />${dots}
  <g clip-path="url(#${clipId})">
    <text x="12" y="${line1Y}" fill="${resolveColorToken(layer.promptColor)}" font-family="'JetBrains Mono', monospace" font-size="${fs}" font-weight="800">${escapeXml(promptStr)}</text>
    <text x="${cmdX.toFixed(1)}" y="${line1Y}" fill="${layer.textColor || "#e6edf3"}" font-family="'JetBrains Mono', monospace" font-size="${fs}" font-weight="600">${escapeXml(layer.command || "")}</text>${cursorEl}${outEl}
  </g>
</g>`;
  }

  else if (layer.type === "shape") {
    const fill = layer.fill === "none" ? "none" : resolveColorToken(layer.fill);
    const stroke = layer.stroke === "none" ? "none" : resolveColorToken(layer.stroke);
    let filterRef = fxAttr;
    if (!layer.applyFrameFilter && Number(layer.blur) > 0) {
      const bid = `bs-shb-${idx}`;
      defs += `    <filter id="${bid}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${layer.blur}" /></filter>\n`;
      filterRef = ` filter="url(#${bid})"`;
    }
    const rot = Number(layer.rotation) ? ` transform="rotate(${layer.rotation} ${layer.x + layer.width / 2} ${layer.y + layer.height / 2})"` : "";
    if (layer.shapeType === "circle" || layer.shapeType === "glow-orb") {
      const r = Math.max(2, Number(layer.radius) || Math.min(layer.width, layer.height) / 2);
      inner = `    <circle cx="${layer.x}" cy="${layer.y}" r="${r}" fill="${fill}" fill-opacity="${layer.fillOpacity ?? 1}"${stroke !== "none" ? ` stroke="${stroke}" stroke-width="${layer.strokeWidth || 1}"` : ""}${filterRef} />`;
    } else if (layer.shapeType === "line") {
      inner = `    <line x1="${layer.x}" y1="${layer.y}" x2="${layer.x + layer.width}" y2="${layer.y}" stroke="${stroke !== "none" ? stroke : fill}" stroke-width="${layer.strokeWidth || 2}" stroke-linecap="round"${rot}${filterRef} />`;
    } else {
      const rx = layer.shapeType === "pill-bar" ? Math.round(layer.height / 2) : (layer.radius || 0);
      inner = `    <rect x="${layer.x}" y="${layer.y}" width="${layer.width}" height="${layer.height}" rx="${rx}" fill="${fill}" fill-opacity="${layer.fillOpacity ?? 1}"${stroke !== "none" ? ` stroke="${stroke}" stroke-width="${layer.strokeWidth || 1}"` : ""}${rot}${filterRef} />`;
    }
  }

  else if (layer.type === "custom-svg") {
    const sc = Number(layer.scale) || 1;
    const rot = Number(layer.rotation) || 0;
    const tf = `translate(${layer.x}, ${layer.y}) scale(${sc})${rot ? ` rotate(${rot})` : ""}`;
    inner = `    <g transform="${tf}" color="${state.primaryColor}"${fxAttr}>\n      ${layer.svgCode || ""}\n    </g>`;
  }

  else if (layer.type === "custom-html") {
    const xhtml = htmlToSafeXhtml(layer.html, layer.css, layer.autoXhtml !== false);
    inner = `    <foreignObject x="${layer.x}" y="${layer.y}" width="${layer.width}" height="${layer.height}">\n      ${xhtml}\n    </foreignObject>`;
  }

  return { defs, css, markup: `${wrapOpen}\n${inner}\n${wrapClose}` };
}

/* =========================================================================
   MASTER SVG COMPILER
========================================================================= */
function buildSvg(options = { interactive: false }) {
  const W = Math.max(260, Number(state.svgWidth) || 850);
  const H = Math.max(90, Number(state.svgHeight) || 176);
  const pad = Math.min(Math.floor(Math.min(W, H) / 4), Math.max(0, Number(state.framePad) || 22));
  const cardW = W - pad * 2;
  const cardH = H - pad * 2;
  const paths = getFramePaths(state.frameShape, pad, pad, cardW, cardH, Number(state.cornerRadius) || 0);
  const sw = Number(state.strokeWidth) || 2.4;

  // Safe inner content clip path (inset slightly inside frame stroke so content NEVER bleeds across frame!)
  const clipInset = state.frameShape === "none" ? 0 : Math.ceil(sw + 3);
  const contentPaths = getFramePaths(
    state.frameShape === "brackets" ? "rounded" : state.frameShape,
    pad + clipInset,
    pad + clipInset,
    Math.max(40, cardW - clipInset * 2),
    Math.max(30, cardH - clipInset * 2),
    Math.max(0, (Number(state.cornerRadius) || 0) - clipInset)
  );

  let bgDef = "";
  let bgFillAttr = state.bgColor1;
  if (state.bgType === "transparent") {
    bgFillAttr = "none";
  } else if (state.bgType === "linear") {
    const rad = ((Number(state.bgAngle) || 135) * Math.PI) / 180;
    const x1 = (50 - Math.cos(rad) * 50).toFixed(1) + "%";
    const y1 = (50 - Math.sin(rad) * 50).toFixed(1) + "%";
    const x2 = (50 + Math.cos(rad) * 50).toFixed(1) + "%";
    const y2 = (50 + Math.sin(rad) * 50).toFixed(1) + "%";
    bgDef = `    <linearGradient id="bs-card-bg" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
  <stop offset="0%" stop-color="${state.bgColor1}" />
  <stop offset="100%" stop-color="${state.bgColor2}" />
</linearGradient>\n`;
    bgFillAttr = "url(#bs-card-bg)";
  } else if (state.bgType === "radial") {
    bgDef = `    <radialGradient id="bs-card-bg" cx="50%" cy="45%" r="72%">
  <stop offset="0%" stop-color="${state.bgColor1}" />
  <stop offset="100%" stop-color="${state.bgColor2}" />
</radialGradient>\n`;
    bgFillAttr = "url(#bs-card-bg)";
  }

  const ambientDef = state.showAmbientGlow
    ? `    <radialGradient id="bs-ambient" cx="50%" cy="50%" r="60%">
  <stop offset="0%" stop-color="${state.primaryColor}" stop-opacity="0.16" />
  <stop offset="65%" stop-color="${state.secondaryColor}" stop-opacity="0.05" />
  <stop offset="100%" stop-color="${state.primaryColor}" stop-opacity="0" />
</radialGradient>\n`
    : "";

  const patternDef = buildPatternDef();
  const frame = buildFrameEngine(W, H, pad, cardW, cardH, paths);
  const particles = buildParticles(W, H, pad, cardW, cardH);

  let layerDefs = "";
  let layerCss = "";
  let layersMarkup = "";
  state.layers.forEach((layer, idx) => {
    const res = buildLayerMarkup(layer, idx, frame.activeFilterId, options.interactive);
    layerDefs += res.defs;
    layerCss += res.css;
    layersMarkup += res.markup;
  });

  const sharedCss = `      @keyframes bsSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes bsSpinRev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
  @keyframes bsRunner { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }
  @keyframes bsRunnerRev { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 1000; } }
  @keyframes bsPulseSoft { 0%, 100% { opacity: 0.72; } 50% { opacity: 1; } }
  .bs-anim-pulse { animation: bsPulseSoft 2.2s ease-in-out infinite; }
  .bs-anim-shimmer { animation: bsPulseSoft 3s ease-in-out infinite; }
  .bs-anim-float { animation: bsFloat 3.6s ease-in-out infinite; }
  .bs-anim-flicker { animation: bsTextFlicker 4.5s infinite; }
  .bs-anim-blink { animation: bsBlink 1.05s steps(1, end) infinite; }
  @keyframes bsFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
  @keyframes bsTextFlicker { 0%, 92%, 100% { opacity: 1; } 94% { opacity: 0.45; } 96% { opacity: 1; } 98% { opacity: 0.7; } }
  @keyframes bsBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }`;

  const studioCss = options.interactive
    ? `\n      .bs-studio-layer { cursor: ${dragMode ? "grab" : "pointer"}; }
  .bs-studio-layer:hover { outline: 1px dashed rgba(56,189,248,0.4); }`
    : "";

  const sizeAttrs = state.responsiveSvg && !options.forcePixelSize
    ? `width="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"`
    : `width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"`;

  const globalDefs = state.globalCustomDefs.trim() ? `    <!-- Custom Defs -->\n    ${state.globalCustomDefs.trim()}\n` : "";
  const globalCss = state.globalCustomCss.trim() ? `\n      /* Custom CSS */\n      ${state.globalCustomCss.trim()}` : "";
  const globalBack = state.globalSvgBack.trim() ? `  <!-- Custom Background SVG -->\n  ${state.globalSvgBack.trim()}\n` : "";
  const globalFront = state.globalSvgFront.trim() ? `  <!-- Custom Foreground SVG -->\n  ${state.globalSvgFront.trim()}\n` : "";

  const safe = getSafeBounds(false);
  const contentClipAttr = state.clipContentToFrame && state.frameShape !== "none"
    ? ` clip-path="url(#bs-content-clip)"`
    : "";

  const overlayGroup = options.interactive
    ? `  <g id="bs-studio-overlay" pointer-events="none">
<rect id="bs-safe-box" x="${safe.x}" y="${safe.y}" width="${safe.w}" height="${safe.h}" fill="none" stroke="#3fb950" stroke-width="1" stroke-dasharray="6 4" opacity="${showSafeBox ? "0.65" : "0"}" />
<g id="bs-collision-overlay"></g>
<line id="bs-guide-v" x1="${W/2}" y1="0" x2="${W/2}" y2="${H}" stroke="#38bdf8" stroke-width="1" stroke-dasharray="4 4" opacity="0" />
<line id="bs-guide-h" x1="0" y1="${H/2}" x2="${W}" y2="${H/2}" stroke="#38bdf8" stroke-width="1" stroke-dasharray="4 4" opacity="0" />
<rect id="bs-sel-box" x="0" y="0" width="0" height="0" fill="rgba(56,189,248,0.06)" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="5 3" rx="4" opacity="0" />
  </g>\n`
    : "";

  return `<svg ${sizeAttrs} fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
<clipPath id="bs-card-clip">
  <path d="${paths.clipD}" />
</clipPath>
<clipPath id="bs-content-clip">
  <path d="${contentPaths.clipD}" />
</clipPath>
${bgDef}${ambientDef}${patternDef ? patternDef + "\n" : ""}${frame.defs}${layerDefs}${globalDefs}    <style>
${sharedCss}
${frame.css}${particles.css}${layerCss}${globalCss}${studioCss}
</style>
  </defs>

  <!-- Card Background & Texture -->
  <path d="${paths.clipD}" fill="${bgFillAttr}" fill-opacity="${state.bgOpacity}" />
${state.showAmbientGlow ? `  <path d="${paths.clipD}" fill="url(#bs-ambient)" />\n` : ""}${patternDef ? `  <path d="${paths.clipD}" fill="url(#bs-pattern)" />\n` : ""}${globalBack}
  <!-- Banner Layers (Safely Bounded Inside Frame) -->
  <g${contentClipAttr}>
${layersMarkup}  </g>
${globalFront}
  <!-- Animated Frame -->
${frame.markup}${particles.markup}${overlayGroup}</svg>`;
}
