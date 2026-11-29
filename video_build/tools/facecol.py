import cv2, sys, glob, numpy as np
for p in sorted(glob.glob(sys.argv[1] + "\\[0-9]_*.png")):
    im = cv2.imread(p); h, w = im.shape[:2]
    patch = im[int(h*.38):int(h*.62), int(w*.36):int(w*.64)].reshape(-1,3).mean(0)[::-1]
    print(f"{p.split(chr(92))[-1]:22s} face RGB {patch[0]:.0f},{patch[1]:.0f},{patch[2]:.0f}  R/G {patch[0]/patch[1]:.2f}")
