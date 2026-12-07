#!/usr/bin/env node
/**
 * Zero-dependency build script for GitHub Banner Studio.
 * Compiles modular source files from `src/` into the standalone single-file
 * `github-banner-studio.html` that opens offline in any modern browser.
 *
 * Usage:
 *   node scripts/build.mjs          # Build github-banner-studio.html
 *   node scripts/build.mjs --check  # Fail if github-banner-studio.html is out of sync with src/
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outPath = path.join(rootDir, "github-banner-studio.html");

export function compileStandaloneHtml() {
  const css = fs.readFileSync(path.join(rootDir, "src/styles/studio.css"), "utf8").replace(/\r\n/g, "\n").trimEnd();
  const body = fs.readFileSync(path.join(rootDir, "src/markup/body.html"), "utf8").replace(/\r\n/g, "\n").trimEnd();

  const jsDir = path.join(rootDir, "src/js");
  const jsFiles = fs
    .readdirSync(jsDir)
    .filter((f) => f.endsWith(".js"))
    .sort();

  const combinedJs = jsFiles
    .map((file) => {
      const content = fs.readFileSync(path.join(jsDir, file), "utf8").replace(/\r\n/g, "\n").trimEnd();
      return `// --- [src/js/${file}] ---\n${content}`;
    })
    .join("\n\n");

  const indent = (text, spaces) => {
    const pad = " ".repeat(spaces);
    return text
      .split("\n")
      .map((line) => (line.length ? pad + line : ""))
      .join("\n");
  };

  return `<!DOCTYPE html>
<!--
  GENERATED FILE — DO NOT EDIT DIRECTLY WHEN CONTRIBUTING!
  Edit modular sources in src/styles/, src/markup/, and src/js/, then run:
    npm run build
  Standalone single-file distribution of GitHub Banner Studio (MIT License).
  Repository: https://github.com/kmaksuut/github-banner-studio
-->
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GitHub Banner Studio — Electric, Fire, Water &amp; Free HTML/SVG Editor</title>
  <meta name="description" content="Zero-dependency visual studio for animated pure-SVG GitHub profile banners with 13 Electric, Fire, Water, Frost &amp; Aurora frames, drag-and-drop layers, custom HTML/CSS (&lt;foreignObject&gt;), and anti-overlap protection." />
  <meta name="keywords" content="github profile banner, github readme banner, animated svg generator, electric border svg, fire border svg, water border svg, foreignobject html svg, github profile readme" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="GitHub Banner Studio — Animated Pure-SVG Banner Designer" />
  <meta property="og:description" content="Create animated Electric, Fire, Water, Frost, Aurora &amp; Custom HTML/SVG GitHub profile banners directly in your browser. 100% pure SVG, zero dependencies." />
  <meta property="og:url" content="https://kmaksuut.github.io/github-banner-studio/" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="GitHub Banner Studio" />
  <meta name="twitter:description" content="Zero-dependency visual studio for animated pure-SVG GitHub profile banners (Electric, Fire, Water, Aurora &amp; Custom HTML/SVG)." />
  <link rel="canonical" href="https://kmaksuut.github.io/github-banner-studio/" />
  <style>
${indent(css, 4)}
  </style>
</head>
<body>
${indent(body, 2)}

  <script>
${indent(combinedJs, 4)}
  </script>
</body>
</html>
`;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const checkOnly = process.argv.includes("--check");
  const generated = compileStandaloneHtml();

  if (checkOnly) {
    if (!fs.existsSync(outPath)) {
      console.error("FAIL: github-banner-studio.html does not exist. Run `npm run build`.");
      process.exit(1);
    }
    const existing = fs.readFileSync(outPath, "utf8").replace(/\r\n/g, "\n");
    if (existing !== generated) {
      console.error("FAIL: github-banner-studio.html is out of sync with src/. Run `npm run build`.");
      process.exit(1);
    }
    console.log("OK: github-banner-studio.html is in sync with src/.");
  } else {
    fs.writeFileSync(outPath, generated, "utf8");
    const kb = (Buffer.byteLength(generated, "utf8") / 1024).toFixed(1);
    console.log(`Built github-banner-studio.html (${kb} KB)`);
  }
}
