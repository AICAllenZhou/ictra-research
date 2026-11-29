import subprocess, numpy as np
raw = subprocess.run(["ffmpeg","-v","error","-ss","14.6","-t","1.6","-i",r"C:\Users\allen\Documents\Projects\ICTRA\videos\e86313e3d5db622a954403b4bf109426.mp4","-vn","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
a = np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
for i in range(0, len(a)-800, 800):
    r = np.sqrt((a[i:i+800]**2).mean()); print(f"{14.6+i/16000:.2f} {20*np.log10(r+1e-9):6.1f} dB " + "#"*int(max(0,(20*np.log10(r+1e-9)+60)/2)))
