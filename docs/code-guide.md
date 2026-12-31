# Code Guide

This guide describes the current `android-fullscreen-keyboard.user.js` implementation.

## Startup and UI

The userscript runs in the top-level page and exits inside frames. It creates a floating fullscreen button and settings panel in a Shadow DOM, which helps isolate the controls from site CSS. The panel is built with DOM methods and a constructed stylesheet, with a regular `<style>` fallback for browsers that do not support adopted stylesheets.

Button appearance, position, and interface language are stored through the userscript manager's `GM_getValue` and `GM_setValue` APIs when available. Otherwise, the script falls back to site-local storage. The keyboard-avoidance setting is stored per site. The settings panel and floating button labels support the six UN official languages, with separate Simplified and Traditional Chinese options. Changing languages updates the visible labels, sets the panel's language metadata, and persists the selection; Arabic uses right-to-left direction.

Website settings include an all-sites switch, a normalized hostname list, and user-created folders. All-sites mode is enabled by default. In restricted mode, a listed hostname also matches its subdomains, while the floating button remains available on unlisted pages for settings access. A userscript manager with global GM storage is required to share this list across origins; the local-storage fallback is origin-scoped.

## Keyboard measurement

In **Native resize** mode, the script adds `interactive-widget=resizes-content` to the viewport meta tag while fullscreen is active and restores the original value afterward. In the **Move input only** and **Shrink page** modes, it enables `navigator.virtualKeyboard.overlaysContent` when supported and restores the browser's prior value when fullscreen ends or keyboard avoidance is disabled.

If the Virtual Keyboard API is unavailable or has no useful rectangle, the script compares the layout viewport with the visual viewport. A significant visual-viewport reduction is treated as keyboard coverage only when the page is not pinch-zoomed.

## Composer fitting

On each scheduled update, the script finds the active editable element, including an active element inside an open shadow root. If fullscreen is active and the keyboard covers the page, it finds a nearby composer-sized ancestor and measures the distance between its bottom edge and the keyboard's top edge.

Native resize first asks the browser to resize content. If the composer still overlaps the keyboard, script-driven fitting uses the following adjustments; the container-resize step is enabled only in **Shrink page** mode:

1. Resize a large app container so its internal layout can reflow. If this succeeds, scrollable message lists are kept pinned to their newest content.
2. Apply a vertical translation to a fixed or sticky ancestor.
3. Add temporary bottom padding and scroll the nearest scroll container.
4. Translate the composer area and raise its stacking order.

The script measures the composer after each attempted adjustment. Failed attempts are reverted before the next strategy is tried. Successful style changes are stored with their original values and priorities, then restored when fitting is no longer required. Before adjusting the page, it records scroll positions on non-scrollable ancestors and restores them between fitting passes so an adjustment cannot strand the focused input. Reversion also checks that the site has not changed a style value since the script applied it, and vertical translations are composed with any existing CSS `translate`.

## Update scheduling and restoration

Focus, input, resize, visual-viewport, virtual-keyboard, and fullscreen events schedule one update per animation frame. This coalesces related browser events and avoids doing repeated geometry work during a single frame.

Fullscreen restoration after a page reload is deferred until a user click, because browsers generally require a user gesture to enter fullscreen. The setting panel's long-press gesture is separate from the fullscreen toggle.

## Limitations

- Cross-origin frame content is inaccessible to the parent page.
- Browser keyboard geometry support differs, and the fallback depends on visual viewport resizing.
- Every site structures its composer and scroll containers differently; the nearest fitting strategy may not match every layout.
- Temporary layout changes can interact with site-specific CSS. The per-site keyboard-avoidance switch can disable those changes.
- The long-press panel controls settings; it is not a browser developer-tools console.
