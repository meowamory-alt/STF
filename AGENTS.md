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
