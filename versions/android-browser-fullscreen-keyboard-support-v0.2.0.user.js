// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      0.2.0
// @description  Toggle full-screen mode and fit chat pages above the Android keyboard.
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  if (window.top !== window.self || !document.documentElement) return;

  const MIN_KEYBOARD_HEIGHT = 100;
  const html = document.documentElement;
  const viewport = window.visualViewport;
  const virtualKeyboard = navigator.virtualKeyboard;
  const root = document.createElement("div");
  root.style.cssText = "all:initial;position:fixed;z-index:2147483647;right:12px;bottom:16px;";

  const shadow = root.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      button {
        border: 0;
        border-radius: 999px;
        padding: 9px 13px;
        background: #202124;
        color: #fff;
        font: 13px/1.2 system-ui, sans-serif;
        box-shadow: 0 2px 8px #0005;
      }
    </style>
    <button type="button" title="Enter or exit full-screen mode">Enter full screen</button>
  `;
  html.appendChild(root);

  const button = shadow.querySelector("button");
  let frame = 0;
  let activeEditor = null;
  let baseHeight = getViewportHeight();
  let savedHeight = "";
  let savedHeightPriority = "";
  let savedOverflow = "";
  let savedOverflowPriority = "";
  let layoutAdjusted = false;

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
    const difference = Math.max(0, baseHeight - getViewportHeight());
    const apiHeight = virtualKeyboard && virtualKeyboard.boundingRect
      ? virtualKeyboard.boundingRect.height
      : 0;
    return Math.max(difference, apiHeight);
  }

  function adjustPage() {
    if (!layoutAdjusted) {
      savedHeight = html.style.getPropertyValue("height");
      savedHeightPriority = html.style.getPropertyPriority("height");
      savedOverflow = html.style.getPropertyValue("overflow-y");
      savedOverflowPriority = html.style.getPropertyPriority("overflow-y");
      layoutAdjusted = true;
    }
    html.style.setProperty("height", `${Math.round(getViewportHeight())}px`, "important");
    html.style.setProperty("overflow-y", "auto", "important");
  }

  function restorePage() {
    if (!layoutAdjusted) return;
    if (savedHeight) html.style.setProperty("height", savedHeight, savedHeightPriority);
    else html.style.removeProperty("height");
    if (savedOverflow) html.style.setProperty("overflow-y", savedOverflow, savedOverflowPriority);
    else html.style.removeProperty("overflow-y");
    layoutAdjusted = false;
  }

  function scrollEditorIntoView() {
    if (!activeEditor || !activeEditor.isConnected || !isEditable(activeEditor)) return;
    const visibleTop = viewport ? viewport.offsetTop : 0;
    const visibleBottom = visibleTop + (viewport ? viewport.height : window.innerHeight);
    const rect = activeEditor.getBoundingClientRect();
    if (rect.bottom > visibleBottom - 12 || rect.top < visibleTop + 12) {
      activeEditor.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
    }
  }

  function update() {
    frame = 0;
    const fullscreen = Boolean(document.fullscreenElement);
    const keyboardOpen = getKeyboardHeight() >= MIN_KEYBOARD_HEIGHT;

    button.textContent = fullscreen ? "Exit full screen" : "Enter full screen";
    button.title = fullscreen ? "Exit full-screen mode" : "Enter full-screen mode";

    if (fullscreen && keyboardOpen) {
      adjustPage();
      requestAnimationFrame(scrollEditorIntoView);
    } else {
      restorePage();
    }

    if (!keyboardOpen) baseHeight = Math.max(baseHeight, getViewportHeight());
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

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
