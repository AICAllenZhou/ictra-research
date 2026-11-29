import cv2, subprocess, sys, numpy as np
def frame(p, t):
    raw = subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i",p,"-frames:v","1","-f","image2pipe","-vcodec","png","-"],capture_output=True,check=True).stdout
    return cv2.imdecode(np.frombuffer(raw,np.uint8), cv2.IMREAD_COLOR)
lin = lambda c: (np.array(c)/255.0)**2.2
pub, raw = sys.argv[1], sys.argv[2]
old = frame(pub + r"\2c5afc67f298787dd2cff1eb33dda58d.mp4", 6)        # graded first take, 720x1280
new = frame(raw + r"\c4939_carina_fusion_retake.mp4", 3)              # ungraded re-take, 1080x1920
def wall(im):  # upper strip beside the head: plain wall in both shots
    h, w = im.shape[:2]; a = np.concatenate([im[int(h*.05):int(h*.22), int(w*.03):int(w*.22)].reshape(-1,3), im[int(h*.05):int(h*.22), int(w*.78):int(w*.97)].reshape(-1,3)])
    return a.mean(0)[::-1]
ow, nw = wall(old), wall(new)
print("old graded wall RGB", ow.round(0), " new raw wall RGB", nw.round(0))
g_wall = lin(ow) / lin(nw); print("wall-matching gains", g_wall.round(3))
