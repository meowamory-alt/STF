# ========================================================
# AUTO-COMPILER / BUNDLER FOR TOXIC SPEEDRUNNER
# Combines modular src files into standalone index.html
# ========================================================

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $rootDir) { $rootDir = "C:\Users\Acer\Desktop\toxic speedunner" }

$templatePath = Join-Path $rootDir "src\index.template.html"
$cssPath = Join-Path $rootDir "src\css\styles.css"
$outputPath = Join-Path $rootDir "index.html"
$testPath = Join-Path $rootDir "test.html"
$devPath = Join-Path $rootDir "dev.html"
$mirrorPath = "C:\Users\Acer\.gemini\antigravity\scratch\toxic-speedrunner\index.html"
$mirrorTestPath = "C:\Users\Acer\.gemini\antigravity\scratch\toxic-speedrunner\test.html"
$mirrorDevPath = "C:\Users\Acer\.gemini\antigravity\scratch\toxic-speedrunner\dev.html"

$jsFiles = @(
    "data_dialogues.js",
    "data_questions.js",
    "data_gf.js",
    "audio.js",
    "state.js",
    "peripherals.js",
    "environment.js",
    "donations.js",
    "gf.js",
    "store.js",
    "speedrun.js",
    "entities.js",
    "sister.js",
    "cat.js",
    "room_render.js",
    "main.js"
)

Write-Host "Compiling Toxic Speedrunner from modular src/..."

# 1. Read Template & CSS with UTF8 encoding
$utf8 = [System.Text.Encoding]::UTF8
$template = [System.IO.File]::ReadAllText($templatePath, $utf8)
$css = [System.IO.File]::ReadAllText($cssPath, $utf8)

# 2. Concatenate JS modules with UTF8 encoding
$sb = New-Object System.Text.StringBuilder
foreach ($f in $jsFiles) {
    $fullPath = Join-Path $rootDir "src\js\$f"
    if (Test-Path $fullPath) {
        $code = [System.IO.File]::ReadAllText($fullPath, $utf8)
        $sb.AppendLine("// --- MODULE: $f ---") | Out-Null
        $sb.AppendLine($code) | Out-Null
        $sb.AppendLine() | Out-Null
    } else {
        Write-Warning "Module missing: $fullPath"
    }
}
$allJs = $sb.ToString()

# Embed music so the generated HTML remains standalone.
$musicFiles = @("A_Slow_Measured_Breath.mp3", "Midnight_Window_View.mp3", "Glass_After_Three.mp3", "wireless_low_battery.mp3")
foreach ($musicFile in $musicFiles) {
    $musicPath = Join-Path $rootDir "src\audio\$musicFile"
    $encodedMusic = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($musicPath))
    $allJs = $allJs.Replace("src/audio/$musicFile", "data:audio/mpeg;base64,$encodedMusic")
}

# Embed 8-bit retro fonts into CSS so standalone HTML works offline.
$fontFiles = @("PressStart2P-Latin.woff2", "VT323-Latin.woff2")
foreach ($fontFile in $fontFiles) {
    $fontPath = Join-Path $rootDir "src\fonts\$fontFile"
    if (Test-Path $fontPath) {
        $encodedFont = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($fontPath))
        $css = $css.Replace("src/fonts/$fontFile", "data:font/woff2;base64,$encodedFont")
    }
}

# 3. Inject CSS, JS, and embedded images into template
$logoPath = Join-Path $rootDir "src\img\sparetime_foundry_logo.jpg"
if (Test-Path $logoPath) {
    $encodedLogo = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($logoPath))
    $template = $template.Replace("src/img/sparetime_foundry_logo.jpg", "data:image/jpeg;base64,$encodedLogo")
}
$compiled = $template.Replace("/* {{STYLES}} */", $css)
$compiled = $compiled.Replace("// {{SCRIPTS}}", $allJs)

# Dev build injects window.DEV_MODE = true before modules load
$devCompiled = $template.Replace("/* {{STYLES}} */", $css)
$devCompiled = $devCompiled.Replace("<title>Toxic Speedrunner</title>", "<title>Toxic Speedrunner [DEV MODE]</title>")
$devCompiled = $devCompiled.Replace("// {{SCRIPTS}}", "window.DEV_MODE = true;`n" + $allJs)

# 4. Save to index.html, test.html, and dev.html (UTF8 without BOM)
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($outputPath, $compiled, $utf8NoBom)
Write-Host "Successfully compiled main copy: $outputPath ($($compiled.Length) bytes)"
[System.IO.File]::WriteAllText($testPath, $compiled, $utf8NoBom)
Write-Host "Successfully compiled test copy: $testPath ($($compiled.Length) bytes)"
[System.IO.File]::WriteAllText($devPath, $devCompiled, $utf8NoBom)
Write-Host "Successfully compiled dev copy: $devPath ($($devCompiled.Length) bytes)"

# 5. Mirror to scratch
if (Test-Path (Split-Path -Parent $mirrorPath)) {
    [System.IO.File]::WriteAllText($mirrorPath, $compiled, $utf8NoBom)
    [System.IO.File]::WriteAllText($mirrorTestPath, $compiled, $utf8NoBom)
    [System.IO.File]::WriteAllText($mirrorDevPath, $devCompiled, $utf8NoBom)
    Write-Host "Mirrored to scratch: $mirrorPath, $mirrorTestPath & $mirrorDevPath"
}
