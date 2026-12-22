# Toxic Speedrunner 3D — Lighting, PBR Materials & RGB Architecture Guide

Follow this guide whenever adding, tuning, or debugging any light source, wall/furniture material, store-bought light decor, or RGB emitter in `3d_game.html` and `src/js/pc_model_3d.js`. Keeping all lighting centralized prevents spaghetti light loops, fake-looking sticker glows, plastic sheen, and mobile GPU slowdowns.

---

## 1. Golden Rules (Non-Negotiable Invariants)

1. **Zero Shadows on RGB Lights:**
   - **Never** set `castShadow = true` on any RGB, accent, monitor, PC, or store-bought LED light.
   - Always create room point lights through `LIGHT_RIG.addPoint(category, ...)` (it forces `castShadow = false` unless `category === 'key' && allowShadow`).
   - Inside shared modules like `src/js/pc_model_3d.js`, explicitly write `light.castShadow = false;`.
   - **Only 1 shadow-casting light exists in the entire scene:** `ceilingLight` (`1024×1024`, `PCFSoftShadowMap`). Keep it at 1 for smooth mobile FPS.
2. **Hard Light-Count Budget (Mobile Forward-Rendering Safety):**
   - Keep total active Three.js lights **≤ 12** (currently **9 / 12**: 1 Hemisphere + 1 Spot + 5 room Points + 2 PC Points, leaving **3 free light slots** for future store-bought room lights!).
3. **No Fake Additive Glow Stickers on Walls / Floors / Lamps:**
   - Do **not** paste flat `AdditiveBlending` gradient planes/halos onto clean walls, ceiling cove strips, lamps, sconces, desk edges, or keyboard/mouse pads — they look fake and clutter walls reserved for store-bought decor.
   - Keep room walls clean so future store items (cove LED strips, neon signs, salt lamps, RGB wall panels, posters) can be mounted cleanly and paired with real `PointLight` slots from the remaining budget.
   - The only kept indirect bias plane is `backlightPlane` (subtle `0.28–0.42` opacity), visible **only** when the player actually buys/equips `monitor_rgb_backlight`.
4. **Real Rough PBR Surfaces (No Flat Plastic Colors):**
   - Never use flat solid-color `MeshStandardMaterial` with low roughness on walls, ceilings, wood floors, desks, or fabrics — it creates a plastic look ("reflecty without reflecting anything").
   - Always use procedural textured maps + matching bump maps and realistic matte roughness:
     - Painted drywall (`wallMat`, `ceilMat`): `makePlasterTexture` + `makePlasterBump`, `roughness: 0.96–0.98`, `metalness: 0.0`.
     - Wood floor (`floorMat`): `makeWoodFloorTexture` + `makeWoodFloorBump`, `roughness: 0.84`, `metalness: 0.0`.
     - Desk surface (`deskMat`): `makeDeskWoodTexture`, `roughness: 0.78`, `metalness: 0.04`.
     - Fabrics (`bedBlanketMat`, `bedHemMat`, `curtainMat`, `rugMat`): `makeFabricTexture` / woven `makeRugTexture`, `roughness: 0.96–0.98`, `metalness: 0.0`.
   - Always `.dispose()` old `CanvasTexture`s inside `applyTheme(id)` before replacing them.
5. **Natural ACES Filmic Balance:**
   - Renderer uses `THREE.ACESFilmicToneMapping` at `toneMappingExposure = 1.12`.
   - Keep RGB HSL lightness around `0.50–0.58`, saturation `0.78–0.88` so ACES preserves rich hues without washing out.
   - Keep `hemiLight` warm-grounded (`#3b2a22` ground, `0.20` lights-off / `0.48` lights-on) so dark mode feels cozy instead of blind black.
6. **PC Casing RGB Ownership:**
   - PC casing RGB is user-controllable via `pcRgbState` + `PC_RGB_PRESETS` (`3d_game.html`), driving `showcasePC.updateAnimation(dt, t, pcLit, mode, null, { brightness, dualA, dualB })`:
     - **Short tap on PC casing (`shellMeshes` / top-front RGB button):** Turn ON if off, or cycle mode/single color (`Rainbow Wave`, `Warm Breathe`, `Theme Dual`, `Cozy Ember`, `Warm Amber`, `Sunset Peach`, `Ice Cyan`, `Cozy Violet`, `Emerald`, `Midnight Blue`, `Crimson`, `Soft White`).
     - **Hold on PC casing (`≥ 380ms`):** Dim brightness smoothly to `0%` and turn OFF. Release and tap again to turn back ON.
   - Glass panels (`sideGlass`, `frontGlass`) stay tagged `'glass'` so clicking glass still toggles glass visibility.

---

## 2. Current Light Registry (Budget: 9 / 12 Lights — 3 Free Slots for Store Items)

| Variable / Light | Owner File | Type | Role / Category | Position | `castShadow` | Intensity (Normal / Off) | Distance / Decay |
|---|---|---|---|---|---|---|---|
| `hemiLight` | `3d_game.html` | `HemisphereLight` | Base sky/warm-floor bounce | global | `false` | `0.48` (on) / `0.20` (off) × cloud | N/A |
| `ceilingLight` | `3d_game.html` | `PointLight` | Primary warm **`key`** (`1024×1024`) | `(0, 3.00, 0)` | **`true`** | `16.5` × `lightFade` | `20 / 1.45` |
| `sconceLight` | `3d_game.html` | `PointLight` | Warm golden wall **`practical`** | `(4.75, 2.72, -3.50)` | `false` | `5.8` × `lightFade` | `10 / 1.45` |
| `lampLight` | `3d_game.html` | `PointLight` | Cozy amber bedside **`practical`** | `(-2.90, 1.08, -3.38)` | `false` | `7.5` (on) / `0` (off) | `9.0 / 1.42` |
| `moonLight` | `3d_game.html` | `SpotLight` | Cool night window fill | `(-1.65, 2.8, -6.5)` | `false` | `6.2` × cloud dim | `14 / 1.25` |
| `lightningLight` | `3d_game.html` | `PointLight` | Storm **`weather`** flash | `(-1.65, 2.5, -5.0)` | `false` | `0`–storm peak | `26 / 1.0` |
| `monitorLight` | `3d_game.html` | `PointLight` | Desk/screen **`rgb`** spill | `(1.45, 1.58, -2.72)` | `false` | `2.6` (mon) / `3.8–4.8` (backlight) | `6.5 / 1.50` |
| `chamberLight` | `pc_model_3d.js` | `PointLight` | Internal PC **`rgb`** glow | local `(0.08, 0.12, 0.22)` | `false` | `0`–`4.4` × `brightness` | `4.5 / 1.40` |
| `underglowLight` | `pc_model_3d.js` | `PointLight` | External PC **`rgb`** desk spill | local `(0.25, -0.59, 0.78)` | `false` | `0`–`4.8` × `brightness` | `6.2 / 1.30` |

### Free Store-Light Slots: 3 Remaining
Reserve slots 10–12 for future store-bought physical light fixtures (e.g., wall cove LED strips, neon wall sign, salt/desk lamp). Every store-bought RGB light must call `LIGHT_RIG.addPoint('rgb', ...)` so `castShadow` stays `false`.

---

## 3. Lifecycle Checklist When Adding New Lights

1. Respect **Normal (`lightOn = true`)**, **Dark Cozy (`lightOn = false`)**, **PC Off (`pcOn = false`)**, and **Blackout (`powerState.totalMoney <= 0`)** inside `animate()`.
2. Keep store-bought lights hidden & `intensity = 0` until purchased & equipped.
3. Update `LIGHT_RIG.applyTheme(th)` only if the light should follow room themes.
4. Run `python3 build_3d.py` after editing `3d_game.html` or `src/js/pc_model_3d.js`, then verify zero errors in headless Chrome and audit that only `ceilingLight` has `castShadow = true`.

---

## 4. Past Audit Lessons (Don't Repeat)

- **Flat additive wall washes look fake:** Removed default ceiling cove strips, cove wall-wash planes, sconce/lamp halos, desk edge glow planes, and KB/mouse ovals. Matte textured walls reacting to real `PointLight` decay look much more natural.
- **Flat colors with low roughness feel plasticky:** Always pair walls, ceilings, floors, desks, and fabrics with subtle procedural grain textures + bump maps and realistic roughness (`0.78–0.98`).
- **`pcGroup` orientation:** `pcGroup.rotation.y = -Math.PI / 2` means local `+X` faces the player (`+Z`) and local `+Z` (tempered glass) faces left (`-X`, toward desk mat & monitors).
- **PC `strip: true` vs `stripTier: 'ambient'`:** Drive `chamberLight` + `underglowLight` from *any* active `rgbMats` (scaled by count & `pcRgbState.brightness`) so Max Build PC always glows properly.
