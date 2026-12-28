// ==UserScript==
// @name         Android Browser Fullscreen Script (On-Screen Keyboard Support)
// @namespace    https://github.com/zxy203659-creator/Android-tablet-one-click-full-screen-script
// @version      0.1.0
// @description  Lift chat inputs above the Android virtual keyboard.
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  if (window.top !== window.self) return;

  const MIN_KEYBOARD_HEIGHT = 100;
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
    <button type="button" aria-pressed="true" title="Toggle keyboard avoidance">
      Keyboard lift: on
    </button>
  `;
  document.documentElement.appendChild(root);

  const button = shadow.querySelector("button");
  let enabled = true;
  let activeEditor = null;
  let baseHeight = getViewportHeight();
  let frame = 0;
  const originalStyles = new WeakMap();

  function getViewportHeight() {
    return Math.max(
      window.innerHeight || 0,
      document.documentElement.clientHeight || 0,
      viewport ? viewport.height : 0
    );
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

  function getFixedComposer(node) {
    let current = node;
    while (current && current !== document.body && current !== document.documentElement) {
      const style = getComputedStyle(current);
      if (style.position === "fixed" && style.bottom !== "auto") {
        const original = originalStyles.get(current);
        const bottom = original ? original.computedBottom : Number.parseFloat(style.bottom);
        if (Number.isFinite(bottom)) return { element: current, bottom };
      }
      current = current.parentElement;
    }
    return null;
  }

  function restoreComposer() {
    document.querySelectorAll("[data-keyboard-lift-v1]").forEach((element) => {
      const original = originalStyles.get(element);
      if (original && original.inlineBottom) {
        element.style.setProperty("bottom", original.inlineBottom, original.priority);
      } else {
        element.style.removeProperty("bottom");
      }
      element.removeAttribute("data-keyboard-lift-v1");
      originalStyles.delete(element);
    });
    root.style.bottom = "16px";
  }

  function update() {
    frame = 0;
    if (!enabled || !activeEditor || !activeEditor.isConnected) {
      restoreComposer();
      return;
    }

    const viewportHeight = viewport ? viewport.height : getViewportHeight();
    const viewportTop = viewport ? viewport.offsetTop : 0;
    const viewportDifference = Math.max(0, baseHeight - viewportHeight - viewportTop);
    const apiHeight = virtualKeyboard && virtualKeyboard.boundingRect
      ? virtualKeyboard.boundingRect.height
      : 0;
    const keyboardHeight = Math.max(viewportDifference, apiHeight);

    if (keyboardHeight < MIN_KEYBOARD_HEIGHT) {
      restoreComposer();
      return;
    }

    restoreComposer();
    const composer = getFixedComposer(activeEditor);
    if (composer) {
      originalStyles.set(composer.element, {
        computedBottom: composer.bottom,
        inlineBottom: composer.element.style.getPropertyValue("bottom"),
        priority: composer.element.style.getPropertyPriority("bottom")
      });
      composer.element.dataset.keyboardLiftV1 = "true";
      composer.element.style.setProperty(
        "bottom",
        `calc(${composer.bottom}px + ${Math.round(keyboardHeight)}px)`,
        "important"
      );
    }

    root.style.bottom = `calc(${Math.round(keyboardHeight)}px + 16px)`;
    requestAnimationFrame(() => {
      if (!activeEditor || !activeEditor.isConnected) return;
      const visibleBottom = viewport
        ? viewport.offsetTop + viewport.height
        : window.innerHeight;
      const rect = activeEditor.getBoundingClientRect();
      if (rect.bottom > visibleBottom - 12 || rect.top < 12) {
        activeEditor.scrollIntoView({ block: "center", behavior: "auto" });
      }
    });
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  button.addEventListener("click", () => {
    enabled = !enabled;
    button.textContent = enabled ? "Keyboard lift: on" : "Keyboard lift: off";
    button.setAttribute("aria-pressed", String(enabled));
    if (enabled) scheduleUpdate();
    else restoreComposer();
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
        restoreComposer();
        baseHeight = getViewportHeight();
      }
    }, 100);
  }, true);

  if (viewport) {
    viewport.addEventListener("resize", scheduleUpdate);
    viewport.addEventListener("scroll", scheduleUpdate);
  }
  window.addEventListener("resize", () => {
    if (!activeEditor) baseHeight = getViewportHeight();
    scheduleUpdate();
  });
  if (virtualKeyboard && "addEventListener" in virtualKeyboard) {
    virtualKeyboard.addEventListener("geometrychange", scheduleUpdate);
  }
})();
