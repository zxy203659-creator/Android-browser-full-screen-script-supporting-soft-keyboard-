# Code Guide

This document explains the current `fullscreen-script-v6.3.user.js` implementation. It describes behavior rather than duplicating the source.

## 1. Userscript startup

The metadata block makes the script available to userscript managers on web pages. The script exits inside iframes and waits until the document root exists. Its floating control and settings panel are mounted in a Shadow DOM so ordinary site styles are less likely to affect them.

## 2. Measuring the Android keyboard

The script listens to:

- `window.visualViewport` resize and scroll events.
- `navigator.virtualKeyboard` geometry changes when that API exists.
- Window resize events as a fallback.

It estimates the keyboard's top edge from the visible viewport and compares it with the Virtual Keyboard API's bounding rectangle when available. The keyboard is considered to cover page content only when its top edge is above the bottom of the visible viewport. If the browser has already resized the viewport so its bottom meets the keyboard, overlap is zero and the page is not translated.

## 3. Choosing how far to move the page

When fullscreen is active and an editable field has focus, v6.3 uses that focus only as evidence that the virtual keyboard may be open. It does not align to the input rectangle. The page lift is the vertical overlap between the visible viewport bottom and the keyboard top. This moves the conversation and composer together instead of leaving other lower-page content under the keyboard.

The lift is applied to the document root as a vertical translation. The translation is placed before the site's computed transform so it is a screen-space vertical movement; appending it after a rotated or skewed transform can introduce horizontal drift. The floating control receives the opposite vertical translation so it stays in place. The original inline transform and its priority are restored when the keyboard closes.

Moving a whole page cannot increase the available screen area: content near the top may move out of view while content near the bottom is revealed. The page can then be scrolled normally. A userscript cannot call Android native window APIs such as `adjustResize`; it can only use viewport and keyboard geometry exposed by the browser.

## 4. Fast keyboard transitions

Keyboard events are coalesced into one page update per animation frame. A single interpolation loop moves toward the latest lift target. If the keyboard opens, closes, or reopens before the previous movement finishes, that loop changes direction toward the new target; it does not queue multiple independent animations.

No input-specific `scrollIntoView` action is performed during keyboard fitting. This avoids moving only the composer or its scroll container while leaving the rest of the chat view in the wrong position.

## 5. Floating control and settings

The control supports tapping to toggle fullscreen, dragging to move, and a stationary 500 ms long press to open settings. A short movement cancels the long-press timer so dragging does not accidentally open the panel.

Settings are stored in `localStorage` for the current site. The export/import buttons encode the appearance and position settings as a portable Base64 string. Fullscreen itself is restored only after a user gesture, because browsers generally require a gesture to enter fullscreen.

## 6. Limitations and troubleshooting

- Fullscreen requires the browser's Fullscreen API and a user gesture.
- Some apps or browser modes do not expose keyboard geometry to web pages.
- Chat sites may put the input in a nested scrolling region, a transformed container, a cross-origin frame, or a custom element. The script may not be able to identify every layout.
- The root transform can interact with site layouts that already transform the document root. The script restores the prior inline transform but cannot account for every site-specific composition rule.
- The script does not provide a technical developer-tools console. Its long-press panel controls the floating button and setting synchronization.

If a site behaves incorrectly, disable the userscript for that site first, then compare its layout and browser's viewport behavior before changing the keyboard measurement logic.
