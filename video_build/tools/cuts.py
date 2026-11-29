import subprocess, sys, json, glob, numpy as np
raw, tr = sys.argv[1], sys.argv[2]
def prof(name, t0, t1):
    a = subprocess.run(["ffmpeg","-v","error","-ss",str(t0),"-t",str(t1-t0),"-i",f"{raw}\\{name}","-vn","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
    a = np.frombuffer(a,dtype=np.int16).astype(np.float32)/32768
    out=[]
    for i in range(0,len(a)-640,640):
        db = 20*np.log10(np.sqrt((a[i:i+640]**2).mean())+1e-9); out.append(f"{t0+i/16000:.2f}:{db:.0f}")
    return " ".join(out)
def words(key, t0, t1):
    j = json.load(open(glob.glob(f"{tr}\\{key}*.json")[0], encoding="utf-8"))
    return " | ".join(f"{w['s']:.2f}-{w['e']:.2f} {w['w']}" for w in j["words"] if t0 <= w["s"] <= t1)
for name, key, t0, t1 in [("2c5afc67f298787dd2cff1eb33dda58d.mp4","2c5afc",22.1,24.9),("498fe7ca4f19129df631cc8eb9c5b95f.mp4","498fe7",12.4,13.8),("e86313e3d5db622a954403b4bf109426.mp4","e86313",16.4,19.8)]:
    print("==", key); print(words(key, t0-0.5, t1)); print(prof(name, t0, t1))
