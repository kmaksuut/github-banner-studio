#!/usr/bin/env node
/**
 * Generates dogfooded assets/hero-banner.svg, live animated README showcase SVGs
 * (assets/showcase-*.svg), and importable example .studio.json projects directly
 * from the studio's own pure-SVG engine.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const jsDir = path.join(rootDir, "src/js");

const coreModules = [
  "01-catalog.js",
  "02-presets.js",
  "03-state.js",
  "04-frame-engine.js",
  "05-layer-renderer.js"
];
const coreCode = coreModules.map((f) => fs.readFileSync(path.join(jsDir, f), "utf8")).join("\n\n");

// Lightweight XHTML-accurate serializer mock for Node generation of <foreignObject> SVGs
const sandbox = {
  localStorage: { getItem: () => null, setItem: () => {} },
  document: {
    getElementById: () => ({ disabled: false }),
    implementation: {
      createHTMLDocument: () => ({
        createElement: (tag) => ({
          tagName: tag,
          attrs: {},
          children: [],
          firstChild: null,
          setAttribute(k, v) { this.attrs[k] = v; },
          querySelectorAll: () => [],
          insertBefore(node) { this.children.unshift(node); },
          innerHTML: "",
          textContent: ""
        })
      })
    }
  },
  XMLSerializer: class {
    serializeToString(node) {
      const attrs = Object.entries(node.attrs || {})
        .map(([k, v]) => ` ${k}="${String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`)
        .join("");
      const styleChildren = (node.children || [])
        .filter((c) => c.tagName === "style")
        .map((c) => `<style><![CDATA[\n${c.textContent || ""}\n]]></style>`)
        .join("\n");
      return `<div${attrs}>${styleChildren}${node.innerHTML || ""}</div>`;
    }
  },
  Math, Number, String, Array, Object, Boolean, JSON, Set, parseInt, parseFloat, isNaN
};

vm.createContext(sandbox);
vm.runInContext(
  `${coreCode}\nthis.__api = { createPresetState, buildSvg, setState: (s) => { state = s; } };`,
  sandbox
);
const api = sandbox.__api;

function writeSvg(relPath, bannerState) {
  api.setState(bannerState);
  // Emit explicit intrinsic width/height alongside viewBox so <img src="...svg" width="100%" />
  // scales responsively across Chrome, Safari, Firefox, and GitHub Camo without collapsing.
  const svg = api.buildSvg({ interactive: false, forcePixelSize: true }) + "\n";
  fs.writeFileSync(path.join(rootDir, relPath), svg, "utf8");
  const kb = (Buffer.byteLength(svg, "utf8") / 1024).toFixed(1);
  console.log(`Generated ${relPath} (${kb} KB)`);
}

// 1. Hero Banner (Top of README)
const heroState = {
  ...api.createPresetState("tesla-overdrive"),
  fileName: "hero-banner.svg",
  svgWidth: 900,
  svgHeight: 196,
  frameModel: "electric-tesla",
  frameShape: "cyber-notch",
  primaryColor: "#F74C00",
  secondaryColor: "#38BDF8",
  accentColor: "#FFF3CC",
  arcScale: 15,
  arcFreq: 0.028,
  arcSpeed: 3.6,
  arcGlow: 5.5,
  strokeWidth: 2.6,
  framePad: 24,
  particleCount: 16,
  energyRunner: true,
  bgType: "linear",
  bgColor1: "#080c14",
  bgColor2: "#131826",
  bgPattern: "circuit",
  patternColor: "#1e2c42",
  patternOpacity: 0.55,
  layers: [
    {
      id: "h_ring", type: "ring", name: "SVG+ Ring", visible: true, locked: false, allowOverlap: false,
      x: 102, y: 98, radius: 38, text: "SVG", subText: "STUDIO",
      primaryColor: "theme", secondaryColor: "#38bdf8", textColor: "#f0f6fc", bgFill: "#080c14",
      outerStyle: "dashed", innerStyle: "segmented", spinSpeed: 18, glow: 0.14, opacity: 1
    },
    {
      id: "h_head", type: "header", name: "Hero Header", visible: true, locked: false, allowOverlap: false,
      x: 170, y: 80, layout: "inline", align: "left",
      badgeText: "v1.0", titleText: "GITHUB BANNER STUDIO", subText: "// ZERO-DEP", showDot: true,
      titleSize: 26, subSize: 12, badgeBg: "theme", badgeTextColor: "#080c14",
      titleColor: "gradient", subColor: "#94a3b8", dotColor: "secondary",
      fontFamily: "'JetBrains Mono', monospace", opacity: 1
    },
    {
      id: "h_tags", type: "tags", name: "Feature Tags", visible: true, locked: false, allowOverlap: false,
      x: 170, y: 112,
      items: "13 Animated Frames, Electric · Fire · Water, Custom HTML & SVG, Anti-Overlap Guard, 100% Pure SVG",
      gap: 8, rowGap: 6, maxWidth: 680, padX: 10, height: 24, radius: 6, fontSize: 10.5,
      style: "tinted", color: "#38bdf8", textColor: "#e0f2fe", opacity: 1
    }
  ]
};
writeSvg("assets/hero-banner.svg", heroState);

// 2. Live Animated Showcase Banners for README (Best-of-the-Best Selection)
writeSvg("assets/showcase-fire.svg", api.createPresetState("fire-inferno"));
writeSvg("assets/showcase-electric.svg", api.createPresetState("tesla-overdrive"));
writeSvg("assets/showcase-water.svg", api.createPresetState("water-ocean"));
writeSvg("assets/showcase-aurora.svg", api.createPresetState("aurora-hero"));
writeSvg("assets/showcase-html-card.svg", api.createPresetState("html-showcase"));

// 3. Example Importable .studio.json Files
fs.writeFileSync(
  path.join(rootDir, "examples/rust-electric.studio.json"),
  JSON.stringify(api.createPresetState("rust-classic"), null, 2) + "\n",
  "utf8"
);
fs.writeFileSync(
  path.join(rootDir, "examples/inferno-forge.studio.json"),
  JSON.stringify(api.createPresetState("fire-inferno"), null, 2) + "\n",
  "utf8"
);
fs.writeFileSync(
  path.join(rootDir, "examples/custom-html-card.studio.json"),
  JSON.stringify(api.createPresetState("html-showcase"), null, 2) + "\n",
  "utf8"
);

console.log("Generated 3 example .studio.json files.");
