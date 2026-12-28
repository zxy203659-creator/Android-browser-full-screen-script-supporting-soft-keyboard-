// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      0.3.0
// @description  Add a draggable full-screen control and fit chat pages above the Android keyboard.
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// @license      Unlicense
// ==/UserScript==

(function () {
  "use strict";

  if (window.top !== window.self || !document.documentElement) return;

  const MIN_KEYBOARD_HEIGHT = 100;
  const CONTROL_SIZE = 46;
  const html = document.documentElement;
  const viewport = window.visualViewport;
  const virtualKeyboard = navigator.virtualKeyboard;
  const root = document.createElement("div");
  root.style.cssText = "all:initial;position:fixed;z-index:2147483647;";

  const shadow = root.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      button {
        display: grid;
        place-items: center;
        width: 46px;
        height: 46px;
        min-height: 40px;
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
      button:active { cursor: grabbing; }
      svg {
        width: 22px;
        height: 22px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    </style>
    <button type="button" aria-label="Enter full screen" title="Enter full screen">
      <svg viewBox="0 0 24 24" aria-hidden="true"></svg>
    </button>
  `;
  html.appendChild(root);

  const button = shadow.querySelector("button");
  const icon = shadow.querySelector("svg");
  let frame = 0;
  let scrollTimer = 0;
  let activeEditor = null;
  let baseHeight = getViewportHeight();
  let buttonX = Math.max(24, window.innerWidth - 30);
  let buttonY = getViewportHeight() / 2;
  let pointerStart = null;
  let dragMoved = false;
  let suppressClickUntil = 0;
  let savedHtmlHeight = "";
  let savedHtmlHeightPriority = "";
  let savedHtmlOverflow = "";
  let savedHtmlOverflowPriority = "";
  let pageLayoutAdjusted = false;

  const transitionStyle = document.createElement("style");
  transitionStyle.textContent = `
    html {
      transition: height 220ms cubic-bezier(.2, .75, .25, 1) !important;
    }
  `;
  html.appendChild(transitionStyle);

  function getViewportHeight() {
    return viewport
      ? viewport.height + viewport.offsetTop
      : Math.max(window.innerHeight || 0, html.clientHeight || 0);
  }

  function isEditable(target) {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable || target.getAttribute("role") === "textbox") return true;
    if (target instanceof HTMLTextAreaElement) return !target.disabled && !target.readOnly;
    if (target instanceof HTMLInputElement) {
      return !target.disabled && !target.readOnly &&
        /^(text|search|email|url|tel|number)$/i.test(target.type);
    }
    return false;
  }

  function getKeyboardHeight() {
    const viewportDifference = Math.max(0, baseHeight - getViewportHeight());
    const apiHeight = virtualKeyboard && virtualKeyboard.boundingRect
      ? virtualKeyboard.boundingRect.height
      : 0;
    return Math.max(viewportDifference, apiHeight);
  }

  function restorePageLayout() {
    if (!pageLayoutAdjusted) return;
    if (savedHtmlHeight) {
      html.style.setProperty("height", savedHtmlHeight, savedHtmlHeightPriority);
    } else {
      html.style.removeProperty("height");
    }
    if (savedHtmlOverflow) {
      html.style.setProperty("overflow-y", savedHtmlOverflow, savedHtmlOverflowPriority);
    } else {
      html.style.removeProperty("overflow-y");
    }
    pageLayoutAdjusted = false;
  }

  function fitPageToVisibleArea() {
    if (!pageLayoutAdjusted) {
      savedHtmlHeight = html.style.getPropertyValue("height");
      savedHtmlHeightPriority = html.style.getPropertyPriority("height");
      savedHtmlOverflow = html.style.getPropertyValue("overflow-y");
      savedHtmlOverflowPriority = html.style.getPropertyPriority("overflow-y");
      pageLayoutAdjusted = true;
    }
    html.style.setProperty("height", `${Math.max(1, Math.round(getViewportHeight()))}px`, "important");
    html.style.setProperty("overflow-y", "auto", "important");
  }

  function updateButton(fullscreen) {
    button.setAttribute("aria-label", fullscreen ? "Exit full screen" : "Enter full screen");
    button.title = fullscreen ? "Exit full screen" : "Enter full screen";
    icon.innerHTML = fullscreen
      ? '<path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/>'
      : '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>';

    const visibleTop = viewport ? viewport.offsetTop : 0;
    const visibleBottom = visibleTop + (viewport ? viewport.height : window.innerHeight);
    const minX = CONTROL_SIZE / 2 + 8;
    const maxX = Math.max(minX, window.innerWidth - CONTROL_SIZE / 2 - 8);
    const minY = visibleTop + CONTROL_SIZE / 2 + 8;
    const maxY = Math.max(minY, visibleBottom - CONTROL_SIZE / 2 - 8);
    const positionX = Math.min(maxX, Math.max(minX, buttonX));
    const positionY = Math.min(maxY, Math.max(minY, buttonY));
    root.style.left = `${Math.round(positionX - CONTROL_SIZE / 2)}px`;
    root.style.top = `${Math.round(positionY - CONTROL_SIZE / 2)}px`;
  }

  function keepEditorVisible() {
    const editor = activeEditor;
    if (!editor || !editor.isConnected || !isEditable(editor)) return;

    const visibleTop = viewport ? viewport.offsetTop : 0;
    const visibleBottom = visibleTop + (viewport ? viewport.height : window.innerHeight);
    const rect = editor.getBoundingClientRect();
    if (rect.bottom > visibleBottom - 12 || rect.top < visibleTop + 12) {
      editor.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    }
  }

  function scheduleEditorVisibility() {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      requestAnimationFrame(keepEditorVisible);
    }, 90);
  }

  function update() {
    frame = 0;
    const fullscreen = Boolean(document.fullscreenElement);
    const keyboardHeight = getKeyboardHeight();
    const keyboardOpen = keyboardHeight >= MIN_KEYBOARD_HEIGHT;

    updateButton(fullscreen);

    if (fullscreen && keyboardOpen) {
      fitPageToVisibleArea();
      scheduleEditorVisibility();
    } else {
      window.clearTimeout(scrollTimer);
      restorePageLayout();
    }

    if (!keyboardOpen) baseHeight = Math.max(baseHeight, getViewportHeight());
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointerStart = { x: event.clientX, y: event.clientY, buttonX, buttonY };
    dragMoved = false;
    button.setPointerCapture(event.pointerId);
  });

  button.addEventListener("pointermove", (event) => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (!dragMoved && Math.hypot(dx, dy) < 6) return;
    dragMoved = true;
    buttonX = pointerStart.buttonX + dx;
    buttonY = pointerStart.buttonY + dy;
    scheduleUpdate();
  });

  button.addEventListener("pointerup", () => {
    if (dragMoved) suppressClickUntil = Date.now() + 700;
    pointerStart = null;
  });
  button.addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  button.addEventListener("click", (event) => {
    if (Date.now() > suppressClickUntil) return;
    event.preventDefault();
    event.stopImmediatePropagation();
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

  document.addEventListener("fullscreenchange", () => {
    baseHeight = getViewportHeight();
    scheduleUpdate();
  });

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
  if (virtualKeyboard && "addEventListener" in virtualKeyboard) {
    virtualKeyboard.addEventListener("geometrychange", scheduleUpdate);
  }

  scheduleUpdate();
})();
