# Android Tablet Keyboard-Aware Fullscreen

A Tampermonkey userscript focused on one frustrating Android tablet problem: when a virtual keyboard opens over a fullscreen AI chat page, the chat composer and the conversation can be hidden behind it.

This project began because many fullscreen and floating-button scripts handle the fullscreen control, but do not adapt the page to Android's on-screen keyboard. The goal here is to keep the active chat input reachable without blindly moving the whole page by the keyboard's full height.

## Why use this script?

- **Keyboard-first behavior:** keyboard geometry is observed through `VisualViewport` and the Virtual Keyboard API when the browser exposes them.
- **Native-first layout:** when the browser already resizes the visible page for the keyboard, the script does not add another full-keyboard offset.
- **Only fit the chat composer:** the latest release ignores search boxes and fields focused in the top portion of the screen. It moves the page only when a lower-page composer belongs to a large chat frame that extends behind the keyboard.
- **Works when Edge resizes the layout viewport:** if the browser does not expose keyboard geometry, the script compares the viewport against its size when the input first received focus.
- **Designed for rapid keyboard changes:** keyboard movement is eased toward the latest measured target, so repeated open/close events update the same animation instead of creating a queue of stale animations.
- **Usable fullscreen control:** the floating button can be moved and styled, and its settings can be copied between installations.
- **A documented archive:** older releases remain available for comparison, but are not recommended for daily use.

Behavior still depends on Android browser APIs and on how each chat site positions its composer. This userscript cannot invoke native Android window APIs or control the browser's address bar; it uses only the viewport and keyboard information exposed to web pages.

## Install the recommended release

**Install v6.4.1**, the current release. Do not install the older archived versions for normal use; several were experimental and have known limitations.

1. Install Tampermonkey or another userscript manager in a browser that supports userscripts.
2. Open [`fullscreen-script-v6.4.1.user.js`](fullscreen-script-v6.4.1.user.js) and install it.
3. Open the AI chat page where you want to use it.
4. Tap the floating icon on the right side to enter fullscreen. Tap it again to exit.
5. Focus the chat composer and open the Android keyboard. Search boxes and inputs focused in the top portion of the screen are ignored. The script checks the large chat frame containing a lower-page composer and conversation. If it cannot confidently find that frame, it leaves the page still. Otherwise, it moves the page only when the keyboard covers the frame.

The userscript currently matches all sites (`@match *://*/*`) because AI services use different domains. If you only want it on selected sites, edit the `@match` metadata before installing.

## Open the settings panel

The v6.4.1 control has a settings panel, not a browser developer-tools console. **Press and hold the floating button without moving it for about 500 ms**, then release. A short tap toggles fullscreen; dragging moves the button.

The panel can:

- Change the button size and opacity.
- Switch between an icon and a text label.
- Reset the button position or save a preferred default position.
- Restore fullscreen after a page reload. The browser may require your first tap after reload before it can re-enter fullscreen.
- Export a settings code on one installation and import it on another.

To sync settings between the userscript and a companion PWA, use **Copy settings code** in one app, then **Import settings code** in the other. Clipboard access may be unavailable on some pages; in that case, copy the code from the prompt.

## Version policy

Version numbers reflect the size of the change: integer versions mark a substantial capability change; a decimal version marks a focused refinement.

| Original file label | Release version | Main change |
| --- | --- | --- |
| v1 | v1 | Initial keyboard-avoidance control |
| v2 | v2 | Fullscreen mode and viewport-aware input handling |
| v3 | v3 | Draggable floating control and smoother input scrolling |
| v4 | v4 | Move the fixed composer or scroll area above the keyboard |
| v5 | v4.1 | Smooth the keyboard offset transition; a focused refinement |
| v6 | v5 | Add a customizable floating control and settings panel |
| v7 | v6 | Add page-level keyboard lift, fullscreen restoration, and settings-code transfer |
| v8 | v6.1 | Limit the lift to the focused input's needs to reduce over-scrolling |
| Follow-up | v6.2 | Prefer browser-native viewport resizing and add only the remaining lift |
| Follow-up | v6.3 | Move the whole page only when the keyboard overlays it; prevent horizontal drift |
| Follow-up | v6.4 | Detect keyboard viewport resizing and align the whole chat frame, not just the input |
| Follow-up | **v6.4.1** | Ignore top/search inputs and avoid lifting when no chat frame can be identified |

Archived scripts are in [`versions/`](versions/). They are retained for history and comparison only. The latest installable script, [`fullscreen-script-v6.4.1.user.js`](fullscreen-script-v6.4.1.user.js), is kept at the repository root.

## Code guide

The implementation walkthrough is in [`docs/code-guide.md`](docs/code-guide.md). It explains the keyboard measurement, bounded page lift, animation, settings panel, and known limitations without putting code excerpts in this README.

## License

Released under the Unlicense. See [`LICENSE`](LICENSE).
