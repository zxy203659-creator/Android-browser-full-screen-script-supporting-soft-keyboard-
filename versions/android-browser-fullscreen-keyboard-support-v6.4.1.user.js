// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      6.4.1
// @description  Lift the chat panel above the Android keyboard without moving only its input.
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// @license      Unlicense
// ==/UserScript==

(function () {
  "use strict";

  if (window.top !== window.self || !document.documentElement) return;

  const STORAGE_KEY = "tm-fullscreen-chat-fit-settings";
  const DEFAULT_SIZE = 46;
  const DEFAULT_OPACITY = 0.94;
  const MIN_KEYBOARD_HEIGHT = 100;
  const LONG_PRESS_MS = 500;
  const EDGE_GAP = 8;
  const CHAT_FRAME_GAP = 12;
  const CHAT_EDITOR_MIN_POSITION = 0.55;
  const KEYBOARD_LERP = 0.35;
  const html = document.documentElement;
  const viewport = window.visualViewport;
  const virtualKeyboard = navigator.virtualKeyboard;
  const root = document.createElement("div");
  root.id = "tm-fullscreen-chat-fit";
  root.style.cssText = "all:initial;position:fixed;z-index:2147483647;";

  const shadow = root.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      #toggle {
        display: grid;
        place-items: center;
        width: 46px;
        height: 46px;
        border: 0;
        border-radius: 50%;
        padding: 0;
        background: #202124ef;
        color: #fff;
        box-shadow: 0 3px 12px #0005;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        cursor: grab;
      }
      #toggle:active { cursor: grabbing; }
      #toggle svg {
        width: 22px;
        height: 22px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      #toggle .label { display: none; font: 12px/1 system-ui, sans-serif; white-space: nowrap; }
      #toggle.text-mode svg { display: none; }
      #toggle.text-mode .label { display: block; }
      #panel {
        display: none;
        position: fixed;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 280px;
        max-width: calc(100vw - 32px);
        max-height: calc(100vh - 32px);
        overflow: auto;
        box-sizing: border-box;
        padding: 14px;
        border: 1px solid #ffffff24;
        border-radius: 14px;
        background: #202124f2;
        color: #fff;
        box-shadow: 0 8px 30px #0008;
        font: 13px/1.5 system-ui, sans-serif;
        z-index: 1;
      }
      #panel.open { display: block; }
      #panel .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; font-weight: 600; }
      #panel .row { display: flex; align-items: center; gap: 8px; margin: 10px 0; }
      #panel .row > span:first-child { flex: 0 0 58px; }
      #panel .val { flex: 0 0 42px; text-align: right; font-variant-numeric: tabular-nums; }
      #panel input[type="range"] { flex: 1; min-width: 0; accent-color: #7aa2ff; }
      #panel input[type="radio"], #panel input[type="checkbox"] { accent-color: #7aa2ff; }
      #panel .modes { display: flex; flex-wrap: wrap; gap: 10px; }
      #panel .modes label, #panel .switch-label { display: flex; align-items: center; gap: 5px; }
      #panel button {
        font: inherit;
        color: #fff;
        background: #ffffff1a;
        border: 1px solid #ffffff2e;
        border-radius: 8px;
        padding: 7px 10px;
        cursor: pointer;
        touch-action: manipulation;
      }
      #panel #close { padding: 2px 9px; font-size: 18px; line-height: 1; }
      #panel .actions { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
      #panel .hint { margin: 10px 0 0; font-size: 11px; opacity: .72; }
    </style>
    <button id="toggle" type="button" aria-label="Enter fullscreen" title="Enter fullscreen">
      <svg viewBox="0 0 24 24" aria-hidden="true"></svg>
      <span class="label">Fullscreen</span>
    </button>
    <div id="panel" role="dialog" aria-label="Floating button settings">
      <div class="head">Floating Button Settings
        <button id="close" type="button" aria-label="Close settings">×</button>
      </div>
      <label class="row">
        <span>Size</span><input id="size" type="range" min="30" max="80" step="2">
        <span id="sizeVal" class="val"></span>
      </label>
      <label class="row">
        <span>Opacity</span><input id="opacity" type="range" min="0.2" max="1" step="0.05">
        <span id="opacityVal" class="val"></span>
      </label>
      <div class="row">
        <span>Display</span>
        <div class="modes">
          <label><input type="radio" name="mode" value="icon"> Icon</label>
          <label><input type="radio" name="mode" value="text"> Text</label>
        </div>
      </div>
      <label class="row switch-label">
        <span>Restore</span><input id="restoreFs" type="checkbox">
        Re-enter fullscreen after reload
      </label>
      <div class="actions">
        <button id="reset" type="button">Reset to original position</button>
        <button id="setDefault" type="button">Set current position as default</button>
        <button id="exportCfg" type="button">Copy settings code</button>
        <button id="importCfg" type="button">Import settings code</button>
      </div>
      <p class="hint">Long-press to open settings. Drag to move the button.</p>
    </div>
  `;
  html.appendChild(root);

  const button = shadow.querySelector("#toggle");
  const icon = shadow.querySelector("#toggle svg");
  const label = shadow.querySelector("#toggle .label");
  const panel = shadow.querySelector("#panel");
  const sizeInput = shadow.querySelector("#size");
  const sizeValue = shadow.querySelector("#sizeVal");
  const opacityInput = shadow.querySelector("#opacity");
  const opacityValue = shadow.querySelector("#opacityVal");
  const restoreFullscreenInput = shadow.querySelector("#restoreFs");
  const resetButton = shadow.querySelector("#reset");
  const setDefaultButton = shadow.querySelector("#setDefault");
  const exportButton = shadow.querySelector("#exportCfg");
  const importButton = shadow.querySelector("#importCfg");

  function getVisibleHeight() {
    return viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
  }

  function factoryPosition() {
    return { x: Math.max(24, window.innerWidth - 56), y: getVisibleHeight() / 2 };
  }

  function clampNumber(value, minimum, maximum, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
  }

  function loadSettings() {
    const settings = {
      size: DEFAULT_SIZE,
      opacity: DEFAULT_OPACITY,
      mode: "icon",
      x: null,
      y: null,
      initialX: null,
      initialY: null,
      restoreFullscreen: false,
      wasFullscreen: false
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return settings;
      settings.size = clampNumber(saved.size, 30, 80, DEFAULT_SIZE);
      settings.opacity = clampNumber(saved.opacity, 0.2, 1, DEFAULT_OPACITY);
      settings.mode = saved.mode === "text" ? "text" : "icon";
      for (const key of ["x", "y", "initialX", "initialY"]) {
        if (Number.isFinite(saved[key])) settings[key] = saved[key];
      }
      settings.restoreFullscreen = saved.restoreFullscreen === true;
      settings.wasFullscreen = saved.wasFullscreen === true;
    } catch (error) {
      console.warn("[Keyboard-Aware Fullscreen] Could not load settings:", error);
    }
    return settings;
  }

  const settings = loadSettings();
  let controlSize = settings.size;
  let opacity = settings.opacity;
  let displayMode = settings.mode;
  let restoreFullscreen = settings.restoreFullscreen;
  let wasFullscreen = settings.wasFullscreen;
  let initialPosition = Number.isFinite(settings.initialX) && Number.isFinite(settings.initialY)
    ? { x: settings.initialX, y: settings.initialY }
    : null;
  const initial = initialPosition || factoryPosition();
  let buttonX = Number.isFinite(settings.x) ? settings.x : initial.x;
  let buttonY = Number.isFinite(settings.y) ? settings.y : initial.y;
  let frame = 0;
  let activeEditor = null;
  let focusBaseline = null;
  let pointerStart = null;
  let dragged = false;
  let longPressTimer = 0;
  let longPressFired = false;
  let suppressClickUntil = 0;
  let targetLift = 0;
  let currentLift = 0;
  let liftFrame = 0;
  let liftActive = false;
  let originalTransform = "";
  let originalTransformPriority = "";
  let baseTransform = "";

  function currentConfig() {
    return {
      size: controlSize,
      opacity,
      mode: displayMode,
      x: buttonX,
      y: buttonY,
      initialX: initialPosition ? initialPosition.x : null,
      initialY: initialPosition ? initialPosition.y : null,
      restoreFullscreen
    };
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...currentConfig(),
        wasFullscreen
      }));
    } catch (error) {
      console.warn("[Keyboard-Aware Fullscreen] Could not save settings:", error);
    }
  }

  function applyControlStyle() {
    button.style.width = `${controlSize}px`;
    button.style.height = `${controlSize}px`;
    button.style.opacity = String(opacity);
    icon.style.width = `${Math.round(controlSize * 0.48)}px`;
    icon.style.height = `${Math.round(controlSize * 0.48)}px`;
    label.style.fontSize = `${Math.max(10, Math.round(controlSize * 0.26))}px`;
    button.classList.toggle("text-mode", displayMode === "text");
  }

  function syncPanelControls() {
    sizeInput.value = String(controlSize);
    sizeValue.textContent = `${controlSize}px`;
    opacityInput.value = String(opacity);
    opacityValue.textContent = `${Math.round(opacity * 100)}%`;
    const mode = shadow.querySelector(`input[name="mode"][value="${displayMode}"]`);
    if (mode) mode.checked = true;
    restoreFullscreenInput.checked = restoreFullscreen;
  }

  function isEditable(target) {
    if (!(target instanceof HTMLElement)) return false;
    const role = target.getAttribute("role");
    if (target.isContentEditable || role === "textbox" || role === "searchbox") return true;
    if (target instanceof HTMLTextAreaElement) return !target.disabled && !target.readOnly;
    return target instanceof HTMLInputElement && !target.disabled && !target.readOnly &&
      /^(text|search|email|url|tel|number)$/i.test(target.type);
  }

  function getViewportState() {
    const layoutHeight = Math.max(window.innerHeight || 0, html.clientHeight || 0);
    const visibleTop = viewport ? viewport.offsetTop : 0;
    const visibleBottom = viewport
      ? visibleTop + viewport.height
      : layoutHeight;
    return { layoutHeight, visibleTop, visibleBottom };
  }

  function captureFocusBaseline(editor) {
    const state = getViewportState();
    const editorRect = editor?.getBoundingClientRect();
    return {
      ...state,
      editorBottom: editorRect?.bottom ?? null
    };
  }

  function isChatComposer(editor) {
    if (!editor || editor.type === "search" || editor.getAttribute("role") === "searchbox") {
      return false;
    }
    if (!focusBaseline || !Number.isFinite(focusBaseline.editorBottom)) return false;
    const baselineHeight = focusBaseline.visibleBottom - focusBaseline.visibleTop;
    if (baselineHeight <= 0) return false;
    return focusBaseline.editorBottom >=
      focusBaseline.visibleTop + baselineHeight * CHAT_EDITOR_MIN_POSITION;
  }

  function measureKeyboard() {
    const editor = isEditable(activeEditor) ? activeEditor : document.activeElement;
    if (!editor || !editor.isConnected || !isEditable(editor)) {
      return { height: 0, top: 0, visibleBottom: 0 };
    }

    const { layoutHeight, visibleBottom } = getViewportState();
    const viewportCutoff = Math.max(0, layoutHeight - visibleBottom);
    const keyboardRect = virtualKeyboard?.boundingRect;
    const apiHeight = keyboardRect && Number.isFinite(keyboardRect.height)
      ? Math.max(0, keyboardRect.height)
      : 0;
    const baselineShrink = focusBaseline
      ? Math.max(
        0,
        focusBaseline.layoutHeight - layoutHeight,
        focusBaseline.visibleBottom - visibleBottom
      )
      : 0;
    const inferredHeight = Math.max(viewportCutoff, baselineShrink);

    if (apiHeight >= MIN_KEYBOARD_HEIGHT && Number.isFinite(keyboardRect.top)) {
      const top = Math.max(0, Math.min(layoutHeight, keyboardRect.top));
      return { height: apiHeight, top, visibleBottom };
    }

    if (inferredHeight < MIN_KEYBOARD_HEIGHT) {
      return { height: 0, top: visibleBottom, visibleBottom };
    }

    return { height: inferredHeight, top: visibleBottom, visibleBottom };
  }

  function findChatFrame(editor) {
    const viewportWidth = viewport ? viewport.width : window.innerWidth;
    const viewportHeight = viewport ? viewport.height : window.innerHeight;
    const minimumWidth = Math.max(240, viewportWidth * 0.55);
    const minimumHeight = Math.max(180, viewportHeight * 0.35);
    let node = editor.parentElement;

    while (node && node !== document.body && node !== html) {
      const rect = node.getBoundingClientRect();
      if (rect.width >= minimumWidth && rect.height >= minimumHeight) return node;
      node = node.parentElement;
    }

    return null;
  }

  function computePageLift(keyboard, frameRect) {
    if (!keyboard || keyboard.height < MIN_KEYBOARD_HEIGHT || !frameRect) return 0;
    const frameBottom = frameRect.bottom + currentLift;
    const overlap = frameBottom - keyboard.top;
    return overlap > 1 ? overlap + CHAT_FRAME_GAP : 0;
  }

  function beginLiftSession() {
    if (liftActive) return;
    originalTransform = html.style.getPropertyValue("transform");
    originalTransformPriority = html.style.getPropertyPriority("transform");
    const computed = getComputedStyle(html).transform;
    baseTransform = computed && computed !== "none" ? computed : "";
    liftActive = true;
  }

  function applyLift(value) {
    if (!liftActive) return;
    if (value > 0) {
      const transform = `translate3d(0, ${-value}px, 0) ${baseTransform}`.trim();
      html.style.setProperty("transform", transform, "important");
    } else if (originalTransform) {
      html.style.setProperty("transform", originalTransform, originalTransformPriority);
    } else {
      html.style.removeProperty("transform");
    }
    root.style.transform = value > 0 ? `translate3d(0, ${value}px, 0)` : "";
  }

  function finishLiftSession() {
    if (!liftActive) return;
    if (originalTransform) {
      html.style.setProperty("transform", originalTransform, originalTransformPriority);
    } else {
      html.style.removeProperty("transform");
    }
    root.style.transform = "";
    liftActive = false;
    originalTransform = "";
    originalTransformPriority = "";
    baseTransform = "";
    currentLift = 0;
    targetLift = 0;
    liftFrame = 0;
  }

  function animateLift() {
    if (liftFrame) return;
    const step = () => {
      const difference = targetLift - currentLift;
      if (Math.abs(difference) < 0.5) {
        currentLift = targetLift;
        applyLift(currentLift);
        liftFrame = 0;
        if (targetLift === 0) finishLiftSession();
        return;
      }
      currentLift += difference * KEYBOARD_LERP;
      applyLift(currentLift);
      liftFrame = requestAnimationFrame(step);
    };
    liftFrame = requestAnimationFrame(step);
  }

  function setLiftTarget(value) {
    if (value > 0) {
      beginLiftSession();
      targetLift = value;
    } else {
      targetLift = 0;
    }
    animateLift();
  }

  function updateButton(fullscreen) {
    button.setAttribute("aria-label", fullscreen ? "Exit fullscreen" : "Enter fullscreen");
    button.title = fullscreen ? "Exit fullscreen" : "Enter fullscreen";
    label.textContent = fullscreen ? "Exit" : "Fullscreen";
    icon.innerHTML = fullscreen
      ? '<path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/>'
      : '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>';

    const half = controlSize / 2;
    const visibleTop = viewport ? viewport.offsetTop : 0;
    const visibleBottom = visibleTop + (viewport ? viewport.height : window.innerHeight);
    const minX = half + EDGE_GAP;
    const maxX = Math.max(minX, window.innerWidth - half - EDGE_GAP);
    const minY = visibleTop + half + EDGE_GAP;
    const maxY = Math.max(minY, visibleBottom - half - EDGE_GAP);
    const x = Math.min(maxX, Math.max(minX, buttonX));
    const y = Math.min(maxY, Math.max(minY, buttonY));
    root.style.left = `${Math.round(x - half)}px`;
    root.style.top = `${Math.round(y - half)}px`;
  }

  function update() {
    frame = 0;
    const fullscreen = Boolean(document.fullscreenElement);
    const keyboard = measureKeyboard();
    updateButton(fullscreen);
    if (fullscreen && keyboard.height >= MIN_KEYBOARD_HEIGHT) {
      const editor = isEditable(activeEditor) ? activeEditor : document.activeElement;
      const chatFrame = isEditable(editor) && isChatComposer(editor)
        ? findChatFrame(editor)
        : null;
      setLiftTarget(chatFrame
        ? computePageLift(keyboard, chatFrame.getBoundingClientRect())
        : 0);
    } else {
      setLiftTarget(0);
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function flash(buttonElement, message) {
    const previous = buttonElement.textContent;
    buttonElement.textContent = message;
    window.setTimeout(() => { buttonElement.textContent = previous; }, 1400);
  }

  function openPanel() {
    syncPanelControls();
    panel.classList.add("open");
  }

  function encodeConfig(config) {
    const bytes = new TextEncoder().encode(JSON.stringify(config));
    let binary = "";
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary);
  }

  function decodeConfig(code) {
    const binary = atob(String(code).trim());
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function applyConfig(config) {
    if (!config || typeof config !== "object" || Array.isArray(config)) return false;
    controlSize = clampNumber(config.size, 30, 80, DEFAULT_SIZE);
    opacity = clampNumber(config.opacity, 0.2, 1, DEFAULT_OPACITY);
    displayMode = config.mode === "text" ? "text" : "icon";
    initialPosition = Number.isFinite(config.initialX) && Number.isFinite(config.initialY)
      ? { x: config.initialX, y: config.initialY }
      : null;
    if (Number.isFinite(config.x) && Number.isFinite(config.y)) {
      buttonX = config.x;
      buttonY = config.y;
    } else {
      const position = initialPosition || factoryPosition();
      buttonX = position.x;
      buttonY = position.y;
    }
    restoreFullscreen = config.restoreFullscreen === true;
    applyControlStyle();
    syncPanelControls();
    saveSettings();
    scheduleUpdate();
    return true;
  }

  sizeInput.addEventListener("input", () => {
    controlSize = clampNumber(sizeInput.value, 30, 80, DEFAULT_SIZE);
    sizeValue.textContent = `${controlSize}px`;
    applyControlStyle();
    saveSettings();
    scheduleUpdate();
  });

  opacityInput.addEventListener("input", () => {
    opacity = clampNumber(opacityInput.value, 0.2, 1, DEFAULT_OPACITY);
    opacityValue.textContent = `${Math.round(opacity * 100)}%`;
    applyControlStyle();
    saveSettings();
  });

  shadow.querySelectorAll('input[name="mode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      displayMode = radio.value === "text" ? "text" : "icon";
      applyControlStyle();
      saveSettings();
    });
  });

  restoreFullscreenInput.addEventListener("change", () => {
    restoreFullscreen = restoreFullscreenInput.checked;
    saveSettings();
    if (restoreFullscreen) armFullscreenRestore();
  });

  shadow.querySelector("#close").addEventListener("click", () => panel.classList.remove("open"));

  resetButton.addEventListener("click", () => {
    initialPosition = null;
    const position = factoryPosition();
    buttonX = position.x;
    buttonY = position.y;
    saveSettings();
    scheduleUpdate();
    flash(resetButton, "Position reset");
  });

  setDefaultButton.addEventListener("click", () => {
    initialPosition = { x: buttonX, y: buttonY };
    saveSettings();
    flash(setDefaultButton, "Default position saved");
  });

  exportButton.addEventListener("click", async () => {
    const code = encodeConfig(currentConfig());
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(code);
      flash(exportButton, "Settings code copied");
    } catch (error) {
      window.prompt("Copy this settings code to another installation:", code);
    }
  });

  importButton.addEventListener("click", () => {
    const code = window.prompt("Paste a settings code:");
    if (!code) return;
    try {
      if (applyConfig(decodeConfig(code))) flash(importButton, "Settings imported");
      else flash(importButton, "Invalid settings code");
    } catch (error) {
      flash(importButton, "Invalid settings code");
    }
  });

  function cancelLongPress() {
    if (!longPressTimer) return;
    window.clearTimeout(longPressTimer);
    longPressTimer = 0;
  }

  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointerStart = { x: event.clientX, y: event.clientY, buttonX, buttonY };
    dragged = false;
    longPressFired = false;
    button.setPointerCapture(event.pointerId);
    cancelLongPress();
    longPressTimer = window.setTimeout(() => {
      longPressTimer = 0;
      longPressFired = true;
      openPanel();
    }, LONG_PRESS_MS);
  });

  button.addEventListener("pointermove", (event) => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    dragged = true;
    cancelLongPress();
    buttonX = pointerStart.buttonX + dx;
    buttonY = pointerStart.buttonY + dy;
    scheduleUpdate();
  });

  button.addEventListener("pointerup", () => {
    pointerStart = null;
    cancelLongPress();
    if (dragged) {
      saveSettings();
      suppressClickUntil = Date.now() + 700;
    }
  });

  button.addEventListener("pointercancel", () => {
    pointerStart = null;
    cancelLongPress();
  });

  button.addEventListener("click", (event) => {
    if (!longPressFired && Date.now() >= suppressClickUntil) return;
    longPressFired = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  button.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (html.requestFullscreen) await html.requestFullscreen();
      else button.title = "This browser does not support page fullscreen";
    } catch (error) {
      console.warn("[Keyboard-Aware Fullscreen] Fullscreen request failed:", error);
      button.title = "Could not change fullscreen mode; check browser permissions";
    }
  });

  function armFullscreenRestore() {
    if (!restoreFullscreen || !wasFullscreen || document.fullscreenElement ||
        !html.requestFullscreen) return;
    const onFirstPageTap = (event) => {
      if (event.composedPath?.().includes(root)) return;
      document.removeEventListener("pointerdown", onFirstPageTap, true);
      if (document.fullscreenElement) return;
      try {
        const result = html.requestFullscreen();
        result?.catch((error) => {
          console.warn("[Keyboard-Aware Fullscreen] Fullscreen restore was denied:", error);
        });
      } catch (error) {
        console.warn("[Keyboard-Aware Fullscreen] Fullscreen restore failed:", error);
      }
    };
    document.addEventListener("pointerdown", onFirstPageTap, true);
  }

  document.addEventListener("fullscreenchange", () => {
    wasFullscreen = Boolean(document.fullscreenElement);
    saveSettings();
    scheduleUpdate();
  });

  document.addEventListener("focusin", (event) => {
    if (!isEditable(event.target)) return;
    if (activeEditor !== event.target) focusBaseline = captureFocusBaseline(event.target);
    activeEditor = event.target;
    scheduleUpdate();
  }, true);

  document.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!isEditable(document.activeElement)) {
        activeEditor = null;
        focusBaseline = null;
        scheduleUpdate();
      }
    }, 80);
  }, true);

  if (viewport) {
    viewport.addEventListener("resize", scheduleUpdate);
    viewport.addEventListener("scroll", scheduleUpdate);
  }
  window.addEventListener("resize", scheduleUpdate);
  virtualKeyboard?.addEventListener?.("geometrychange", scheduleUpdate);

  applyControlStyle();
  armFullscreenRestore();
  scheduleUpdate();
})();
