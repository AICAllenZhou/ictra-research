"""One ElevenLabs line with character timings: tts1.py <key_file> <out_dir> <name> <text>. Same voice and settings as tts.py."""
import base64, json, sys, urllib.request
from pathlib import Path
VOICE = "ER6UYAz6HFzOkdKK6YDy"  # Maile H
key = Path(sys.argv[1]).read_text().strip(); out = Path(sys.argv[2]); name, text = sys.argv[3], sys.argv[4]
body = json.dumps({"text": text, "model_id": "eleven_multilingual_v2",
                   "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}}).encode()
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192",
                             data=body, headers={"xi-api-key": key, "Content-Type": "application/json"})
with urllib.request.urlopen(req, timeout=180) as r:
    j = json.loads(r.read())
(out / f"{name}.mp3").write_bytes(base64.b64decode(j["audio_base64"]))
al = j["alignment"]
(out / f"{name}.json").write_text(json.dumps({"text": text, "chars": al["characters"], "start": al["character_start_times_seconds"],
                                              "end": al["character_end_times_seconds"]}), encoding="utf-8")
print(f"{name}: {al['character_end_times_seconds'][-1]:.2f}s")
