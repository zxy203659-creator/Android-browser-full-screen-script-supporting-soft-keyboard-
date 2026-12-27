# Code Guide

This document explains the current `fullscreen-script-v6.2.user.js` implementation. It describes behavior rather than duplicating the source.

## 1. Userscript startup

The metadata block makes the script available to userscript managers on web pages. The script exits inside iframes and waits until the document root exists. Its floating control and settings panel are mounted in a Shadow DOM so ordinary site styles are less likely to affect them.

## 2. Measuring the Android keyboard

The script listens to:

- `window.visualViewport` resize and scroll events.
- `navigator.virtualKeyboard` geometry changes when that API exists.
- Window resize events as a fallback.

It estimates the keyboard's top edge from the visible viewport and compares it with the Virtual Keyboard API's bounding rectangle when available. If the browser has already reduced the visible area to avoid the keyboard, that reduced viewport is the starting point. The script does not assume the full keyboard height must be added again.

## 3. Choosing how far to move the page

When fullscreen is active and an editable element has focus, v6.2 checks the element's bounding rectangle against the keyboard-safe visible area. It computes:

1. How far the bottom of the focused input is below the keyboard-safe boundary.
2. How much the input can move before its top would cross the viewport's top safety margin.
3. The keyboard's measured height as an upper bound.

If the browser's native viewport resize has already kept the input above the keyboard, the computed lift is zero and the script leaves the page position alone. Otherwise, the chosen lift is only the smallest positive amount allowed by all three constraints. The script also adds the current animated lift back to the measured rectangle before calculating the next target; without this correction, each animation frame could misread its own movement and oscillate.

The fallback page lift is applied to the document root with a vertical transform. The control receives an equal counter-transform so it remains reachable while the page moves. The original inline transform and its priority are saved and restored when the keyboard closes. A userscript cannot call Android native window APIs such as `adjustResize`; the browser exposes its native keyboard handling to web pages through viewport and keyboard geometry APIs.

## 4. Fast keyboard transitions

Keyboard events are coalesced into one page update per animation frame. A single interpolation loop moves toward the latest lift target. If the keyboard opens, closes, or reopens before the previous movement finishes, that loop changes direction toward the new target; it does not queue multiple independent animations.

The focused input is checked after the visual viewport has settled. This avoids repeated scrolling while Android is still resizing the viewport.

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
