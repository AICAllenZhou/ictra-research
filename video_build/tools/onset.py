import subprocess, sys, numpy as np
for p in sys.argv[1:]:
    a = subprocess.run(["ffmpeg","-v","error","-i",p,"-vn","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
    a = np.frombuffer(a,dtype=np.int16).astype(np.float32)/32768
    w = 320; n = len(a)//w
    db = 20*np.log10(np.sqrt((a[:n*w].reshape(n,w)**2).mean(1))+1e-9)
    floor = np.percentile(db, 10); thr = floor + 18
    on = np.argmax(db > thr); off = n - np.argmax(db[::-1] > thr)
    print(f"{p.split(chr(92))[-1]}: floor {floor:.0f} dB, speech {on*w/16000:.2f}s to {off*w/16000:.2f}s of {len(a)/16000:.2f}s")
