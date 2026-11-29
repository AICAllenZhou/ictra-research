import json, wave, sys, numpy as np
from pathlib import Path
m = Path(sys.argv[1]); work = Path(sys.argv[2])
for w, name in (("presentation","P4"),("presentation","P4B"),("demo","D2"),("demo","D4"),("demo","D4B")):
    j = json.loads((m/"src"/"data"/f"{w}.json").read_text(encoding="utf-8")); seg = next(s for s in j["segments"] if s["name"]==name)
    with wave.open(str(work/f"{w}_audio.wav")) as f:
        sr = f.getframerate(); a = np.frombuffer(f.readframes(f.getnframes()), np.int16).reshape(-1,2)[:,0].astype(np.float32)/32768
    t0 = seg["start"]/30; acc = 0.0
    for pa, pb in seg["pieces"]:
        acc += pb - pa
        jt = t0 + acc  # end of this piece in the assembled track
        i = int(jt*sr); L = lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9)
        print(f"{name} join at {jt:7.2f}s  before {L(a[i-int(.3*sr):i]):6.1f} dB  after {L(a[i:i+int(.3*sr)]):6.1f} dB  max step {np.abs(np.diff(a[i-200:i+200])).max():.4f}")

