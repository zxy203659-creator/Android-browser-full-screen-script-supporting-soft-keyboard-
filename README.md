# Android Tablet One-Click Full-Screen Script

A Tampermonkey userscript for Android tablets. It adds a draggable floating control for page full-screen mode and moves chat content above the virtual keyboard.

> [!IMPORTANT]
> **Use v6 by default.** Versions v1-v5 are kept for historical display and comparison only; they have known issues and are not recommended for everyday use.

## Install the latest version (v6)

1. Install Tampermonkey or another userscript manager in a supported browser.
2. Open [`fullscreen-script-v6.user.js`](fullscreen-script-v6.user.js) and choose **Install**.
3. Open an AI chat page. The floating full-screen button appears near the right edge.
4. Tap the button once to enter full-screen mode. Tap it again to leave full-screen mode.
5. Focus the chat input and open the Android keyboard. The script smoothly raises the input area and keeps the focused field visible.

The current installable script in the repository root is [`fullscreen-script-v6.user.js`](fullscreen-script-v6.user.js). Historical copies are named [`fullscreen-script-v1.user.js`](fullscreen-script-v1.user.js) through [`fullscreen-script-v5.user.js`](fullscreen-script-v5.user.js); do not install those unless you are comparing versions.

## Open the settings / debug panel

The panel is labeled **Floating Button Settings** in v6. To open it, **press and hold the floating button for about half a second (500 ms)**, then release. A normal short tap toggles full-screen mode; dragging moves the button and does not open the panel.

The panel lets you:

- Adjust the button size and opacity.
- Switch between an icon and a text label.
- Reset the button to its original position.
- Save its current position as the default position.

Close the panel with the **×** button. If a long press starts moving the button instead, keep your finger still until the panel opens.

## Keyboard behavior

While full-screen mode is active, v6 measures the keyboard using the visual viewport and, where available, the Virtual Keyboard API. It smoothly adjusts the fixed chat composer or the relevant scroll area's bottom padding, then checks that the focused input remains visible. Keyboard and fullscreen behavior depends on browser support and varies across Android browsers and chat websites.

## Version archive

- **v1-v3** — Earlier assistant-authored iterations, retained as Git tags and named script snapshots.
- **v4-v5** — Intermediate keyboard-offset and smoothing iterations.
- **v6** — Latest version; configurable floating button and long-press settings panel.

The Git tags `v1` through `v5` and the versioned script files preserve the earlier releases. The current default branch contains v6.

## Website matching

The userscript matches all websites because AI chat services use different domains. To restrict it to selected sites, edit the `@match` metadata before installing.

## License

This project is released under the Unlicense. See [LICENSE](LICENSE).
