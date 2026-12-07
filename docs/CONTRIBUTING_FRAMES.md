# Extending GitHub Banner Studio (Frames, Layers & Presets)

This guide gives humans and AI agents exact, repeatable steps to extend the studio cleanly.

---

## 1. Adding a New Animated Frame Model

Every frame model must be **100% pure SVG** (SVG filters, SMIL `<animate>`, inline CSS `@keyframes`, gradients) — never `<script>`.

1. **Register the model in `src/js/01-catalog.js`** inside `FRAME_MODELS`:
   ```js
   {
     id: "nature-sakura",
     group: "special", // "electric" | "fire" | "water" | "special"
     icon: "🌸",
     name: "Sakura Wind",
     tag: "petals",
     grad: "linear-gradient(135deg,#f472b6,#fbcfe8)"
   }
   ```
2. **Implement its SVG engine in `src/js/04-frame-engine.js`** inside `buildFrameEngine()`:
   - Add an `else if (m === "nature-sakura")` branch.
   - Always apply `${fb}` (`filterUnits="userSpaceOnUse" x="-180" y="-180" width="${W + 360}" height="${H + 360}"`) to `<filter id="bs-fx-main" ...>` so glows never clip.
   - Include `${innerStroke}${doubleInner}` before your border `<path d="${d}" ... />` so all 7 frame shapes (`rounded`, `chamfer`, `cyber-notch`, `pill`, `double`, `brackets`) work automatically.
   - Use `pathLength="1000"` if animating `stroke-dasharray` / `stroke-dashoffset`.
3. **(Optional) Add matching ambient particles** in `buildParticles()` inside `src/js/04-frame-engine.js`.
4. **Build & Verify**:
   ```bash
   npm run build
   npm run check
   ```

---

## 2. Adding a New Layer Type

1. **Toolbar button**: Add `<button class="add-layer-btn" data-add-layer="my-type">` in `src/markup/body.html`.
2. **Default factory**: Add `else if (type === "my-type")` inside `addLayer()` in `src/js/07-render-interaction.js`, using `findSafePlacement(estW, estH, anchorMode)` so newly added layers avoid overlaps.
3. **SVG Renderer**: Add `else if (layer.type === "my-type")` inside `buildLayerMarkup()` in `src/js/05-layer-renderer.js`. Always escape dynamic text via `escapeXml()`.
4. **Property Inspector**: Add `else if (layer.type === "my-type")` inside `renderLayerEditor()` in `src/js/08-ui-inspector.js` using `data-lk="<propName>"` inputs.
5. **Schema**: Add `"my-type"` to `layers.items.properties.type.enum` in `schemas/project.schema.json`.
6. **Build & Verify**: Run `npm run build && npm run check`.

---

## 3. Adding a New Starter Preset

1. Add a branch in `createPresetState(presetKey)` and an entry in `PRESET_LIST` inside `src/js/02-presets.js`.
2. Ensure every layer sits comfortably inside `getSafeBounds()` with generous breathing room from the frame and zero overlaps with sibling layers.
3. Run `npm run build && npm run check`, then open `npm run dev` and confirm your preset displays both **`✓ Valid SVG`** and **`✓ Clean Layout`**.
