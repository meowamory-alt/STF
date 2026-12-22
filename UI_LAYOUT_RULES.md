# UI & Viewport Layout Rules (Strict 16:9 Architecture)

All game rendering and in-game DOM UIs operate inside a strict **16:9 (`1280x720`)** coordinate space so resizing, shrinking, or fullscreening never shifts furniture, walking paths, player chair/AFK state, or UI proportions.

## 1. Strict 16:9 Container & Black Letterboxing (`src/css/styles.css`)
- `html, body` uses `background: #000000` with flex centering so any non-16:9 viewport gets clean black bars on the sides or top/bottom.
- `#game-container` is sized strictly to `min(100vw, calc(100vh * 16 / 9))` by `min(100vh, calc(100vw * 9 / 16))` with `overflow: hidden`.
- `<canvas id="gameCanvas">` has fixed logical resolution `1280x720` (`LOGICAL_W x LOGICAL_H` in `src/js/main.js`) and scales via CSS `width: 100%; height: 100%;`.

## 2. All In-Game UIs Must Live Inside `#ui-stage` (`src/index.template.html`)
- `<div id="ui-stage">` is `1280px x 720px` (`position: absolute; top: 0; left: 0; transform-origin: top left; transform: scale(var(--ui-scale, 1)); pointer-events: none;`).
- `updateUIScale()` in `src/js/main.js` sets `--ui-scale` to `container.clientWidth / 1280` on startup and on every `window` `resize`.
- **Rules for every new UI element:**
  1. Place the HTML inside `<div id="ui-stage">` in `src/index.template.html`.
  2. Never use `position: fixed` or `vw`/`vh` units for in-game UIs; always use `position: absolute` in `1280x720` pixel coordinates.
  3. Add `pointer-events: auto;` on interactive panels/buttons inside `#ui-stage` (so clicks work while non-UI areas pass through to `<canvas>`).
  4. Never place non-canvas coordinates or entity positions in `resizeGame()` — the `1280x720` world initializes once (`_layoutInitialized = true`).

## 3. Right-Dock Overlap Prevention (`syncRightDockUI()` in `src/js/state.js`)
- Any panel docked on the right side (`#virtual-chat-dock`, `#donation-alert`, `#gf-panel`, `#store-panel`, or future right-side panels) must be coordinated through `window.syncRightDockUI()` so no two panels overlap.
- `#gf-panel` is anchored at `top: 390px` with `max-height: 290px; overflow-y: auto;` so it stays strictly below `#virtual-chat-dock` (`top: 52px; height: 330px;`) and never overflows the `720px` stage.
