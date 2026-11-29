import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
p = sys.argv[1]
m = WhisperModel("small.en", device="cpu", compute_type="int8")
raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-vn","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
a = np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
segs, info = m.transcribe(a, word_timestamps=True, beam_size=5)
ws=[w for s in segs for w in s.words]
print(" ".join(w.word.strip() for w in ws))
print("  ".join(f"{w.end:.2f}:{w.word.strip()}" for w in ws if w.word.strip()[-1:] in ".,"))
