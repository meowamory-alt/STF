# Performance & Optimization Rules (Mobile + Desktop WebGL)

All changes to this codebase MUST obey these rules without exception. Preserve visual style, lighting, UI layout, controls, and gameplay behavior—never trade away performance for convenience.

---

## 1. WebGL, Three.js & Draw Calls

- **Cap device pixel ratio:** Keep `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.5 : 2))`. Never allow uncapped 3× DPR rendering on mobile.
- **Keep desk/setup draw calls low:** Never add dozens of unmerged static `THREE.Mesh` objects in loops (ribs, vents, rails, cables, screws, studs, fins).
  - Use `THREE.InstancedMesh` for repeated identical parts.
  - Merge static non-interactive geometries by material signature (as done in `pc_model_3d.js` via `_mergeStaticMeshesByMaterial`), skipping interactive raycast targets, transparent glass, animated RGB materials, and spinning hubs.
  - Reuse shared `BufferGeometry` and `Material` instances (e.g., `getSharedBoxGeo`, `_cableMatCache`, `_legoPlasticMatCache`, `_deliveryCartonMat`) instead of calling `new THREE.BoxGeometry()` or `new THREE.MeshStandardMaterial()` inside spawners or loops.
- **Freeze static transforms:** Set `matrixAutoUpdate = false` and call `updateMatrix()` once on all static room, furniture, and merged prop meshes/groups (`freezeStatic()`). Never freeze animated, shaking, or movable objects.
- **No unnecessary `MeshPhysicalMaterial`:** Never use `MeshPhysicalMaterial` unless `clearcoat` or `transmission` is strictly required. Never enable `transmission > 0` (it triggers a full second scene render pass every frame). Use `MeshStandardMaterial` for standard glass/metal/plastic.
- **Shadow budget discipline:**
  - Keep `castShadow = true` only on primary silhouettes (room walls, furniture, outer PC shell, main characters, throwable props).
  - Keep `castShadow = false` on all internal PC components (`pcInternals`), tiny sub-centimeter details (LEGO studs, cable combs, screws, port pins), and all RGB/accent `PointLight`s.
  - Keep shadow maps capped at `1024x1024`.
  - Never traverse hierarchies (`obj.traverse`) every frame to toggle `castShadow` or material opacity—cache the previous state and only update when it changes.

---

## 2. Dynamic `CanvasTexture` & Screen Uploads

- **Never enable mipmaps or high anisotropy on live-updated canvas textures:** Any `THREE.CanvasTexture` updated via `needsUpdate = true` at runtime (`mmTex`, `cmTex`, `phoneScrTex`, `thTex`, `acLedTex`, `remLcdTex`, `_aioLcdTex`) MUST use:
  ```js
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 1;
  ```

---

# Coding, Architecture & Edit Discipline Rules

All agents and contributors modifying this codebase MUST follow these rules. Focus on clean, minimal, stable code that never breaks working features.

---

## 1. Edit Discipline (Minimal & Scoped Changes)

- **Change only what was requested:** Never refactor working systems, rename symbols, reformat untouched sections, or rewrite unrelated modules unless explicitly asked.
- **No silent feature removals or redesigns:** Never delete gameplay mechanics, UI controls, shortcuts, dev-mode toggles, mobile touch handlers, or visual details to simplify code.
- **Surgical patching over full rewrites:** Modify targeted blocks in place rather than regenerating large files from scratch, which risks dropping edge-case fixes or subtle logic.
- **Keep desktop & mobile parity:** Every interaction added or edited must work across both desktop (pointer lock + keyboard + mouse) and touch/mobile controls (virtual joystick, look drag, tap/interact/throw buttons).

---

## 2. State Management & Single Source of Truth

- **Respect module boundaries:** Keep gameplay state (`state.js`), audio (`audio.js`), speedrun mini-game (`speedrun.js`), donations/chat (`donations.js`), NPCs (`cat.js`, `sister.js`, `gf.js`), store (`store.js`), 3D bridge (`bridge3d.js`), PC model (`pc_model_3d.js`), and the 3D scene loop cleanly separated.
- **Avoid duplicated or desynced state:** Whenever 3D visuals mirror core game state (delivery boxes, hazards, PC build, plugs, overlays), synchronize through one clear path and reset every mirrored `Map`/`Set`/cache inside `startRun()` / `restartRun()`.
- **Guard initialization order:** Never reference `const`/`let` variables before declaration inside helper functions called during startup (pass dependencies explicitly as arguments if needed).

---

## 3. Defensive Coding & Edge-Case Safety

- **Guard optional DOM & external APIs:** Always null-check optional DOM lookups (`if (el)`), wrap `localStorage` reads/writes in `try/catch`, and catch `audio.play()` / pointer-lock promise rejections cleanly.
- **Avoid `NaN`, `undefined`, and division-by-zero:** Clamp numeric inputs, timers, progress ratios (`0..1`), and denominators (`Math.max(epsilon, denom)`) before updating physics, HUD readouts, or transforms.
- **Never block the UI with native dialogs:** Do not use `alert()`, `confirm()`, or `prompt()`; use in-game toasts or modals.
- **Clean up timers & listeners:** Clear any `setInterval` / `setTimeout` on reset/close, and never attach duplicate `addEventListener` callbacks inside functions that run repeatedly (such as `startRun()`, `rebuild()`, or UI refresh functions).

---

## 4. Clean Code & Maintainability

- **No dead code or magic duplicates:** Remove unused variables, unreachable branches, and duplicated CSS rules when editing a block; extract repeated constants (dimensions, colors, thresholds) into named module constants rather than repeating literals.
- **Predictable naming:** Prefix hoisted scratch/cache variables clearly (e.g., `_rayHits`, `_hudAnimCache`, `_boxGeoCache`, `_tmpVec`) so future contributors know they are reused across frames and must not be stored by reference.
- **Keep hot-path functions flat and readable:** Avoid deep nested callbacks, hidden side effects, or creating closures inside tight loops (`animate()`, `update(dt)`, physics ticks).
- **Comments explain *why*, not *what*:** Add brief comments only for non-obvious invariants (coordinate anchors, skip lists for mesh merging, shadow exclusions, or browser quirks).

---

## 5. Verification Before Delivery

- **Syntax check every script block:** Run `node --check` on every `<script>` block (or JS module) after edits—never ship untested changes.
- **Runtime smoke check:** Verify initialization, `createShowcasePC()` / `rebuild()`, and restart paths run with zero `ReferenceError` / `TypeError` console errors.
- **Diff sanity check:** Review modified sections to confirm no unintended deletions, broken IDs, missing handlers, or visual/gameplay regressions were introduced.

---

# Automatic Handoff Workflow (When User Uploads an Edited `3d_mobile.html`)

Whenever the user uploads an edited `3d_mobile.html` (or external/Neon dev HTML build) into this repo, **automatically** run the following without waiting to be reminded:

1. **Read `PART 1–3` in the top HTML comment of `3d_mobile.html`** and inspect the **rolling log of the last 10+ updates** in `PART 3`—compare the newest `Edit Time` / `Previous Edit Time` against the latest commit on `origin/main` to catch stale copies or overwritten timestamps.
2. **Diff script-by-script** against current repo `3d_mobile.html`—flag any unexpected edits, deleted mechanics/IDs/dev buttons, or accidental reverts (`music/` silent fallback, `fanBayMap` `bayKey` in `quickKey`, `anisotropy = 1`, `_mergeStaticMeshesByMaterial` guards, PC details).
3. **Syntax-check all 19 inline `<script>` blocks** in both builds via Node and run a targeted mechanics audit on anything near the diff.
4. **Report findings first if anything looks broken.** If clean (or after fixing verified issues), ensure `PART 3` preserves at least the **last 10 rolling updates** (newest first, never overwriting previous entries), update repo `3d_mobile.html` (`DEV_MODE = true`), regenerate `3d_standalone.html` (`<title>Toxic Speedrunner 3D</title>`, `window.DEV_MODE = false`, without the dev-only top HTML comment), confirm exact code parity between both builds, commit, and push to `origin/main`.

