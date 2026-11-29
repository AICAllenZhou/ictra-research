"""Generate a soft instrumental bed with the ElevenLabs Music API. Usage: music.py <key_file> <out_mp3>"""
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

key = Path(sys.argv[1]).read_text().strip()
body = json.dumps({
    "prompt": ("Very soft, warm instrumental underscore for a calm science documentary about health research. "
               "Slow felt piano with gentle sustained string pads, hopeful and reassuring, sparse and minimal, "
               "no drums, no percussion, no vocals, no melody that draws attention, steady low dynamics throughout."),
    "music_length_ms": 185000,
}).encode()
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", data=body,
                             headers={"xi-api-key": key, "Content-Type": "application/json"})
try:
    with urllib.request.urlopen(req, timeout=600) as r:
        data = r.read()
        Path(sys.argv[2]).write_bytes(data)
        print("ok", len(data), r.headers.get("content-type"))
except urllib.error.HTTPError as e:
    print("HTTP", e.code, e.read()[:600].decode("utf-8", "replace"))
