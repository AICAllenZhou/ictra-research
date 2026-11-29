# Render both videos side by side (one process each), mux each with its audio, and join them into one combined file.
#   powershell -File render_all.ps1 [-Tabs 4] [-Fresh]
# -Fresh deletes existing chunks first (needed whenever timing or pictures changed). Without it, finished chunks are reused.
# Two processes x 4 tabs with a capped frame cache is the fastest setting that stayed within memory on the 31 GB machine.
param([int]$Tabs = 4, [switch]$Fresh, [ValidateSet("EN", "ZH")][string]$Lang = "EN", [string]$Ver = "v4")
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$final = 'C:\Users\allen\Documents\Projects\ICTRA\videos\final'
$chunks = 'out\chunks'
New-Item -ItemType Directory -Force $chunks | Out-Null
# English and Chinese caption versions are separate compositions and separate output files.
$sfx = if ($Lang -eq 'ZH') { 'ZH' } else { '' }
$tag = if ($Lang -eq 'ZH') { '_ZH' } else { '' }
$comps = @(@("Presentation$sfx", 'presentation', 'PresentationVideo'), @("Demo$sfx", 'demo', 'DemoVideo'))
# -Fresh only clears the chunks of the language being rendered, so the other language's chunks stay reusable.
if ($Fresh) { Get-ChildItem $chunks -File | Where-Object { $_.Name -match "^(Presentation|Demo)${sfx}_\d" } | Remove-Item -Force }
Get-ChildItem $chunks -File | Where-Object Name -match 'part' | Remove-Item -Force

$sw = [Diagnostics.Stopwatch]::StartNew()
cmd /c "node render.mjs bundle out\bundle > out\bundle.log 2>&1"
if ($LASTEXITCODE -ne 0) { Get-Content out\bundle.log -Tail 5; throw 'bundle failed' }
"bundle ready after $([int]$sw.Elapsed.TotalSeconds)s"

function Expected($c) {
    $frames = (Get-Content "src\data\$($c[1]).json" -Raw | ConvertFrom-Json).frames
    0..([math]::Ceiling($frames / 450) - 1) | ForEach-Object { '{0}_{1:00000}.mp4' -f $c[0], ($_ * 450) }
}
$env:RENDER_CONC = "$Tabs"
foreach ($round in 1..3) {
    $todo = $comps | Where-Object { (Expected $_ | Where-Object { -not (Test-Path "$chunks\$_") }) }
    if (-not $todo) { break }
    $procs = foreach ($c in $todo) {
        Start-Process -FilePath node -ArgumentList "render.mjs $($c[0]) $chunks 450 0 1 out\bundle" -NoNewWindow -PassThru `
            -RedirectStandardOutput "out\$($c[0]).log" -RedirectStandardError "out\$($c[0]).err.log"
    }
    $procs | Wait-Process
    "round $round finished after $([int]$sw.Elapsed.TotalSeconds)s; failed attempts: " + ((Get-Content "out\Presentation$sfx.log", "out\Demo$sfx.log" -ErrorAction SilentlyContinue | Select-String 'failed').Count)
}
foreach ($c in $comps) {
    $expected = Expected $c
    $missing = $expected | Where-Object { -not (Test-Path "$chunks\$_") }
    if ($missing) { throw "$($c[0]) is missing chunks: $($missing -join ', ')" }
    $list = "out\$($c[0]).txt"
    Set-Content $list -Encoding ascii -Value (($expected | ForEach-Object { "file '" + ((Resolve-Path "$chunks\$_").Path -replace '\\', '/') + "'" }) -join "`n")
    $out = "$final\Main_High_ICTRA_$($c[2])_DRAFT_${Ver}_1080p$tag.mp4"
    ffmpeg -v error -y -f concat -safe 0 -i $list -i "public\audio\$($c[1])_audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest $out
    "{0}: {1}" -f $c[0], ((ffprobe -v error -show_entries 'format=duration:stream=nb_frames' -of csv=p=0 $out) -join ' | ')
}
$list = 'out\combined.txt'
Set-Content $list -Encoding ascii -Value (("PresentationVideo", "DemoVideo" | ForEach-Object { "file '" + ("$final\Main_High_ICTRA_${_}_DRAFT_${Ver}_1080p$tag.mp4" -replace '\\', '/') + "'" }) -join "`n")
$out = "$final\Main_High_ICTRA_Combined_DRAFT_${Ver}_1080p$tag.mp4"
ffmpeg -v error -y -f concat -safe 0 -i $list -c copy -movflags +faststart $out
"Combined: " + ((ffprobe -v error -show_entries 'format=duration:stream=codec_name,nb_frames' -of csv=p=0 $out) -join ' | ')
"all done after $([int]$sw.Elapsed.TotalSeconds)s"
