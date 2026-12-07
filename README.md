<p align="center">
  <img src="./assets/hero-banner.svg" width="100%" alt="GitHub Banner Studio — Live Animated Pure-SVG Banner" />
</p>

<p align="center">
  <a href="https://kmaksuut.github.io/github-banner-studio/">
    <img src="https://img.shields.io/badge/Live%20Studio-Launch%20App-f74c00?style=flat-square&logo=githubpages&logoColor=white" alt="Open Live Studio" />
  </a>
  <a href="https://github.com/kmaksuut/github-banner-studio/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/kmaksuut/github-banner-studio/ci.yml?branch=main&label=CI&style=flat-square" alt="CI Status" />
  </a>
  <img src="https://img.shields.io/badge/SVG-100%25%20Pure%20SVG-38bdf8?style=flat-square" alt="100% Pure SVG" />
  <img src="https://img.shields.io/badge/Dependencies-Zero-3fb950?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/Frames-13%20Animated-f59e0b?style=flat-square" alt="13 Animated Frames" />
  <img src="https://img.shields.io/badge/LLM--Ready-llms.txt%20%7C%20AGENTS.md-a855f7?style=flat-square" alt="LLM Ready" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-e6edf3?style=flat-square" alt="MIT License" />
  </a>
</p>

# GitHub Banner Studio

> **Try it live in your browser (zero install):** https://kmaksuut.github.io/github-banner-studio/

A **zero-dependency, responsive visual studio** for building animated, **100% pure-SVG** GitHub profile banners — with **13 Electric, Fire, Water, Frost, Aurora & Sci-Fi frame engines**, drag-and-drop modular layers, embedded **Custom HTML + CSS (`<foreignObject>`)**, **Custom SVG** layers, a real-time **Anti-Overlap Guard**, and **Raw SVG Live Edit Mode**.

Every banner below is a **live, real-time animated `.svg` generated directly by GitHub Banner Studio** — zero JavaScript, zero GIF bloat, crisp at every resolution, and animating natively right inside this GitHub `README.md`.

---

## Live Animated Showcase

### 🔥 Inferno Flame Forge — Seamless Rising Flames & Embers
<p align="center">
  <img src="./assets/showcase-fire.svg" width="100%" alt="Inferno Flame Forge — Live Animated Fire SVG Banner" />
</p>

### ⚡ Tesla Dual-Arc Overdrive — High-Voltage Dual-Strand Lightning
<p align="center">
  <img src="./assets/showcase-electric.svg" width="100%" alt="Tesla Dual-Arc Overdrive — Live Animated Electric SVG Banner" />
</p>

### 🌊 Abyssal Liquid Water — Caustic Waves & Floating Bubbles
<p align="center">
  <img src="./assets/showcase-water.svg" width="100%" alt="Abyssal Liquid Water — Live Animated Ocean SVG Banner" />
</p>

### 🌌 Aurora Borealis Hero — Color-Cycling Northern Lights & Starfield
<p align="center">
  <img src="./assets/showcase-aurora.svg" width="100%" alt="Aurora Borealis Hero — Live Animated Aurora SVG Banner" />
</p>

### 🌐 Custom HTML + CSS (`<foreignObject>`) — Flexbox Glass Card inside Cyber Neon
<p align="center">
  <img src="./assets/showcase-html-card.svg" width="100%" alt="Custom HTML and CSS Glass Card inside Cyber Neon Frame" />
</p>

### 🦀
<p align="center">
  <img src="./assets/rust-is-future.svg" width="100%" alt="Custom HTML and CSS Glass Card inside Cyber Neon Frame" />
</p>
---

## Features

### 13 Pure-SVG Animated Frame Engines
| Family | Models | Highlights |
|---|---|---|
| **⚡ Electric** | `Plasma Arc`, `Tesla Dual-Arc`, `Voltage Surge`, `Cyber Neon` | Dual counter-scrolling turbulence arcs, pulsing voltage spikes, chasing neon perimeter beams |
| **🔥 Fire & Magma** | `Inferno Fire`, `Molten Magma` | Seamless dual-phase upward-rising flames (zero loop jump), rising ember particles, glowing lava cracks |
| **💧 Water & Frost** | `Liquid Water`, `Cryo Frost` | Silky caustic waves with floating bubbles, crystalline frost turbulence with animated ice sheen |
| **🌌 Special & Sci-Fi** | `Aurora Silk`, `Toxic Bio`, `Cosmic Void`, `RGB Glitch`, `Clean Frame` | SMIL color-shifting northern lights, bubbling bio-plasma, nebula orbits, chromatic RGB glitch jitter |

- **7 Frame Shapes**: `Rounded`, `Chamfer`, `Cyber Notch`, `Pill`, `Double`, `Brackets`, `Frameless`
- **Full Styling Control**: 3-color system (`Primary`, `Secondary`, `Core`), 10 curated palettes, intensity, frequency, speed, glow, stroke width, corner radius, outer glow padding, ambient particles, and optional **Traveling Perimeter Beam** on any frame.
- **8 Background Patterns**: `Dot Grid`, `Tech Grid`, `Hexagonal Mesh`, `Diagonal Stripes`, `CRT Scanlines`, `Circuit Traces`, `Starfield`, `None` — plus solid, linear gradient, radial gradient, transparent background, and ambient spotlight glow.

### Free-Form Modular Layers + Custom HTML & SVG
Build anything from scratch or customize any of the **11 zero-overlap starter presets**:
- **10 Layer Types**: `Title Block` (auto-spaced badge + heading + subtitle + dot), `Text`, `Badge`, `Rotating Ring`, `Dynamic Skill Bars`, `Auto-Wrapping Tag Chips`, `Clipped Terminal`, `Shape`, **`Custom SVG`** (raw markup, `.svg` file upload, optional active Electric/Fire/Water filter!), and **`Custom HTML + CSS`** (`<foreignObject>` with automatic GitHub-safe XHTML conversion & live `--frame-primary` / `--frame-secondary` / `--frame-accent` CSS variables).
- **Global Injection & Raw Code Mode**: Inject custom `<defs>`, `<style>`, or raw background/foreground SVG without leaving visual mode — or flip **Raw Code Mode** to live-edit the entire SVG document directly.
- **Responsive Export & Live Viewport Tester**: Toggle `width="100%"` responsive SVG vs fixed px, preview at `Auto`, `README (896px)`, `Tablet (640px)`, and `Mobile (375px)`, export `.svg`, **2x `.png`**, `.studio.json` project files, or copy ready-to-paste GitHub Markdown / `<picture>` / Data-URI snippets.

### Built-In Anti-Overlap & Safe-Bounds Engine
- **Safe Content Clip (`#bs-content-clip`)**: Keeps layers cleanly inside the inner frame bounds so text never collides with animated borders.
- **Live Layout Health (`✓ Clean Layout` / `⚠ Overlap`)**: Measures exact SVG bounding boxes (`getBBox()`) to detect layer-to-layer and layer-to-frame collisions in real time.
- **1-Click `✨ Auto-Fix`**: Automatically resizes oversized widgets, clamps all elements inside safe margins, and separates overlapping layers cleanly.
- **Smart Placement & Guarded Drag (`🛡 Anti-Overlap`)**: Newly added layers land in open canvas space; dragging snaps to center guides and respects frame & neighbor clearance.
- **Proportional Resize Reflow**: Switching canvas dimensions (`850×170`, `850×220`, `600×220`, `480×480`, `1200×280`) automatically reflows layers inside the new frame.

---

## Quick Start

### Option 1 — Open Instantly (Zero Setup)
Download or clone this repository and double-click **`github-banner-studio.html`** in any modern browser. Everything runs 100% locally and offline.

### Option 2 — Local Dev Server (Auto-Rebuild on `src/` Edits)
Requires Node.js `>= 18` (zero `npm install` needed):

```bash
git clone https://github.com/kmaksuut/github-banner-studio.git
cd github-banner-studio
npm run dev
```

Open `http://127.0.0.1:4179/github-banner-studio.html`.

### Option 3 — Use Exported Banner in Your GitHub Profile
1. Click **Download SVG** (e.g. `github-banner.svg`).
2. Upload the file to your GitHub profile repository (`<username>/<username>`).
3. Paste into your `README.md`:

```html
<p align="center">
  <img src="./github-banner.svg" width="100%" alt="GitHub Profile Banner" />
</p>
```

---

## Modular & LLM-Friendly Repository Structure

End users get a single offline-ready `github-banner-studio.html`, while contributors and AI coding agents edit focused, small source modules under `src/` compiled by a zero-dependency Node script:

```text
github-banner-studio/
├── github-banner-studio.html      # Compiled standalone studio (generated via npm run build)
├── index.html                     # GitHub Pages entry redirect
├── AGENTS.md                      # AI agent guide, architecture & SVG invariants
├── CLAUDE.md                      # Claude Code entry rules
├── llms.txt / llms-full.txt       # Machine-readable LLM index & full technical spec
├── .cursorrules                   # Cursor AI rules
├── .github/
│   ├── copilot-instructions.md    # GitHub Copilot instructions
│   └── workflows/
│       ├── ci.yml                 # Automated build-sync, syntax & SVG XML checks
│       └── pages.yml              # GitHub Pages static deployment
├── docs/
│   ├── ARCHITECTURE.md            # Mermaid pipeline diagrams & filter/anti-overlap internals
│   └── CONTRIBUTING_FRAMES.md     # Recipes for adding Frame Models, Layer Types & Presets
├── schemas/
│   └── project.schema.json        # Formal JSON Schema for .studio.json files
├── examples/                      # Importable .studio.json example projects
├── assets/                        # Live animated pure-SVG hero & showcase banners
├── scripts/
│   ├── build.mjs                  # Zero-dep compiler: src/* -> github-banner-studio.html
│   ├── verify.mjs                 # Automated build-sync, DOM ID, syntax & SVG XML validator
│   ├── dev.mjs                    # Local dev server with file watcher
│   └── gen-examples.mjs           # Regenerates assets/*.svg & examples/*.studio.json
└── src/
    ├── styles/studio.css          # Theme tokens, 3-area desktop grid, sticky mobile layout
    ├── markup/body.html           # Semantic HTML workspace shell
    └── js/
        ├── 01-catalog.js          # Frame models, shapes, palettes, SVG & HTML snippets
        ├── 02-presets.js          # 11 curated zero-overlap starter presets
        ├── 03-state.js            # Persistence, Undo/Redo, safe-bounds, XHTML sanitizer
        ├── 04-frame-engine.js     # Frame paths, 8 patterns, 13 SVG frame engines, particles
        ├── 05-layer-renderer.js   # 10 layer renderers + master buildSvg() compiler
        ├── 06-layout-guard.js     # Anti-overlap detector, smart placement, Auto-Fix, reflow
        ├── 07-render-interaction.js # XML validator, drag/snap/guard, keyboard nudge, CRUD
        ├── 08-ui-inspector.js     # Dynamic inspector panels & property editors
        └── 09-app-boot.js         # Events, Raw Code Mode, import/export, ResizeObserver boot
```

### Development & Verification Commands

```bash
npm run build   # Compile src/* -> github-banner-studio.html
npm run check   # Verify build sync, JS syntax, DOM IDs, English UI & SVG XML across all presets/frames/shapes
npm run dev     # Start auto-rebuilding local server at http://127.0.0.1:4179
```

For AI agents and contributors looking to add new animated frames, layer types, or presets, start with [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), and [docs/CONTRIBUTING_FRAMES.md](./docs/CONTRIBUTING_FRAMES.md).

---

## License

[MIT](./LICENSE) © 2026 [kmaksuut](https://github.com/kmaksuut)
