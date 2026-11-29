import subprocess, sys, json, glob, numpy as np
raw, tr = sys.argv[1], sys.argv[2]
for name in ["c4939_carina_fusion_retake.mp4","c4964_carina_replay_retake.mp4","c4961_carina_hardware_retake.mp4"]:
    a = subprocess.run(["ffmpeg","-v","error","-i",f"{raw}\\{name}","-vn","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
    a = np.frombuffer(a,dtype=np.int16).astype(np.float32)/32768
    w=640; n=len(a)//w; db = 20*np.log10(np.sqrt((a[:n*w].reshape(n,w)**2).mean(1))+1e-9)
    j = json.load(open(glob.glob(f"{tr}\\{name[:6]}*.json")[0], encoding="utf-8"))
    print("==", name, f"{len(a)/16000:.2f}s"); print(" first words:", " ".join(f"{x['s']:.2f}-{x['e']:.2f} {x['w']}" for x in j["words"][:3]))
    print(" last words:", " ".join(f"{x['s']:.2f}-{x['e']:.2f} {x['w']}" for x in j["words"][-3:]))
    print(" start:", " ".join(f"{i*0.04:.2f}:{d:.0f}" for i,d in enumerate(db[:20])))
    print(" end:  ", " ".join(f"{(n-20+i)*0.04:.2f}:{d:.0f}" for i,d in enumerate(db[-20:])))
