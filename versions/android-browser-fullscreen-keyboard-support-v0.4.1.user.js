// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      0.4.1
// @description  Smooth keyboard avoidance for full-screen chat pages.
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// @license      Unlicense
// ==/UserScript==

(function () {
  "use strict";

  if (window.top !== window.self || !document.documentElement) return;

  const MIN_KEYBOARD_HEIGHT = 100;
  const SIZE = 46;
  const LERP = 0.35;
  const html = document.documentElement;
  const viewport = window.visualViewport;
  const virtualKeyboard = navigator.virtualKeyboard;
  const root = document.createElement("div");
  root.style.cssText = "all:initial;position:fixed;z-index:2147483647;";
  const shadow = root.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      button { display:grid; place-items:center; width:${SIZE}px; height:${SIZE}px;
        border:0; border-radius:50%; background:#202124ef; color:white;
        box-shadow:0 3px 12px #0005; touch-action:none; user-select:none; }
      svg { width:22px; height:22px; fill:none; stroke:currentColor;
        stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
    </style>
    <button type="button" aria-label="Enter full screen" title="Enter full screen">
      <svg viewBox="0 0 24 24" aria-hidden="true"></svg>
    </button>`;
  html.appendChild(root);

  const button = shadow.querySelector("button");
  const icon = shadow.querySelector("svg");
  let activeEditor = null;
  let frame = 0;
  let baseHeight = visibleHeight();
  let buttonX = window.innerWidth - 30;
  let buttonY = visibleHeight() / 2;
  let pointerStart = null;
  let dragged = false;
  let targetKeyboard = 0;
  let currentKeyboard = 0;
  let smoothFrame = 0;
  let offsetTarget = null;
  let originalBottom = "";
  let originalPadding = "";

  function visibleHeight() {
    return viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
  }

  function isEditable(target) {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable || target.getAttribute("role") === "textbox") return true;
    if (target instanceof HTMLTextAreaElement) return !target.disabled && !target.readOnly;
    return target instanceof HTMLInputElement && !target.disabled && !target.readOnly &&
      /^(text|search|email|url|tel|number)$/i.test(target.type);
  }

  function measureKeyboard() {
    const difference = Math.max(0, baseHeight - visibleHeight());
    return Math.max(difference, virtualKeyboard?.boundingRect?.height || 0);
  }

  function findOffsetTarget() {
    let node = activeEditor;
    while (node && node !== document.body && node !== html) {
      const style = getComputedStyle(node);
      if ((style.position === "fixed" || style.position === "sticky") &&
          style.bottom !== "auto") return { element: node, kind: "bottom" };
      if (/(auto|scroll)/.test(style.overflowY)) return { element: node, kind: "padding" };
      node = node.parentElement;
    }
    return { element: document.body, kind: "padding" };
  }

  function ensureOffsetTarget() {
    if (offsetTarget) return;
    offsetTarget = findOffsetTarget();
    originalBottom = offsetTarget.element.style.bottom;
    originalPadding = offsetTarget.element.style.getPropertyValue("padding-bottom");
  }

  function applyOffset(value) {
    if (!offsetTarget) return;
    if (offsetTarget.kind === "bottom") {
      offsetTarget.element.style.setProperty("bottom", `${value}px`, "important");
    } else {
      offsetTarget.element.style.setProperty("padding-bottom", `${value}px`, "important");
    }
  }

  function cleanupOffset() {
    if (offsetTarget) {
      if (offsetTarget.kind === "bottom") offsetTarget.element.style.bottom = originalBottom;
      else if (originalPadding) {
        offsetTarget.element.style.setProperty("padding-bottom", originalPadding);
      } else {
        offsetTarget.element.style.removeProperty("padding-bottom");
      }
    }
    offsetTarget = null;
    originalBottom = "";
    originalPadding = "";
    currentKeyboard = 0;
    targetKeyboard = 0;
    smoothFrame = 0;
  }

  function smoothOffset() {
    if (smoothFrame) return;
    const step = () => {
      const difference = targetKeyboard - currentKeyboard;
      if (Math.abs(difference) < 0.5) {
        currentKeyboard = targetKeyboard;
        applyOffset(currentKeyboard);
        smoothFrame = 0;
        if (targetKeyboard === 0) cleanupOffset();
        return;
      }
      currentKeyboard += difference * LERP;
      applyOffset(currentKeyboard);
      smoothFrame = requestAnimationFrame(step);
    };
    smoothFrame = requestAnimationFrame(step);
  }

  function setKeyboardTarget(value) {
    if (value > 0) {
      ensureOffsetTarget();
      targetKeyboard = value;
    } else {
      targetKeyboard = 0;
    }
    smoothOffset();
  }

  function update() {
    frame = 0;
    const fullscreen = Boolean(document.fullscreenElement);
    const height = measureKeyboard();
    button.setAttribute("aria-label", fullscreen ? "Exit full screen" : "Enter full screen");
    button.title = fullscreen ? "Exit full screen" : "Enter full screen";
    icon.innerHTML = fullscreen
      ? '<path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/>'
      : '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>';

    const half = SIZE / 2;
    const top = viewport ? viewport.offsetTop : 0;
    const bottom = top + (viewport ? viewport.height : window.innerHeight);
    root.style.left = `${Math.max(half + 8, Math.min(window.innerWidth - half - 8, buttonX)) - half}px`;
    root.style.top = `${Math.max(top + half + 8, Math.min(bottom - half - 8, buttonY)) - half}px`;

    if (fullscreen && height >= MIN_KEYBOARD_HEIGHT) {
      setKeyboardTarget(height);
      if (isEditable(activeEditor)) {
        const rect = activeEditor.getBoundingClientRect();
        if (rect.bottom > bottom - 12) {
          activeEditor.scrollIntoView({ block: "nearest", behavior: "auto" });
        }
      }
    } else {
      setKeyboardTarget(0);
    }
    if (height < MIN_KEYBOARD_HEIGHT) baseHeight = Math.max(baseHeight, visibleHeight());
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointerStart = { x: event.clientX, y: event.clientY, buttonX, buttonY };
    dragged = false;
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointermove", (event) => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    dragged = true;
    buttonX = pointerStart.buttonX + dx;
    buttonY = pointerStart.buttonY + dy;
    scheduleUpdate();
  });
  button.addEventListener("pointerup", () => { pointerStart = null; });
  button.addEventListener("pointercancel", () => { pointerStart = null; });
  button.addEventListener("click", (event) => {
    if (!dragged) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    dragged = false;
  }, true);
  button.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (html.requestFullscreen) await html.requestFullscreen();
      else button.title = "This browser does not support page full-screen mode";
    } catch (error) {
      console.warn("[Android Tablet Full-Screen Script] Full-screen request failed:", error);
      button.title = "Could not change full-screen mode; check browser permissions";
    }
    scheduleUpdate();
  });
  document.addEventListener("fullscreenchange", () => { baseHeight = visibleHeight(); scheduleUpdate(); });
  document.addEventListener("focusin", (event) => {
    if (isEditable(event.target)) activeEditor = event.target;
    scheduleUpdate();
  }, true);
  document.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!isEditable(document.activeElement)) activeEditor = null;
      scheduleUpdate();
    }, 80);
  }, true);
  if (viewport) {
    viewport.addEventListener("resize", scheduleUpdate);
    viewport.addEventListener("scroll", scheduleUpdate);
  }
  window.addEventListener("resize", scheduleUpdate);
  virtualKeyboard?.addEventListener?.("geometrychange", scheduleUpdate);
  scheduleUpdate();
})();
