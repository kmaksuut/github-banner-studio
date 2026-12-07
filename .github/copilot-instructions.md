# GitHub Copilot Instructions — GitHub Banner Studio

This is a zero-dependency visual studio that compiles modular source files in `src/` into a single offline-capable `github-banner-studio.html` file.

## Key Guidelines

1. Edit modular sources under `src/styles/studio.css`, `src/markup/body.html`, and `src/js/01-*.js` through `src/js/09-*.js` — never edit `github-banner-studio.html` directly.
2. Run `npm run build && npm run check` after any edit.
3. Exported SVGs are intended for GitHub `README.md` (`<img>` tags):
   - No `<script>` tags or inline JS handlers in exported SVG.
   - Strict XML: escape text with `escapeXml()`, avoid duplicate XML attributes, and serialize `<foreignObject>` HTML via `htmlToSafeXhtml()`.
   - Use `filterUnits="userSpaceOnUse"` with generous padding (`-180` / `+360`) on border SVG filters.
   - Use `pathLength="1000"` for animated `stroke-dashoffset` perimeter beams.
4. Guard all numeric form inputs against `NaN` before mutating `state` or `layer`.
5. Keep all UI copy strictly in English and maintain responsive behavior across desktop, tablet, and mobile (`390px`) viewports.

See `AGENTS.md`, `llms.txt`, and `docs/CONTRIBUTING_FRAMES.md` for detailed guides.
