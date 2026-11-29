"""Estimate the lip-sync offset that is already inside each RAW clip (before any editing).

    python rawsync.py

For each speaker clip: mouth-region motion (frame-to-frame change) is cross-correlated with the change in audio
loudness. Speech makes both rise together, so the lag of the correlation peak estimates how far the picture trails
the sound. This is a statistical estimate (tens of ms of noise), useful for comparing clips with each other."""
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
RAW = Path(r"C:\Users\allen\Documents\Projects\ICTRA\videos")
DATA = HERE / "motion" / "src" / "data"
HZ = 100


def mouth_motion(path, box):
    cap = cv2.VideoCapture(str(path))
    x, y, w, h = [int(v) for v in box]
    ts, vals, prev = [], [], None
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000.0
        g = cv2.resize(cv2.cvtColor(fr[y:y + h, x:x + w], cv2.COLOR_BGR2GRAY), (64, 48)).astype(np.float32)
        g = (g - g.mean()) / (g.std() + 1e-6)
        if prev is not None:
            ts.append(t)
            vals.append(float(np.abs(g - prev).mean()))
        prev = g
    cap.release()
    return np.array(ts), np.array(vals)


def loudness_change(path, dur):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = 16000 // HZ
    n = len(a) // hop
    rms = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-9)
    env = np.log(rms + 1e-4)
    return np.abs(np.diff(env, prepend=env[0]))


def z(v):
    return (v - v.mean()) / (v.std() + 1e-9)


if __name__ == "__main__":
    faces = json.loads((DATA / "faces.json").read_text(encoding="utf-8"))
    who = {}
    for which in ("presentation", "demo"):
        for s in json.loads((DATA / f"{which}.json").read_text(encoding="utf-8"))["segments"]:
            if s["clip"]:
                who[s["clip"]] = s["who"]
    for name, f in sorted(faces.items(), key=lambda kv: who.get(kv[0], "")):
        fx, fy, fw, fh = f["face"]
        ts, mv = mouth_motion(RAW / name, (fx + fw * 0.19, fy + fh * 0.60, fw * 0.62, fh * 0.41))
        dur = ts[-1]
        au = loudness_change(RAW / name, dur)
        n = min(len(au), int(dur * HZ))
        tt = np.arange(n) / HZ
        m = z(np.interp(tt, ts, mv))
        a = z(au[:n])
        # smooth both a little (40 ms) so frame-rate steps do not dominate
        k = np.ones(5) / 5
        m, a = np.convolve(m, k, "same"), np.convolve(a, k, "same")
        lags = range(-40, 41)  # +-400 ms
        sc = [float(np.mean(a[max(0, -l):n - max(0, l)] * m[max(0, l):n - max(0, -l)])) for l in lags]
        i = int(np.argmax(sc))
        print(f"{who.get(name, '?'):9s} {name[:6]}  picture trails sound by {lags[i] * 10:+4d} ms  (corr {sc[i]:.2f}, at 0 ms {sc[40]:.2f})", flush=True)
