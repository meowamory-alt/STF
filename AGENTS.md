# 3D Build Workflow Note

Always apply every feature, fix, or change to **both** 3D builds:

- **`3d_mobile.html`** — Dev kit build (`DEV_MODE = true`) used for testing everything.
- **`3d_standalone.html`** — Release build (`DEV_MODE = false`).

## Rules
1. Never ship or commit a 3D change to only one of these files.
2. When building from source (`src/3d_game.template.html` and `src/js/*`), run `python3 build_3d.py` so both `3d_mobile.html` and `3d_standalone.html` are regenerated together.
3. If editing the compiled HTML files directly, apply the exact same change to both `3d_mobile.html` and `3d_standalone.html`, keeping `window.DEV_MODE = true` in `3d_mobile.html` and `window.DEV_MODE = false` in `3d_standalone.html`.
