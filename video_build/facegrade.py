"""Measure where each speaker's face is and what colour it is, so every speaker card can use the same framing
and the same skin exposure / white balance.

    python facegrade.py measure            -> motion/src/data/faces.json (face box + mean face colour per clip)
    python facegrade.py grade              -> writes colour-matched H.264 working copies to motion/public/clips

Raw files in videos/ are only read. Face detection is OpenCV's bundled frontal-face Haar cascade."""
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
RAW = Path(r"C:\Users\allen\Documents\Projects\ICTRA\videos")
DATA = HERE / "motion" / "src" / "data"
PUB = HERE / "motion" / "public" / "clips"
CARD_W, CARD_H = 640, 968
FACE_W, FACE_CX, FACE_CY = 290, 320, 400  # target face width and centre inside the speaker card

# Helena's clips: the red is on the face, not in the room light, so a pure white-balance gain turns the wall green
# (checked on stills). These use a milder gain plus a red-only pull and slightly lower saturation, chosen by comparing
# candidates side by side with the other two speakers.
OVERRIDE = {"0ff39f58019b5d062cbfee98ea1100e4.mp4": [2.0, 2.45, 2.35]}
_RED = ",selectivecolor=reds=0.25 -0.10 -0.05 0,eq=saturation=0.85"
POST = {"0ff39f": ",selectivecolor=reds=0.30 -0.10 -0.10 0:yellows=0.10 0 0 0,eq=saturation=0.85",
        "c436f6": _RED, "c9a9fc": _RED, "fcd85b": _RED}

# Carina's six clips use full filter chains chosen by a colour panel (4 candidate grades, 3 independent judges; this one
# scored 92.5/120 on healthy skin, consistency across her cuts, match to the other speakers and artifacts). Her re-takes are
# iPhone HLG BT.2020 HDR: they are tone mapped from the original 10-bit MOVs (zscale + hable), so they no longer look grey.
# Each chain sets the same warm cream wall, neutral deep blacks and face luma about 155, then trims saturation.
_WECHAT = Path(r"C:\Users\allen\OneDrive\xwechat_files\wxid_aiqlu8p2sx3y21_c560\msg\file\2026-11")
_HLG = "zscale=tin=arib-std-b67:pin=2020:min=2020_ncl:rin=limited:t=linear:npl=140,format=gbrpf32le,zscale=p=709,tonemap=tonemap=hable:desat=0,zscale=t=709,format=gbrpf32le,"
_SDR = "zscale=matrixin=709:rangein=limited,format=gbrpf32le,"
_END = ",zscale=matrix=709:range=limited,format=yuv420p,eq=saturation={s},format=yuv420p"
CHAIN = {
    "2c5afc": (None, _SDR + "colorlevels=rimin=0.115:gimin=0.094:bimin=0.095:rimax=0.884:gimax=0.890:bimax=0.895" + _END.format(s=0.78)),
    "33c1d1": (None, _SDR + "colorlevels=rimin=0.085:gimin=0.068:bimin=0.079:rimax=0.903:gimax=0.897:bimax=0.885" + _END.format(s=0.86)),
    "e86313": (None, _SDR + "colorlevels=rimin=0.069:gimin=0.055:bimin=0.066:rimax=0.913:gimax=0.915:bimax=0.906" + _END.format(s=0.82)),
    "c4939_": (_WECHAT / "IMG_4939(1).MOV", _HLG + "colorlevels=rimin=0.114:gimin=0.102:bimin=0.110:rimax=0.948:gimax=0.931:bimax=0.905" + _END.format(s=0.75)),
    "c4961_": (_WECHAT / "IMG_4961(1).MOV", _HLG + "colorlevels=rimin=0.119:gimin=0.102:bimin=0.108:rimax=0.938:gimax=0.930:bimax=0.924" + _END.format(s=0.76)),
    "c4964_": (_WECHAT / "IMG_4964(1).MOV", _HLG + "colorlevels=rimin=0.102:gimin=0.096:bimin=0.107:rimax=0.939:gimax=0.941:bimax=0.938" + _END.format(s=0.72)),
}
# every working copy is tagged BT.709 so the browser renderer shows exactly what ffmpeg graded
TAGS = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def clips():
    out = {}
    for which in ("presentation", "demo"):
        for s in json.loads((DATA / f"{which}.json").read_text(encoding="utf-8"))["segments"]:
            if s["clip"] and s["clip"] != "opening.mp4":
                out.setdefault(s["clip"], []).extend(s["pieces"])
    return out


def frame_at(path, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", str(path), "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"],
                         capture_output=True, check=True).stdout
    return cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)


def measure():
    casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    res = {}
    for name, pieces in sorted(clips().items()):
        boxes, cols, size = [], [], None
        for a, b in pieces:
            for t in np.linspace(a + 0.5, b - 0.5, 7):
                im = frame_at(RAW / name, float(t))
                if im is None:
                    continue
                size = (im.shape[1], im.shape[0])
                gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
                found = casc.detectMultiScale(gray, 1.1, 6, minSize=(im.shape[0] // 8, im.shape[0] // 8))
                if len(found) == 0:
                    continue
                x, y, w, h = max(found, key=lambda r: r[2] * r[3])
                boxes.append((x, y, w, h))
                # centre of the face box: cheeks, nose, forehead; avoids hair and background
                patch = im[y + int(h * 0.30):y + int(h * 0.72), x + int(w * 0.28):x + int(w * 0.72)].reshape(-1, 3).astype(np.float64)
                cols.append(patch.mean(axis=0)[::-1])  # RGB
        if not boxes:
            print(f"{name[:6]}: NO FACE FOUND")
            continue
        x, y, w, h = np.median(np.array(boxes), axis=0)
        rgb = np.median(np.array(cols), axis=0)
        res[name] = {"w": size[0], "h": size[1], "face": [float(x), float(y), float(w), float(h)], "rgb": [float(v) for v in rgb], "n": len(boxes)}
        print(f"{name[:6]} {size[0]}x{size[1]} face x={x:.0f} y={y:.0f} w={w:.0f} ({len(boxes)} frames)  skin RGB {rgb[0]:.0f},{rgb[1]:.0f},{rgb[2]:.0f}  R/G {rgb[0] / rgb[1]:.2f} B/G {rgb[2] / rgb[1]:.2f}")
    (DATA / "faces.json").write_text(json.dumps(res, indent=1), encoding="utf-8")
    return res


def framing(faces):
    """Scale and offset for each clip so the face has the same width and centre in the card and the card stays covered."""
    out = {}
    for name, f in faces.items():
        x, y, w, h = f["face"]
        s = max(FACE_W / w, CARD_W / f["w"], CARD_H / f["h"])
        vw, vh = f["w"] * s, f["h"] * s
        left = FACE_CX - (x + w / 2) * s
        top = FACE_CY - (y + h / 2) * s
        left = min(0.0, max(CARD_W - vw, left))
        top = min(0.0, max(CARD_H - vh, top))
        out[name] = {"w": round(vw, 1), "h": round(vh, 1), "left": round(left, 1), "top": round(top, 1)}
    return out


def grade(faces):
    # Reference skin colour: the median over all clips of brightness, with a neutral skin chroma taken from the
    # clips that are already close to neutral (R/G below the overall median). One target for everyone.
    rgb = np.array([f["rgb"] for f in faces.values()])
    rg = rgb[:, 0] / rgb[:, 1]
    neutral = rgb[rg <= np.median(rg)]
    target = np.median(neutral, axis=0)
    target = target * (np.median(rgb.mean(axis=1)) / target.mean())
    print(f"target skin RGB {target[0]:.0f},{target[1]:.0f},{target[2]:.0f}")
    PUB.mkdir(parents=True, exist_ok=True)
    gains = {}
    only = set(sys.argv[2:])  # optional: grade only these clip keys (first 6 characters)
    for name, f in faces.items():
        if only and name[:6] not in only:
            continue
        if name[:6] in CHAIN:
            src, vf = CHAIN[name[:6]]
            dst = PUB / name
            if dst.exists():
                dst.chmod(0o666)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src or RAW / name), "-an", "-vf", vf, "-fps_mode", "cfr", "-r", "30",
                            "-c:v", "libx264", "-preset", "fast", "-crf", "15", "-g", "30"] + TAGS + [str(dst)], check=True)
            gains[name] = "chain"
            print(f"{name[:6]} graded with its panel chain" + (f" from {src.name}" if src else ""))
            continue
        # gains are computed in linear light so highlights and shadows shift together
        lin = lambda v: (np.array(v) / 255.0) ** 2.2
        g = np.clip(lin(target) / lin(f["rgb"]), 0.5, 3.2)
        if name in OVERRIDE:
            g = np.array(OVERRIDE[name])
        gains[name] = [round(float(v), 3) for v in g]
        vf = (f"format=gbrp,lutrgb=r='255*pow(clip(pow(val/255\\,2.2)*{g[0]:.4f}\\,0\\,1)\\,1/2.2)':"
              f"g='255*pow(clip(pow(val/255\\,2.2)*{g[1]:.4f}\\,0\\,1)\\,1/2.2)':"
              f"b='255*pow(clip(pow(val/255\\,2.2)*{g[2]:.4f}\\,0\\,1)\\,1/2.2)',format=yuv420p")
        vf = vf.replace(",format=yuv420p", POST.get(name[:6], "") + ",format=yuv420p")
        dst = PUB / name
        if dst.exists():
            dst.chmod(0o666)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(RAW / name), "-an", "-vf", vf, "-c:v", "libx264", "-preset", "fast", "-crf", "15", "-g", "30", str(dst)], check=True)
        print(f"{name[:6]} gains R {g[0]:.2f} G {g[1]:.2f} B {g[2]:.2f}")
    (DATA / "framing.json").write_text(json.dumps(framing(faces), indent=1), encoding="utf-8")
    if only and (DATA / "grade.json").exists():
        gains = {**json.loads((DATA / "grade.json").read_text(encoding="utf-8"))["gains"], **gains}
    (DATA / "grade.json").write_text(json.dumps({"target": [float(v) for v in target], "gains": gains}, indent=1), encoding="utf-8")


if __name__ == "__main__":
    if sys.argv[1] == "measure":
        measure()
    else:
        grade(json.loads((DATA / "faces.json").read_text(encoding="utf-8")))
