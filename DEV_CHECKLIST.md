# Toxic Speedrunner — Development & Feature Safety Checklist

Follow this checklist for every new feature or edit so existing systems never break.

## 1. Layout & UI (Strict `1280x720` + 4K Supersampling)
- Read `UI_LAYOUT_RULES.md` before adding any DOM UI.
- All in-game UI must live inside `<div id="ui-stage">` (`1280px x 720px`) using `position: absolute` (never `position: fixed`, `vw`, or `vh`).
- Interactive UI elements inside `#ui-stage` need `pointer-events: auto;`.
- Any right-side panel must be coordinated through `window.syncRightDockUI()` in `src/js/state.js` (never toggle `#virtual-chat-dock` visibility directly).
- Keep `LOGICAL_W = 1280`, `LOGICAL_H = 720` unchanged in `src/js/main.js` (`_layoutInitialized = true`).

## 2. Restart & State Ownership
- Every stateful manager (`cat`, `innerGame`, `donationManager`, `gf`, `storeManager`) owns its own `reset()` method.
- If you add a new field, timer, DOM popup, or speed modifier slot:
  - Reset it inside that manager's `reset()` method (called by `window.restartRun()` in `src/js/main.js`).
  - Never use `window.location.reload()` for restarting — `restartRun()` preserves fullscreen.
- Always guard cross-module references in earlier-loaded files (like `state.js`) with `window.<name>` instead of bare `const` names to avoid Temporal Dead Zone `ReferenceError`s.

## 3. Speed Modifiers, Input & Collisions
- Add a dedicated slot in `innerGame.speedModifiers` (`src/js/speedrun.js`) for any new speed buff/debuff so unrelated effects never overwrite each other.
- If adding a clickable or draggable canvas object, check click priority order in `src/js/main.js` and ensure drag/swipe interactions don't fire unintended trailing `click` events.
- Solid floor objects must call `resolveSolidBoxCollision` in `src/js/entities.js` and draw before `player.draw(ctx)` in `src/js/main.js`.

## 4. Verification Before Finishing
1. Run `powershell -ExecutionPolicy Bypass -File "build.ps1"` to compile `index.html` and `test.html`.
2. Load `test.html` in headless Chrome (`--dump-dom` with stderr logging) and verify zero `Uncaught` / `ReferenceError` / `TypeError` / `SyntaxError` messages.
