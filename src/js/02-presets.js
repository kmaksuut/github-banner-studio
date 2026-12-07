/* =========================================================================
   STATE & CURATED ZERO-OVERLAP PRESETS
========================================================================= */
let uidCounter = 100;
const nextId = (prefix = "L") => `${prefix}${++uidCounter}`;

function createPresetState(presetKey) {
  const base = {
    fileName: "github-banner.svg",
    svgWidth: 850,
    svgHeight: 176,
    responsiveSvg: true,
    clipContentToFrame: true,
    // Frame
    frameModel: "electric-plasma",
    frameShape: "rounded",
    primaryColor: "#F74C00",
    secondaryColor: "#FF9500",
    accentColor: "#FFF0CC",
    arcScale: 14,
    arcFreq: 0.024,
    arcSpeed: 5.2,
    arcGlow: 4.5,
    strokeWidth: 2.4,
    cornerRadius: 14,
    framePad: 22,
    showInnerStroke: true,
    showParticles: true,
    particleCount: 12,
    energyRunner: false,
    // Background
    bgType: "linear",
    bgColor1: "#0b0e14",
    bgColor2: "#16110f",
    bgAngle: 135,
    bgOpacity: 1,
    showAmbientGlow: true,
    bgPattern: "dots",
    patternColor: "#262c36",
    patternOpacity: 0.6,
    patternScale: 20,
    // Global custom inject
    globalCustomDefs: "",
    globalCustomCss: "",
    globalSvgBack: "",
    globalSvgFront: "",
    layers: []
  };

  if (presetKey === "rust-classic") {
    return {
      ...base,
      fileName: "rust-banner.svg",
      svgWidth: 850,
      svgHeight: 176,
      layers: [
        { id: "l_ring", type: "ring", name: "RS Ring", visible: true, locked: false, allowOverlap: false, x: 96, y: 88, radius: 36, text: "RS", subText: "", primaryColor: "theme", secondaryColor: "#30363d", textColor: "#f0f6fc", bgFill: "#0b0e14", outerStyle: "dashed", innerStyle: "segmented", spinSpeed: 18, glow: 0.1, opacity: 1 },
        { id: "l_header", type: "header", name: "Title Block (#1 RUST)", visible: true, locked: false, allowOverlap: false, x: 162, y: 88, layout: "inline", align: "left", badgeText: "#1", titleText: "RUST", subText: "// PRIMARY", showDot: true, titleSize: 27, subSize: 12.5, badgeBg: "theme", badgeTextColor: "#0b0e14", titleColor: "theme", subColor: "#8b949e", dotColor: "accent", fontFamily: "'JetBrains Mono', 'Fira Code', monospace", opacity: 1 },
        {
          id: "l_bars", type: "bars", name: "Priority Bars", visible: true, locked: false, allowOverlap: false, x: 500, y: 53, barWidth: 196, rowHeight: 10, rowGap: 28, trackColor: "#161b22", labelWidth: 52, fontSize: 11, showIndex: true, showPercent: false, shimmer: true, opacity: 1,
          items: [
            { label: "RUST", percent: 100, color: "theme", highlight: true },
            { label: "TS", percent: 55, color: "#3b4352", highlight: false },
            { label: "C++", percent: 30, color: "#262c36", highlight: false }
          ]
        }
      ]
    };
  }

  if (presetKey === "fire-inferno") {
    return {
      ...base,
      fileName: "inferno-banner.svg",
      svgWidth: 850,
      svgHeight: 204,
      frameModel: "fire-inferno",
      frameShape: "chamfer",
      primaryColor: "#FF4D00",
      secondaryColor: "#DC2626",
      accentColor: "#FDE047",
      arcScale: 16,
      arcFreq: 0.026,
      arcSpeed: 3.4,
      arcGlow: 6,
      strokeWidth: 3.0,
      cornerRadius: 16,
      framePad: 26,
      particleCount: 18,
      bgType: "linear",
      bgColor1: "#120706",
      bgColor2: "#240d08",
      bgPattern: "stripes",
      patternColor: "#4a1911",
      patternOpacity: 0.35,
      layers: [
        { id: "f_svg", type: "custom-svg", name: "Flame Emblem", visible: true, locked: false, allowOverlap: false, x: 66, y: 70, scale: 1.3, rotation: 0, opacity: 1, applyFrameFilter: false, svgCode: SVG_SNIPPETS.flame.code },
        { id: "f_badge", type: "badge", name: "Forge Badge", visible: true, locked: false, allowOverlap: false, x: 146, y: 48, width: 132, height: 24, radius: 12, text: "SYSTEMS FORGE", bgColor: "#2e100a", textColor: "#fde047", borderColor: "#ff4d00", borderWidth: 1, fontSize: 10, fontWeight: 800, dot: true, dotColor: "#fde047", opacity: 1 },
        { id: "f_title", type: "text", name: "Hero Title", visible: true, locked: false, allowOverlap: false, x: 146, y: 112, text: "INFERNO ENGINEER", fontSize: 30, fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 2.4, color: "gradient", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 2, animation: "none", applyFrameFilter: false },
        { id: "f_tags", type: "tags", name: "Stack Tags", visible: true, locked: false, allowOverlap: false, x: 146, y: 130, items: "Rust, Zero-Cost, WebGPU, Vulkan, Low-Latency", gap: 8, rowGap: 6, maxWidth: 640, padX: 11, height: 24, radius: 6, fontSize: 11, style: "tinted", color: "#ff5500", textColor: "#ffd8b8", opacity: 1 }
      ]
    };
  }

  if (presetKey === "water-ocean") {
    return {
      ...base,
      fileName: "ocean-banner.svg",
      svgWidth: 850,
      svgHeight: 204,
      frameModel: "water-wave",
      frameShape: "rounded",
      primaryColor: "#06B6D4",
      secondaryColor: "#0284C7",
      accentColor: "#E0F2FE",
      arcScale: 12,
      arcFreq: 0.018,
      arcSpeed: 5.8,
      arcGlow: 5.5,
      strokeWidth: 3.0,
      cornerRadius: 22,
      framePad: 26,
      particleCount: 16,
      energyRunner: true,
      bgType: "radial",
      bgColor1: "#0c2236",
      bgColor2: "#050d17",
      bgPattern: "dots",
      patternColor: "#164e63",
      patternOpacity: 0.5,
      layers: [
        { id: "w_ring", type: "ring", name: "Ocean Core", visible: true, locked: false, allowOverlap: false, x: 108, y: 102, radius: 40, text: "DEV", subText: "FLOW", primaryColor: "theme", secondaryColor: "#0284c7", textColor: "#e0f2fe", bgFill: "#061320", outerStyle: "dotted", innerStyle: "segmented", spinSpeed: 22, glow: 0.14, opacity: 1 },
        { id: "w_title", type: "text", name: "Main Title", visible: true, locked: false, allowOverlap: false, x: 184, y: 94, text: "ABYSSAL ARCHITECTURE", fontSize: 25, fontWeight: 800, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", letterSpacing: 1.6, color: "gradient", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 1.5, animation: "none", applyFrameFilter: false },
        { id: "w_sub", type: "text", name: "Bio Line", visible: true, locked: false, allowOverlap: false, x: 184, y: 124, text: "Fluid Interfaces · Distributed Systems · Open Source", fontSize: 13, fontWeight: 500, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", letterSpacing: 0.4, color: "#94a3b8", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 0, animation: "none", applyFrameFilter: false },
        { id: "w_wave", type: "custom-svg", name: "Wave Accent", visible: true, locked: false, allowOverlap: false, x: 660, y: 84, scale: 1.0, rotation: 0, opacity: 0.9, applyFrameFilter: false, svgCode: SVG_SNIPPETS.wave.code }
      ]
    };
  }

  if (presetKey === "water-frost") {
    return {
      ...base,
      fileName: "cryo-banner.svg",
      svgWidth: 850,
      svgHeight: 204,
      frameModel: "water-frost",
      frameShape: "chamfer",
      primaryColor: "#38BDF8",
      secondaryColor: "#818CF8",
      accentColor: "#FFFFFF",
      arcScale: 10,
      arcFreq: 0.036,
      arcSpeed: 9.0,
      arcGlow: 5,
      strokeWidth: 2.6,
      cornerRadius: 16,
      framePad: 26,
      particleCount: 16,
      bgType: "linear",
      bgColor1: "#07111e",
      bgColor2: "#0f1e36",
      bgPattern: "hex",
      patternColor: "#1e3a5f",
      patternOpacity: 0.45,
      layers: [
        { id: "fr_title", type: "text", name: "Title", visible: true, locked: false, allowOverlap: false, x: 62, y: 82, text: "CRYO SYSTEMS", fontSize: 29, fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 2.8, color: "#e0f2fe", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 2, animation: "none", applyFrameFilter: false },
        { id: "fr_term", type: "terminal", name: "Terminal", visible: true, locked: false, allowOverlap: false, x: 62, y: 102, width: 384, height: 50, prompt: "❯", command: "status --mode=production", output: "✓ 99.99% uptime · zero-alloc pipeline", bgColor: "#060d18", borderColor: "#1e3a5f", promptColor: "#38bdf8", textColor: "#bae6fd", fontSize: 11.5, showDots: true, cursor: true, opacity: 1 },
        {
          id: "fr_bars", type: "bars", name: "Cryo Metrics", visible: true, locked: false, allowOverlap: false, x: 484, y: 66, barWidth: 184, rowHeight: 9, rowGap: 28, trackColor: "#0e1d30", labelWidth: 64, fontSize: 11, showIndex: false, showPercent: true, shimmer: true, opacity: 1,
          items: [
            { label: "SPEED", percent: 98, color: "theme", highlight: true },
            { label: "SAFETY", percent: 95, color: "#818cf8", highlight: true },
            { label: "SCALE", percent: 88, color: "#38bdf8", highlight: false }
          ]
        }
      ]
    };
  }

  if (presetKey === "tesla-overdrive") {
    return {
      ...base,
      fileName: "tesla-banner.svg",
      svgWidth: 850,
      svgHeight: 196,
      frameModel: "electric-tesla",
      frameShape: "cyber-notch",
      primaryColor: "#CCFF00",
      secondaryColor: "#00F0FF",
      accentColor: "#FFFFFF",
      arcScale: 16,
      arcFreq: 0.032,
      arcSpeed: 2.8,
      arcGlow: 5.5,
      strokeWidth: 2.4,
      cornerRadius: 14,
      framePad: 26,
      particleCount: 16,
      energyRunner: true,
      bgType: "linear",
      bgColor1: "#070b10",
      bgColor2: "#0d171a",
      bgPattern: "circuit",
      patternColor: "#1a2f33",
      patternOpacity: 0.65,
      layers: [
        { id: "t_bolt", type: "custom-svg", name: "Lightning Icon", visible: true, locked: false, allowOverlap: false, x: 64, y: 74, scale: 1.08, rotation: 0, opacity: 1, applyFrameFilter: true, svgCode: `<path d="M22 2 L6 26 H19 L15 46 L36 19 H22 Z" fill="#ccff00" stroke="#00f0ff" stroke-width="1.4" stroke-linejoin="round" />` },
        { id: "t_title", type: "text", name: "Title", visible: true, locked: false, allowOverlap: false, x: 128, y: 92, text: "HIGH-VOLTAGE DEV", fontSize: 29, fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 2.4, color: "gradient", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 2, animation: "none", applyFrameFilter: false },
        { id: "t_tags", type: "tags", name: "Tags", visible: true, locked: false, allowOverlap: false, x: 128, y: 114, items: "Rust, TypeScript, Tauri, AI Agents, WebAssembly", gap: 8, rowGap: 6, maxWidth: 660, padX: 11, height: 24, radius: 6, fontSize: 11, style: "outline", color: "#ccff00", textColor: "#e6edf3", opacity: 1 }
      ]
    };
  }

  if (presetKey === "html-showcase") {
    return {
      ...base,
      fileName: "html-card-banner.svg",
      svgWidth: 850,
      svgHeight: 204,
      frameModel: "electric-neon",
      frameShape: "rounded",
      primaryColor: "#38BDF8",
      secondaryColor: "#A855F7",
      accentColor: "#FFFFFF",
      arcScale: 0,
      arcFreq: 0.02,
      arcSpeed: 4.0,
      arcGlow: 6,
      strokeWidth: 2.6,
      cornerRadius: 16,
      framePad: 24,
      particleCount: 10,
      energyRunner: true,
      bgType: "linear",
      bgColor1: "#090d16",
      bgColor2: "#130d22",
      bgPattern: "grid",
      patternColor: "#1f293d",
      patternOpacity: 0.45,
      layers: [
        {
          id: "h_card", type: "custom-html", name: "HTML+CSS Profile Card", visible: true, locked: false, allowOverlap: false,
          x: 28, y: 28, width: 794, height: 148, opacity: 1, autoXhtml: true,
          html: HTML_SNIPPETS.glassCard.html,
          css: HTML_SNIPPETS.glassCard.css
        }
      ]
    };
  }

  if (presetKey === "aurora-hero") {
    return {
      ...base,
      fileName: "aurora-banner.svg",
      svgWidth: 850,
      svgHeight: 210,
      frameModel: "aurora",
      frameShape: "rounded",
      primaryColor: "#10B981",
      secondaryColor: "#8B5CF6",
      accentColor: "#22D3EE",
      arcScale: 15,
      arcFreq: 0.012,
      arcSpeed: 6.8,
      arcGlow: 8,
      strokeWidth: 3.4,
      cornerRadius: 20,
      framePad: 28,
      particleCount: 14,
      bgType: "radial",
      bgColor1: "#0d1f28",
      bgColor2: "#080b14",
      bgPattern: "stars",
      patternColor: "#94a3b8",
      patternOpacity: 0.55,
      layers: [
        { id: "a_eyebrow", type: "badge", name: "Hero Pill", visible: true, locked: false, allowOverlap: false, x: 335, y: 46, width: 180, height: 24, radius: 12, text: "OPEN SOURCE CREATOR", bgColor: "#0e2229", textColor: "#6ee7b7", borderColor: "#10b981", borderWidth: 1, fontSize: 10, fontWeight: 800, dot: true, dotColor: "#22d3ee", opacity: 1 },
        { id: "a_title", type: "text", name: "Center Title", visible: true, locked: false, allowOverlap: false, x: 425, y: 116, text: "NORTHERN LIGHTS LAB", fontSize: 31, fontWeight: 900, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", letterSpacing: 2.8, color: "gradient", anchor: "middle", opacity: 1, italic: false, uppercase: false, glow: 2.5, animation: "none", applyFrameFilter: false },
        { id: "a_sub", type: "text", name: "Subtitle", visible: true, locked: false, allowOverlap: false, x: 425, y: 148, text: "Crafting resilient software, developer tools & creative experiments", fontSize: 13.5, fontWeight: 500, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", letterSpacing: 0.4, color: "#94a3b8", anchor: "middle", opacity: 1, italic: false, uppercase: false, glow: 0, animation: "none", applyFrameFilter: false }
      ]
    };
  }

  if (presetKey === "cyber-glitch") {
    return {
      ...base,
      fileName: "glitch-banner.svg",
      svgWidth: 850,
      svgHeight: 196,
      frameModel: "cyber-glitch",
      frameShape: "brackets",
      primaryColor: "#FF006E",
      secondaryColor: "#00F5FF",
      accentColor: "#FFE600",
      arcScale: 8,
      arcFreq: 0.03,
      arcSpeed: 2.6,
      arcGlow: 4,
      strokeWidth: 3.0,
      cornerRadius: 6,
      framePad: 24,
      particleCount: 16,
      bgType: "linear",
      bgColor1: "#0c0714",
      bgColor2: "#160a22",
      bgPattern: "scanlines",
      patternColor: "#ff006e",
      patternOpacity: 0.16,
      layers: [
        { id: "g_title", type: "text", name: "Glitch Title", visible: true, locked: false, allowOverlap: false, x: 64, y: 86, text: "CYBER // ARCHITECT", fontSize: 30, fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 3, color: "#ffffff", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 2, animation: "flicker", applyFrameFilter: false },
        { id: "g_term", type: "terminal", name: "HUD Terminal", visible: true, locked: false, allowOverlap: false, x: 64, y: 106, width: 470, height: 44, prompt: "$", command: "init --protocol=neural-grid", output: "ONLINE // ALL SYSTEMS NOMINAL", bgColor: "#090612", borderColor: "#ff006e", promptColor: "#00f5ff", textColor: "#f8fafc", fontSize: 11.5, showDots: false, cursor: true, opacity: 1 },
        { id: "g_code", type: "custom-svg", name: "Code Icon", visible: true, locked: false, allowOverlap: false, x: 700, y: 70, scale: 1.32, rotation: 0, opacity: 1, applyFrameFilter: false, svgCode: SVG_SNIPPETS.code.code }
      ]
    };
  }

  if (presetKey === "toxic-bio") {
    return {
      ...base,
      fileName: "toxic-banner.svg",
      svgWidth: 850,
      svgHeight: 196,
      frameModel: "toxic-plasma",
      frameShape: "double",
      primaryColor: "#22C55E",
      secondaryColor: "#CCFF00",
      accentColor: "#ECFCCB",
      arcScale: 14,
      arcFreq: 0.022,
      arcSpeed: 4.5,
      arcGlow: 6,
      strokeWidth: 2.8,
      cornerRadius: 14,
      framePad: 26,
      particleCount: 16,
      bgType: "linear",
      bgColor1: "#071009",
      bgColor2: "#0f1c11",
      bgPattern: "hex",
      patternColor: "#1a3b22",
      patternOpacity: 0.55,
      layers: [
        { id: "tx_ring", type: "ring", name: "Bio Ring", visible: true, locked: false, allowOverlap: false, x: 108, y: 98, radius: 36, text: "BIO", subText: "LAB", primaryColor: "theme", secondaryColor: "#ccff00", textColor: "#ecfccb", bgFill: "#071009", outerStyle: "ticks", innerStyle: "segmented", spinSpeed: 14, glow: 0.14, opacity: 1 },
        { id: "tx_title", type: "text", name: "Title", visible: true, locked: false, allowOverlap: false, x: 176, y: 90, text: "RADIOACTIVE CODE", fontSize: 28, fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 2.4, color: "gradient", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 1.5, animation: "none", applyFrameFilter: false },
        { id: "tx_tags", type: "tags", name: "Tags", visible: true, locked: false, allowOverlap: false, x: 176, y: 112, items: "Kernel, Security, Reverse Eng, Rust, Fuzzing", gap: 8, rowGap: 6, maxWidth: 610, padX: 11, height: 24, radius: 6, fontSize: 11, style: "tinted", color: "#22c55e", textColor: "#dcfce7", opacity: 1 }
      ]
    };
  }

  if (presetKey === "blank-freeform") {
    return {
      ...base,
      fileName: "custom-banner.svg",
      svgWidth: 850,
      svgHeight: 200,
      frameModel: "electric-plasma",
      frameShape: "rounded",
      primaryColor: "#38BDF8",
      secondaryColor: "#818CF8",
      accentColor: "#FFFFFF",
      framePad: 24,
      bgType: "linear",
      bgColor1: "#090d14",
      bgColor2: "#101726",
      bgPattern: "dots",
      layers: []
    };
  }

  // Minimal Clean
  return {
    ...base,
    fileName: "minimal-banner.svg",
    svgWidth: 850,
    svgHeight: 184,
    frameModel: "minimal",
    frameShape: "rounded",
    primaryColor: "#94A3B8",
    secondaryColor: "#38BDF8",
    accentColor: "#FFFFFF",
    arcScale: 0,
    arcFreq: 0.02,
    arcSpeed: 6,
    arcGlow: 2,
    strokeWidth: 1.6,
    cornerRadius: 16,
    framePad: 20,
    showParticles: false,
    energyRunner: false,
    bgType: "linear",
    bgColor1: "#0d1117",
    bgColor2: "#131922",
    bgPattern: "dots",
    patternColor: "#263040",
    patternOpacity: 0.45,
    layers: [
      { id: "m_gh", type: "custom-svg", name: "GitHub Mark", visible: true, locked: false, allowOverlap: false, x: 56, y: 68, scale: 1.0, rotation: 0, opacity: 0.9, applyFrameFilter: false, svgCode: SVG_SNIPPETS.github.code },
      { id: "m_title", type: "text", name: "Name", visible: true, locked: false, allowOverlap: false, x: 124, y: 88, text: "YOUR NAME", fontSize: 26, fontWeight: 800, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", letterSpacing: 1.2, color: "#f0f6fc", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 0, animation: "none", applyFrameFilter: false },
      { id: "m_sub", type: "text", name: "Role", visible: true, locked: false, allowOverlap: false, x: 124, y: 118, text: "Software Engineer · Open Source · Builder", fontSize: 13.5, fontWeight: 500, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", letterSpacing: 0.3, color: "#8b949e", anchor: "start", opacity: 1, italic: false, uppercase: false, glow: 0, animation: "none", applyFrameFilter: false },
      { id: "m_tags", type: "tags", name: "Pills", visible: true, locked: false, allowOverlap: false, x: 530, y: 78, items: "Rust, TypeScript, Go", gap: 8, rowGap: 6, maxWidth: 270, padX: 12, height: 26, radius: 13, fontSize: 11.5, style: "outline", color: "#38bdf8", textColor: "#e6edf3", opacity: 1 }
    ]
  };
}

const PRESET_LIST = [
  { key: "rust-classic", icon: "⚡", title: "Rust Electric (Classic+)", desc: "Upgraded #1 RUST banner with auto-spacing Title Block, rotating ring & dynamic bars.", grad: "linear-gradient(135deg,#f74c00,#16110f)" },
  { key: "fire-inferno", icon: "🔥", title: "Inferno Flame Forge", desc: "Continuous rising flames, glowing embers & chamfered tactical frame.", grad: "linear-gradient(135deg,#dc2626,#f97316)" },
  { key: "water-ocean", icon: "🌊", title: "Abyssal Liquid Water", desc: "Silky liquid water waves, rising bubbles & ocean glow.", grad: "linear-gradient(135deg,#0284c7,#22d3ee)" },
  { key: "water-frost", icon: "❄️", title: "Cryo Ice & Terminal", desc: "Crystalline frost frame, terminal widget & skill metrics.", grad: "linear-gradient(135deg,#38bdf8,#1e3a5f)" },
  { key: "tesla-overdrive", icon: "🌩️", title: "Tesla Dual-Arc Overdrive", desc: "Dual-strand Tesla lightning arcs & circuit trace grid.", grad: "linear-gradient(135deg,#ccff00,#00f0ff)" },
  { key: "html-showcase", icon: "🌐", title: "Custom HTML + CSS Glass Card", desc: "Full Flexbox HTML + CSS card embedded directly inside GitHub SVG.", grad: "linear-gradient(135deg,#38bdf8,#a855f7)" },
  { key: "aurora-hero", icon: "🌌", title: "Aurora Borealis Hero", desc: "Silky animated Aurora frame, starfield & centered hero typography.", grad: "linear-gradient(135deg,#10b981,#8b5cf6)" },
  { key: "cyber-glitch", icon: "👾", title: "Cyberpunk RGB Glitch", desc: "RGB chromatic glitch frame, open corner brackets & HUD terminal.", grad: "linear-gradient(135deg,#ff006e,#00f5ff)" },
  { key: "toxic-bio", icon: "☣️", title: "Toxic Bio-Plasma", desc: "Bubbling toxic acid plasma, double frame & hex mesh.", grad: "linear-gradient(135deg,#22c55e,#ccff00)" },
  { key: "minimal-clean", icon: "◻️", title: "Minimal Developer Card", desc: "Clean, sharp, distraction-free developer profile header.", grad: "linear-gradient(135deg,#475569,#0d1117)" },
  { key: "blank-freeform", icon: "✨", title: "Blank Freeform Slate", desc: "Empty animated frame ready for your own custom HTML or SVG from scratch.", grad: "linear-gradient(135deg,#1e293b,#38bdf8)" }
];
