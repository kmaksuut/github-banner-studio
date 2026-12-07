# CLAUDE.md — Claude Code Instructions for GitHub Banner Studio

Read [AGENTS.md](./AGENTS.md) and [llms.txt](./llms.txt) before making changes.

## Essential Rules

1. **Edit `src/`, not `github-banner-studio.html`**: `github-banner-studio.html` is compiled by `npm run build` (`scripts/build.mjs`). Never hand-edit the generated HTML file.
2. **Zero Dependencies**: Do not install npm packages or introduce Vite/Webpack/React. The entire app and its scripts run on pure browser APIs and built-in Node.js (`>=18`).
3. **GitHub SVG Compatibility**: Exported SVGs (`buildSvg({ interactive: false })`) must contain zero `<script>` tags, zero `NaN` values, zero duplicate XML attributes, and strict XHTML inside `<foreignObject>`.
4. **Always Verify Before Finishing**:
   ```bash
   npm run build
   npm run check
   ```
   If you changed CSS layout, frame filters, presets, or canvas drag behavior, also preview live with `npm run dev` (`http://127.0.0.1:4179/github-banner-studio.html`) and verify both desktop and mobile (`390px`) layouts.
