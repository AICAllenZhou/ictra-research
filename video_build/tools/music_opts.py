"""Generate alternative soft music beds with the ElevenLabs Music API. Usage: music_opts.py <key_file> <out_dir>"""
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

key = Path(sys.argv[1]).read_text().strip()
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
COMMON = " Instrumental only, no vocals, no drums, steady low dynamics, suitable as quiet background under spoken narration."
OPTS = {
    "B_ambient_pads": "Very soft warm ambient pads and slow evolving synth textures, calm, spacious and hopeful, no piano, no melody that draws attention.",
    "C_acoustic_guitar": "Gentle fingerpicked acoustic guitar with a light bed of soft strings, warm, human and quietly optimistic, slow tempo.",
    "D_modern_pulse": "Soft modern documentary underscore: light muted marimba and plucked synth pulse at a slow steady tempo over airy pads, curious and forward-looking, very restrained.",
}
for name, prompt in OPTS.items():
    dst = out / f"music_{name}.mp3"
    if dst.exists():
        print("skip", name)
        continue
    body = json.dumps({"prompt": prompt + COMMON, "music_length_ms": 185000}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", data=body,
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            dst.write_bytes(r.read())
        print("ok", name, dst.stat().st_size, flush=True)
    except urllib.error.HTTPError as e:
        print("HTTP", name, e.code, e.read()[:300].decode("utf-8", "replace"), flush=True)
