// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      0.5.0
// @description  Draggable full-screen control with keyboard fitting and configurable appearance.
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// @license      Unlicense
// ==/UserScript==

(function () {
  "use strict";

  if (window.top !== window.self || !document.documentElement) return;

  const MIN_KEYBOARD_HEIGHT = 100;
  const STORAGE_KEY = "tm-fullscreen-chat-fit-settings";
  const DEFAULT_SIZE = 46;
  const DEFAULT_OPACITY = 0.94;
  const LONG_PRESS_MS = 500;
  const EDGE_GAP = 8;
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
      #toggle .label {
        display: none;
        font: 12px/1 system-ui, sans-serif;
        white-space: nowrap;
      }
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
      #panel .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        font-weight: 600;
      }
      #panel .row { display: flex; align-items: center; gap: 8px; margin: 10px 0; }
      #panel .row > span:first-child { flex: 0 0 58px; }
      #panel .val { flex: 0 0 42px; text-align: right; font-variant-numeric: tabular-nums; }
      #panel input[type="range"] { flex: 1; min-width: 0; accent-color: #7aa2ff; }
      #panel input[type="radio"] { accent-color: #7aa2ff; }
      #panel .modes { display: flex; flex-wrap: wrap; gap: 10px; }
      #panel .modes label { display: flex; align-items: center; gap: 4px; }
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
    <button id="toggle" type="button" aria-label="Enter full screen" title="Enter full screen">
      <svg viewBox="0 0 24 24" aria-hidden="true"></svg>
      <span class="label">Full screen</span>
    </button>
    <div id="panel" role="dialog" aria-label="Floating button settings">
      <div class="head">Floating Button Settings
        <button id="close" type="button" aria-label="Close settings">×</button>
      </div>
      <label class="row">
        <span>Size</span>
        <input id="size" type="range" min="30" max="80" step="2">
        <span id="sizeVal" class="val"></span>
      </label>
      <label class="row">
        <span>Opacity</span>
        <input id="opacity" type="range" min="0.2" max="1" step="0.05">
        <span id="opacityVal" class="val"></span>
      </label>
      <div class="row">
        <span>Display</span>
        <div class="modes">
          <label><input type="radio" name="mode" value="icon"> Icon</label>
          <label><input type="radio" name="mode" value="text"> Text</label>
        </div>
      </div>
      <div class="actions">
        <button id="reset" type="button">Reset to original position</button>
        <button id="setDefault" type="button">Set current position as default</button>
      </div>
      <p class="hint">Long-press the floating button to open settings. Drag to move it.</p>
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
  const resetButton = shadow.querySelector("#reset");
  const setDefaultButton = shadow.querySelector("#setDefault");

  function viewportHeight() {
    return viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
  }

  function factoryPosition() {
    return { x: Math.max(24, window.innerWidth - 56), y: viewportHeight() / 2 };
  }

  function clampNumber(value, minimum, maximum, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
  }

  function loadSettings() {
    const defaults = {
      size: DEFAULT_SIZE,
      opacity: DEFAULT_OPACITY,
      mode: "icon",
      x: null,
      y: null,
      initialX: null,
      initialY: null
    };
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!stored || typeof stored !== "object") return defaults;
      defaults.size = clampNumber(stored.size, 30, 80, DEFAULT_SIZE);
      defaults.opacity = clampNumber(stored.opacity, 0.2, 1, DEFAULT_OPACITY);
      defaults.mode = stored.mode === "text" ? "text" : "icon";
      if (Number.isFinite(stored.x) && Number.isFinite(stored.y)) {
        defaults.x = stored.x;
        defaults.y = stored.y;
      }
      if (Number.isFinite(stored.initialX) && Number.isFinite(stored.initialY)) {
        defaults.initialX = stored.initialX;
        defaults.initialY = stored.initialY;
      }
    } catch (error) {
      console.warn("[Android Tablet Full-Screen Script] Could not load saved settings:", error);
    }
    return defaults;
  }

  const settings = loadSettings();
  let controlSize = settings.size;
  let opacity = settings.opacity;
  let displayMode = settings.mode;
  let initialPosition = settings.initialX === null
    ? null
    : { x: settings.initialX, y: settings.initialY };
  const startingPosition = initialPosition || factoryPosition();
  let buttonX = settings.x === null ? startingPosition.x : settings.x;
  let buttonY = settings.y === null ? startingPosition.y : settings.y;
  let frame = 0;
  let activeEditor = null;
  let pointerStart = null;
  let dragged = false;
  let longPressTimer = 0;
  let longPressFired = false;
  let suppressClickUntil = 0;
  let targetKeyboard = 0;
  let currentKeyboard = 0;
  let smoothFrame = 0;
  let offsetTarget = null;
  let originalBottom = "";
  let originalBottomPriority = "";
  let originalPadding = "";
  let originalPaddingPriority = "";
  let stableFrames = 0;
  let lastViewportHeight = 0;
  let scrollFrame = 0;

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        size: controlSize,
        opacity,
        mode: displayMode,
        x: buttonX,
        y: buttonY,
        initialX: initialPosition ? initialPosition.x : null,
        initialY: initialPosition ? initialPosition.y : null
      }));
    } catch (error) {
      console.warn("[Android Tablet Full-Screen Script] Could not save settings:", error);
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
    const selectedMode = shadow.querySelector(`input[name="mode"][value="${displayMode}"]`);
    if (selectedMode) selectedMode.checked = true;
  }

  function openPanel() {
    syncPanelControls();
    panel.classList.add("open");
    scheduleUpdate();
  }

  function isEditable(target) {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable || target.getAttribute("role") === "textbox") return true;
    if (target instanceof HTMLTextAreaElement) return !target.disabled && !target.readOnly;
    return target instanceof HTMLInputElement && !target.disabled && !target.readOnly &&
      /^(text|search|email|url|tel|number)$/i.test(target.type);
  }

  function measureKeyboardHeight() {
    const layoutHeight = window.innerHeight || html.clientHeight;
    const visibleHeight = viewport ? viewport.height : window.innerHeight;
    const viewportDifference = Math.max(0, layoutHeight - visibleHeight);
    const apiHeight = virtualKeyboard?.boundingRect?.height || 0;
    return Math.max(viewportDifference, apiHeight);
  }

  function findScrollableAncestor(element) {
    let node = element;
    while (node && node !== document.body && node !== html) {
      if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
      node = node.parentElement;
    }
    return document.body;
  }

  function findFixedAncestor(element) {
    let node = element;
    while (node && node !== document.body && node !== html) {
      const style = getComputedStyle(node);
      if (style.position === "fixed" || style.position === "sticky") return node;
      node = node.parentElement;
    }
    return null;
  }

  function ensureOffsetTarget() {
    if (offsetTarget) return;
    const editor = isEditable(activeEditor) ? activeEditor : document.activeElement;
    const fixed = isEditable(editor) ? findFixedAncestor(editor) : null;
    if (fixed) {
      offsetTarget = { element: fixed, kind: "bottom" };
      originalBottom = fixed.style.getPropertyValue("bottom");
      originalBottomPriority = fixed.style.getPropertyPriority("bottom");
    } else {
      const target = isEditable(editor) ? findScrollableAncestor(editor) : document.body;
      offsetTarget = { element: target, kind: "padding" };
      originalPadding = target.style.getPropertyValue("padding-bottom");
      originalPaddingPriority = target.style.getPropertyPriority("padding-bottom");
    }
  }

  function applyKeyboardOffset(value) {
    if (!offsetTarget) return;
    if (offsetTarget.kind === "bottom") {
      offsetTarget.element.style.setProperty("bottom", `${value}px`, "important");
    } else {
      offsetTarget.element.style.setProperty("padding-bottom", `${value}px`, "important");
    }
  }

  function cleanupKeyboardSession() {
    if (offsetTarget) {
      if (offsetTarget.kind === "bottom") {
        if (originalBottom) {
          offsetTarget.element.style.setProperty("bottom", originalBottom, originalBottomPriority);
        } else {
          offsetTarget.element.style.removeProperty("bottom");
        }
      } else if (originalPadding) {
        offsetTarget.element.style.setProperty(
          "padding-bottom",
          originalPadding,
          originalPaddingPriority
        );
      } else {
        offsetTarget.element.style.removeProperty("padding-bottom");
      }
    }
    offsetTarget = null;
    originalBottom = "";
    originalBottomPriority = "";
    originalPadding = "";
    originalPaddingPriority = "";
    currentKeyboard = 0;
    targetKeyboard = 0;
    smoothFrame = 0;
  }

  function startKeyboardAnimation() {
    if (smoothFrame) return;
    const step = () => {
      const difference = targetKeyboard - currentKeyboard;
      if (Math.abs(difference) < 0.5) {
        currentKeyboard = targetKeyboard;
        applyKeyboardOffset(currentKeyboard);
        smoothFrame = 0;
        if (targetKeyboard === 0) cleanupKeyboardSession();
        return;
      }
      currentKeyboard += difference * KEYBOARD_LERP;
      applyKeyboardOffset(currentKeyboard);
      smoothFrame = requestAnimationFrame(step);
    };
    smoothFrame = requestAnimationFrame(step);
  }

  function setKeyboardTarget(height) {
    if (height > 0) {
      ensureOffsetTarget();
      targetKeyboard = height;
    } else {
      targetKeyboard = 0;
    }
    startKeyboardAnimation();
  }

  function keepEditorVisible() {
    const editor = activeEditor;
    if (!editor || !editor.isConnected || !isEditable(editor)) return;
    const visibleTop = viewport ? viewport.offsetTop : 0;
    const visibleBottom = visibleTop + (viewport ? viewport.height : window.innerHeight);
    const rect = editor.getBoundingClientRect();
    if (rect.bottom > visibleBottom - 12 || rect.top < visibleTop + 12) {
      editor.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
    }
  }

  function scheduleEditorVisibility() {
    const currentHeight = viewport ? viewport.height : window.innerHeight;
    stableFrames = Math.abs(currentHeight - lastViewportHeight) < 2 ? stableFrames + 1 : 0;
    lastViewportHeight = currentHeight;
    if (stableFrames < 2) {
      if (!scrollFrame) {
        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;
          scheduleEditorVisibility();
        });
      }
      return;
    }
    if (!scrollFrame) {
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        keepEditorVisible();
      });
    }
  }

  function updateButton(fullscreen) {
    button.setAttribute("aria-label", fullscreen ? "Exit full screen" : "Enter full screen");
    button.title = fullscreen ? "Exit full screen" : "Enter full screen";
    label.textContent = fullscreen ? "Exit" : "Full screen";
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
    const keyboardHeight = measureKeyboardHeight();
    const keyboardOpen = keyboardHeight >= MIN_KEYBOARD_HEIGHT;
    updateButton(fullscreen);

    if (fullscreen && keyboardOpen) {
      setKeyboardTarget(keyboardHeight);
      scheduleEditorVisibility();
    } else {
      stableFrames = 0;
      setKeyboardTarget(0);
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function cancelLongPress() {
    if (!longPressTimer) return;
    window.clearTimeout(longPressTimer);
    longPressTimer = 0;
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

  shadow.querySelector("#close").addEventListener("click", () => {
    panel.classList.remove("open");
  });

  resetButton.addEventListener("click", () => {
    initialPosition = null;
    const position = factoryPosition();
    buttonX = position.x;
    buttonY = position.y;
    saveSettings();
    scheduleUpdate();
    const previousText = resetButton.textContent;
    resetButton.textContent = "Position reset";
    window.setTimeout(() => { resetButton.textContent = previousText; }, 1200);
  });

  setDefaultButton.addEventListener("click", () => {
    initialPosition = { x: buttonX, y: buttonY };
    saveSettings();
    const previousText = setDefaultButton.textContent;
    setDefaultButton.textContent = "Default position saved";
    window.setTimeout(() => { setDefaultButton.textContent = previousText; }, 1200);
  });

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
    if (longPressFired || Date.now() < suppressClickUntil) {
      longPressFired = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  button.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (html.requestFullscreen) {
        await html.requestFullscreen();
      } else {
        button.title = "This browser does not support page full-screen mode";
      }
    } catch (error) {
      console.warn("[Android Tablet Full-Screen Script] Full-screen request failed:", error);
      button.title = "Could not change full-screen mode; check browser permissions";
    }
    scheduleUpdate();
  });

  document.addEventListener("fullscreenchange", scheduleUpdate);
  document.addEventListener("focusin", (event) => {
    if (!isEditable(event.target)) return;
    activeEditor = event.target;
    scheduleUpdate();
  }, true);
  document.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!isEditable(document.activeElement)) {
        activeEditor = null;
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
  scheduleUpdate();
})();
