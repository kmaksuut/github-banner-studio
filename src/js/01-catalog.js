/* =========================================================================
   FRAME MODELS, SHAPES, PALETTES & SNIPPETS CATALOG
========================================================================= */
const FRAME_MODELS = [
  // Electric
  { id: "electric-plasma", group: "electric", icon: "⚡", name: "Plasma Arc", tag: "classic", grad: "linear-gradient(135deg,#f74c00,#ffb347)" },
  { id: "electric-tesla", group: "electric", icon: "🌩️", name: "Tesla Dual-Arc", tag: "2-strand", grad: "linear-gradient(135deg,#00f0ff,#ccff00)" },
  { id: "electric-surge", group: "electric", icon: "⚡", name: "Voltage Surge", tag: "pulse", grad: "linear-gradient(135deg,#6366f1,#38bdf8)" },
  { id: "electric-neon", group: "electric", icon: "💠", name: "Cyber Neon", tag: "circuit", grad: "linear-gradient(135deg,#06b6d4,#ec4899)" },
  // Fire
  { id: "fire-inferno", group: "fire", icon: "🔥", name: "Inferno Fire", tag: "rising", grad: "linear-gradient(135deg,#dc2626,#f97316,#fde047)" },
  { id: "fire-magma", group: "fire", icon: "🌋", name: "Molten Magma", tag: "lava", grad: "linear-gradient(135deg,#7f1d1d,#ea580c)" },
  // Water & Frost
  { id: "water-wave", group: "water", icon: "🌊", name: "Liquid Water", tag: "caustic", grad: "linear-gradient(135deg,#0284c7,#22d3ee,#a5f3fc)" },
  { id: "water-frost", group: "water", icon: "❄️", name: "Cryo Frost", tag: "ice", grad: "linear-gradient(135deg,#38bdf8,#e0f2fe)" },
  // Special
  { id: "aurora", group: "special", icon: "🌌", name: "Aurora Silk", tag: "rgb-flow", grad: "linear-gradient(135deg,#10b981,#06b6d4,#a855f7)" },
  { id: "toxic-plasma", group: "special", icon: "☣️", name: "Toxic Bio", tag: "acid", grad: "linear-gradient(135deg,#22c55e,#ccff00)" },
  { id: "cosmic-void", group: "special", icon: "🪐", name: "Cosmic Void", tag: "nebula", grad: "linear-gradient(135deg,#7c3aed,#ec4899)" },
  { id: "cyber-glitch", group: "special", icon: "👾", name: "RGB Glitch", tag: "chromatic", grad: "linear-gradient(135deg,#ff0055,#00f5ff)" },
  { id: "minimal", group: "special", icon: "◻️", name: "Clean Frame", tag: "minimal", grad: "linear-gradient(135deg,#475569,#94a3b8)" }
];

const FRAME_SHAPES = [
  { id: "rounded", label: "Rounded" },
  { id: "chamfer", label: "Chamfer" },
  { id: "cyber-notch", label: "Cyber Notch" },
  { id: "pill", label: "Pill" },
  { id: "double", label: "Double" },
  { id: "brackets", label: "Brackets" },
  { id: "none", label: "Frameless" }
];

const QUICK_PALETTES = [
  { name: "Rust", p: "#F74C00", s: "#FF9500", a: "#FFF0CC", bg1: "#0b0e14", bg2: "#16110f" },
  { name: "Fire", p: "#FF4500", s: "#DC2626", a: "#FDE047", bg1: "#120807", bg2: "#1f0c09" },
  { name: "Ocean", p: "#06B6D4", s: "#0284C7", a: "#E0F2FE", bg1: "#06111c", bg2: "#0a1c2c" },
  { name: "Frost", p: "#38BDF8", s: "#60A5FA", a: "#FFFFFF", bg1: "#08121e", bg2: "#102033" },
  { name: "Tesla Lime", p: "#CCFF00", s: "#00F0FF", a: "#FFFFFF", bg1: "#090d11", bg2: "#0f1714" },
  { name: "Aurora", p: "#10B981", s: "#8B5CF6", a: "#22D3EE", bg1: "#071018", bg2: "#130d24" },
  { name: "Cyberpunk", p: "#FF006E", s: "#00F5FF", a: "#FFE600", bg1: "#0d0816", bg2: "#160c24" },
  { name: "Cosmic", p: "#A855F7", s: "#EC4899", a: "#F5D0FE", bg1: "#0b0716", bg2: "#170b28" },
  { name: "Gold", p: "#F59E0B", s: "#B45309", a: "#FEF3C7", bg1: "#0e0c09", bg2: "#1c160d" },
  { name: "Monochrome", p: "#E2E8F0", s: "#64748B", a: "#FFFFFF", bg1: "#0b0f14", bg2: "#151b23" }
];

const SVG_SNIPPETS = {
  bolt: {
    label: "⚡ Bolt",
    code: `<path d="M22 2 L6 26 H19 L15 46 L36 19 H22 Z" fill="currentColor" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round" />`
  },
  flame: {
    label: "🔥 Flame",
    code: `<path d="M22 3 C25 14, 38 17, 36 31 C35 39, 28 45, 20 45 C11 45, 5 38, 6 29 C7 22, 12 18, 14 14 C14 19, 17 21, 18 21 C16 14, 19 8, 22 3 Z" fill="#ff5500" /><path d="M21 21 C24 26, 28 29, 27 35 C26 39, 23 42, 19 42 C15 42, 13 38, 14 34 C15 30, 19 26, 21 21 Z" fill="#fde047" />`
  },
  wave: {
    label: "💧 Wave",
    code: `<path d="M0 18 Q 20 2, 40 18 T 80 18 T 120 18" fill="none" stroke="#22d3ee" stroke-width="3.2" stroke-linecap="round" /><path d="M0 28 Q 20 12, 40 28 T 80 28 T 120 28" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />`
  },
  frost: {
    label: "❄️ Crystal",
    code: `<g stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round"><line x1="24" y1="4" x2="24" y2="44"/><line x1="6" y1="14" x2="42" y2="34"/><line x1="42" y1="14" x2="6" y2="34"/><circle cx="24" cy="24" r="5" fill="#38bdf8" stroke="#ffffff"/></g>`
  },
  gear: {
    label: "⚙️ Gear",
    code: `<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="18" stroke-dasharray="6 5"/></g>`
  },
  ferris: {
    label: "🦀 Ferris",
    code: `<g><path d="M16 32 L10 39 L15 38 L20 35 M22 35 L18 42 L22 40 L25 36 M48 32 L54 39 L49 38 L44 35 M42 35 L46 42 L42 40 L39 36" fill="#c93800" stroke="#9e2a00" stroke-width="0.9" stroke-linejoin="round"/><path d="M14 23 C7 22, 3 16, 5 9 C7 13, 10 13, 12 9 C15 12, 16 17, 15 21 Z" fill="#f74c00" stroke="#ffb07a" stroke-width="0.9" stroke-linejoin="round"/><path d="M50 23 C57 22, 61 16, 59 9 C57 13, 54 13, 52 9 C49 12, 48 17, 49 21 Z" fill="#f74c00" stroke="#ffb07a" stroke-width="0.9" stroke-linejoin="round"/><path d="M10 25 C10 19, 14 15, 18 14 L20 9 L24 12 L28 7 L32 10 L36 7 L40 12 L44 9 L46 14 C50 15, 54 19, 54 25 C53 32, 44 37, 32 37 C20 37, 11 32, 10 25 Z" fill="#f74c00" stroke="#ff944d" stroke-width="1.1" stroke-linejoin="round"/><path d="M18 19 C23 14.5, 41 14.5, 46 19 C40 17, 24 17, 18 19 Z" fill="#ff8438" opacity="0.5"/><circle cx="24" cy="23.5" r="4.3" fill="#0b0e14"/><circle cx="25.3" cy="22.1" r="1.5" fill="#ffffff"/><circle cx="22.7" cy="24.6" r="0.75" fill="#ffffff" opacity="0.75"/><circle cx="40" cy="23.5" r="4.3" fill="#0b0e14"/><circle cx="41.3" cy="22.1" r="1.5" fill="#ffffff"/><circle cx="38.7" cy="24.6" r="0.75" fill="#ffffff" opacity="0.75"/><ellipse cx="18.2" cy="27.8" rx="2.5" ry="1.3" fill="#ff9e66" opacity="0.75"/><ellipse cx="45.8" cy="27.8" rx="2.5" ry="1.3" fill="#ff9e66" opacity="0.75"/><path d="M27.5 28.8 Q32 33 36.5 28.8" fill="none" stroke="#0b0e14" stroke-width="2" stroke-linecap="round"/></g>`
  },
  code: {
    label: "</> Code",
    code: `<g fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 12 4 24 16 36"/><polyline points="36 12 48 24 36 36"/><line x1="29" y1="8" x2="23" y2="40" stroke="currentColor"/></g>`
  },
  shield: {
    label: "🛡️ Shield",
    code: `<path d="M24 4 L40 10 V23 C40 34 33 41 24 45 C15 41 8 34 8 23 V10 Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><polyline points="17 24 22 29 32 18" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  stars: {
    label: "★ Stars",
    code: `<g fill="#fde047"><path d="M20 4 L23 15 L34 18 L23 21 L20 32 L17 21 L6 18 L17 15 Z"/><path d="M44 16 L46 21 L51 23 L46 25 L44 30 L42 25 L37 23 L42 21 Z" opacity="0.75"/></g>`
  },
  github: {
    label: "🐙 GitHub",
    code: `<path fill="#e6edf3" d="M24 4C12.95 4 4 12.95 4 24c0 8.84 5.73 16.33 13.68 18.97 1 .18 1.37-.43 1.37-.96 0-.47-.02-2.05-.03-3.72-5.56 1.21-6.74-2.36-6.74-2.36-.91-2.31-2.22-2.93-2.22-2.93-1.82-1.24.14-1.22.14-1.22 2.01.14 3.07 2.06 3.07 2.06 1.79 3.06 4.69 2.18 5.83 1.67.18-1.3.7-2.18 1.27-2.68-4.44-.5-9.11-2.22-9.11-9.88 0-2.18.78-3.97 2.06-5.36-.21-.5-.89-2.54.2-5.29 0 0 1.68-.54 5.5 2.05a19.2 19.2 0 0 1 10.02 0c3.82-2.59 5.5-2.05 5.5-2.05 1.09 2.75.41 4.79.2 5.29 1.28 1.39 2.06 3.18 2.06 5.36 0 7.68-4.68 9.37-9.14 9.87.72.62 1.36 1.84 1.36 3.71 0 2.68-.02 4.84-.02 5.5 0 .53.36 1.15 1.38.96A20.01 20.01 0 0 0 44 24c0-11.05-8.95-20-20-20Z"/>`
  }
};

const HTML_SNIPPETS = {
  glassCard: {
    label: "Glass Dev Card",
    html: `<div class="dev-wrap">
  <div class="dev-left">
<div class="pill"><span class="dot"></span> AVAILABLE FOR COLLAB</div>
<h1 class="name">FULL-STACK &amp; SYSTEMS DEV</h1>
<p class="bio">Building fast native tools, Rust engines &amp; futuristic web UIs.</p>
  </div>
  <div class="dev-right">
<div class="stat"><b>RUST</b><span>Primary</span></div>
<div class="stat"><b>TS</b><span>Frontend</span></div>
<div class="stat"><b>C++</b><span>Systems</span></div>
  </div>
</div>`,
    css: `.dev-wrap {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 0 26px;
  color: #e6edf3;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
  color: var(--frame-primary, #38bdf8);
  background: rgba(56,189,248,0.12);
  border: 1px solid var(--frame-primary, #38bdf8);
  padding: 4px 10px;
  border-radius: 99px;
  margin-bottom: 8px;
  font-family: monospace;
}
.dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--frame-accent, #22d3ee);
  box-shadow: 0 0 8px var(--frame-primary, #22d3ee);
}
.name {
  margin: 0;
  font-size: 23px;
  font-weight: 900;
  letter-spacing: 1px;
  background: linear-gradient(90deg, #ffffff, var(--frame-primary, #38bdf8), var(--frame-secondary, #a855f7));
  -webkit-background-clip: text;
  color: transparent;
}
.bio {
  margin: 5px 0 0;
  font-size: 12.5px;
  color: #94a3b8;
}
.dev-right {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}
.stat {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
  padding: 10px 14px;
  text-align: center;
  min-width: 72px;
}
.stat b {
  display: block;
  font-family: monospace;
  font-size: 15px;
  color: #e2e8f0;
}
.stat span {
  font-size: 10px;
  color: #64748b;
}`
  },
  badgesRow: {
    label: "Flex Tech Badges",
    html: `<div class="badges-box">
  <span class="b b1">⚡ RUST</span>
  <span class="b b2">🔥 TAURI</span>
  <span class="b b3">💧 TS</span>
  <span class="b b4">🌌 WEBGL</span>
</div>`,
    css: `.badges-box {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 2px;
  font-family: "JetBrains Mono", monospace;
}
.b {
  padding: 4px 9px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.5px;
  border: 1px solid rgba(255,255,255,0.16);
  background: rgba(255,255,255,0.06);
  color: #f8fafc;
}
.b1 { border-color: #f74c00; color: #ff9a62; background: rgba(247,76,0,0.14); }
.b2 { border-color: #facc15; color: #fde047; background: rgba(250,204,21,0.12); }
.b3 { border-color: #38bdf8; color: #7dd3fc; background: rgba(56,189,248,0.14); }
.b4 { border-color: #c084fc; color: #e9d5ff; background: rgba(192,132,252,0.14); }`
  },
  neonHero: {
    label: "Gradient Hero",
    html: `<div class="hero">
  <div class="eyebrow">// OPEN SOURCE ARCHITECT</div>
  <div class="title">BUILDING THE FUTURE IN CODE</div>
  <div class="sub">Systems · AI Agents · High-Performance Apps</div>
</div>`,
    css: `.hero {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.eyebrow {
  font-family: monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;
  color: var(--frame-primary, #22d3ee);
  margin-bottom: 6px;
}
.title {
  font-size: 26px;
  font-weight: 900;
  letter-spacing: 1.8px;
  background: linear-gradient(90deg, var(--frame-primary, #f97316), var(--frame-accent, #facc15), var(--frame-secondary, #22d3ee));
  -webkit-background-clip: text;
  color: transparent;
}
.sub {
  margin-top: 6px;
  font-size: 12px;
  color: #94a3b8;
  letter-spacing: 0.8px;
}`
  },
  terminalHtml: {
    label: "HTML Terminal",
    html: `<div class="term">
  <div class="term-top">
<i class="r"></i><i class="y"></i><i class="g"></i>
<span>profile.sh</span>
  </div>
  <div class="term-body">
<div><span class="p">❯</span> whoami <span class="out">→ creative-engineer</span></div>
<div><span class="p">❯</span> stack <span class="out">→ Rust, TypeScript, WebGL</span></div>
  </div>
</div>`,
    css: `.term {
  background: rgba(8, 12, 18, 0.88);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 10px;
  overflow: hidden;
  font-family: "JetBrains Mono", monospace;
  color: #e2e8f0;
}
.term-top {
  display: flex; align-items: center; gap: 6px;
  padding: 5px 10px;
  background: rgba(255,255,255,0.04);
  border-bottom: 1px solid rgba(255,255,255,0.08);
  font-size: 10px; color: #94a3b8;
}
.term-top i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.term-top .r { background: #ff5f56; }
.term-top .y { background: #ffbd2e; }
.term-top .g { background: #27c93f; }
.term-body {
  padding: 8px 11px;
  font-size: 11px;
  line-height: 1.6;
}
.p { color: var(--frame-primary, #ccff00); font-weight: 800; }
.out { color: var(--frame-secondary, #38bdf8); }`
  }
};
