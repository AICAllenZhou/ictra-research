import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
for p in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
    a = np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
    segs,_ = m.transcribe(a, word_timestamps=True)
    ws=[w for s in segs for w in s.words]
    print(p[-22:], "| heard:", " ".join(w.word.strip() for w in ws[-5:]), "| last word", round(ws[-1].start,2), "-", round(ws[-1].end,2))
