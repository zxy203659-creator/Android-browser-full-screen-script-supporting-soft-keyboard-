# Contributing

Issues and focused pull requests are welcome. For a behavior change, open an issue first so the expected browser behavior can be agreed on before implementation.

## Before submitting

- Keep the installable userscript self-contained and dependency-free.
- Preserve the existing language support and update the interface strings in all seven language options when adding user-facing controls.
- Run `node --check` on changed `.user.js` files.
- Check local Markdown links with `node .github/scripts/check-links.mjs`.
- For keyboard-layout changes, include the Android browser, device orientation, keyboard, and affected website in the report. Browser-specific behavior may still need a real-device check.

Pull requests should describe the user-visible change, how it was checked, and any known browser limitations.
