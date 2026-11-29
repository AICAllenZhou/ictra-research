import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
for p in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-vn","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
    a = np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
    segs,_ = m.transcribe(a, word_timestamps=True, beam_size=5)
    ws=[w for s in segs for w in s.words]
    print("###", p.split("\\")[-1]); print(" ".join(f"[{w.start:.1f}]{w.word.strip()}" for w in ws))
