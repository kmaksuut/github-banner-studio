# Architecture — GitHub Banner Studio

This document explains how **GitHub Banner Studio** compiles modular source files into a single offline-ready HTML studio, generates GitHub-safe animated SVGs, and enforces overlap-free layouts.

## 1. Zero-Dependency Build Pipeline

```mermaid
flowchart LR
    CSS["src/styles/studio.css"] --> BUILD["scripts/build.mjs"]
    HTML["src/markup/body.html"] --> BUILD
    JS["src/js/01..09-*.js"] --> BUILD
    BUILD --> OUT["github-banner-studio.html (Standalone)"]
    OUT --> VERIFY["scripts/verify.mjs"]
    VERIFY --> CI["GitHub Actions CI"]
```

- **Why modular `src/` + single-file output?**
  - End users can download or open `github-banner-studio.html` directly from disk or GitHub Pages with **zero installs**.
  - Contributors and AI coding agents edit focused, small source modules (`170–660` lines each) instead of navigating one monolithic file.
  - `scripts/verify.mjs` guarantees `github-banner-studio.html` never drifts from `src/`.

## 2. SVG Compilation Pipeline (`buildSvg`)

```mermaid
flowchart TD
    STATE["state (Frame + Canvas + Layers)"] --> GEOM["getFramePaths()"]
    STATE --> PAT["buildPatternDef()"]
    GEOM --> FX["buildFrameEngine() (13 SVG Filter Engines)"]
    GEOM --> PART["buildParticles() (Seeded Perimeter Particles)"]
    STATE --> LAYERS["buildLayerMarkup() (10 Layer Types)"]
    LAYERS --> CLIP["Safe Content Clip (#bs-content-clip)"]
    PAT --> SVG["Master <svg> Document"]
    CLIP --> SVG
    FX --> SVG
    PART --> SVG
    SVG --> XML["validateSvgXml() (DOMParser)"]
    SVG --> EXPORT["Clean Export SVG (interactive: false)"]
    SVG --> PREVIEW["Live Studio Preview (interactive: true)"]
```

### Key Technical Techniques

- **Seamless Upward Fire (`fire-inferno`)**: SVG `<feOffset>` animations normally jump when wrapping from `170` back to `0`. `fire-inferno` solves this using two phase-shifted turbulence filters (`begin="0s"` and `begin="-T/2"`) paired with half-period CSS opacity crossfades (`bsCrossfade`), producing continuously rising flames with zero pop or reverse sweep.
- **Shape-Agnostic Perimeter Beams**: All frame borders are emitted as `<path d="..." pathLength="1000" />`. Traveling neon beams, cosmic arcs, and energy runners animate `stroke-dashoffset` from `1000` to `0`, working identically on rounded rects, chamfers, cyber-notches, pills, and corner brackets at any width or height.
- **GitHub-Safe `<foreignObject>` HTML/CSS**: `htmlToSafeXhtml()` parses user HTML5 in an inert `DOMImplementation` document, strips `<script>`, `<iframe>`, `<object>`, `<embed>`, inline `on*` handlers, and `javascript:` URLs, injects `--frame-primary`, `--frame-secondary`, `--frame-accent`, and `--card-bg` CSS variables onto the root `<div xmlns="http://www.w3.org/1999/xhtml">`, and serializes strict XHTML via `XMLSerializer`.

## 3. Anti-Overlap & Safe-Bounds Engine (`06-layout-guard.js`)

```mermaid
flowchart LR
    MOUNT["Preview SVG Mounted"] --> BBOX["measureVisibleLayers() via getBBox()"]
    BBOX --> CHECK["evaluateLayoutHealth()"]
    CHECK --> FRAME_CHK["Layer vs Safe Inner Bounds"]
    CHECK --> PAIR_CHK["Pairwise AABB Overlap Check"]
    FRAME_CHK --> UI["#layoutStatusPill + Amber Preview Boxes"]
    PAIR_CHK --> UI
    UI -->|"User clicks Auto-Fix"| FIX["autoFixOverlaps() (Resize + Clamp + MTV Separation)"]
```

- **Safe Content Clip**: By default (`clipContentToFrame: true`), all content layers sit inside `<g clip-path="url(#bs-content-clip)">` inset from the animated border stroke so text/widgets never bleed over Electric, Fire, or Water effects.
- **Smart Placement (`findSafePlacement`)**: Scans the safe inner grid whenever a new layer is added, scoring candidate rectangles by overlap area and vertical balance so new widgets land in open canvas space.
- **Guarded Drag (`guardOverlap`)**: Converts pointer coordinates via `svg.getScreenCTM().inverse()` (accurate across every responsive zoom level), snaps to canvas centers, clamps inside safe bounds, and resists sliding over neighboring layers.
- **Proportional Reflow (`reflowOnCanvasResize`)**: Remaps layer coordinates, HTML box dimensions, terminal widths, bar widths, and tag wrap limits whenever banner dimensions change.
