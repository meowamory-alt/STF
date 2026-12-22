# Toxic Speedrunner 3D — Lighting & RGB Architecture Guide

Follow this guide whenever adding, tuning, or debugging any light source, RGB emitter, glow halo, or room theme in `3d_game.html` and `src/js/pc_model_3d.js`. Keeping all lighting centralized prevents spaghetti light loops, harsh clipping, broken shadows, and mobile GPU slowdowns.

---

## 1. Golden Rules (Non-Negotiable Invariants)

1. **Zero Shadows on RGB Lights:**
   - **Never** set `castShadow = true` on any RGB, accent, monitor, cove, underglow, or PC internal light.
   - Always pass through `LIGHT_RIG.createPoint()` / `LIGHT_RIG.createSpot()` (or explicitly write `light.castShadow = false;` inside shared modules like `src/js/pc_model_3d.js`).
   - **Only 1 shadow-casting light exists in the entire scene:** `ceilingLight` (`1024×1024`, `PCFSoftShadowMap`). Keep it at 1 so `3d_mobile.html` stays smooth.
2. **Hard Light-Count Budget (Mobile Forward-Rendering Safety):**
   - Total active Three.js lights across `3d_game.html` + `pc_model_3d.js` must stay **≤ 12** (currently 12 exact: 1 Hemisphere + 1 Spot + 8 room Points + 2 PC Points).
   - For extra ambient glow, strips, button LEDs, wall washes, or halos, **use unlit additive glow planes (`AdditiveBlending`, `depthWrite: false`) instead of adding more `PointLight`s**.
3. **Never Leave RGB Emitters "Unlit":**
   - A `MeshBasicMaterial` colored strip alone looks like a flat sticker. Every major RGB zone must pair:
     1. The physical emitter strip (`MeshBasicMaterial` or emissive `MeshStandardMaterial`),
     2. A soft additive wall/floor wash texture (`CanvasTexture` + `THREE.AdditiveBlending` + `depthWrite: false`), and
     3. A shared shadowless `PointLight` (only for major zones, respecting the ≤ 12 budget).
4. **Cozy Warm-vs-Cool Balance (ACES Filmic Safe):**
   - Renderer uses `THREE.ACESFilmicToneMapping` at `toneMappingExposure = 1.24`.
   - ACES desaturates extreme brightness toward white. Keep RGB HSL colors in the **velvety zone**:
     - Saturation: `0.80–0.92`
     - Lightness: `0.50–0.64`
   - Always contrast **warm practicals** (amber bedside lamp `#ffaa5a`, golden sconce `#ffcf7d`, warm ceiling `#ffe6c2`, warm floor bounce `#2c1f1a`) against **cool/dual-tone theme RGB** (cove washes, desk underglow, monitor backlight, PC RGB).
   - Never let `ceilingLight` exceed ~`16.0` intensity — overpowering the room washes out cozy RGB accents.
   - Never let `hemiLight` drop below `0.22` during lights-off cozy mode (avoid blind pitch-black voids unless power is `$0.00` blackout).
5. **Single Source of Truth (`LIGHT_RIG` + `applyTheme`):**
   - Every room light must be registered in `LIGHT_RIG` in `3d_game.html` with a category (`'key'`, `'practical'`, `'rgb'`, `'weather'`).
   - Whenever `applyTheme(id)` changes a room theme, update `LIGHT_RIG.applyTheme(th)` so cove washes, desk underglow, and hemisphere tint match the theme automatically.
6. **Prevent Z-Fighting & Raycast Blocking on Glow Planes:**
   - Offset wall-wash planes `0.02m–0.065m` in front of walls/foam and floor-wash planes `0.004m` above `rugMesh` (`y = 0.024`).
   - Never pass glow planes/halos to `tagObj()` — they must stay invisible to raycasts.

---

## 2. Current Light Registry (Budget: 12 / 12 Lights, 1 Shadow Caster)

| Variable / Light | Owner File | Type | Role / Category | Position | `castShadow` | Intensity (Normal / Dim) | Distance / Decay |
|---|---|---|---|---|---|---|---|
| `hemiLight` | `3d_game.html` | `HemisphereLight` | Base warm/cool sky-floor bounce | global | `false` | `0.56` (on) / `0.24` (off) × cloud dim | N/A |
| `ceilingLight` | `3d_game.html` | `PointLight` | Primary warm **`key`** (`1024×1024`) | `(0, 3.00, 0)` | **`true`** | `15.0` × `lightFade` | `19 / 1.28` |
| `sconceLight` | `3d_game.html` | `PointLight` | Warm golden wall **`practical`** | `(4.75, 2.72, -3.50)` | `false` | `6.2` × `lightFade` | `10.5 / 1.35` |
| `lampLight` | `3d_game.html` | `PointLight` | Cozy amber bedside **`practical`** | `(-2.90, 1.08, -3.38)` | `false` | `7.2` (on) / `0` (off) | `8.5 / 1.30` |
| `moonLight` | `3d_game.html` | `SpotLight` | Cool night window fill | `(-1.65, 2.8, -6.5)` | `false` | `6.8` × cloud dim | `14 / 1.15` |
| `lightningLight` | `3d_game.html` | `PointLight` | Storm **`weather`** flash | `(-1.65, 2.5, -5.0)` | `false` | `0`–storm peak | `26 / 1.0` |
| `monitorLight` | `3d_game.html` | `PointLight` | Desk/screen **`rgb`** spill | `(1.45, 1.58, -2.72)` | `false` | `6.4` (backlight) / `3.8` (mon) / `0.1` | `7.0 / 1.32` |
| `coveWashBackLight` | `3d_game.html` | `PointLight` | Back-wall **`rgb`** (`th.accent`) | `(0, 2.95, -2.45)` | `false` | `5.8` (on) / `7.6` (off) | `12.5 / 1.22` |
| `coveWashRoomLight` | `3d_game.html` | `PointLight` | Rear-room **`rgb`** (`th.accent2`) | `(0.15, 2.95, 2.30)` | `false` | `5.2` (on) / `7.0` (off) | `13.0 / 1.22` |
| `deskUnderglowLight` | `3d_game.html` | `PointLight` | Under-desk **`rgb`** floor/rug wash | `(1.75, 0.56, -2.02)` | `false` | `4.8` (on) / `6.4` (off) | `6.8 / 1.35` |
| `chamberLight` | `pc_model_3d.js` | `PointLight` | Internal PC **`rgb`** hardware glow | local `(0.08, 0.12, 0.22)` | `false` | `0`–`4.8` (scales w/ RGB parts) | `4.5 / 1.40` |
| `underglowLight` | `pc_model_3d.js` | `PointLight` | External PC **`rgb`** desk/wall spill | local `(0.25, -0.58, 0.78)` | `false` | `0`–`5.2` (scales w/ RGB parts) | `6.2 / 1.30` |

### Additive Glow Washes (0 Extra Light Cost, `depthWrite: false`, `AdditiveBlending`)
- `coveGlowMeshes` (4 gradient strips directly below the ceiling cove LEDs; back strip clears window top `y=2.70`).
- `deskEdgeGlowFloor` & `deskEdgeGlowLip` (soft front desk RGB floor bounce & under-lip wash).
- `backlightPlane` (large multi-stop monitor RGB backlight wash over wall/acoustic panels when upgraded).
- `deskBackAmbientPlane` (subtle cozy halo behind monitors whenever `game.pcOn`).
- `lampHalo` & `sconceHalo` (soft warm additive bloom around bedside lamp & wall sconce).
- `kbGlowPlane` & `mouseGlowPlane` (subtle desk-mat surface glow beneath keyboard & mouse).

---

## 3. How to Add a New Light or RGB Feature Safely

1. **Decide if it needs a real light at all:**
   - Small LEDs, switches, buttons, tiny strips, or halos → **Use an additive `CanvasTexture` plane/sprite only.**
   - Major room-illuminating zone → Check the table above; **reuse/shift an existing wash light** before adding a 13th light.
2. **Always register via `LIGHT_RIG` (`3d_game.html`):**
   - For RGB: `LIGHT_RIG.addPoint('rgb', color, intensity, distance, decay, x, y, z)` (forces `castShadow = false`).
   - For warm practicals: `LIGHT_RIG.addPoint('practical', ...)`.
3. **Wire all 4 lifecycle states in `animate()` / `applyTheme()`:**
   - **Normal (`lightOn = true`)** — balanced cozy glow alongside `ceilingLight`.
   - **Cozy Dark Stream (`lightOn = false`)** — RGB washes boost gently (~`1.28–1.35×`) while `ceilingLight` dims via `lightFade`.
   - **PC Off (`pcOn = false`)** — monitor backlight, PC `chamberLight`/`underglowLight`, and peripheral glows power down cleanly.
   - **Blackout (`powerState.totalMoney <= 0`)** — all powered room lights & RGB washes drop to `0` (moonlight/lightning remain).
4. **Update materials thoughtfully:**
   - Roughness `0.60–0.65` on wood floors lets RGB bounce visibly; roughness `0.85–0.88` on walls scatters softly without chalky deadness.
5. **Verify on `3d_mobile.html`:**
   - Run `python3 build_3d.py` after any edit to `3d_game.html` or `src/js/pc_model_3d.js`.
   - Confirm zero WebGL/JS console errors in headless Chrome and verify all PC/mobile targets compile cleanly.

---

## 4. Known Pitfalls Found in Past Audits (Don't Repeat These)

- **PC `strip: true` vs `stripTier: 'ambient'`:** `maxBuildPc()` set `strip: true`, which mapped to `stripTier = 'dual'`, leaving `hasUnderglow = false` so even a maxed-out PC cast zero light! Fixed by driving `chamberLight` + `underglowLight` from *any* active `rgbMats` inside `pc_model_3d.js` (scaled by part count).
- **`underglowLight` hidden under solid chassis:** Placing a PC light directly under the solid base let the desk hide the glass-side glow; positioning the spill light slightly forward-right of `GLASS_Z` lights both the desk and right wall naturally.
- **Dead `#0b1120` ground bounce in `hemiLight`:** Using near-black cool navy for the hemisphere ground color sucked all warmth out of lower walls and furniture. Switched to warm espresso `#35231b`.
- **Single flat `backlightPlane` hidden by default:** Room looked flat behind the monitors when unupgraded. Added a subtle `deskBackAmbientPlane` whenever `game.pcOn` and enlarged `backlightPlane` when upgraded.
- **Theme changes ignoring lights:** `applyTheme()` previously updated `coveLedMat` / `deskTrimMat` colors without updating any light colors, causing mismatched lighting on non-Midnight themes. Now routed through `LIGHT_RIG.applyTheme(th)`.
