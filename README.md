# Android Browser Fullscreen Script (On-Screen Keyboard Support)

A Tampermonkey userscript for Android tablets that combines one-tap browser fullscreen with virtual-keyboard-aware chat layout fitting.

## Why this project exists

Many fullscreen scripts hide browser chrome but do not help when Android's on-screen keyboard covers a chat composer. The result is a fullscreen chat page where you cannot see what you are typing. This project focuses on that gap: keep the active composer and its surrounding chat content usable while the keyboard is open.

Unlike scripts that always translate the whole page or only scroll the focused input into view, v0.10.0 offers browser-native resizing and two targeted fitting modes. Depending on the selected mode, it can resize a suitable app container, move a fixed/sticky composer, scroll the page, or move only the composer area. It preserves locked ancestor scroll positions and existing CSS translations so the focused input does not get stranded or disappear. The interface supports all six United Nations official languages: Arabic, Chinese, English, French, Russian, and Spanish. Chinese is available in both Simplified and Traditional forms, for seven selectable options total.

## Install the recommended version

**Install [`android-fullscreen-keyboard.user.js`](android-fullscreen-keyboard.user.js).** This filename stays fixed across releases; userscript managers check `@version` for updates.

1. Install Tampermonkey or another userscript manager that supports userscripts.
2. Open [`android-fullscreen-keyboard.user.js`](android-fullscreen-keyboard.user.js) and install it.
3. Open a page and tap the floating button to enter fullscreen.
4. Focus the chat input and open the Android keyboard. The script measures the keyboard and tries to keep the input area visible.
5. Tap the floating button again to leave fullscreen.

The script manager must allow the userscript on all websites (`@match *://*/*`) so the built-in site manager can work across domains. Fullscreen is enabled on all websites by default. To restrict it, long-press the floating button, turn off **Enable fullscreen on all websites**, then add websites individually or import a newline-separated list. Add folders to organize the site list. A saved domain also matches its subdomains. The management button remains available on other pages so you can change the list.

The former v0.9.0 install URL is kept as a migration path for existing installs. It serves v0.10.0 and directs future checks to the fixed filename above.

## Floating button and settings

- **Tap** the floating button to enter or exit fullscreen.
- **Drag** it to reposition it.
- **Press and hold for about 500 ms** to open the settings panel.

The panel can change the interface language, button size, opacity, and display style; restore fullscreen after a reload; and enable or disable keyboard avoidance for the current site. Select one of the seven options in the Language menu: English, 简体中文, 繁體中文, Français, Русский, Español, or العربية. The Arabic interface uses right-to-left layout. The language, button settings, and website list are shared across sites when the userscript manager provides its storage API. The keyboard-avoidance switch is stored per site.

### Website list and folders

- **Enable fullscreen on all websites** is on by default, preserving the all-sites behavior.
- Turn it off to use only the websites in your list. You can add the current website, type a URL or domain, or import several addresses one per line.
- Create folders and select a folder before adding sites. Existing sites can be moved between folders or removed; deleting a folder moves its sites to **Unsorted**.
- A saved domain also enables its subdomains. For example, `example.com` matches `chat.example.com`.
- Use a userscript manager with `GM_getValue` and `GM_setValue` support (such as Tampermonkey) to share the list across websites. The local-storage fallback is isolated per site by the browser.
- The userscript still needs broad `@match` permission to show its manager on every website. In restricted mode, fullscreen and keyboard fitting are inactive on unlisted hosts.

The long-press panel is a settings panel, **not** a browser developer-tools or debugging console.

## How keyboard fitting works

In **Native resize** mode, the script asks the browser to resize page content when the keyboard opens. In the other modes, it uses the Virtual Keyboard API when available; otherwise, it checks whether `VisualViewport` indicates that the keyboard covers part of the page. Pinch-zoom changes are excluded from that fallback.

Choose a keyboard mode in the settings panel:

- **Native resize** asks the browser to resize page content when the keyboard opens.
- **Move input only** leaves the app layout intact and targets fixed/sticky composers or the composer area.
- **Shrink page** first tries to resize a suitable app container, then uses the targeted fitting fallbacks.

Script-driven fitting verifies whether the composer becomes visible after each adjustment. It tries to move a fixed or sticky composer, add scroll room and scroll the relevant page area, and finally move the composer area itself.

Temporary inline styles are restored when the keyboard closes, fullscreen ends, or keyboard avoidance is turned off. Each website has a different DOM and layout, so no userscript can guarantee identical fitting behavior on every site.

## Limitations

- Fullscreen requires browser support and a user gesture.
- Cross-origin iframe inputs cannot be inspected.
- Some browsers do not expose usable keyboard geometry. In those browsers, keyboard avoidance may not activate.
- Site-specific transforms, nested scrolling regions, and unusual app layouts can affect which fitting strategy works.
- The script changes page layout styles temporarily; disable keyboard avoidance for a site if its layout is incompatible.

## Code guide

See [`docs/code-guide.md`](docs/code-guide.md) for details on keyboard measurement, the fitting order, and restoration of temporary layout changes.

## Version history

The release numbers use `0.major.patch`: substantial milestones increment the middle number, while focused refinements increment the final number. The old release tags remain available for compatibility; the new `v0.x.x` tags follow the mapping below.

| Original file label | New release | Main change |
| --- | --- | --- |
| v1 | v0.1.0 | Initial keyboard-avoidance control |
| v2 | v0.2.0 | Fullscreen mode and viewport-aware input handling |
| v3 | v0.3.0 | Draggable floating control and smoother input scrolling |
| v4 | v0.4.0 | Move the fixed composer or scroll area above the keyboard |
| v5 | v0.4.1 | Smooth the keyboard offset transition |
| v6 | v0.5.0 | Customizable floating control and settings panel |
| v7 | v0.6.0 | Page-level keyboard lift, fullscreen restoration, and settings-code transfer |
| v8 | v0.6.1 | Limit the lift to the focused input's needs |
| Follow-up | v0.6.2 | Prefer browser-native viewport resizing |
| Follow-up | v0.6.3 | Avoid horizontal drift while lifting the page |
| Follow-up | v0.6.4 | Detect keyboard viewport resizing and target the chat frame |
| Follow-up | v0.6.5 | Ignore top/search inputs and avoid unsafe whole-page fallback |
| Rewrite | v0.7.0 | Use Virtual Keyboard overlay mode and verified, progressively targeted fitting strategies |
| Refinement | v0.8.0 | Add a persistent English / Simplified Chinese interface-language switch |
| Refinement | v0.8.1 | Add all UN official languages, including both Chinese scripts and RTL Arabic layout |
| Fix | v0.8.2 | Preserve locked scroll positions and existing translations to prevent the input from disappearing |
| Feature | **v0.9.0** | Manage allowed websites with manual entry, bulk import, and folders; keep all-sites mode enabled by default |
| Feature | **v0.10.0** | Add selectable native-resize, move-input, and shrink-page keyboard modes |

Previous scripts are archived in [`versions/`](versions/). The current installable version is [`android-fullscreen-keyboard.user.js`](android-fullscreen-keyboard.user.js); the former v0.9.0 filename remains as a migration path.

## License

Released under the Unlicense. See [`LICENSE`](LICENSE).
