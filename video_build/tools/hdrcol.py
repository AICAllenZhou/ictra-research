import cv2, glob, sys, numpy as np
for p in sorted(glob.glob(sys.argv[1] + "\\t[ab]_*.png")):
    im = cv2.imread(p); h, w = im.shape[:2]
    face = im[int(h*.36):int(h*.50), int(w*.36):int(w*.64)].reshape(-1,3).mean(0)[::-1]
    wall = im[int(h*.04):int(h*.18), int(w*.04):int(w*.22)].reshape(-1,3).mean(0)[::-1]
    print(f"{p.split(chr(92))[-1]}: face {face.round(0)} R/G {face[0]/face[1]:.2f}   wall {wall.round(0)}")
