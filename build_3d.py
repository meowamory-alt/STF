#!/usr/bin/env python3
"""
Bundler for Toxic Speedrunner 3D (Mobile / Standalone Single-File Build).
Combines 3d_game.html + Three.js (r160 UMD/CJS) + src/js/* + base64 fonts/img/audio
into a single self-contained 3d_mobile.html that works over file://, content://, and HTTP.
"""
import base64
import os
import re
import urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
INPUT_HTML = os.path.join(ROOT, "3d_game.html")
OUTPUT_HTML = os.path.join(ROOT, "3d_mobile.html")
THREE_CJS_CACHE = "/tmp/three.cjs"
THREE_CJS_URL = "https://unpkg.com/three@0.160.0/build/three.cjs"


def ensure_three_cjs() -> str:
    if not os.path.exists(THREE_CJS_CACHE) or os.path.getsize(THREE_CJS_CACHE) < 100_000:
        print(f"Downloading {THREE_CJS_URL}...")
        urllib.request.urlretrieve(THREE_CJS_URL, THREE_CJS_CACHE)
    with open(THREE_CJS_CACHE, "r", encoding="utf-8") as f:
        code = f.read()
    # Escape </script> if it ever appears inside JS strings
    code = code.replace("</script>", "<\\/script>")
    return (
        "<script>\n"
        "(function(){\n"
        "var exports = {};\n"
        "var module = { exports: exports };\n"
        + code
        + "\nwindow.THREE = module.exports;\n"
        "})();\n"
        "</script>"
    )


def b64_file(rel_path: str, mime: str) -> str:
    full = os.path.join(ROOT, rel_path)
    if not os.path.exists(full):
        print(f"WARNING: Missing asset {full}")
        return rel_path
    with open(full, "rb") as f:
        encoded = base64.b64encode(f.read()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def main():
    with open(INPUT_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    # 1. Embed fonts
    for font_name in ["PressStart2P-Latin.woff2", "VT323-Latin.woff2"]:
        rel = f"src/fonts/{font_name}"
        html = html.replace(rel, b64_file(rel, "font/woff2"))

    # 2. Embed logo image
    html = html.replace(
        "src/img/sparetime_foundry_logo.jpg",
        b64_file("src/img/sparetime_foundry_logo.jpg", "image/jpeg"),
    )

    # 3. Remove importmap and inject bundled Three.js
    three_script = ensure_three_cjs()
    html = re.sub(
        r'<script type="importmap">.*?</script>',
        lambda _: three_script,
        html,
        count=1,
        flags=re.DOTALL,
    )

    # 4. Pre-encode audio files
    audio_map = {}
    for audio_name in [
        "A_Slow_Measured_Breath.mp3",
        "Midnight_Window_View.mp3",
        "Glass_After_Three.mp3",
        "wireless_low_battery.mp3",
        "gf_text_notification.mp3",
    ]:
        rel = f"src/audio/{audio_name}"
        audio_map[rel] = b64_file(rel, "audio/mpeg")

    # 5. Inline all <script src="./src/js/..."></script>
    def inline_js(match):
        rel_path = match.group(1)
        full = os.path.join(ROOT, rel_path)
        if not os.path.exists(full):
            print(f"WARNING: Missing JS {full}")
            return match.group(0)
        with open(full, "r", encoding="utf-8") as jf:
            js_code = jf.read()
        for audio_rel, data_uri in audio_map.items():
            js_code = js_code.replace(audio_rel, data_uri)
        js_code = js_code.replace("</script>", "<\\/script>")
        return f"<script>\n// --- MODULE: {rel_path} ---\n{js_code}\n</script>"

    html = re.sub(
        r'<script src="\./(src/js/[^"]+)"></script>',
        inline_js,
        html,
    )

    # 6. Convert main <script type="module"> + import * as THREE from 'three'; to classic <script>
    html = html.replace(
        "<script type=\"module\">\r\nimport * as THREE from 'three';",
        "<script>\n(function(){\nconst THREE = window.THREE;",
    )
    html = html.replace(
        "<script type=\"module\">\nimport * as THREE from 'three';",
        "<script>\n(function(){\nconst THREE = window.THREE;",
    )
    # Close the IIFE right before the final </script>\n</body>
    html = re.sub(
        r"</script>\s*</body>",
        "})();\n</script>\n</body>",
        html,
        count=1,
    )

    with open(OUTPUT_HTML, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)

    size_mb = os.path.getsize(OUTPUT_HTML) / (1024 * 1024)
    print(f"Successfully built standalone mobile 3D HTML: {OUTPUT_HTML} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
