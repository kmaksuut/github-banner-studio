/* =========================================================================
   EVENT WIRING
========================================================================= */
function bindGlobalRange(id, key, fmt) {
  const el = document.getElementById(id);
  el.addEventListener("input", () => {
    const v = parseFloat(el.value);
    if (Number.isNaN(v)) return;
    state[key] = v;
    if (fmt) fmt(state[key]);
    render();
  });
  el.addEventListener("change", () => pushHistory());
}

function bindGlobalColor(pickerId, hexId, key) {
  const p = document.getElementById(pickerId);
  const h = document.getElementById(hexId);
  p.addEventListener("input", () => {
    state[key] = p.value;
    h.value = p.value;
    if (key === "primaryColor") document.documentElement.style.setProperty("--accent", p.value);
    render();
  });
  p.addEventListener("change", () => pushHistory());
  h.addEventListener("input", () => {
    if (/^#[0-9a-fA-F]{6}$/.test(h.value)) {
      state[key] = h.value;
      p.value = h.value;
      if (key === "primaryColor") document.documentElement.style.setProperty("--accent", h.value);
      render();
    }
  });
  h.addEventListener("change", () => pushHistory());
}

function bindGlobalCheck(id, key, after) {
  const el = document.getElementById(id);
  el.addEventListener("change", () => {
    state[key] = el.checked;
    if (after) after();
    pushHistory();
    render();
  });
}

bindGlobalColor("primaryColor", "primaryColorHex", "primaryColor");
bindGlobalColor("secondaryColor", "secondaryColorHex", "secondaryColor");
bindGlobalColor("accentColor", "accentColorHex", "accentColor");
bindGlobalColor("bgColor1", "bgColor1Hex", "bgColor1");
bindGlobalColor("bgColor2", "bgColor2Hex", "bgColor2");
bindGlobalColor("patternColor", "patternColorHex", "patternColor");

bindGlobalRange("arcScale", "arcScale", v => (document.getElementById("valArcScale").textContent = v));
bindGlobalRange("arcFreq", "arcFreq", v => (document.getElementById("valArcFreq").textContent = Number(v).toFixed(3)));
bindGlobalRange("arcSpeed", "arcSpeed", v => (document.getElementById("valArcSpeed").textContent = `${v}s`));
bindGlobalRange("arcGlow", "arcGlow", v => (document.getElementById("valArcGlow").textContent = v));
bindGlobalRange("strokeWidth", "strokeWidth", v => (document.getElementById("valStrokeWidth").textContent = `${v}px`));
bindGlobalRange("cornerRadius", "cornerRadius", v => (document.getElementById("valCornerRadius").textContent = `${v}px`));
bindGlobalRange("framePad", "framePad", v => (document.getElementById("valFramePad").textContent = `${v}px`));
bindGlobalRange("particleCount", "particleCount", v => (document.getElementById("valParticleCount").textContent = v));
bindGlobalRange("bgAngle", "bgAngle", v => (document.getElementById("valBgAngle").textContent = `${v}°`));
bindGlobalRange("bgOpacity", "bgOpacity", v => (document.getElementById("valBgOpacity").textContent = `${Math.round(v * 100)}%`));
bindGlobalRange("patternOpacity", "patternOpacity", v => (document.getElementById("valPatternOpacity").textContent = Number(v).toFixed(2)));
bindGlobalRange("patternScale", "patternScale", v => (document.getElementById("valPatternScale").textContent = `${v}px`));

// Canvas Width/Height with Smart Proportional Reflow
document.getElementById("svgWidth").addEventListener("change", (e) => {
  const nextW = Math.max(260, Math.min(1600, parseInt(e.target.value, 10) || 850));
  reflowOnCanvasResize(state.svgWidth, state.svgHeight, nextW, state.svgHeight);
  state.svgWidth = nextW;
  pushHistory();
  syncAllUI();
  render();
});

document.getElementById("svgHeight").addEventListener("change", (e) => {
  const nextH = Math.max(90, Math.min(800, parseInt(e.target.value, 10) || 176));
  reflowOnCanvasResize(state.svgWidth, state.svgHeight, state.svgWidth, nextH);
  state.svgHeight = nextH;
  pushHistory();
  syncAllUI();
  render();
});

bindGlobalCheck("showInnerStroke", "showInnerStroke");
bindGlobalCheck("showParticles", "showParticles", () => {
  document.getElementById("particleDensityWrap").style.display = state.showParticles ? "flex" : "none";
});
bindGlobalCheck("energyRunner", "energyRunner");
bindGlobalCheck("responsiveSvg", "responsiveSvg");
bindGlobalCheck("clipContentToFrame", "clipContentToFrame");
bindGlobalCheck("showAmbientGlow", "showAmbientGlow");

document.getElementById("bgType").addEventListener("change", (e) => {
  state.bgType = e.target.value;
  pushHistory();
  syncAllUI();
  render();
});

document.getElementById("bgPattern").addEventListener("change", (e) => {
  state.bgPattern = e.target.value;
  pushHistory();
  render();
});

document.getElementById("fileNameInput").addEventListener("input", (e) => {
  state.fileName = e.target.value;
  updateMarkdownSnippets();
  saveStateToStorage();
});

["globalCustomDefs", "globalCustomCss", "globalSvgBack", "globalSvgFront"].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => { state[id] = el.value; render(); });
  el.addEventListener("change", () => pushHistory());
});

// Size presets with proportional reflow
document.querySelectorAll("[data-size]").forEach(btn => {
  btn.addEventListener("click", () => {
    const [w, h] = btn.dataset.size.split("x").map(Number);
    reflowOnCanvasResize(state.svgWidth, state.svgHeight, w, h);
    state.svgWidth = w;
    state.svgHeight = h;
    pushHistory();
    syncAllUI();
    render();
  });
});

// Inspector Tabs
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => switchInspectorTab(btn.dataset.tab));
});

// Add / Clear / Auto-Fix Layer buttons
document.querySelectorAll("[data-add-layer]").forEach(btn => {
  btn.addEventListener("click", () => addLayer(btn.dataset.addLayer));
});
document.getElementById("clearLayersBtn").addEventListener("click", () => {
  if (state.layers.length === 0) return;
  state.layers = [];
  selectedLayerId = null;
  pushHistory();
  renderLayerList();
  renderLayerEditor();
  render();
  showToast("Cleared all layers (Ctrl+Z to undo)");
});
document.getElementById("tidyLayersBtn").addEventListener("click", autoFixOverlaps);
document.getElementById("quickFixLayoutBtn").addEventListener("click", autoFixOverlaps);

// Export Tabs
document.querySelectorAll("[data-etab]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-etab]").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".export-pane").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`epane-${btn.dataset.etab}`).classList.add("active");
  });
});

// Preview Controls
document.querySelectorAll("[data-bg]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-bg]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const shell = document.getElementById("canvasShell");
    shell.classList.remove("dimmed", "light", "checker");
    if (btn.dataset.bg !== "dark") shell.classList.add(btn.dataset.bg);
  });
});

document.querySelectorAll("[data-vp]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-vp]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const vp = document.getElementById("viewportFrame");
    vp.classList.remove("vp-github", "vp-tablet", "vp-mobile");
    if (btn.dataset.vp !== "auto") vp.classList.add(`vp-${btn.dataset.vp}`);
  });
});

document.getElementById("dragModeBtn").addEventListener("click", (e) => {
  dragMode = !dragMode;
  e.currentTarget.classList.toggle("active", dragMode);
  render();
});

document.getElementById("guardOverlapBtn").addEventListener("click", (e) => {
  guardOverlap = !guardOverlap;
  e.currentTarget.classList.toggle("active", guardOverlap);
  showToast(guardOverlap ? "🛡 Anti-Overlap Guard ON" : "Free Overlap Mode ON");
});

document.getElementById("safeBoxBtn").addEventListener("click", (e) => {
  showSafeBox = !showSafeBox;
  e.currentTarget.classList.toggle("active", showSafeBox);
  const box = document.querySelector("#svgPreviewMount #bs-safe-box");
  if (box) box.setAttribute("opacity", showSafeBox ? "0.65" : "0");
});

document.getElementById("pauseAnimBtn").addEventListener("click", (e) => {
  previewPaused = !previewPaused;
  e.currentTarget.classList.toggle("active", previewPaused);
  e.currentTarget.textContent = previewPaused ? "▶ Play" : "⏸ Pause";
  const mount = document.getElementById("svgPreviewMount");
  mount.classList.toggle("paused-preview", previewPaused);
  const svg = mount.querySelector("svg");
  if (svg) {
    if (previewPaused) svg.pauseAnimations?.();
    else svg.unpauseAnimations?.();
  }
});

document.getElementById("collapsePreviewBtn").addEventListener("click", (e) => {
  const card = document.getElementById("previewCard");
  const collapsed = card.classList.toggle("collapsed");
  e.currentTarget.textContent = collapsed ? "▸" : "▾";
});

// Raw Code Live Mode
function applyRawModeUI() {
  const out = document.getElementById("svgCodeOutput");
  const notice = document.getElementById("rawModeNotice");
  out.readOnly = !rawCodeMode;
  out.classList.toggle("raw-editing", rawCodeMode);
  notice.style.display = rawCodeMode ? "block" : "none";
}

document.getElementById("rawEditToggle").addEventListener("change", (e) => {
  rawCodeMode = e.target.checked;
  if (rawCodeMode) rawSvgBuffer = buildSvg({ interactive: false });
  applyRawModeUI();
  render();
});

document.getElementById("svgCodeOutput").addEventListener("input", (e) => {
  if (!rawCodeMode) return;
  rawSvgBuffer = e.target.value;
  render();
});

document.getElementById("syncFromStudioBtn").addEventListener("click", () => {
  rawSvgBuffer = buildSvg({ interactive: false });
  document.getElementById("svgCodeOutput").value = rawSvgBuffer;
  render();
  showToast("↻ Regenerated from Studio");
});

// SVG File Upload
let svgUploadTarget = "layer";
document.getElementById("uploadSvgLayerBtn").addEventListener("click", () => {
  svgUploadTarget = "layer";
  document.getElementById("svgFileInput").click();
});
document.getElementById("importRawSvgBtn").addEventListener("click", () => {
  svgUploadTarget = "raw";
  document.getElementById("svgFileInput").click();
});

document.getElementById("svgFileInput").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || "").trim();
    if (svgUploadTarget === "raw") {
      rawCodeMode = true;
      document.getElementById("rawEditToggle").checked = true;
      rawSvgBuffer = text;
      applyRawModeUI();
      render();
      showToast(`📂 Loaded ${file.name}`);
    } else {
      const doc = new DOMParser().parseFromString(text, "image/svg+xml");
      const root = doc.querySelector("svg");
      const inner = root ? root.innerHTML.trim() : text;
      addLayer("custom-svg", { name: file.name.replace(/\.svg$/i, ""), svgCode: inner });
    }
    e.target.value = "";
  };
  reader.readAsText(file);
});

// Header Actions
document.getElementById("undoBtn").addEventListener("click", undo);
document.getElementById("redoBtn").addEventListener("click", redo);

document.getElementById("resetBtn").addEventListener("click", () => {
  state = createPresetState("rust-classic");
  selectedLayerId = state.layers[0]?.id || null;
  rawCodeMode = false;
  document.getElementById("rawEditToggle").checked = false;
  applyRawModeUI();
  pushHistory();
  syncAllUI();
  render();
  showToast("Reset to default preset");
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  const code = document.getElementById("svgCodeOutput").value;
  await navigator.clipboard.writeText(code);
  showToast("SVG Code Copied ✓");
});

document.querySelectorAll("[data-copy-target]").forEach(btn => {
  btn.addEventListener("click", async () => {
    const text = document.getElementById(btn.dataset.copyTarget)?.textContent || "";
    await navigator.clipboard.writeText(text);
    showToast("README Snippet Copied ✓");
  });
});

document.getElementById("copyDataUriBtn").addEventListener("click", async () => {
  const uri = document.getElementById("mdSnippetDataUri")?.textContent || "";
  await navigator.clipboard.writeText(uri);
  showToast("Data-URI Copied ✓");
});

document.getElementById("downloadSvgBtn").addEventListener("click", () => {
  const code = document.getElementById("svgCodeOutput").value;
  let fn = (state.fileName || "github-banner.svg").trim() || "github-banner.svg";
  if (!fn.toLowerCase().endsWith(".svg")) fn += ".svg";
  const blob = new Blob([code], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fn;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`⬇ Downloaded ${fn}`);
});

document.getElementById("downloadPngBtn").addEventListener("click", () => {
  const svgStr = rawCodeMode ? rawSvgBuffer : buildSvg({ interactive: false, forcePixelSize: true });
  const W = Number(state.svgWidth) || 850;
  const H = Number(state.svgHeight) || 176;
  const scale = 2;
  const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = W * scale;
    c.height = H * scale;
    const ctx = c.getContext("2d");
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, W, H);
    URL.revokeObjectURL(url);
    try {
      c.toBlob(pngBlob => {
        if (!pngBlob) return;
        const pu = URL.createObjectURL(pngBlob);
        const a = document.createElement("a");
        a.href = pu;
        a.download = (state.fileName || "github-banner.svg").replace(/\.svg$/i, "") + ".png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(pu);
        showToast("⬇ Downloaded PNG (2x)");
      }, "image/png");
    } catch (_) {
      showToast("⚠ Browser security blocks PNG export for foreignObject HTML layers; export .SVG instead.");
    }
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    showToast("⚠ PNG export failed — export .SVG instead.");
  };
  img.src = url;
});

// JSON Project Save / Import
document.getElementById("exportJsonBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = (state.fileName || "banner").replace(/\.svg$/i, "") + ".studio.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("💾 Project JSON Saved");
});

document.getElementById("importJsonBtn").addEventListener("click", () => {
  document.getElementById("jsonFileInput").click();
});

document.getElementById("jsonFileInput").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || !Array.isArray(parsed.layers)) throw new Error("Invalid project file");
      state = parsed;
      selectedLayerId = state.layers[0]?.id || null;
      rawCodeMode = false;
      document.getElementById("rawEditToggle").checked = false;
      applyRawModeUI();
      pushHistory();
      syncAllUI();
      render();
      showToast("📂 Project Loaded ✓");
    } catch (_) {
      showToast("⚠ Invalid JSON file");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
});

let toastTimer;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2000);
}

/* =========================================================================
   BOOT & DYNAMIC HEADER HEIGHT OBSERVER
========================================================================= */
const topbarEl = document.querySelector(".topbar");
function syncHeaderHeight() {
  if (!topbarEl) return;
  const h = Math.ceil(topbarEl.getBoundingClientRect().height);
  document.documentElement.style.setProperty("--header-h", `${h}px`);
}
if (window.ResizeObserver && topbarEl) {
  new ResizeObserver(syncHeaderHeight).observe(topbarEl);
}
window.addEventListener("resize", syncHeaderHeight);
syncHeaderHeight();

syncAllUI();
pushHistory();
render();
