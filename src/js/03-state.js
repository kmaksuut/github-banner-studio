/* =========================================================================
   RUNTIME APP STATE
========================================================================= */
const STORAGE_KEY = "github_banner_studio_v3_state";
let state = loadSavedState() || createPresetState("rust-classic");
let selectedLayerId = state.layers[0]?.id || null;
let dragMode = true;
let guardOverlap = true;
let showSafeBox = false;
let previewPaused = false;
let rawCodeMode = false;
let rawSvgBuffer = "";
let historyStack = [];
let historyIndex = -1;
let lastMeasuredBoxes = {};
let lastCollisionSet = new Set();

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.layers) && parsed.frameModel) {
      if (typeof parsed.clipContentToFrame !== "boolean") parsed.clipContentToFrame = true;
      return parsed;
    }
  } catch (_) {}
  return null;
}

function saveStateToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function pushHistory() {
  const snap = JSON.stringify(state);
  if (historyIndex >= 0 && historyStack[historyIndex] === snap) return;
  historyStack = historyStack.slice(0, historyIndex + 1);
  historyStack.push(snap);
  if (historyStack.length > 50) historyStack.shift();
  historyIndex = historyStack.length - 1;
  updateHistoryButtons();
  saveStateToStorage();
}

function updateHistoryButtons() {
  document.getElementById("undoBtn").disabled = historyIndex <= 0;
  document.getElementById("redoBtn").disabled = historyIndex >= historyStack.length - 1;
}

function undo() {
  if (historyIndex <= 0) return;
  historyIndex--;
  state = JSON.parse(historyStack[historyIndex]);
  if (!state.layers.some(l => l.id === selectedLayerId)) selectedLayerId = state.layers[0]?.id || null;
  syncAllUI();
  render();
  updateHistoryButtons();
  saveStateToStorage();
}

function redo() {
  if (historyIndex >= historyStack.length - 1) return;
  historyIndex++;
  state = JSON.parse(historyStack[historyIndex]);
  if (!state.layers.some(l => l.id === selectedLayerId)) selectedLayerId = state.layers[0]?.id || null;
  syncAllUI();
  render();
  updateHistoryButtons();
  saveStateToStorage();
}

/* =========================================================================
   COLOR, SAFE BOUNDS & XML UTILITIES
========================================================================= */
function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hexToRgb(hex) {
  const c = String(hex || "").replace("#", "");
  if (c.length !== 6) return { r: 247, g: 76, b: 0 };
  const n = parseInt(c, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function darkenHex(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const dr = Math.max(0, Math.round(r * (1 - amt)));
  const dg = Math.max(0, Math.round(g * (1 - amt)));
  const db = Math.max(0, Math.round(b * (1 - amt)));
  return "#" + [dr, dg, db].map(v => v.toString(16).padStart(2, "0")).join("");
}

function resolveColorToken(val) {
  if (val === "theme") return state.primaryColor;
  if (val === "secondary") return state.secondaryColor;
  if (val === "accent") return state.accentColor;
  if (val === "gradient") return "url(#bs-frame-grad)";
  return val || state.primaryColor;
}

function getSafeBounds(forHtmlBox = false) {
  const W = Math.max(260, Number(state.svgWidth) || 850);
  const H = Math.max(90, Number(state.svgHeight) || 176);
  const pad = Math.min(Math.floor(Math.min(W, H) / 4), Math.max(0, Number(state.framePad) || 22));
  const sw = Number(state.strokeWidth) || 2.4;

  if (state.frameShape === "none") {
    const m = 12;
    return { x: m, y: m, w: W - m * 2, h: H - m * 2, right: W - m, bottom: H - m };
  }

  if (forHtmlBox) {
    const m = Math.ceil(pad + Math.max(3, sw));
    return { x: m, y: m, w: Math.max(80, W - m * 2), h: Math.max(40, H - m * 2), right: W - m, bottom: H - m };
  }

  const inset = Math.ceil(pad + Math.max(10, sw * 2 + 5));
  const shapeExtraX = state.frameShape === "pill"
    ? Math.round(H * 0.14)
    : (state.frameShape === "double" ? 10 : (state.frameShape === "chamfer" ? 6 : 2));
  const x = Math.min(Math.floor(W * 0.25), inset + shapeExtraX);
  const y = Math.min(Math.floor(H * 0.25), inset + (state.frameShape === "double" ? 6 : 0));
  const w = Math.max(80, W - x * 2);
  const h = Math.max(40, H - y * 2);
  return { x, y, w, h, right: x + w, bottom: y + h };
}

function htmlToSafeXhtml(htmlStr, cssStr, autoXhtml) {
  const safeCss = String(cssStr || "").replace(/<\/style/gi, "<\\/style");
  const rootStyle = `width:100%;height:100%;box-sizing:border-box;overflow:hidden;--frame-primary:${state.primaryColor};--frame-secondary:${state.secondaryColor};--frame-accent:${state.accentColor};--card-bg:${state.bgColor1};`;

  if (!autoXhtml) {
    const styleBlock = safeCss.trim() ? `<style><![CDATA[\n${safeCss}\n]]></style>\n` : "";
    return `<div xmlns="http://www.w3.org/1999/xhtml" style="${rootStyle}">\n${styleBlock}${htmlStr || ""}\n</div>`;
  }

  const doc = document.implementation.createHTMLDocument("x");
  const wrap = doc.createElement("div");
  wrap.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  wrap.setAttribute("style", rootStyle);
  wrap.innerHTML = String(htmlStr || "");
  wrap.querySelectorAll("script, iframe, object, embed").forEach(el => el.remove());
  wrap.querySelectorAll("*").forEach(el => {
    [...el.attributes].forEach(attr => {
      if (/^on/i.test(attr.name) || (/^href$/i.test(attr.name) && /^\s*javascript:/i.test(attr.value))) {
        el.removeAttribute(attr.name);
      }
    });
  });
  if (safeCss.trim()) {
    const st = doc.createElement("style");
    st.textContent = safeCss;
    wrap.insertBefore(st, wrap.firstChild);
  }
  let serialized = new XMLSerializer().serializeToString(wrap);
  serialized = serialized.replace(/(<\w+\b[^>]*?)\s+xmlns="http:\/\/www\.w3\.org\/1999\/xhtml"/g, (m, prefix, offset) => {
    return offset === 0 ? m : prefix;
  });
  return serialized;
}

function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
