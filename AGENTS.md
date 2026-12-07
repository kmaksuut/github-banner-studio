# AGENTS.md — AI Agent & Contributor Guide for GitHub Banner Studio

Welcome to **GitHub Banner Studio** (`github-banner-studio`). This repository is a **zero-dependency** visual studio for authoring responsive, pure-SVG animated GitHub profile banners (Electric, Fire, Water, Frost, Aurora, Cosmic, Glitch, Minimal) with modular drag-and-drop layers, custom HTML/CSS (`<foreignObject>`), custom raw SVG, and a real-time anti-overlap engine.

## Source-of-Truth Rule (CRITICAL)

- **NEVER edit `github-banner-studio.html` directly.** It is a compiled standalone single-file distribution generated from `src/` so end users can open it offline without any bundler or `npm install`.
- **ALWAYS edit modular source files under `src/`**, then run:
  ```bash
  npm run build
  npm run check
  ```
- CI enforces byte-for-byte sync between `src/` and `github-banner-studio.html`.

## Repository Map

| Path | Role |
|---|---|
| `src/styles/studio.css` | CSS theme tokens (`color-scheme: dark`), 3-area responsive desktop/mobile layout grid, inspector & preview styling |
| `src/markup/body.html` | Semantic HTML shell (Topbar, Inspector tabs, Live Preview card, Export/Code/Markdown tabs) |
| `src/js/01-catalog.js` | Static catalogs: `FRAME_MODELS` (13), `FRAME_SHAPES` (7), `QUICK_PALETTES` (10), `SVG_SNIPPETS`, `HTML_SNIPPETS` |
| `src/js/02-presets.js` | `createPresetState(key)` and `PRESET_LIST` (11 zero-overlap curated starter templates) |
| `src/js/03-state.js` | Runtime state (`STORAGE_KEY`), `localStorage` autosave, Undo/Redo history, color helpers, `getSafeBounds()`, `htmlToSafeXhtml()` |
| `src/js/04-frame-engine.js` | Frame geometry (`getFramePaths`), 8 background patterns (`buildPatternDef`), 13 pure-SVG frame engines (`buildFrameEngine`), ambient particles (`buildParticles`) |
| `src/js/05-layer-renderer.js` | 10 layer renderers (`buildLayerMarkup`) and master SVG compiler (`buildSvg`) |
| `src/js/06-layout-guard.js` | Real-time `getBBox()` overlap detector (`evaluateLayoutHealth`), smart open-spot placement (`findSafePlacement`), 1-click `autoFixOverlaps()`, proportional `reflowOnCanvasResize()` |
| `src/js/07-render-interaction.js` | XML validator, README/Data-URI snippet generator, `render()`, pointer drag/snap/anti-overlap clamping, keyboard nudge, Layer CRUD |
| `src/js/08-ui-inspector.js` | Dynamic DOM builders for Frame catalog, Presets gallery, Layer stack, per-layer property editors, and `syncAllUI()` |
| `src/js/09-app-boot.js` | Event listeners, Raw Code Mode, `.svg`/`.json` import & export, 2x PNG snapshot, dynamic `--header-h` `ResizeObserver`, and boot |
| `scripts/build.mjs` | Zero-dependency compiler stitching `src/*` → `github-banner-studio.html` (`--check` verifies sync) |
| `scripts/verify.mjs` | Zero-dependency test suite verifying build sync, JS syntax, DOM ID integrity, pure-English UI, and strict SVG XML output across all presets, frame models, and shapes |
| `scripts/dev.mjs` | Local dev server (`http://127.0.0.1:4179/github-banner-studio.html`) with live rebuild on `src/` edits |
| `scripts/gen-examples.mjs` | Regenerates `assets/hero-banner.svg` and `examples/*.studio.json` from the studio engine |
| `schemas/project.schema.json` | Formal JSON Schema for `.studio.json` project files |
| `docs/ARCHITECTURE.md` | System architecture diagrams and SVG pipeline explanation |
| `docs/CONTRIBUTING_FRAMES.md` | Step-by-step guide for adding new Frame Models, Layer Types, or Presets |
| `llms.txt` & `llms-full.txt` | Machine-readable index and full technical spec for LLMs |

## Mandatory GitHub SVG & Security Invariants

GitHub embeds README SVGs inside `<img>` elements (proxied via Camo). Every change MUST preserve these invariants:

1. **Zero `<script>` in Exported SVG**: Exported SVGs must use ONLY declarative SVG, SMIL (`<animate>`), SVG filters (`<feTurbulence>`, `<feDisplacementMap>`, `<feGaussianBlur>`, etc.), and inline CSS `@keyframes`. Never emit `<script>` or `on*` event handlers inside `buildSvg()`.
2. **Strict XML Well-Formedness**: Standalone `.svg` files are parsed as strict XML.
   - Never emit duplicate attributes on the same SVG element (e.g., two `stroke-width` attributes).
   - Escape all user-entered text/attributes with `escapeXml()`.
   - Every `<foreignObject>` HTML layer MUST carry `xmlns="http://www.w3.org/1999/xhtml"` on its root wrapper and serialize valid XHTML via `htmlToSafeXhtml()` (stripping `<script>`, `<iframe>`, `<object>`, `<embed>`, `on*`, and `javascript:` URLs).
3. **Unclipped Filter Bounds & Shape-Agnostic Runners**:
   - Every `<filter>` on frame borders MUST specify wide `filterUnits="userSpaceOnUse" x="-180" y="-180" width="${W + 360}" height="${H + 360}"` to prevent glow/displacement clipping.
   - Perimeter animated beams MUST use `pathLength="1000"` so `stroke-dasharray` / `stroke-dashoffset` work seamlessly at any banner dimension and frame shape.
4. **Clean Separation of Preview Overlay vs Exported SVG**:
   - `buildSvg({ interactive: false })` MUST output clean production SVG with zero studio attributes (`data-layer-id`, `bs-studio-layer`, `#bs-studio-overlay`).
   - `buildSvg({ interactive: true })` is strictly for live canvas editing, selection outlines, safe-box guides, and collision boxes.
5. **Anti-Overlap & Zero-NaN Discipline**:
   - All numeric inputs MUST guard `if (Number.isNaN(val)) return;` before updating `state` or `layer`.
   - New presets MUST pass both `✓ Valid SVG` and `✓ Clean Layout` (zero layer-to-layer or layer-to-frame overlaps).
   - Keep `clipContentToFrame` enabled by default so internal content never bleeds over the animated frame stroke.
6. **Zero Dependencies & 100% English UI**:
   - Do not add npm dependencies or bundler toolchains. Keep `package.json` dependency-free and all UI strings strictly in English.

## Common Workflows

- **Add a new Frame Model**:
  1. Register metadata in `FRAME_MODELS` inside `src/js/01-catalog.js`.
  2. Implement the pure-SVG `<filter>` + border `<path>` branch in `buildFrameEngine()` inside `src/js/04-frame-engine.js` (and optional matching particles in `buildParticles()`).
  3. Run `npm run build && npm run check`.
- **Add a new Layer Type**:
  1. Add button in `src/markup/body.html` (`data-add-layer="<type>"`).
  2. Add default factory in `addLayer()` (`src/js/07-render-interaction.js`) using `findSafePlacement()`.
  3. Implement SVG renderer branch in `buildLayerMarkup()` (`src/js/05-layer-renderer.js`).
  4. Implement property inspector controls in `renderLayerEditor()` (`src/js/08-ui-inspector.js`).
  5. Document its schema in `schemas/project.schema.json`.
  6. Run `npm run build && npm run check`.
- **Add a new Preset**:
  1. Add state builder branch in `createPresetState()` and gallery entry in `PRESET_LIST` inside `src/js/02-presets.js`.
  2. Run `npm run build && npm run check` and confirm `✓ Clean Layout` in the browser (`npm run dev`).

## Verification Commands

```bash
npm run build   # Compile src/ -> github-banner-studio.html
npm run check   # Verify build sync + JS syntax + DOM IDs + all presets/frames/shapes SVG XML
npm run dev     # Start local auto-rebuilding preview server on http://127.0.0.1:4179
```
