"""Measure lip-sync drift introduced by the edit: for each speaker segment, compare the finished video with the raw clip.

    python synccheck.py <finished.mp4> presentation|demo

Video offset: cross-correlation of mouth-region motion (frame-to-frame change) between output and raw.
Audio offset: cross-correlation of the two audio tracks. A/V error added by the edit = video offset - audio offset.
Positive = picture is late relative to sound. Raw files are only read."""
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
RAW = Path(r"C:\Users\allen\Documents\Projects\ICTRA\videos")
DATA = HERE / "motion" / "src" / "data"
FPS_OUT = 30
HZ = 200  # common grid for correlation


def motion(path, t0, dur, box):
    """Mean absolute frame-to-frame change inside box=(x,y,w,h), with the timestamp of each frame."""
    cap = cv2.VideoCapture(str(path))
    cap.set(cv2.CAP_PROP_POS_MSEC, max(0, t0 - 0.5) * 1000)
    ts, vals, prev = [], [], None
    x, y, w, h = [int(v) for v in box]
    while True:
        ok, fr = cap.read()
        t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000.0
        if not ok or t > t0 + dur + 0.5:
            break
        g = cv2.cvtColor(fr[y:y + h, x:x + w], cv2.COLOR_BGR2GRAY)
        g = cv2.resize(g, (64, 48)).astype(np.float32)
        g = (g - g.mean()) / (g.std() + 1e-6)
        if prev is not None:
            ts.append(t)
            vals.append(float(np.abs(g - prev).mean()))
        prev = g
    cap.release()
    return np.array(ts), np.array(vals)


def grid(ts, vals, t0, dur):
    tt = t0 + np.arange(int(dur * HZ)) / HZ
    v = np.interp(tt, ts, vals)
    return (v - v.mean()) / (v.std() + 1e-9)


def best_lag(a, b, max_s=0.6):
    """Lag (seconds) by which b trails a."""
    n = int(max_s * HZ)
    lags = range(-n, n + 1)
    sc = [float(np.mean(a[max(0, -l):len(a) - max(0, l)] * b[max(0, l):len(b) - max(0, -l)])) for l in lags]
    i = int(np.argmax(sc))
    return lags[i] / HZ, sc[i]


def audio(path, t0, dur):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", str(path), "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32)


def audio_lag(a, b, max_s=0.6):
    n = int(max_s * 8000)
    m = min(len(a), len(b))
    a, b = a[:m] - a[:m].mean(), b[:m] - b[:m].mean()
    f = np.fft.rfft(a, 2 * m) * np.conj(np.fft.rfft(b, 2 * m))
    c = np.fft.irfft(f)
    c = np.concatenate([c[-n:], c[:n + 1]])
    return -(int(np.argmax(c)) - n) / 8000.0


if __name__ == "__main__":
    out, which = Path(sys.argv[1]), sys.argv[2]
    data = json.loads((DATA / f"{which}.json").read_text(encoding="utf-8"))
    faces = json.loads((DATA / "faces.json").read_text(encoding="utf-8"))
    # mouth area of the face as framed in every speaker card (card at 56,56; face centre 320,400; face width 290)
    out_box = (56 + 320 - 90, 56 + 400 + 30, 180, 120)
    for s in data["segments"]:
        if not s["clip"]:
            continue
        a, b = s["pieces"][0]
        dur = min(b - a, 12.0) - 1.0
        t_out = s["start"] / FPS_OUT + 0.5
        t_raw = a + 0.5
        fx, fy, fw, fh = faces[s["clip"]]["face"]
        raw_box = (fx + fw * 0.19, fy + fh * 0.60, fw * 0.62, fh * 0.41)
        to, vo = motion(out, t_out, dur, out_box)
        tr, vr = motion(RAW / s["clip"], t_raw, dur, raw_box)
        v_lag, v_sc = best_lag(grid(tr - t_raw, vr, 0, dur), grid(to - t_out, vo, 0, dur))
        a_lag = audio_lag(audio(RAW / s["clip"], t_raw, dur), audio(out, t_out, dur))
        print(f"{s['name']} {s['who']:9s} {s['clip'][:6]}  video {v_lag * 1000:+5.0f} ms (corr {v_sc:.2f})  audio {a_lag * 1000:+5.0f} ms  A/V error {1000 * (v_lag - a_lag):+5.0f} ms", flush=True)
