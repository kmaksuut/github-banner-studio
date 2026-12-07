/* =========================================================================
   BUILD DYNAMIC UI PANELS
========================================================================= */
function renderFrameCatalog() {
  const groups = {
    electric: document.getElementById("modelsElectric"),
    fire: document.getElementById("modelsFire"),
    water: document.getElementById("modelsWater"),
    special: document.getElementById("modelsSpecial")
  };
  Object.values(groups).forEach(el => (el.innerHTML = ""));

  FRAME_MODELS.forEach(m => {
    const btn = document.createElement("button");
    btn.className = `model-card${state.frameModel === m.id ? " active" : ""}`;
    btn.innerHTML = `
      <span class="model-swatch" style="background:${m.grad}">${m.icon}</span>
      <span class="model-meta">
        <span class="model-name">${m.name}</span>
        <span class="model-tag">${m.tag}</span>
      </span>`;
    btn.addEventListener("click", () => {
      state.frameModel = m.id;
      if (m.id === "fire-inferno" || m.id === "fire-magma") {
        if (!state.primaryColor.match(/#ff|#dc|#ea|#f9|#f7/i)) {
          state.primaryColor = "#FF4D00"; state.secondaryColor = "#DC2626"; state.accentColor = "#FDE047";
        }
      } else if (m.id === "water-wave" || m.id === "water-frost") {
        if (!state.primaryColor.match(/#06|#02|#38|#22|#60|#00f/i)) {
          state.primaryColor = m.id === "water-frost" ? "#38BDF8" : "#06B6D4";
          state.secondaryColor = "#0284C7"; state.accentColor = "#E0F2FE";
        }
      } else if (m.id === "toxic-plasma") {
        state.primaryColor = "#22C55E"; state.secondaryColor = "#CCFF00"; state.accentColor = "#ECFCCB";
      } else if (m.id === "aurora") {
        state.primaryColor = "#10B981"; state.secondaryColor = "#8B5CF6"; state.accentColor = "#22D3EE";
      } else if (m.id === "cosmic-void") {
        state.primaryColor = "#A855F7"; state.secondaryColor = "#EC4899"; state.accentColor = "#F5D0FE";
      } else if (m.id === "cyber-glitch") {
        state.primaryColor = "#FF006E"; state.secondaryColor = "#00F5FF"; state.accentColor = "#FFE600";
      }
      pushHistory();
      syncAllUI();
      render();
    });
    groups[m.group].appendChild(btn);
  });

  const shapeGrid = document.getElementById("frameShapeGrid");
  shapeGrid.innerHTML = "";
  FRAME_SHAPES.forEach(sh => {
    const b = document.createElement("button");
    b.className = `chip${state.frameShape === sh.id ? " active" : ""}`;
    b.textContent = sh.label;
    b.addEventListener("click", () => {
      state.frameShape = sh.id;
      pushHistory();
      renderFrameCatalog();
      render();
    });
    shapeGrid.appendChild(b);
  });

  const palRow = document.getElementById("paletteSwatches");
  palRow.innerHTML = "";
  QUICK_PALETTES.forEach(pal => {
    const b = document.createElement("button");
    b.className = "palette-dot";
    b.title = pal.name;
    b.style.background = `linear-gradient(135deg, ${pal.p}, ${pal.s})`;
    b.addEventListener("click", () => {
      state.primaryColor = pal.p;
      state.secondaryColor = pal.s;
      state.accentColor = pal.a;
      state.bgColor1 = pal.bg1;
      state.bgColor2 = pal.bg2;
      pushHistory();
      syncAllUI();
      render();
    });
    palRow.appendChild(b);
  });
}

function renderPresetsGallery() {
  const grid = document.getElementById("presetGrid");
  grid.innerHTML = "";
  PRESET_LIST.forEach(p => {
    const btn = document.createElement("button");
    btn.className = "preset-card";
    btn.innerHTML = `
      <div class="preset-thumb" style="background:${p.grad}">${p.icon}</div>
      <div class="preset-info">
        <h4>${p.title}</h4>
        <p>${p.desc}</p>
      </div>`;
    btn.addEventListener("click", () => {
      state = createPresetState(p.key);
      selectedLayerId = state.layers[0]?.id || null;
      rawCodeMode = false;
      document.getElementById("rawEditToggle").checked = false;
      applyRawModeUI();
      pushHistory();
      syncAllUI();
      render();
      showToast(`✨ Loaded ${p.title}`);
    });
    grid.appendChild(btn);
  });
}

function renderLayerList() {
  const list = document.getElementById("layerList");
  document.getElementById("layerCountLabel").textContent = `${state.layers.length}`;
  list.innerHTML = "";

  if (state.layers.length === 0) {
    list.innerHTML = `<div style="font-size:11.5px;color:var(--muted);text-align:center;padding:12px;">No layers yet. Add a layer above or insert custom HTML/SVG.</div>`;
    return;
  }

  [...state.layers].reverse().forEach(layer => {
    const row = document.createElement("div");
    row.dataset.lid = layer.id;
    row.className = `layer-item${layer.id === selectedLayerId ? " selected" : ""}${!layer.visible ? " hidden-layer" : ""}${lastCollisionSet.has(layer.id) ? " has-overlap" : ""}`;
    const badgeLabel = layer.type.replace("custom-", "");
    row.innerHTML = `
      <span class="layer-type-pill">${badgeLabel}</span>
      <span class="layer-name">${escapeXml(layer.name)}</span>
      <div class="layer-actions">
        <button class="layer-mini-btn" data-act="up" title="Bring Forward">↑</button>
        <button class="layer-mini-btn" data-act="down" title="Send Backward">↓</button>
        <button class="layer-mini-btn" data-act="vis" title="Show / Hide">${layer.visible ? "👁" : "⊘"}</button>
        <button class="layer-mini-btn" data-act="dup" title="Duplicate">⧉</button>
        <button class="layer-mini-btn" data-act="del" title="Delete" style="color:#ff7b72;">✕</button>
      </div>`;
    row.addEventListener("click", (e) => {
      const actBtn = e.target.closest("[data-act]");
      if (actBtn) {
        e.stopPropagation();
        const act = actBtn.dataset.act;
        if (act === "up") moveLayer(layer.id, +1);
        else if (act === "down") moveLayer(layer.id, -1);
        else if (act === "vis") { layer.visible = !layer.visible; pushHistory(); renderLayerList(); render(); }
        else if (act === "dup") duplicateLayer(layer.id);
        else if (act === "del") deleteLayer(layer.id);
        return;
      }
      selectedLayerId = layer.id;
      renderLayerList();
      renderLayerEditor();
      updateSelectionOverlay();
    });
    list.appendChild(row);
  });
}

function colorSelectOrPicker(label, key, value, allowTokens = true) {
  const isToken = ["theme", "secondary", "accent", "gradient", "none"].includes(value);
  const pickerVal = /^#[0-9a-fA-F]{6}$/.test(value) ? value : state.primaryColor;
  return `<div class="control">
    <div class="control-header"><span>${label}</span></div>
    <div class="color-row">
      <input type="color" data-lk="${key}" data-kind="color" value="${pickerVal}" />
      <input type="text" data-lk="${key}" value="${escapeXml(value)}" placeholder="#ffffff / theme" />
      ${allowTokens ? `<select data-lk="${key}" style="width:76px;flex-shrink:0;">
        <option value="${pickerVal}" ${!isToken ? "selected" : ""}>Hex</option>
        <option value="theme" ${value === "theme" ? "selected" : ""}>Theme</option>
        <option value="secondary" ${value === "secondary" ? "selected" : ""}>Sec</option>
        <option value="accent" ${value === "accent" ? "selected" : ""}>Core</option>
        <option value="gradient" ${value === "gradient" ? "selected" : ""}>Grad</option>
        <option value="none" ${value === "none" ? "selected" : ""}>None</option>
      </select>` : ""}
    </div>
  </div>`;
}

function renderLayerEditor() {
  const mount = document.getElementById("layerEditorMount");
  const titleEl = document.getElementById("layerEditorTitle");
  const layer = state.layers.find(l => l.id === selectedLayerId);

  if (!layer) {
    titleEl.textContent = "No Layer Selected";
    mount.innerHTML = `<div style="font-size:12px;color:var(--muted);line-height:1.5;">Click any layer in the list or directly on the canvas to edit it, or add a new layer (Title Block, Text, Custom SVG, Custom HTML, etc.) above.</div>`;
    return;
  }

  titleEl.textContent = `${layer.name} (${layer.type})`;

  let html = `
    <div class="row-2">
      <div class="control">
        <div class="control-header"><span>Layer Name</span></div>
        <input type="text" data-lk="name" value="${escapeXml(layer.name)}" />
      </div>
      <div class="control">
        <div class="control-header"><span>Opacity</span><span class="val">${Math.round((layer.opacity ?? 1) * 100)}%</span></div>
        <input type="range" data-lk="opacity" min="0" max="1" step="0.05" value="${layer.opacity ?? 1}" />
      </div>
    </div>
    <div class="row-3">
      <div class="control"><div class="control-header"><span>X</span></div><input type="number" id="le_x" data-lk="x" value="${Math.round(layer.x)}" /></div>
      <div class="control"><div class="control-header"><span>Y</span></div><input type="number" id="le_y" data-lk="y" value="${Math.round(layer.y)}" /></div>
      <div class="control" style="justify-content:flex-end;">
        <label class="toggle-row" style="height:31px;padding:0 6px;background:var(--bg-input);border:1px solid var(--border);border-radius:6px;">
          <span style="font-size:11px;">🔒 Lock</span>
          <input type="checkbox" data-lk="locked" ${layer.locked ? "checked" : ""} />
        </label>
      </div>
    </div>
    <div class="align-bar">
      <button class="sm" data-align="left" title="Align Left">⇤ L</button>
      <button class="sm" data-align="centerH" title="Center Horizontally">↔ C</button>
      <button class="sm" data-align="right" title="Align Right">R ⇥</button>
      <button class="sm" data-align="top" title="Align Top">⇡ T</button>
      <button class="sm" data-align="centerV" title="Center Vertically">↕ M</button>
      <button class="sm" data-align="bottom" title="Align Bottom">B ⇣</button>
    </div>
    <label class="toggle-row" style="font-size:11px;color:var(--muted);">
      <span>Allow Overlap (Background / Decorative Layer)</span>
      <input type="checkbox" data-lk="allowOverlap" ${layer.allowOverlap ? "checked" : ""} />
    </label>
  `;

  if (layer.type === "header") {
    html += `
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Layout</span></div>
          <select data-lk="layout">
            <option value="inline" ${layer.layout==="inline"?"selected":""}>Inline (Auto-Spaced)</option>
            <option value="stacked" ${layer.layout==="stacked"?"selected":""}>Stacked (2 Rows)</option>
          </select>
        </div>
        <div class="control"><div class="control-header"><span>Align</span></div>
          <select data-lk="align">
            <option value="left" ${layer.align==="left"?"selected":""}>Left</option>
            <option value="center" ${layer.align==="center"?"selected":""}>Center</option>
          </select>
        </div>
      </div>
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Badge</span></div><input type="text" data-lk="badgeText" value="${escapeXml(layer.badgeText)}" placeholder="#1 (optional)" /></div>
        <div class="control"><div class="control-header"><span>Main Title</span></div><input type="text" data-lk="titleText" value="${escapeXml(layer.titleText)}" /></div>
      </div>
      <div class="control"><div class="control-header"><span>Subtitle</span></div><input type="text" data-lk="subText" value="${escapeXml(layer.subText)}" placeholder="// PRIMARY (optional)" /></div>
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Title Px</span></div><input type="number" data-lk="titleSize" min="12" max="72" value="${layer.titleSize}" /></div>
        <div class="control"><div class="control-header"><span>Sub Px</span></div><input type="number" data-lk="subSize" min="9" max="36" step="0.5" value="${layer.subSize}" /></div>
        <div class="control" style="justify-content:flex-end;">
          <label class="toggle-row" style="height:31px;padding:0 6px;background:var(--bg-input);border:1px solid var(--border);border-radius:6px;">
            <span style="font-size:11px;">● Dot</span>
            <input type="checkbox" data-lk="showDot" ${layer.showDot ? "checked" : ""} />
          </label>
        </div>
      </div>
      ${colorSelectOrPicker("Title Color", "titleColor", layer.titleColor)}
      ${colorSelectOrPicker("Badge Fill", "badgeBg", layer.badgeBg)}
      ${colorSelectOrPicker("Subtitle Color", "subColor", layer.subColor)}
    `;
  }

  else if (layer.type === "text") {
    html += `
      <div class="control"><div class="control-header"><span>Text</span></div><input type="text" data-lk="text" value="${escapeXml(layer.text)}" /></div>
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Size</span></div><input type="number" data-lk="fontSize" min="8" max="120" value="${layer.fontSize}" /></div>
        <div class="control"><div class="control-header"><span>Weight</span></div>
          <select data-lk="fontWeight">${[400,500,600,700,800,900].map(w => `<option value="${w}" ${Number(layer.fontWeight)===w?"selected":""}>${w}</option>`).join("")}</select>
        </div>
        <div class="control"><div class="control-header"><span>Spacing</span></div><input type="number" data-lk="letterSpacing" step="0.5" value="${layer.letterSpacing}" /></div>
      </div>
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Font Family</span></div>
          <select data-lk="fontFamily">
            <option value="'JetBrains Mono', 'Fira Code', monospace" ${layer.fontFamily.includes("JetBrains")?"selected":""}>Monospace (Code)</option>
            <option value="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" ${layer.fontFamily.includes("Segoe")?"selected":""}>System Sans</option>
            <option value="'Impact', 'Arial Black', sans-serif" ${layer.fontFamily.includes("Impact")?"selected":""}>Display Bold</option>
            <option value="Georgia, 'Times New Roman', serif" ${layer.fontFamily.includes("Georgia")?"selected":""}>Editorial Serif</option>
          </select>
        </div>
        <div class="control"><div class="control-header"><span>Anchor</span></div>
          <select data-lk="anchor">
            <option value="start" ${layer.anchor==="start"?"selected":""}>Left (start)</option>
            <option value="middle" ${layer.anchor==="middle"?"selected":""}>Center (middle)</option>
            <option value="end" ${layer.anchor==="end"?"selected":""}>Right (end)</option>
          </select>
        </div>
      </div>
      ${colorSelectOrPicker("Text Color", "color", layer.color)}
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Text Glow</span><span class="val">${layer.glow}</span></div><input type="range" data-lk="glow" min="0" max="10" step="0.5" value="${layer.glow}" /></div>
        <div class="control"><div class="control-header"><span>Animation</span></div>
          <select data-lk="animation">
            <option value="none" ${layer.animation==="none"?"selected":""}>None</option>
            <option value="pulse" ${layer.animation==="pulse"?"selected":""}>Pulse</option>
            <option value="float" ${layer.animation==="float"?"selected":""}>Float</option>
            <option value="flicker" ${layer.animation==="flicker"?"selected":""}>Neon Flicker</option>
          </select>
        </div>
      </div>
      <div class="row-2">
        <label class="toggle-row"><span>Italic</span><input type="checkbox" data-lk="italic" ${layer.italic?"checked":""} /></label>
        <label class="toggle-row"><span>UPPERCASE</span><input type="checkbox" data-lk="uppercase" ${layer.uppercase?"checked":""} /></label>
      </div>
      <label class="toggle-row"><span>⚡ Apply Active Frame Filter to Text</span><input type="checkbox" data-lk="applyFrameFilter" ${layer.applyFrameFilter?"checked":""} /></label>
    `;
  }

  else if (layer.type === "badge") {
    html += `
      <div class="control"><div class="control-header"><span>Badge Text</span></div><input type="text" data-lk="text" value="${escapeXml(layer.text)}" /></div>
      <div class="row-3">
        <div class="control"><div class="control-header"><span>W (0=auto)</span></div><input type="number" data-lk="width" min="0" max="600" value="${layer.width}" /></div>
        <div class="control"><div class="control-header"><span>Height</span></div><input type="number" data-lk="height" min="16" max="80" value="${layer.height}" /></div>
        <div class="control"><div class="control-header"><span>Radius</span></div><input type="number" data-lk="radius" min="0" max="40" value="${layer.radius}" /></div>
      </div>
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Font Size</span></div><input type="number" data-lk="fontSize" min="8" max="40" value="${layer.fontSize}" /></div>
        <div class="control"><div class="control-header"><span>Border W</span></div><input type="number" data-lk="borderWidth" min="0" max="6" step="0.5" value="${layer.borderWidth}" /></div>
      </div>
      ${colorSelectOrPicker("Background", "bgColor", layer.bgColor)}
      ${colorSelectOrPicker("Text Color", "textColor", layer.textColor)}
      ${colorSelectOrPicker("Border Color", "borderColor", layer.borderColor)}
      <label class="toggle-row"><span>Pulsing Status Dot</span><input type="checkbox" data-lk="dot" ${layer.dot?"checked":""} /></label>
      ${layer.dot ? colorSelectOrPicker("Dot Color", "dotColor", layer.dotColor) : ""}
    `;
  }

  else if (layer.type === "ring") {
    html += `
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Center Text</span></div><input type="text" data-lk="text" value="${escapeXml(layer.text)}" /></div>
        <div class="control"><div class="control-header"><span>Sub Label</span></div><input type="text" data-lk="subText" value="${escapeXml(layer.subText || "")}" /></div>
      </div>
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Radius</span><span class="val">${layer.radius}</span></div><input type="range" data-lk="radius" min="18" max="90" value="${layer.radius}" /></div>
        <div class="control"><div class="control-header"><span>Spin Sec</span><span class="val">${layer.spinSpeed}s</span></div><input type="range" data-lk="spinSpeed" min="3" max="45" value="${layer.spinSpeed}" /></div>
      </div>
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Outer Ring</span></div>
          <select data-lk="outerStyle">${["dashed","solid","dotted","ticks","none"].map(s => `<option value="${s}" ${layer.outerStyle===s?"selected":""}>${s}</option>`).join("")}</select>
        </div>
        <div class="control"><div class="control-header"><span>Inner Ring</span></div>
          <select data-lk="innerStyle">${["segmented","dashed","solid","none"].map(s => `<option value="${s}" ${layer.innerStyle===s?"selected":""}>${s}</option>`).join("")}</select>
        </div>
      </div>
      ${colorSelectOrPicker("Ring Primary", "primaryColor", layer.primaryColor)}
      ${colorSelectOrPicker("Outer Color", "secondaryColor", layer.secondaryColor)}
      ${colorSelectOrPicker("Text Color", "textColor", layer.textColor)}
    `;
  }

  else if (layer.type === "bars") {
    html += `
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Bar W</span></div><input type="number" data-lk="barWidth" min="60" max="500" value="${layer.barWidth}" /></div>
        <div class="control"><div class="control-header"><span>Bar H</span></div><input type="number" data-lk="rowHeight" min="4" max="24" value="${layer.rowHeight}" /></div>
        <div class="control"><div class="control-header"><span>Row Gap</span></div><input type="number" data-lk="rowGap" min="14" max="54" value="${layer.rowGap}" /></div>
      </div>
      <div class="row-3">
        <label class="toggle-row" style="font-size:11px;"><span>01..</span><input type="checkbox" data-lk="showIndex" ${layer.showIndex?"checked":""} /></label>
        <label class="toggle-row" style="font-size:11px;"><span>%</span><input type="checkbox" data-lk="showPercent" ${layer.showPercent?"checked":""} /></label>
        <label class="toggle-row" style="font-size:11px;"><span>Pulse</span><input type="checkbox" data-lk="shimmer" ${layer.shimmer?"checked":""} /></label>
      </div>
      <div class="section-title" style="margin-top:4px;">
        <span>Bar Rows (${layer.items.length})</span>
        <button class="sm" id="addBarRowBtn">+ Row</button>
      </div>
      <div id="barRowsMount" style="display:flex;flex-direction:column;gap:7px;">
        ${layer.items.map((it, i) => `
          <div class="bar-row-card" data-bar-idx="${i}">
            <div class="row-auto">
              <input type="text" data-bar-field="label" value="${escapeXml(it.label)}" style="flex:1;" placeholder="Label" />
              <input type="text" data-bar-field="color" value="${escapeXml(it.color)}" style="width:82px;" placeholder="theme/#hex" />
              <label title="Highlight" style="display:flex;align-items:center;gap:3px;font-size:10px;color:var(--muted);">★<input type="checkbox" data-bar-field="highlight" ${it.highlight?"checked":""} /></label>
              <button class="sm danger" data-bar-del="${i}">✕</button>
            </div>
            <div class="row-auto">
              <input type="range" data-bar-field="percent" min="0" max="100" step="5" value="${it.percent}" style="flex:1;" />
              <span style="font-family:var(--mono);font-size:11px;width:36px;text-align:right;">${it.percent}%</span>
            </div>
          </div>`).join("")}
      </div>
    `;
  }

  else if (layer.type === "tags") {
    html += `
      <div class="control"><div class="control-header"><span>Items (comma separated, auto-wraps)</span></div><input type="text" data-lk="items" value="${escapeXml(layer.items)}" /></div>
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Style</span></div>
          <select data-lk="style">${["tinted","outline","solid","dark"].map(s => `<option value="${s}" ${layer.style===s?"selected":""}>${s}</option>`).join("")}</select>
        </div>
        <div class="control"><div class="control-header"><span>Height</span></div><input type="number" data-lk="height" min="16" max="44" value="${layer.height}" /></div>
        <div class="control"><div class="control-header"><span>Radius</span></div><input type="number" data-lk="radius" min="0" max="24" value="${layer.radius}" /></div>
      </div>
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Max W</span></div><input type="number" data-lk="maxWidth" min="0" max="1400" value="${layer.maxWidth || 0}" title="0 = auto-fit frame" /></div>
        <div class="control"><div class="control-header"><span>Gap</span></div><input type="number" data-lk="gap" min="2" max="28" value="${layer.gap}" /></div>
        <div class="control"><div class="control-header"><span>Font</span></div><input type="number" data-lk="fontSize" min="8" max="22" value="${layer.fontSize}" /></div>
      </div>
      ${colorSelectOrPicker("Tag Accent", "color", layer.color)}
      ${colorSelectOrPicker("Text Color", "textColor", layer.textColor)}
    `;
  }

  else if (layer.type === "terminal") {
    html += `
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Prompt</span></div><input type="text" data-lk="prompt" value="${escapeXml(layer.prompt)}" /></div>
        <div class="control" style="grid-column:span 2;"><div class="control-header"><span>Command</span></div><input type="text" data-lk="command" value="${escapeXml(layer.command)}" /></div>
      </div>
      <div class="control"><div class="control-header"><span>Output Line</span></div><input type="text" data-lk="output" value="${escapeXml(layer.output)}" /></div>
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Width</span></div><input type="number" data-lk="width" min="140" max="900" value="${layer.width}" /></div>
        <div class="control"><div class="control-header"><span>Height</span></div><input type="number" data-lk="height" min="28" max="180" value="${layer.height}" /></div>
        <div class="control"><div class="control-header"><span>Font</span></div><input type="number" data-lk="fontSize" min="9" max="20" step="0.5" value="${layer.fontSize}" /></div>
      </div>
      ${colorSelectOrPicker("Border", "borderColor", layer.borderColor)}
      ${colorSelectOrPicker("Prompt Color", "promptColor", layer.promptColor)}
      <div class="row-2">
        <label class="toggle-row"><span>Window Dots</span><input type="checkbox" data-lk="showDots" ${layer.showDots?"checked":""} /></label>
        <label class="toggle-row"><span>Blinking Cursor</span><input type="checkbox" data-lk="cursor" ${layer.cursor?"checked":""} /></label>
      </div>
    `;
  }

  else if (layer.type === "shape") {
    html += `
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Shape</span></div>
          <select data-lk="shapeType">${["rect","circle","line","pill-bar","glow-orb"].map(s => `<option value="${s}" ${layer.shapeType===s?"selected":""}>${s}</option>`).join("")}</select>
        </div>
        <div class="control"><div class="control-header"><span>Rotation°</span></div><input type="number" data-lk="rotation" value="${layer.rotation || 0}" /></div>
      </div>
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Width</span></div><input type="number" data-lk="width" value="${layer.width}" /></div>
        <div class="control"><div class="control-header"><span>Height</span></div><input type="number" data-lk="height" value="${layer.height}" /></div>
        <div class="control"><div class="control-header"><span>Radius</span></div><input type="number" data-lk="radius" value="${layer.radius}" /></div>
      </div>
      ${colorSelectOrPicker("Fill", "fill", layer.fill)}
      ${colorSelectOrPicker("Stroke", "stroke", layer.stroke)}
      <div class="row-3">
        <div class="control"><div class="control-header"><span>Fill Op</span></div><input type="number" data-lk="fillOpacity" min="0" max="1" step="0.05" value="${layer.fillOpacity ?? 1}" /></div>
        <div class="control"><div class="control-header"><span>Stroke W</span></div><input type="number" data-lk="strokeWidth" min="0" max="14" step="0.5" value="${layer.strokeWidth || 0}" /></div>
        <div class="control"><div class="control-header"><span>Blur</span></div><input type="number" data-lk="blur" min="0" max="40" value="${layer.blur || 0}" /></div>
      </div>
      <label class="toggle-row"><span>⚡ Apply Active Frame Filter</span><input type="checkbox" data-lk="applyFrameFilter" ${layer.applyFrameFilter?"checked":""} /></label>
    `;
  }

  else if (layer.type === "custom-svg") {
    html += `
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Scale</span><span class="val">${layer.scale}x</span></div><input type="range" data-lk="scale" min="0.2" max="4" step="0.05" value="${layer.scale}" /></div>
        <div class="control"><div class="control-header"><span>Rotate</span><span class="val">${layer.rotation || 0}°</span></div><input type="range" data-lk="rotation" min="-180" max="180" step="5" value="${layer.rotation || 0}" /></div>
      </div>
      <label class="toggle-row"><span>⚡ Apply Frame Filter (Electric / Fire / Water)</span><input type="checkbox" data-lk="applyFrameFilter" ${layer.applyFrameFilter?"checked":""} /></label>
      <div class="control">
        <div class="control-header"><span>Quick SVG Snippets</span></div>
        <div class="chip-grid">
          ${Object.entries(SVG_SNIPPETS).map(([k, v]) => `<button class="chip" data-svg-snip="${k}">${v.label}</button>`).join("")}
        </div>
      </div>
      <div class="control">
        <div class="control-header"><span>Raw SVG Markup (&lt;path&gt;, &lt;g&gt;, &lt;circle&gt;, ...)</span></div>
        <textarea rows="6" data-lk="svgCode" spellcheck="false">${escapeXml(layer.svgCode || "")}</textarea>
      </div>
    `;
  }

  else if (layer.type === "custom-html") {
    html += `
      <div class="info-banner" style="font-size:11px;">
        Embed pure HTML + CSS inside SVG via <code>&lt;foreignObject&gt;</code>. You can use <code>var(--frame-primary)</code>, <code>var(--frame-secondary)</code>, and <code>var(--frame-accent)</code> to auto-sync with your frame colors!
      </div>
      <div class="row-2">
        <div class="control"><div class="control-header"><span>Box Width</span></div><input type="number" data-lk="width" min="40" max="1600" value="${layer.width}" /></div>
        <div class="control"><div class="control-header"><span>Box Height</span></div><input type="number" data-lk="height" min="30" max="800" value="${layer.height}" /></div>
      </div>
      <div class="row-auto">
        <button class="sm" id="fitHtmlFullBtn">⤢ Fit Inside Frame</button>
        <label class="toggle-row" style="font-size:11px;">
          <input type="checkbox" data-lk="autoXhtml" ${layer.autoXhtml !== false ? "checked" : ""} />
          <span>Auto XHTML (GitHub Safe)</span>
        </label>
      </div>
      <div class="control">
        <div class="control-header"><span>HTML + CSS Starter Snippets</span></div>
        <div class="chip-grid">
          ${Object.entries(HTML_SNIPPETS).map(([k, v]) => `<button class="chip" data-html-snip="${k}">${v.label}</button>`).join("")}
        </div>
      </div>
      <div class="control">
        <div class="control-header"><span>HTML Code</span></div>
        <textarea rows="6" data-lk="html" spellcheck="false">${escapeXml(layer.html || "")}</textarea>
      </div>
      <div class="control">
        <div class="control-header"><span>Scoped CSS Code</span></div>
        <textarea rows="6" data-lk="css" spellcheck="false">${escapeXml(layer.css || "")}</textarea>
      </div>
    `;
  }

  mount.innerHTML = html;

  mount.querySelectorAll("[data-align]").forEach(btn => {
    btn.addEventListener("click", () => alignSelectedLayer(btn.dataset.align));
  });

  mount.querySelectorAll("[data-lk]").forEach(el => {
    const key = el.dataset.lk;
    const ev = (el.type === "checkbox" || el.tagName === "SELECT") ? "change" : "input";
    el.addEventListener(ev, () => {
      let val;
      if (el.type === "checkbox") val = el.checked;
      else if (el.type === "number" || el.type === "range") {
        val = parseFloat(el.value);
        if (Number.isNaN(val)) return;
      } else {
        val = el.value;
      }
      layer[key] = val;

      if (el.type === "range") {
        const valSpan = el.closest(".control")?.querySelector(".val");
        if (valSpan) {
          if (key === "opacity") valSpan.textContent = `${Math.round(val * 100)}%`;
          else if (key === "scale") valSpan.textContent = `${val}x`;
          else if (key === "rotation") valSpan.textContent = `${val}°`;
          else if (key === "spinSpeed") valSpan.textContent = `${val}s`;
          else valSpan.textContent = String(val);
        }
      }

      if (el.dataset.kind === "color" || el.tagName === "SELECT") {
        mount.querySelectorAll(`[data-lk="${key}"]`).forEach(other => {
          if (other === el) return;
          if (other.type === "color" && /^#[0-9a-fA-F]{6}$/.test(val)) other.value = val;
          else if (other.type === "text") other.value = val;
          else if (other.tagName === "SELECT") other.value = ["theme","secondary","accent","gradient","none"].includes(val) ? val : other.options[0].value;
        });
      }

      if (key === "name") renderLayerList();
      if (key === "dot" || key === "shapeType") renderLayerEditor();
      render();
    });
    el.addEventListener("change", () => pushHistory());
  });

  if (layer.type === "bars") {
    document.getElementById("addBarRowBtn")?.addEventListener("click", () => {
      layer.items.push({ label: "NEW", percent: 70, color: "#38bdf8", highlight: false });
      pushHistory();
      renderLayerEditor();
      render();
    });
    mount.querySelectorAll("[data-bar-idx]").forEach(card => {
      const idx = Number(card.dataset.barIdx);
      card.querySelectorAll("[data-bar-field]").forEach(inp => {
        const f = inp.dataset.barField;
        const ev = inp.type === "checkbox" ? "change" : "input";
        inp.addEventListener(ev, () => {
          layer.items[idx][f] = inp.type === "checkbox" ? inp.checked : (inp.type === "range" ? Number(inp.value) : inp.value);
          if (f === "percent") inp.nextElementSibling.textContent = `${inp.value}%`;
          render();
        });
        inp.addEventListener("change", () => pushHistory());
      });
    });
    mount.querySelectorAll("[data-bar-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        layer.items.splice(Number(btn.dataset.barDel), 1);
        pushHistory();
        renderLayerEditor();
        render();
      });
    });
  }

  mount.querySelectorAll("[data-svg-snip]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sn = SVG_SNIPPETS[btn.dataset.svgSnip];
      if (!sn) return;
      layer.svgCode = sn.code;
      pushHistory();
      renderLayerEditor();
      render();
    });
  });

  mount.querySelectorAll("[data-html-snip]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sn = HTML_SNIPPETS[btn.dataset.htmlSnip];
      if (!sn) return;
      layer.html = sn.html;
      layer.css = sn.css;
      pushHistory();
      renderLayerEditor();
      render();
    });
  });

  document.getElementById("fitHtmlFullBtn")?.addEventListener("click", () => {
    const lim = getSafeBounds(true);
    layer.x = lim.x;
    layer.y = lim.y;
    layer.width = lim.w;
    layer.height = lim.h;
    pushHistory();
    renderLayerEditor();
    render();
  });
}

/* =========================================================================
   SYNC GLOBAL INPUTS
========================================================================= */
function syncAllUI() {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

  setVal("fileNameInput", state.fileName || "github-banner.svg");

  setVal("primaryColor", state.primaryColor); setVal("primaryColorHex", state.primaryColor);
  setVal("secondaryColor", state.secondaryColor); setVal("secondaryColorHex", state.secondaryColor);
  setVal("accentColor", state.accentColor); setVal("accentColorHex", state.accentColor);
  setVal("arcScale", state.arcScale); setTxt("valArcScale", state.arcScale);
  setVal("arcFreq", state.arcFreq); setTxt("valArcFreq", Number(state.arcFreq).toFixed(3));
  setVal("arcSpeed", state.arcSpeed); setTxt("valArcSpeed", `${state.arcSpeed}s`);
  setVal("arcGlow", state.arcGlow); setTxt("valArcGlow", state.arcGlow);
  setVal("strokeWidth", state.strokeWidth); setTxt("valStrokeWidth", `${state.strokeWidth}px`);
  setVal("cornerRadius", state.cornerRadius); setTxt("valCornerRadius", `${state.cornerRadius}px`);
  setVal("framePad", state.framePad); setTxt("valFramePad", `${state.framePad}px`);
  setChk("showInnerStroke", state.showInnerStroke);
  setChk("showParticles", state.showParticles);
  setVal("particleCount", state.particleCount); setTxt("valParticleCount", state.particleCount);
  document.getElementById("particleDensityWrap").style.display = state.showParticles ? "flex" : "none";
  setChk("energyRunner", state.energyRunner);

  setVal("svgWidth", state.svgWidth);
  setVal("svgHeight", state.svgHeight);
  setChk("responsiveSvg", state.responsiveSvg);
  setChk("clipContentToFrame", state.clipContentToFrame !== false);
  setVal("bgType", state.bgType);
  setVal("bgColor1", state.bgColor1); setVal("bgColor1Hex", state.bgColor1);
  setVal("bgColor2", state.bgColor2); setVal("bgColor2Hex", state.bgColor2);
  setVal("bgAngle", state.bgAngle); setTxt("valBgAngle", `${state.bgAngle}°`);
  setVal("bgOpacity", state.bgOpacity); setTxt("valBgOpacity", `${Math.round(state.bgOpacity * 100)}%`);
  document.getElementById("bgColor2Wrap").style.opacity = (state.bgType === "linear" || state.bgType === "radial") ? "1" : "0.4";
  document.getElementById("bgAngleWrap").style.opacity = state.bgType === "linear" ? "1" : "0.4";
  setChk("showAmbientGlow", state.showAmbientGlow);
  setVal("bgPattern", state.bgPattern);
  setVal("patternColor", state.patternColor); setVal("patternColorHex", state.patternColor);
  setVal("patternOpacity", state.patternOpacity); setTxt("valPatternOpacity", Number(state.patternOpacity).toFixed(2));
  setVal("patternScale", state.patternScale); setTxt("valPatternScale", `${state.patternScale}px`);

  setVal("globalCustomDefs", state.globalCustomDefs || "");
  setVal("globalCustomCss", state.globalCustomCss || "");
  setVal("globalSvgBack", state.globalSvgBack || "");
  setVal("globalSvgFront", state.globalSvgFront || "");

  document.documentElement.style.setProperty("--accent", state.primaryColor);

  renderFrameCatalog();
  renderPresetsGallery();
  renderLayerList();
  renderLayerEditor();
}
