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
   - Keep total active Three.js lights **≤ 12** (currently **10 / 12**: 1 Hemisphere + 1 Spot + 6 room/device Points + 2 PC Points, leaving **2 free light slots**!).
3. **No Fake Additive Glow Stickers on Walls / Floors / Lamps:**
   - Do **not** paste flat `AdditiveBlending` gradient planes/halos onto walls, floors, ceiling cove strips, lamps, sconces, desk edges, or keyboard/mouse pads. Square/rectangular RGB planes and per-panel halo planes create hard-edged, uneven patches.
   - Keep the LED/panel geometry itself emissive. For environmental RGB spill, use restrained real `PointLight`s with `decay: 2`, no shadows, and one light per coherent fixture/group; tune light intensity and distance instead of adding planes.
   - Check the spill with room lights both on and off. Wall/floor illumination should fade naturally without visible square or tile-shaped boundaries.
4. **Real Rough Surfaces (No Glossy / Glassy Sheen):**
   - Walls, ceiling, and trim (`wallMat`, `ceilMat`, `trimMat`): **no textures or bump maps** — keep flat theme color with **maximum roughness** (`roughness: 1.0`, `metalness: 0.0`, `envMapIntensity: 0.0`) so they react softly to light with zero glassy sheen.
   - Wood floor (`floorMat`): `makeWoodFloorTexture` + `makeWoodFloorBump`, `roughness: 0.84`, `metalness: 0.0`.
   - Desk surface (`deskMat`): `makeDeskWoodTexture`, `roughness: 0.78`, `metalness: 0.04`.
   - Fabrics (`bedBlanketMat`, `bedHemMat`, `curtainMat`, `rugMat`): `makeFabricTexture` / woven `makeRugTexture`, `roughness: 0.96–0.98`, `metalness: 0.0`.
   - Always `.dispose()` old `CanvasTexture`s inside `applyTheme(id)` before replacing them.
5. **Natural ACES Filmic Balance:**
   - Renderer uses `THREE.ACESFilmicToneMapping` at `toneMappingExposure = 1.12`.
   - Keep RGB HSL lightness around `0.50–0.58`, saturation `0.78–0.88` so ACES preserves rich hues without washing out.
   - Keep `hemiLight` warm-grounded (`#3b2a22` ground, `0.20` lights-off / `0.52` lights-on) so dark mode feels cozy instead of blind black.
6. **PC Casing RGB Ownership:**
   - PC casing RGB is user-controllable via `pcRgbState` + `PC_RGB_PRESETS` (`3d_game.html`), driving `showcasePC.updateAnimation(dt, t, pcLit, mode, null, { brightness, dualA, dualB })`:
     - **Short tap on PC casing (`shellMeshes` / top-front RGB button):** Turn ON if off, or cycle mode/single color (`Rainbow Wave`, `Warm Breathe`, `Theme Dual`, `Cozy Ember`, `Warm Amber`, `Sunset Peach`, `Ice Cyan`, `Cozy Violet`, `Emerald`, `Midnight Blue`, `Crimson`, `Soft White`).
     - **Hold on PC casing (`≥ 380ms`):** Dim brightness smoothly to `0%` and turn OFF. Release and tap again to turn back ON.
   - Glass panels (`sideGlass`, `frontGlass`) stay tagged `'glass'` so clicking glass still toggles glass visibility.

---

## 2. Current Light Registry (Budget: 10 / 12 Lights — 2 Free Slots for Store Items)

| Variable / Light | Owner File | Type | Role / Category | Position | `castShadow` | Intensity (Normal / Off) | Distance / Decay |
|---|---|---|---|---|---|---|---|
| `hemiLight` | `3d_game.template.html` | `HemisphereLight` | Base sky/warm-floor bounce | global | `false` | `0.52` (on) / `0.20` (off) × cloud | N/A |
| `ceilingLight` | `3d_game.template.html` | `PointLight` | Warm **`key`** linked to ceiling diffuser (`1024×1024`) | `(ROOM_CX, 2.60, ROOM_CZ)` | **`true`** | `19.5` × `lightFade` | `22 / 1.45` |
| `lampLight` | `3d_game.template.html` | `PointLight` | Cozy amber bedside **`practical`** | `(-2.90, 1.12, -3.38)` | `false` | `7.5` (on) / `0` (off) | `9.0 / 1.42` |
| `moonLight` | `3d_game.template.html` | `SpotLight` | Cool night window fill | `(-1.65, 2.8, -6.5)` | `false` | `6.2` × cloud dim | `14 / 1.25` |
| `lightningLight` | `3d_game.template.html` | `PointLight` | Storm **`weather`** flash | `(-1.65, 2.5, -5.0)` | `false` | `0`–storm peak | `26 / 1.0` |
| `monitorLight` | `3d_game.template.html` | `PointLight` | Desk/screen **`rgb`** spill | `(1.45, 1.58, -2.72)` | `false` | `2.6` (mon) / `3.8–4.8` (backlight) | `6.5 / 2.0` |
| `deskUnderglowLight` | `3d_mobile.html` / `3d_standalone.html` | `PointLight` | Desk **`rgb`** underglow | `(1.63, DESK_Y - 0.22, -2.62)` | `false` | `0`–`3.0` × effective brightness | `5.2 / 2.0` |
| `hexWallLight` | `3d_mobile.html` / `3d_standalone.html` | `PointLight` | Hex-wall **`rgb`** wash | `(1.52, 2.74, -3.55)` | `false` | `0`–`2.2` × effective brightness | `6.2 / 2.0` |
| `chamberLight` | `pc_model_3d.js` | `PointLight` | Internal PC **`rgb`** glow | local `(0.08, 0.12, 0.22)` | `false` | `0`–`4.4` × `brightness` | `4.5 / 1.40` |
| `underglowLight` | `pc_model_3d.js` | `PointLight` | External PC **`rgb`** desk spill | local `(0.25, -0.59, 0.78)` | `false` | `0`–`4.8` × `brightness` | `6.2 / 1.30` |

### Free Store-Light Slots: 2 Remaining
Reserve slots 11–12 for future store-bought physical light fixtures (e.g., wall cove LED strips, neon wall sign, salt/desk lamp). Every store-bought RGB light must call `LIGHT_RIG.addPoint('rgb', ...)` so `castShadow` stays `false`.

---

## 3. Lifecycle Checklist When Adding New Lights

1. Respect **Normal (`lightOn = true`)**, **Dark Cozy (`lightOn = false`)**, **PC Off (`pcOn = false`)**, and **Blackout (`powerState.totalMoney <= 0`)** inside `animate()`.
2. Keep store-bought lights hidden & `intensity = 0` until purchased & equipped.
3. Update `LIGHT_RIG.applyTheme(th)` only if the light should follow room themes.
4. Run `python3 build_3d.py` only when the source template contains the current features being changed. If the compiled builds contain newer build-only code, update both builds directly and edit the template only where corresponding code exists; do not overwrite newer builds from stale source. Verify zero runtime errors and audit that only `ceilingLight` has `castShadow = true`.

---

## 4. Past Audit Lessons (Don't Repeat)

- **Flat additive wall washes look fake:** Removed default ceiling cove strips, cove wall-wash planes, sconce/lamp halos, desk edge glow planes, and KB/mouse ovals. Matte textured walls reacting to real `PointLight` decay look much more natural.
- **RGB spill must not look tiled or square:** Keep spill on restrained physical lights; never add floor quads, rectangular wall washes, or one halo plane per RGB panel.
- **Flat colors with low roughness feel plasticky:** Always pair walls, ceilings, floors, desks, and fabrics with subtle procedural grain textures + bump maps and realistic roughness (`0.78–0.98`).
- **`pcGroup` orientation:** `pcGroup.rotation.y = -Math.PI / 2` means local `+X` faces the player (`+Z`) and local `+Z` (tempered glass) faces left (`-X`, toward desk mat & monitors).
- **PC `strip: true` vs `stripTier: 'ambient'`:** Drive `chamberLight` + `underglowLight` from *any* active `rgbMats` (scaled by count & `pcRgbState.brightness`) so Max Build PC always glows properly.
