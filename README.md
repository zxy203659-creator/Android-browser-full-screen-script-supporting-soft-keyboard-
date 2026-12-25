# Android Tablet One-Click Full-Screen Script

A Tampermonkey userscript for Android tablets. It adds a floating full-screen control and helps keep chat input fields visible when the virtual keyboard opens.

## Features

- Toggle page full-screen mode from an on-page control.
- Fit the page to the visible viewport while the keyboard is open.
- Scroll the focused chat input into view.
- Drag the floating control to a convenient position.

## Install

1. Install Tampermonkey or another userscript manager in a supported browser.
2. Open [`android-tablet-one-click-full-screen.user.js`](android-tablet-one-click-full-screen.user.js) and install it.
3. Open an AI chat page and use the floating full-screen icon.

The script matches all websites because AI chat services use different domains. To limit it to selected websites, edit the `@match` metadata before installing.

## Version history

- **v1** — Keyboard avoidance control and fixed chat-composer lift.
- **v2** — One full-screen control, viewport fitting, and focused-input scrolling.
- **v3** — Draggable icon, smoother viewport transitions, and debounced scrolling.

The Git tags `v1`, `v2`, and `v3` preserve each release in the repository history.

## Compatibility

Full-screen mode requires browser support for the Fullscreen API and must be started by tapping the on-page control. Keyboard behavior varies between Android browsers; the script uses `VisualViewport` when available and the Virtual Keyboard API when supported.

## License

This project is released under the Unlicense. See [LICENSE](LICENSE).
