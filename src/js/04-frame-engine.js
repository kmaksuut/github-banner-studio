/* =========================================================================
   FRAME GEOMETRY ENGINE
========================================================================= */
function roundedRectPath(x, y, w, h, r) {
  const cr = Math.max(0, Math.min(r, w / 2, h / 2));
  if (cr <= 0.5) return `M ${x},${y} H ${x + w} V ${y + h} H ${x} Z`;
  return `M ${x + cr},${y} H ${x + w - cr} A ${cr} ${cr} 0 0 1 ${x + w},${y + cr} V ${y + h - cr} A ${cr} ${cr} 0 0 1 ${x + w - cr},${y + h} H ${x + cr} A ${cr} ${cr} 0 0 1 ${x},${y + h - cr} V ${y + cr} A ${cr} ${cr} 0 0 1 ${x + cr},${y} Z`;
}

function getFramePaths(shape, x, y, w, h, r) {
  const n = v => Number(v.toFixed(1));
  if (shape === "pill") {
    const d = roundedRectPath(x, y, w, h, Math.min(w, h) / 2);
    return { clipD: d, borderD: d, innerD: "" };
  }
  if (shape === "chamfer") {
    const c = Math.max(8, Math.min(r * 1.35 + 4, w * 0.22, h * 0.44));
    const d = `M ${n(x+c)},${n(y)} L ${n(x+w-c)},${n(y)} L ${n(x+w)},${n(y+c)} L ${n(x+w)},${n(y+h-c)} L ${n(x+w-c)},${n(y+h)} L ${n(x+c)},${n(y+h)} L ${n(x)},${n(y+h-c)} L ${n(x)},${n(y+c)} Z`;
    return { clipD: d, borderD: d, innerD: "" };
  }
  if (shape === "cyber-notch") {
    const c = Math.max(12, Math.min(r * 1.4 + 6, h * 0.34, w * 0.18));
    const nw = Math.min(96, w * 0.16);
    const nd = Math.min(7, h * 0.08);
    const tStart = x + w * 0.54;
    const bStart = x + w * 0.46;
    const canNotch = w > 280;
    const topSeg = canNotch
      ? `L ${n(tStart)},${n(y)} L ${n(tStart+nd)},${n(y+nd)} L ${n(tStart+nw-nd)},${n(y+nd)} L ${n(tStart+nw)},${n(y)}`
      : "";
    const botSeg = canNotch
      ? `L ${n(bStart)},${n(y+h)} L ${n(bStart-nd)},${n(y+h-nd)} L ${n(bStart-nw+nd)},${n(y+h-nd)} L ${n(bStart-nw)},${n(y+h)}`
      : "";
    const d = `M ${n(x+c)},${n(y)} ${topSeg} L ${n(x+w-6)},${n(y)} L ${n(x+w)},${n(y+6)} L ${n(x+w)},${n(y+h-c)} L ${n(x+w-c)},${n(y+h)} ${botSeg} L ${n(x+6)},${n(y+h)} L ${n(x)},${n(y+h-6)} L ${n(x)},${n(y+c)} Z`;
    return { clipD: d, borderD: d, innerD: "" };
  }
  if (shape === "double") {
    const d = roundedRectPath(x, y, w, h, r);
    const inset = Math.max(6, Math.min(10, h * 0.08));
    const innerD = roundedRectPath(x + inset, y + inset, Math.max(20, w - inset * 2), Math.max(20, h - inset * 2), Math.max(0, r - 4));
    return { clipD: d, borderD: d, innerD };
  }
  if (shape === "brackets") {
    const clipD = roundedRectPath(x, y, w, h, Math.min(r, 10));
    const b = Math.min(48, w * 0.16, h * 0.4);
    const borderD = [
      `M ${n(x)},${n(y+b)} L ${n(x)},${n(y)} L ${n(x+b)},${n(y)}`,
      `M ${n(x+w-b)},${n(y)} L ${n(x+w)},${n(y)} L ${n(x+w)},${n(y+b)}`,
      `M ${n(x+w)},${n(y+h-b)} L ${n(x+w)},${n(y+h)} L ${n(x+w-b)},${n(y+h)}`,
      `M ${n(x+b)},${n(y+h)} L ${n(x)},${n(y+h)} L ${n(x)},${n(y+h-b)}`
    ].join(" ");
    return { clipD, borderD, innerD: "" };
  }
  const d = roundedRectPath(x, y, w, h, r);
  return { clipD: d, borderD: d, innerD: "" };
}

/* =========================================================================
   BACKGROUND PATTERNS ENGINE
========================================================================= */
function buildPatternDef() {
  const p = state.bgPattern;
  if (p === "none") return "";
  const s = Number(state.patternScale) || 20;
  const c = state.patternColor || "#262c36";
  const op = Number(state.patternOpacity) || 0.55;

  if (p === "dots") {
    return `    <pattern id="bs-pattern" width="${s}" height="${s}" patternUnits="userSpaceOnUse">
  <circle cx="2" cy="2" r="1.15" fill="${c}" opacity="${op}" />
</pattern>`;
  }
  if (p === "grid") {
    return `    <pattern id="bs-pattern" width="${s}" height="${s}" patternUnits="userSpaceOnUse">
  <path d="M ${s} 0 L 0 0 0 ${s}" fill="none" stroke="${c}" stroke-width="0.9" opacity="${op}" />
</pattern>`;
  }
  if (p === "hex") {
    const h = Number((s * 1.732).toFixed(1));
    const w = s * 2;
    return `    <pattern id="bs-pattern" width="${w}" height="${h}" patternUnits="userSpaceOnUse">
  <path d="M ${s*0.5} 0 L ${s*1.5} 0 L ${w} ${h*0.5} L ${s*1.5} ${h} L ${s*0.5} ${h} L 0 ${h*0.5} Z" fill="none" stroke="${c}" stroke-width="0.9" opacity="${op}" />
</pattern>`;
  }
  if (p === "stripes") {
    return `    <pattern id="bs-pattern" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <line x1="0" y1="0" x2="0" y2="${s}" stroke="${c}" stroke-width="${Math.max(1.5, s * 0.16)}" opacity="${op}" />
</pattern>`;
  }
  if (p === "scanlines") {
    const gap = Math.max(4, Math.round(s / 4));
    return `    <pattern id="bs-pattern" width="10" height="${gap}" patternUnits="userSpaceOnUse">
  <line x1="0" y1="0" x2="10" y2="0" stroke="${c}" stroke-width="1" opacity="${op}" />
</pattern>`;
  }
  if (p === "circuit") {
    const u = Math.max(24, s * 2);
    return `    <pattern id="bs-pattern" width="${u}" height="${u}" patternUnits="userSpaceOnUse">
  <path d="M 0 ${u*0.25} H ${u*0.35} L ${u*0.5} ${u*0.4} H ${u} M ${u*0.25} ${u} V ${u*0.65} L ${u*0.4} ${u*0.5}" fill="none" stroke="${c}" stroke-width="1" opacity="${op}" />
  <circle cx="${u*0.35}" cy="${u*0.25}" r="1.8" fill="${c}" opacity="${op}" />
  <circle cx="${u*0.4}" cy="${u*0.5}" r="1.8" fill="${c}" opacity="${op}" />
</pattern>`;
  }
  if (p === "stars") {
    const u = Math.max(48, s * 3);
    return `    <pattern id="bs-pattern" width="${u}" height="${u}" patternUnits="userSpaceOnUse">
  <circle cx="${(u*0.18).toFixed(1)}" cy="${(u*0.22).toFixed(1)}" r="1.1" fill="${c}" opacity="${op}" />
  <circle cx="${(u*0.72).toFixed(1)}" cy="${(u*0.35).toFixed(1)}" r="0.8" fill="${c}" opacity="${(op*0.75).toFixed(2)}" />
  <circle cx="${(u*0.44).toFixed(1)}" cy="${(u*0.78).toFixed(1)}" r="1.3" fill="${c}" opacity="${op}" />
  <circle cx="${(u*0.86).toFixed(1)}" cy="${(u*0.82).toFixed(1)}" r="0.9" fill="${c}" opacity="${(op*0.6).toFixed(2)}" />
</pattern>`;
  }
  return "";
}

/* =========================================================================
   13 PURE-SVG ANIMATED FRAME ENGINES
========================================================================= */
function buildFrameEngine(W, H, pad, cardW, cardH, paths) {
  const m = state.frameModel;
  const p = state.primaryColor;
  const s = state.secondaryColor;
  const a = state.accentColor;
  const scale = Number(state.arcScale);
  const freq = Number(state.arcFreq);
  const speed = Math.max(0.8, Number(state.arcSpeed));
  const glow = Number(state.arcGlow);
  const sw = Number(state.strokeWidth);
  const fb = `filterUnits="userSpaceOnUse" x="-180" y="-180" width="${W + 360}" height="${H + 360}"`;

  let defs = `    <linearGradient id="bs-frame-grad" x1="0%" y1="0%" x2="100%" y2="0%">
  <stop offset="0%" stop-color="${p}" />
  <stop offset="55%" stop-color="${s}" />
  <stop offset="100%" stop-color="${a}" />
</linearGradient>\n`;
  let css = "";
  let markup = "";
  let activeFilterId = "bs-fx-main";

  if (state.frameShape === "none") {
    return { defs, css, markup: "", activeFilterId: "" };
  }

  const d = paths.borderD;
  const innerStroke = state.showInnerStroke
    ? `  <path d="${paths.clipD}" stroke="${p}" stroke-opacity="0.26" stroke-width="1" fill="none" />\n`
    : "";
  const doubleInner = paths.innerD
    ? `  <path d="${paths.innerD}" stroke="${s}" stroke-opacity="0.42" stroke-width="1.2" stroke-dasharray="10 6" fill="none" />\n`
    : "";

  if (m === "electric-plasma") {
    const d1y = speed.toFixed(1);
    const d1x = Math.max(0.9, speed * 0.87).toFixed(1);
    const d2x = Math.max(1.0, speed * 0.93).toFixed(1);
    const d2y = Math.max(1.1, speed * 1.09).toFixed(1);
    const freq2 = (freq * 1.48).toFixed(3);
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feTurbulence type="turbulence" baseFrequency="${freq}" numOctaves="4" seed="5" result="n1" />
  <feOffset in="n1" dx="0" dy="0" result="on1">
    <animate attributeName="dy" values="0; -120; 0" dur="${d1y}s" repeatCount="indefinite" />
    <animate attributeName="dx" values="0; 110; 0" dur="${d1x}s" repeatCount="indefinite" />
  </feOffset>
  <feTurbulence type="turbulence" baseFrequency="${freq2}" numOctaves="3" seed="12" result="n2" />
  <feOffset in="n2" dx="0" dy="0" result="on2">
    <animate attributeName="dx" values="0; -115; 0" dur="${d2x}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; 105; 0" dur="${d2y}s" repeatCount="indefinite" />
  </feOffset>
  <feComposite in="on1" in2="on2" operator="arithmetic" k1="0" k2="0.5" k3="0.5" k4="0" result="mix" />
  <feDisplacementMap in="SourceGraphic" in2="mix" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="arc" />
  <feGaussianBlur in="arc" stdDeviation="${glow}" result="halo" />
  <feComponentTransfer in="arc" result="core">
    <feFuncR type="linear" slope="1.25" intercept="0.06" />
    <feFuncG type="linear" slope="1.35" intercept="0.08" />
    <feFuncB type="linear" slope="1.2" intercept="0.05" />
  </feComponentTransfer>
  <feMerge>
    <feMergeNode in="halo" />
    <feMergeNode in="halo" />
    <feMergeNode in="core" />
  </feMerge>
</filter>\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="url(#bs-frame-grad)" stroke-width="${sw}" fill="none" filter="url(#bs-fx-main)" />\n`;
  } else if (m === "electric-tesla") {
    const t1 = Math.max(0.8, speed * 0.72).toFixed(2);
    const t2 = Math.max(0.9, speed * 0.58).toFixed(2);
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${(freq * 1.4).toFixed(3)}" numOctaves="4" seed="7" result="t1" />
  <feOffset in="t1" dx="0" dy="0" result="ot1">
    <animate attributeName="dx" values="0; 150; 0" dur="${t1}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; -95; 0" dur="${(t1 * 1.13).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="ot1" scale="${scale}" xChannelSelector="R" yChannelSelector="B" result="bolt1" />
  <feGaussianBlur in="bolt1" stdDeviation="${glow}" result="g1" />
  <feMerge><feMergeNode in="g1"/><feMergeNode in="bolt1"/></feMerge>
</filter>
<filter id="bs-fx-tesla2" ${fb}>
  <feTurbulence type="turbulence" baseFrequency="${(freq * 0.92).toFixed(3)}" numOctaves="3" seed="29" result="t2" />
  <feOffset in="t2" dx="0" dy="0" result="ot2">
    <animate attributeName="dx" values="0; -160; 0" dur="${t2}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; 110; 0" dur="${(t2 * 1.2).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="ot2" scale="${(scale * 1.38).toFixed(1)}" xChannelSelector="G" yChannelSelector="R" result="bolt2" />
  <feGaussianBlur in="bolt2" stdDeviation="${(glow * 0.75).toFixed(1)}" result="g2" />
  <feMerge><feMergeNode in="g2"/><feMergeNode in="bolt2"/></feMerge>
</filter>\n`;
    css += `      .bs-tesla-arc { stroke-dasharray: 180 820; animation: bsRunner ${(speed * 0.75).toFixed(2)}s linear infinite; }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${s}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-opacity="0.88" fill="none" filter="url(#bs-fx-tesla2)" />
  <path d="${d}" stroke="${p}" stroke-width="${sw}" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" pathLength="1000" stroke="${a}" stroke-width="${(sw * 0.8).toFixed(2)}" stroke-linecap="round" fill="none" class="bs-tesla-arc" filter="url(#bs-fx-main)" />\n`;
  } else if (m === "electric-surge") {
    const sLow = (scale * 0.38).toFixed(1);
    const sMid = (scale * 1.15).toFixed(1);
    const sPeak = (scale * 1.85).toFixed(1);
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feTurbulence type="turbulence" baseFrequency="${(freq * 1.55).toFixed(3)}" numOctaves="4" seed="19" result="sn" />
  <feOffset in="sn" dx="0" dy="0" result="osn">
    <animate attributeName="dx" values="0; 180; -90; 0" dur="${(speed * 0.85).toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; -140; 70; 0" dur="${(speed * 0.68).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="osn" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="bolt">
    <animate attributeName="scale" values="${sLow}; ${sMid}; ${sLow}; ${sPeak}; ${sLow}; ${sMid}; ${sLow}" keyTimes="0; 0.14; 0.28; 0.36; 0.48; 0.76; 1" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
  </feDisplacementMap>
  <feGaussianBlur in="bolt" stdDeviation="${(glow * 1.2).toFixed(1)}" result="sg" />
  <feMerge><feMergeNode in="sg"/><feMergeNode in="sg"/><feMergeNode in="bolt"/></feMerge>
</filter>\n`;
    css += `      .bs-surge-flicker { animation: bsFlicker ${(speed * 0.9).toFixed(2)}s infinite; }
  @keyframes bsFlicker { 0%, 30%, 42%, 100% { opacity: 0.92; } 34% { opacity: 1; } 37% { opacity: 0.45; } 39% { opacity: 1; } }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${p}" stroke-width="${(sw * 1.2).toFixed(2)}" fill="none" class="bs-surge-flicker" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${a}" stroke-width="${(sw * 0.45).toFixed(2)}" stroke-opacity="0.85" fill="none" filter="url(#bs-fx-main)" />\n`;
  } else if (m === "electric-neon") {
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feGaussianBlur in="SourceGraphic" stdDeviation="${Math.max(1.5, glow * 0.65).toFixed(1)}" result="b1" />
  <feGaussianBlur in="SourceGraphic" stdDeviation="${Math.max(3, glow * 1.9).toFixed(1)}" result="b2" />
  <feMerge><feMergeNode in="b2"/><feMergeNode in="b1"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>\n`;
    css += `      .bs-neon-beam1 { stroke-dasharray: 160 840; animation: bsRunner ${speed.toFixed(2)}s linear infinite; }
  .bs-neon-beam2 { stroke-dasharray: 110 890; animation: bsRunnerRev ${(speed * 1.35).toFixed(2)}s linear infinite; }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${p}" stroke-width="${sw}" stroke-opacity="0.55" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" pathLength="1000" stroke="${p}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round" fill="none" class="bs-neon-beam1" filter="url(#bs-fx-main)" />
  <path d="${d}" pathLength="1000" stroke="${s}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round" fill="none" class="bs-neon-beam2" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${a}" stroke-width="${Math.max(0.7, sw * 0.35).toFixed(2)}" stroke-opacity="0.65" fill="none" />\n`;
  } else if (m === "fire-inferno") {
    const fx = (freq * 1.35).toFixed(3);
    const fy = (freq * 0.55).toFixed(3);
    const upShift = -Math.round(scale * 0.32);
    const halfT = (-speed / 2).toFixed(2);
    defs += `    <linearGradient id="bs-fire-grad" x1="0%" y1="100%" x2="0%" y2="0%">
  <stop offset="0%" stop-color="${s}" />
  <stop offset="52%" stop-color="${p}" />
  <stop offset="100%" stop-color="${a}" />
</linearGradient>
<filter id="bs-fx-main" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="4" seed="3" result="fn1" />
  <feOffset in="fn1" dx="0" dy="0" result="fof1">
    <animate attributeName="dy" values="0; 170" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dx" values="0; 14; -12; 0" dur="${(speed * 1.15).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="fof1" scale="${(scale * 1.25).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="flm1" />
  <feOffset in="flm1" dy="${upShift}" result="flmUp" />
  <feGaussianBlur in="flmUp" stdDeviation="${(glow * 1.15).toFixed(1)}" result="fglow" />
  <feMerge><feMergeNode in="fglow"/><feMergeNode in="fglow"/><feMergeNode in="flmUp"/></feMerge>
</filter>
<filter id="bs-fx-fire2" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${(freq * 1.1).toFixed(3)} ${(freq * 0.48).toFixed(3)}" numOctaves="3" seed="17" result="fn2" />
  <feOffset in="fn2" dx="0" dy="0" result="fof2">
    <animate attributeName="dy" values="0; 170" begin="${halfT}s" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dx" values="0; -16; 12; 0" dur="${(speed * 1.05).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="fof2" scale="${(scale * 1.45).toFixed(1)}" xChannelSelector="G" yChannelSelector="R" result="flm2" />
  <feOffset in="flm2" dy="${upShift - 2}" result="flmUp2" />
  <feGaussianBlur in="flmUp2" stdDeviation="${(glow * 1.5).toFixed(1)}" result="fglow2" />
  <feMerge><feMergeNode in="fglow2"/><feMergeNode in="flmUp2"/></feMerge>
</filter>\n`;
    css += `      .bs-fire-a { animation: bsCrossfade ${speed.toFixed(2)}s linear infinite; }
  .bs-fire-b { animation: bsCrossfade ${speed.toFixed(2)}s linear infinite; animation-delay: ${halfT}s; }
  @keyframes bsCrossfade { 0%, 100% { opacity: 0.25; } 25%, 75% { opacity: 1; } }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${s}" stroke-width="${(sw * 1.8).toFixed(2)}" fill="none" class="bs-fire-b" filter="url(#bs-fx-fire2)" />
  <path d="${d}" stroke="url(#bs-fire-grad)" stroke-width="${(sw * 1.25).toFixed(2)}" fill="none" class="bs-fire-a" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${a}" stroke-width="${(sw * 0.52).toFixed(2)}" stroke-opacity="0.88" fill="none" filter="url(#bs-fx-main)" />\n`;
  } else if (m === "fire-magma") {
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${(freq * 0.72).toFixed(3)}" numOctaves="4" seed="41" result="mn" />
  <feOffset in="mn" dx="0" dy="0" result="omn">
    <animate attributeName="dx" values="0; 55; 0" dur="${(speed * 1.6).toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; -45; 0" dur="${(speed * 1.9).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="omn" scale="${(scale * 1.05).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="lava" />
  <feGaussianBlur in="lava" stdDeviation="${(glow * 1.3).toFixed(1)}" result="lglow" />
  <feMerge><feMergeNode in="lglow"/><feMergeNode in="lava"/></feMerge>
</filter>\n`;
    css += `      .bs-magma-pulse { animation: bsPulseSoft ${(speed * 0.9).toFixed(2)}s ease-in-out infinite; }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${darkenHex(s, 0.45)}" stroke-width="${(sw * 2.4).toFixed(2)}" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${p}" stroke-width="${(sw * 1.25).toFixed(2)}" fill="none" class="bs-magma-pulse" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${a}" stroke-width="${(sw * 0.45).toFixed(2)}" stroke-dasharray="28 18 10 22" fill="none" filter="url(#bs-fx-main)" />\n`;
  } else if (m === "water-wave") {
    const fx = (freq * 0.55).toFixed(3);
    const fy = (freq * 1.25).toFixed(3);
    defs += `    <linearGradient id="bs-water-grad" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="${s}" />
  <stop offset="45%" stop-color="${p}" />
  <stop offset="75%" stop-color="${a}" />
  <stop offset="100%" stop-color="${s}" />
</linearGradient>
<filter id="bs-fx-main" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="2" seed="8" result="wn1" />
  <feOffset in="wn1" dx="0" dy="0" result="own1">
    <animate attributeName="dx" values="0; 130; 0" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; 24; -18; 0" dur="${(speed * 1.25).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="own1" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="ripple" />
  <feGaussianBlur in="ripple" stdDeviation="${(glow * 1.15).toFixed(1)}" result="wglow" />
  <feMerge><feMergeNode in="wglow"/><feMergeNode in="ripple"/></feMerge>
</filter>
<filter id="bs-fx-water-caustic" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${(freq * 0.85).toFixed(3)} ${(freq * 1.5).toFixed(3)}" numOctaves="2" seed="21" result="wn2" />
  <feOffset in="wn2" dx="0" dy="0" result="own2">
    <animate attributeName="dx" values="0; -140; 0" dur="${(speed * 0.85).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="own2" scale="${(scale * 0.7).toFixed(1)}" xChannelSelector="G" yChannelSelector="B" />
</filter>\n`;
    css += `      .bs-water-shimmer { stroke-dasharray: 220 780; animation: bsRunner ${(speed * 1.15).toFixed(2)}s linear infinite; }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${s}" stroke-width="${(sw * 1.9).toFixed(2)}" stroke-opacity="0.52" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="url(#bs-water-grad)" stroke-width="${(sw * 1.15).toFixed(2)}" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" pathLength="1000" stroke="${a}" stroke-width="${(sw * 0.55).toFixed(2)}" stroke-linecap="round" stroke-opacity="0.85" fill="none" class="bs-water-shimmer" filter="url(#bs-fx-water-caustic)" />\n`;
  } else if (m === "water-frost") {
    defs += `    <linearGradient id="bs-ice-sheen" x1="-30%" y1="0%" x2="30%" y2="100%">
  <stop offset="0%" stop-color="${p}" stop-opacity="0.3" />
  <stop offset="48%" stop-color="${a}" stop-opacity="1" />
  <stop offset="56%" stop-color="${p}" stop-opacity="0.35" />
  <stop offset="100%" stop-color="${s}" stop-opacity="0.2" />
  <animate attributeName="x1" values="-40%; 120%; -40%" dur="${(speed * 0.85).toFixed(2)}s" repeatCount="indefinite" />
  <animate attributeName="x2" values="10%; 170%; 10%" dur="${(speed * 0.85).toFixed(2)}s" repeatCount="indefinite" />
</linearGradient>
<filter id="bs-fx-main" ${fb}>
  <feTurbulence type="turbulence" baseFrequency="${(freq * 1.5).toFixed(3)}" numOctaves="4" seed="31" result="iceN" />
  <feOffset in="iceN" dx="0" dy="0" result="oIce">
    <animate attributeName="dx" values="0; 18; 0" dur="${(speed * 2.2).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="oIce" scale="${(scale * 0.78).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="frost" />
  <feGaussianBlur in="frost" stdDeviation="${(glow * 0.85).toFixed(1)}" result="fg" />
  <feMerge><feMergeNode in="fg"/><feMergeNode in="frost"/></feMerge>
</filter>\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${p}" stroke-width="${(sw * 1.35).toFixed(2)}" stroke-opacity="0.8" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="url(#bs-ice-sheen)" stroke-width="${(sw * 0.95).toFixed(2)}" fill="none" />\n`;
  } else if (m === "aurora") {
    defs += `    <linearGradient id="bs-aurora-grad" x1="0%" y1="0%" x2="100%" y2="0%">
  <stop offset="0%" stop-color="${p}">
    <animate attributeName="stop-color" values="${p}; ${s}; ${a}; ${p}" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
  </stop>
  <stop offset="50%" stop-color="${a}">
    <animate attributeName="stop-color" values="${a}; ${p}; ${s}; ${a}" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
  </stop>
  <stop offset="100%" stop-color="${s}">
    <animate attributeName="stop-color" values="${s}; ${a}; ${p}; ${s}" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
  </stop>
</linearGradient>
<filter id="bs-fx-main" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${(freq * 0.45).toFixed(3)} ${(freq * 0.75).toFixed(3)}" numOctaves="2" seed="9" result="an" />
  <feOffset in="an" dx="0" dy="0" result="oan">
    <animate attributeName="dx" values="0; 140; 0" dur="${(speed * 1.4).toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; -60; 0" dur="${(speed * 1.7).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="oan" scale="${(scale * 1.15).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="aur" />
  <feGaussianBlur in="aur" stdDeviation="${(glow * 1.65).toFixed(1)}" result="ag1" />
  <feGaussianBlur in="aur" stdDeviation="${(glow * 0.6).toFixed(1)}" result="ag2" />
  <feMerge><feMergeNode in="ag1"/><feMergeNode in="ag2"/><feMergeNode in="aur"/></feMerge>
</filter>\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="url(#bs-aurora-grad)" stroke-width="${(sw * 1.4).toFixed(2)}" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="url(#bs-aurora-grad)" stroke-width="${(sw * 0.6).toFixed(2)}" stroke-opacity="0.9" fill="none" />\n`;
  } else if (m === "toxic-plasma") {
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${(freq * 1.1).toFixed(3)}" numOctaves="3" seed="66" result="tn" />
  <feOffset in="tn" dx="0" dy="0" result="otn">
    <animate attributeName="dy" values="0; 90; 0" dur="${speed.toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dx" values="0; -50; 0" dur="${(speed * 1.3).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="otn" scale="${(scale * 1.15).toFixed(1)}" xChannelSelector="G" yChannelSelector="R" result="acid" />
  <feGaussianBlur in="acid" stdDeviation="${(glow * 1.25).toFixed(1)}" result="ag" />
  <feMerge><feMergeNode in="ag"/><feMergeNode in="ag"/><feMergeNode in="acid"/></feMerge>
</filter>\n`;
    css += `      .bs-toxic-pulse { animation: bsPulseSoft ${(speed * 0.75).toFixed(2)}s ease-in-out infinite; }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${p}" stroke-width="${(sw * 1.4).toFixed(2)}" fill="none" class="bs-toxic-pulse" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${s}" stroke-width="${(sw * 0.6).toFixed(2)}" fill="none" filter="url(#bs-fx-main)" />\n`;
  } else if (m === "cosmic-void") {
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feTurbulence type="fractalNoise" baseFrequency="${(freq * 0.68).toFixed(3)}" numOctaves="3" seed="88" result="cn" />
  <feOffset in="cn" dx="0" dy="0" result="ocn">
    <animate attributeName="dx" values="0; 90; -90; 0" dur="${(speed * 1.6).toFixed(2)}s" repeatCount="indefinite" />
    <animate attributeName="dy" values="0; -70; 70; 0" dur="${(speed * 1.4).toFixed(2)}s" repeatCount="indefinite" />
  </feOffset>
  <feDisplacementMap in="SourceGraphic" in2="ocn" scale="${scale}" xChannelSelector="R" yChannelSelector="B" result="neb" />
  <feGaussianBlur in="neb" stdDeviation="${(glow * 1.4).toFixed(1)}" result="ng" />
  <feMerge><feMergeNode in="ng"/><feMergeNode in="neb"/></feMerge>
</filter>\n`;
    css += `      .bs-cosmic-orb1 { stroke-dasharray: 240 760; animation: bsRunner ${(speed * 1.1).toFixed(2)}s linear infinite; }
  .bs-cosmic-orb2 { stroke-dasharray: 140 860; animation: bsRunnerRev ${(speed * 0.85).toFixed(2)}s linear infinite; }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${p}" stroke-width="${(sw * 1.25).toFixed(2)}" stroke-opacity="0.7" fill="none" filter="url(#bs-fx-main)" />
  <path d="${d}" pathLength="1000" stroke="${s}" stroke-width="${sw}" stroke-linecap="round" fill="none" class="bs-cosmic-orb1" filter="url(#bs-fx-main)" />
  <path d="${d}" pathLength="1000" stroke="${a}" stroke-width="${(sw * 0.65).toFixed(2)}" stroke-linecap="round" fill="none" class="bs-cosmic-orb2" />\n`;
  } else if (m === "cyber-glitch") {
    defs += `    <filter id="bs-fx-main" ${fb}>
  <feGaussianBlur in="SourceGraphic" stdDeviation="${(glow * 0.7).toFixed(1)}" result="gg" />
  <feMerge><feMergeNode in="gg"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>\n`;
    const gAmp = Math.max(2, Math.round(scale * 0.35));
    css += `      .bs-glitch-r { animation: bsGlitchR ${speed.toFixed(2)}s steps(1, end) infinite; }
  .bs-glitch-c { animation: bsGlitchC ${(speed * 0.87).toFixed(2)}s steps(1, end) infinite; }
  @keyframes bsGlitchR {
    0%, 84%, 100% { transform: translate(0, 0); opacity: 0.75; }
    86% { transform: translate(${gAmp}px, -1px); opacity: 0.95; }
    89% { transform: translate(-${gAmp}px, 1px); opacity: 0.9; }
    93% { transform: translate(${Math.round(gAmp*0.6)}px, 0); opacity: 0.85; }
  }
  @keyframes bsGlitchC {
    0%, 78%, 100% { transform: translate(0, 0); opacity: 0.75; }
    80% { transform: translate(-${gAmp}px, 1px); opacity: 0.95; }
    84% { transform: translate(${gAmp}px, -1px); opacity: 0.9; }
    90% { transform: translate(0, 0); opacity: 0.6; }
  }\n`;
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="${s}" stroke-width="${sw}" fill="none" class="bs-glitch-c" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${p}" stroke-width="${sw}" fill="none" class="bs-glitch-r" filter="url(#bs-fx-main)" />
  <path d="${d}" stroke="${a}" stroke-width="${Math.max(0.8, sw * 0.45).toFixed(2)}" stroke-opacity="0.7" fill="none" />\n`;
  } else {
    if (glow > 0) {
      defs += `    <filter id="bs-fx-main" ${fb}>
  <feGaussianBlur in="SourceGraphic" stdDeviation="${glow}" result="mg" />
  <feMerge><feMergeNode in="mg"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>\n`;
    } else {
      activeFilterId = "";
    }
    markup = `${innerStroke}${doubleInner}  <path d="${d}" stroke="url(#bs-frame-grad)" stroke-width="${sw}" fill="none"${glow > 0 ? ' filter="url(#bs-fx-main)"' : ""} />\n`;
  }

  if (state.energyRunner && m !== "electric-neon") {
    css += `      .bs-energy-runner { stroke-dasharray: 120 880; animation: bsRunner ${(speed * 0.9).toFixed(2)}s linear infinite; }\n`;
    markup += `  <path d="${d}" pathLength="1000" stroke="${a}" stroke-width="${(sw * 1.15).toFixed(2)}" stroke-linecap="round" fill="none" class="bs-energy-runner"${activeFilterId ? ` filter="url(#${activeFilterId})"` : ""} />\n`;
  }

  return { defs, css, markup, activeFilterId };
}

/* =========================================================================
   AMBIENT PARTICLES ENGINE
========================================================================= */
function buildParticles(W, H, pad, cardW, cardH) {
  if (!state.showParticles) return { css: "", markup: "" };
  const count = Math.max(4, Math.min(36, Number(state.particleCount) || 12));
  const m = state.frameModel;
  const rand = seededRandom(W * 31 + H * 17 + count * 13 + m.length * 97);
  const items = [];
  let css = "";

  const pickEdgePoint = () => {
    const side = Math.floor(rand() * 4);
    const jitter = (rand() - 0.5) * 12;
    if (side === 0) return { x: pad + rand() * cardW, y: pad + jitter };
    if (side === 1) return { x: pad + rand() * cardW, y: pad + cardH + jitter };
    if (side === 2) return { x: pad + jitter, y: pad + rand() * cardH };
    return { x: pad + cardW + jitter, y: pad + rand() * cardH };
  };

  if (m.startsWith("fire")) {
    css = `      .bs-ember { animation: bsEmberRise var(--d, 3.2s) ease-out infinite; }
  @keyframes bsEmberRise { 0% { transform: translateY(0) scale(1); opacity: 0; } 18% { opacity: 0.95; } 100% { transform: translateY(-28px) scale(0.2); opacity: 0; } }\n`;
    for (let i = 0; i < count; i++) {
      const pt = pickEdgePoint();
      const r = (1.2 + rand() * 2.2).toFixed(1);
      const dur = (2.1 + rand() * 2.4).toFixed(2);
      const del = (-rand() * 3.5).toFixed(2);
      const col = i % 3 === 0 ? state.accentColor : state.primaryColor;
      items.push(`    <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r}" fill="${col}" class="bs-ember" style="--d:${dur}s;animation-delay:${del}s" />`);
    }
  } else if (m === "water-wave" || m === "toxic-plasma") {
    css = `      .bs-bubble { animation: bsBubble var(--d, 4.2s) ease-in-out infinite; }
  @keyframes bsBubble { 0% { transform: translateY(6px) scale(0.7); opacity: 0; } 30% { opacity: 0.78; } 100% { transform: translateY(-22px) scale(1.1); opacity: 0; } }\n`;
    for (let i = 0; i < count; i++) {
      const pt = pickEdgePoint();
      const r = (1.6 + rand() * 3.2).toFixed(1);
      const dur = (3.0 + rand() * 3.2).toFixed(2);
      const del = (-rand() * 4).toFixed(2);
      const col = i % 2 === 0 ? state.accentColor : state.primaryColor;
      items.push(`    <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r}" fill="none" stroke="${col}" stroke-width="1" class="bs-bubble" style="--d:${dur}s;animation-delay:${del}s" />`);
    }
  } else if (m === "water-frost" || m === "cosmic-void" || m === "aurora") {
    css = `      .bs-twinkle { animation: bsTwinkle var(--d, 3s) ease-in-out infinite; }
  @keyframes bsTwinkle { 0%, 100% { opacity: 0.15; } 50% { opacity: 0.95; } }\n`;
    for (let i = 0; i < count; i++) {
      const pt = pickEdgePoint();
      const sz = 2.5 + rand() * 4;
      const x = pt.x, y = pt.y;
      const dur = (2.2 + rand() * 3.2).toFixed(2);
      const del = (-rand() * 3).toFixed(2);
      const col = i % 2 === 0 ? state.accentColor : state.primaryColor;
      items.push(`    <path d="M ${x.toFixed(1)} ${(y-sz).toFixed(1)} L ${(x+sz*0.28).toFixed(1)} ${(y-sz*0.28).toFixed(1)} L ${(x+sz).toFixed(1)} ${y.toFixed(1)} L ${(x+sz*0.28).toFixed(1)} ${(y+sz*0.28).toFixed(1)} L ${x.toFixed(1)} ${(y+sz).toFixed(1)} L ${(x-sz*0.28).toFixed(1)} ${(y+sz*0.28).toFixed(1)} L ${(x-sz).toFixed(1)} ${y.toFixed(1)} L ${(x-sz*0.28).toFixed(1)} ${(y-sz*0.28).toFixed(1)} Z" fill="${col}" class="bs-twinkle" style="--d:${dur}s;animation-delay:${del}s" />`);
    }
  } else if (m === "cyber-glitch") {
    css = `      .bs-gtick { animation: bsGtick var(--d, 2.2s) steps(1,end) infinite; }
  @keyframes bsGtick { 0%, 74%, 100% { opacity: 0; } 76%, 84% { opacity: 0.95; } }\n`;
    for (let i = 0; i < count; i++) {
      const pt = pickEdgePoint();
      const bw = (8 + rand() * 24).toFixed(1);
      const dur = (1.5 + rand() * 2.6).toFixed(2);
      const del = (-rand() * 2.5).toFixed(2);
      const col = i % 2 === 0 ? state.primaryColor : state.secondaryColor;
      items.push(`    <rect x="${pt.x.toFixed(1)}" y="${pt.y.toFixed(1)}" width="${bw}" height="2" fill="${col}" class="bs-gtick" style="--d:${dur}s;animation-delay:${del}s" />`);
    }
  } else {
    css = `      .bs-spark { animation: bsSpark var(--d, 2.4s) ease-in-out infinite; }
  @keyframes bsSpark { 0%, 70%, 100% { opacity: 0.1; } 78% { opacity: 1; } 85% { opacity: 0.3; } 90% { opacity: 0.95; } }\n`;
    for (let i = 0; i < count; i++) {
      const pt = pickEdgePoint();
      const r = (1.1 + rand() * 1.9).toFixed(1);
      const dur = (1.4 + rand() * 2.6).toFixed(2);
      const del = (-rand() * 3).toFixed(2);
      const col = i % 3 === 0 ? state.accentColor : (i % 2 === 0 ? state.primaryColor : state.secondaryColor);
      items.push(`    <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r}" fill="${col}" class="bs-spark" style="--d:${dur}s;animation-delay:${del}s" />`);
    }
  }

  return {
    css,
    markup: `  <!-- Ambient Frame Particles -->\n  <g>\n${items.join("\n")}\n  </g>\n`
  };
}
