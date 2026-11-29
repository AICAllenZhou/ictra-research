"""Transcribe every raw clip with word timestamps. Reads raw files only; writes JSON to the scratchpad."""
import json
import subprocess
import sys

import numpy as np
from pathlib import Path

from faster_whisper import WhisperModel

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
model = WhisperModel("small.en", device="cpu", compute_type="int8")
for f in sorted(src.glob("*.mp4")):
    dst = out / (f.stem + ".json")
    if dst.exists():
        continue
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    segs, info = model.transcribe(audio, word_timestamps=True, vad_filter=False, beam_size=5)
    words = []
    text = []
    for s in segs:
        text.append(s.text.strip())
        for w in s.words or []:
            words.append({"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)})
    dst.write_text(json.dumps({"file": f.name, "duration": info.duration, "text": " ".join(text), "words": words}, indent=1), encoding="utf-8")
    print(f"### {f.name[:6]} ({info.duration:.1f}s): {' '.join(text)}", flush=True)
