# 3D Build Workflow Note

Always apply every feature, fix, or change to **both** 3D builds:

- **`3d_mobile.html`** — Dev kit build (`DEV_MODE = true`) used for testing everything.
- **`3d_standalone.html`** — Release build (`DEV_MODE = false`).

## Rules
1. Never ship or commit a 3D change to only one of these files.
2. When building from source (`src/3d_game.template.html` and `src/js/*`), run `python3 build_3d.py` so both `3d_mobile.html` and `3d_standalone.html` are regenerated together.
3. If editing the compiled HTML files directly, apply the exact same change to both `3d_mobile.html` and `3d_standalone.html`, keeping `window.DEV_MODE = true` in `3d_mobile.html` and `window.DEV_MODE = false` in `3d_standalone.html`.

## RGB Spill Guardrails

- Never use square or rectangular additive planes, floor puddle quads, or per-panel halo planes to fake RGB spill. They create hard-edged, uneven patches.
- Keep the actual LED/panel geometry emissive; use restrained real `PointLight`s with `decay: 2` for smooth spill, and keep RGB lights shadow-free.
- Verify RGB falloff with room lights both on and off in both builds.
- Keep matching changes in both compiled builds and the source template when the corresponding code exists. The template may omit newer build-only features; do not regenerate over those builds from stale source just to propagate an RGB change.

---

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
- **No unnecessary `MeshPhysicalMaterial`:** Never use `MeshPhysicalMaterial` unless `clearcoat` or `transmission` is strictly required. Never enable `transmission > 0` (it triggers a full second scene render pass every frame). Keep `MeshStandardMaterial` for standard glass/metal/plastic; keep `clearcoat` where glossy PC visuals benefit from it (e.g., yoga ball, mini cars).
- **Light & shader budget (`intensity = 0` is not free):** Do not dynamically add/remove lights mid-game (causes shader-recompilation freezes), and avoid adding unnecessary real-time `PointLight`s/`SpotLight`s. Follow the **RGB Spill Guardrails** above—do not use additive planes/sprites to fake wall/desk/floor RGB spill.
- **Zero-opacity visual culling:** For pure visual transparent layers or `THREE.Sprite`s, toggle `.visible = material.opacity > 0.001` instead of leaving `opacity = 0` meshes rasterizing. Never hide invisible raycast hitboxes or groups containing still-visible children.
- **Shadow budget discipline:**
  - Keep **at most 1** shadow-casting light in the room (`ceilingLight`), capped at `1024x1024`.
  - Keep `castShadow = true` only on primary silhouettes (room walls, furniture, outer PC shell, main characters, throwable props).
  - Keep `castShadow = false` on all internal PC components (`pcInternals`), tiny sub-centimeter details (LEGO studs, cable combs, screws, port pins), and all RGB/accent `PointLight`s.
  - Leave `shadowMap.autoUpdate` enabled unless dirty-tracking is explicitly requested and wired to every light/mover/rebuild trigger, so shadows never go stale.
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

