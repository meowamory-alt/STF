#!/usr/bin/env python3
"""
Bundler for Toxic Speedrunner 3D builds:
  - 3d_game_dev.html        (Modular PC Dev build, DEV_MODE = true)
  - 3d_mobile.html          (Standalone compiled Mobile Dev build, DEV_MODE = true)
  - 3d_standalone.html      (Standalone compiled PC build, DEV_MODE = false)
  - 3d_dev_standalone.html  (Standalone compiled PC Dev build, DEV_MODE = true)
"""
import base64
import os
import re
import urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
INPUT_HTML = os.path.join(ROOT, "3d_game.html")
THREE_CJS_CACHE = "/tmp/three.cjs"
THREE_CJS_URL = "https://unpkg.com/three@0.160.0/build/three.cjs"


def ensure_three_cjs() -> str:
    if not os.path.exists(THREE_CJS_CACHE) or os.path.getsize(THREE_CJS_CACHE) < 100_000:
        print(f"Downloading {THREE_CJS_URL}...")
        urllib.request.urlretrieve(THREE_CJS_URL, THREE_CJS_CACHE)
    with open(THREE_CJS_CACHE, "r", encoding="utf-8") as f:
        code = f.read()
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


def set_dev_flag(html: str, dev_mode: bool, title_suffix: str = "") -> str:
    val = "true" if dev_mode else "false"
    html = html.replace(
        "window.TOXIC_SPEEDRUNNER_3D = true; window.DEV_MODE = false;",
        f"window.TOXIC_SPEEDRUNNER_3D = true; window.DEV_MODE = {val};",
    )
    if title_suffix:
        html = html.replace(
            "<title>Toxic Speedrunner 3D</title>",
            f"<title>Toxic Speedrunner 3D {title_suffix}</title>",
        )
    return html


def compile_standalone(base_html: str, three_script: str, audio_map: dict, font_map: dict, logo_uri: str) -> str:
    html = base_html
    for rel, uri in font_map.items():
        html = html.replace(rel, uri)
    html = html.replace("src/img/sparetime_foundry_logo.jpg", logo_uri)

    html = re.sub(
        r'<script type="importmap">.*?</script>',
        lambda _: three_script,
        html,
        count=1,
        flags=re.DOTALL,
    )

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

    html = html.replace(
        "<script type=\"module\">\r\nimport * as THREE from 'three';",
        "<script>\n(function(){\nconst THREE = window.THREE;",
    )
    html = html.replace(
        "<script type=\"module\">\nimport * as THREE from 'three';",
        "<script>\n(function(){\nconst THREE = window.THREE;",
    )
    html = re.sub(
        r"</script>\s*</body>",
        "})();\n</script>\n</body>",
        html,
        count=1,
    )
    return html


def write_output(filename: str, content: str):
    out_path = os.path.join(ROOT, filename)
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)
    size_mb = os.path.getsize(out_path) / (1024 * 1024)
    print(f"Built {filename} ({size_mb:.2f} MB)")


def main():
    with open(INPUT_HTML, "r", encoding="utf-8") as f:
        raw_html = f.read()

    # 1. Modular PC Dev build (3d_game_dev.html)
    write_output("3d_game_dev.html", set_dev_flag(raw_html, True, "[DEV MODE]"))

    # Prepare embedded assets for standalone builds
    three_script = ensure_three_cjs()
    font_map = {
        f"src/fonts/{name}": b64_file(f"src/fonts/{name}", "font/woff2")
        for name in ["PressStart2P-Latin.woff2", "VT323-Latin.woff2"]
    }
    logo_uri = b64_file("src/img/sparetime_foundry_logo.jpg", "image/jpeg")
    audio_map = {
        f"src/audio/{name}": b64_file(f"src/audio/{name}", "audio/mpeg")
        for name in [
            "A_Slow_Measured_Breath.mp3",
            "Midnight_Window_View.mp3",
            "Glass_After_Three.mp3",
            "wireless_low_battery.mp3",
            "gf_text_notification.mp3",
        ]
    }

    # 2. Standalone PC Normal build (3d_standalone.html)
    standalone_normal = compile_standalone(set_dev_flag(raw_html, False), three_script, audio_map, font_map, logo_uri)
    write_output("3d_standalone.html", standalone_normal)

    # 3. Standalone Mobile Dev build (3d_mobile.html) & Standalone PC Dev build (3d_dev_standalone.html)
    standalone_dev = compile_standalone(set_dev_flag(raw_html, True, "[DEV MODE]"), three_script, audio_map, font_map, logo_uri)
    write_output("3d_mobile.html", standalone_dev)
    write_output("3d_dev_standalone.html", standalone_dev)


if __name__ == "__main__":
    main()
