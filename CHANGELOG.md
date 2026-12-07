# Changelog

All notable changes to **GitHub Banner Studio** are documented in this file.

## [1.0.0] — 2026-12-07

### Added
- **13 Pure-SVG Animated Frame Engines**:
  - Electric: `Plasma Arc`, `Tesla Dual-Arc`, `Voltage Surge`, `Cyber Neon`
  - Fire & Magma: `Inferno Fire` (seamless dual-crossfade rising flames), `Molten Magma`
  - Water & Frost: `Liquid Water`, `Cryo Frost`
  - Special & Sci-Fi: `Aurora Silk`, `Toxic Bio`, `Cosmic Void`, `RGB Glitch`, `Clean Frame`
- **7 Frame Shapes**: `Rounded`, `Chamfer`, `Cyber Notch`, `Pill`, `Double`, `Brackets`, `Frameless`
- **8 Background Patterns** (`Dot Grid`, `Tech Grid`, `Hexagonal Mesh`, `Diagonal Stripes`, `CRT Scanlines`, `Circuit Traces`, `Starfield`, `None`), solid/linear/radial/transparent fills, ambient spotlight glow, themed particles, and perimeter energy runner.
- **10 Modular Layer Types**: `Title Block` (auto-spaced inline/stacked), `Text`, `Badge`, `Rotating Ring`, `Dynamic Skill Bars`, `Auto-Wrapping Tag Chips`, `Clipped Terminal`, `Shape`, `Custom SVG` (with `.svg` upload & active frame filter option), and `Custom HTML + CSS` (`<foreignObject>` with automatic GitHub-safe XHTML conversion & live CSS variables).
- **Anti-Overlap & Safe-Bounds Engine**: Safe inner `<clipPath>`, live `getBBox()` overlap detection (`✓ Clean Layout` / `⚠ Overlap`), 1-click `✨ Auto-Fix`, smart open-spot layer placement, guarded drag-and-drop with center snap guides, and proportional reflow on canvas resize.
- **Raw Code Live Edit Mode & Global Injection**: Direct live SVG editing plus global `<defs>`, `<style>`, and raw background/foreground SVG injection.
- **Export & Sharing**: Responsive (`width="100%"`) or fixed SVG export, 2x PNG snapshot, `.studio.json` project save/import, GitHub README HTML/Markdown/`<picture>`/Data-URI snippets, 50-step Undo/Redo, and `localStorage` autosave.
- **Responsive Studio UI**: Desktop 3-area CSS Grid, dynamic `--header-h` `ResizeObserver`, and mobile sticky collapsible preview with zero horizontal overflow.
- **LLM-Friendly Repository Structure**: Modular `src/` layout compiled by zero-dependency `scripts/build.mjs`, automated `scripts/verify.mjs` test suite, `AGENTS.md`, `CLAUDE.md`, `llms.txt`, `llms-full.txt`, `.cursorrules`, Copilot instructions, JSON Schema, and GitHub Actions CI + Pages workflows.
