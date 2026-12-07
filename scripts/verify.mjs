#!/usr/bin/env node
/**
 * Zero-dependency automated verification suite for GitHub Banner Studio.
 * Validates:
 *   1. github-banner-studio.html matches src/ build output
 *   2. JavaScript syntax across all src/js/*.js modules
 *   3. All static DOM IDs referenced by scripts exist in src/markup/body.html
 *   4. All 11 presets, 13 frame models, and 7 frame shapes generate valid,
 *      script-free, duplicate-attribute-free pure SVG suitable for GitHub READMEs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { compileStandaloneHtml } from "./build.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

let failures = 0;
function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failures++;
}
function pass(msg) {
  console.log(`PASS: ${msg}`);
}

// 1. Build Sync Check
const expectedHtml = compileStandaloneHtml();
const builtPath = path.join(rootDir, "github-banner-studio.html");
if (!fs.existsSync(builtPath)) {
  fail("github-banner-studio.html missing. Run `npm run build`.");
} else {
  const actualHtml = fs.readFileSync(builtPath, "utf8").replace(/\r\n/g, "\n");
  if (actualHtml !== expectedHtml) {
    fail("github-banner-studio.html is out of sync with src/. Run `npm run build`.");
  } else {
    pass("Standalone github-banner-studio.html matches src/ build output.");
  }
}

// 2. JS Syntax Check
const jsDir = path.join(rootDir, "src/js");
const jsFiles = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js")).sort();
const combinedJs = jsFiles.map((f) => fs.readFileSync(path.join(jsDir, f), "utf8")).join("\n\n");
try {
  new Function(combinedJs);
  pass(`JavaScript syntax valid across ${jsFiles.length} modules.`);
} catch (err) {
  fail(`JavaScript syntax error: ${err.message}`);
}

// 3. Static DOM ID Cross-Check
const bodyHtml = fs.readFileSync(path.join(rootDir, "src/markup/body.html"), "utf8");
const definedIds = new Set([...bodyHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
// Dynamic IDs created at runtime inside renderLayerEditor or SVG overlay
const dynamicIds = new Set([
  "le_x", "le_y", "addBarRowBtn", "barRowsMount", "fitHtmlFullBtn",
  "bs-safe-box", "bs-collision-overlay", "bs-guide-v", "bs-guide-h", "bs-sel-box"
]);
const referencedIds = [...combinedJs.matchAll(/getElementById\("([^"]+)"\)/g)].map((m) => m[1]);
const missingIds = [...new Set(referencedIds)].filter((id) => !definedIds.has(id) && !dynamicIds.has(id));
if (missingIds.length > 0) {
  fail(`Missing DOM IDs in src/markup/body.html: ${missingIds.join(", ")}`);
} else {
  pass(`All ${new Set(referencedIds).size} DOM ID references resolved.`);
}

// 4. SVG Output Integrity Check across ALL Presets, Frame Models & Shapes
const coreModules = [
  "01-catalog.js",
  "02-presets.js",
  "03-state.js",
  "04-frame-engine.js",
  "05-layer-renderer.js"
];
const coreCode = coreModules.map((f) => fs.readFileSync(path.join(jsDir, f), "utf8")).join("\n\n");

// Lightweight headless mock for Node VM SVG compilation
const sandbox = {
  localStorage: { getItem: () => null, setItem: () => {} },
  document: {
    getElementById: () => ({ disabled: false }),
    implementation: {
      createHTMLDocument: () => ({
        createElement: (tag) => ({
          tagName: tag,
          attrs: {},
          setAttribute(k, v) { this.attrs[k] = v; },
          querySelectorAll: () => [],
          insertBefore() {},
          innerHTML: "",
          textContent: ""
        })
      })
    }
  },
  XMLSerializer: class {
    serializeToString(node) {
      return `<div xmlns="http://www.w3.org/1999/xhtml" style="${node.attrs.style || ""}">${node.innerHTML || ""}</div>`;
    }
  },
  Math, Number, String, Array, Object, Boolean, JSON, Set, parseInt, parseFloat, isNaN
};
vm.createContext(sandbox);
vm.runInContext(
  `${coreCode}\nthis.__api = { FRAME_MODELS, FRAME_SHAPES, PRESET_LIST, SVG_SNIPPETS, createPresetState, buildSvg, setState: (s) => { state = s; } };`,
  sandbox
);

const api = sandbox.__api;

function validateSvgString(label, svg) {
  if (!svg.startsWith("<svg ") || !svg.trimEnd().endsWith("</svg>")) {
    fail(`${label}: Missing root <svg>...</svg> wrapper.`);
    return;
  }
  if (!svg.includes('xmlns="http://www.w3.org/2000/svg"')) {
    fail(`${label}: Missing SVG xmlns declaration.`);
  }
  if (/<script\b/i.test(svg)) {
    fail(`${label}: Exported SVG must never contain <script> tags.`);
  }
  if (/\bNaN\b/.test(svg)) {
    fail(`${label}: Exported SVG contains NaN coordinates/attributes.`);
  }
  // Check every opening XML tag for duplicate attribute names (strict XML compliance)
  const tagRe = /<([A-Za-z_][\w:-]*)(\s+[^>]*?)?\/?>/g;
  let m;
  while ((m = tagRe.exec(svg)) !== null) {
    const attrPart = m[2];
    if (!attrPart) continue;
    const seen = new Set();
    const attrRe = /\s([A-Za-z_:][\w:.-]*)\s*=\s*(?:"[^"]*"|'[^']*')/g;
    let am;
    while ((am = attrRe.exec(attrPart)) !== null) {
      const name = am[1];
      if (seen.has(name)) {
        fail(`${label}: Duplicate XML attribute "${name}" on <${m[1]}>.`);
        return;
      }
      seen.add(name);
    }
  }
}

for (const preset of api.PRESET_LIST) {
  const st = api.createPresetState(preset.key);
  api.setState(st);
  const svg = api.buildSvg({ interactive: false });
  validateSvgString(`Preset[${preset.key}]`, svg);
}
pass(`All ${api.PRESET_LIST.length} presets generated valid, script-free SVG.`);

for (const model of api.FRAME_MODELS) {
  const st = api.createPresetState("rust-classic");
  st.frameModel = model.id;
  st.energyRunner = true;
  st.showParticles = true;
  api.setState(st);
  const svg = api.buildSvg({ interactive: false });
  validateSvgString(`FrameModel[${model.id}]`, svg);
}
pass(`All ${api.FRAME_MODELS.length} frame models generated valid SVG.`);

for (const shape of api.FRAME_SHAPES) {
  const st = api.createPresetState("rust-classic");
  st.frameShape = shape.id;
  api.setState(st);
  const svg = api.buildSvg({ interactive: false });
  validateSvgString(`FrameShape[${shape.id}]`, svg);
}
pass(`All ${api.FRAME_SHAPES.length} frame shapes generated valid SVG.`);

for (const [key, snippet] of Object.entries(api.SVG_SNIPPETS)) {
  const st = api.createPresetState("blank-freeform");
  st.layers = [
    { id: "snip_test", type: "custom-svg", name: snippet.label, visible: true, locked: false, allowOverlap: false, x: 100, y: 60, scale: 1, rotation: 0, opacity: 1, applyFrameFilter: false, svgCode: snippet.code }
  ];
  api.setState(st);
  const svg = api.buildSvg({ interactive: false });
  validateSvgString(`SvgSnippet[${key}]`, svg);
}
pass(`All ${Object.keys(api.SVG_SNIPPETS).length} quick SVG snippets generated valid SVG.`);

// 5. Validate all committed SVG assets under assets/
const assetsDir = path.join(rootDir, "assets");
if (fs.existsSync(assetsDir)) {
  const svgAssets = fs.readdirSync(assetsDir).filter((f) => f.endsWith(".svg")).sort();
  for (const file of svgAssets) {
    const content = fs.readFileSync(path.join(assetsDir, file), "utf8").trim();
    validateSvgString(`Asset[${file}]`, content);
  }
  pass(`All ${svgAssets.length} SVG assets in assets/ passed XML & security checks.`);
}

// 6. Pure English UI check (zero Turkish letters in src/ and built HTML)
const turkishRe = /[çğıöşüÇĞİÖŞÜ]/;
if (turkishRe.test(expectedHtml)) {
  fail("Non-English Turkish characters detected in github-banner-studio.html.");
} else {
  pass("Studio UI is 100% English.");
}

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log("\nAll verification checks passed.");
