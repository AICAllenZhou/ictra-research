"""1920x1080 card graphics for the ICTRA WAICY videos (ICTRA palette, Fraunces + Inter).
Every number drawn here is quoted from results/locked_test/RESULTS.md, results/ITERATION_LOG.md,
data/catalog/splits.json or docs/PLAN.md; the source is named next to each constant.
Assets are read from the main checkout (videos/ is not tracked by git)."""
import math
from functools import lru_cache
from pathlib import Path

import qrcode
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(r"C:\Users\allen\Documents\Projects\ICTRA")
RAW = ROOT / "videos"
WORK = RAW / "final" / "_work"
SITE = WORK / "site"
FIGS = ROOT / "results" / "demo" / "figures"

W, H = 1920, 1080
PANEL_W = 760
PAPER, INK, TEAL = (245, 242, 234), (20, 38, 46), (13, 108, 134)
EEG, ECG, EMG, ACC = (42, 120, 214), (217, 89, 38), (25, 158, 112), (107, 79, 187)
MUTED, RULE, ALERT, WHITE, DARK = (96, 110, 116), (214, 208, 194), (196, 60, 52), (255, 255, 255), (13, 17, 23)
SIG = [("EEG", "brain activity", EEG), ("ECG", "heart activity", ECG), ("EMG", "muscle activity", EMG),
       ("Movement", "accelerometer", ACC)]


@lru_cache(maxsize=None)
def font(family, size, wght=400):
    f = ImageFont.truetype(str(WORK / "fonts" / f"{family}.ttf"), size)
    vals = []
    for ax in f.get_variation_axes():
        name = ax["name"]
        name = name.decode() if isinstance(name, bytes) else name
        if "eight" in name:
            vals.append(max(ax["minimum"], min(ax["maximum"], wght)))
        elif "ptical" in name:
            vals.append(max(ax["minimum"], min(ax["maximum"], size)))
        else:
            vals.append(ax["default"])
    f.set_variation_by_axes(vals)
    return f


def inter(size, wght=450):
    return font("Inter", size, wght)


def serif(size, wght=600):
    return font("Fraunces", size, wght)


def wrap(d, text_, f, maxw):
    lines = []
    for para in text_.split("\n"):
        cur = ""
        for word in para.split(" "):
            t = (cur + " " + word).strip()
            if d.textlength(t, font=f) <= maxw or not cur:
                cur = t
            else:
                lines.append(cur)
                cur = word
        lines.append(cur)
    return lines


def text(d, x, y, s, f, fill=INK, maxw=2000, lh=1.25, anchor="la"):
    for line in wrap(d, s, f, maxw):
        d.text((x, y), line, font=f, fill=fill, anchor=anchor)
        y += int(f.size * lh)
    return y


class C:
    """Content box. panel=True leaves the left 760 px for the speaker video."""

    def __init__(self, panel, bg=PAPER):
        self.img = Image.new("RGB", (W, H), bg)
        self.d = ImageDraw.Draw(self.img)
        self.x0 = PANEL_W + 70 if panel else 120
        self.x1 = W - 70 if panel else W - 120
        self.w = self.x1 - self.x0
        if panel:
            self.d.rectangle([0, 0, PANEL_W, H], fill=INK)
            self.d.rectangle([PANEL_W, 0, PANEL_W + 6, H], fill=TEAL)

    def tag(self, s):
        self.d.text((self.x0, 70), s.upper(), font=inter(26, 650), fill=TEAL)
        self.d.text((self.x1, 66), "ICTRA", font=serif(28, 600), fill=INK, anchor="ra")

    def title(self, s, y=118, size=62):
        return text(self.d, self.x0, y, s, serif(size, 600), INK, self.w, 1.12) + 18

    def body(self, s, y, size=36, fill=INK, wght=450, x=None, maxw=None):
        return text(self.d, x or self.x0, y, s, inter(size, wght), fill, maxw or self.w, 1.32) + 10

    def note(self, s, y=864):
        text(self.d, self.x0, y, s, inter(22, 450), MUTED, self.w, 1.25)

    def chip(self, x, y, s, color, size=30, filled=True):
        f = inter(size, 600)
        tw = self.d.textlength(s, font=f)
        self.d.rounded_rectangle([x, y, x + tw + 36, y + size + 24], radius=(size + 24) // 2,
                                 fill=color if filled else None, outline=color, width=3)
        self.d.text((x + 18, y + 9), s, font=f, fill=WHITE if filled else color)
        return x + tw + 36

    def photo(self, name, box, radius=22, folder=SITE, focus=(0.5, 0.5)):
        im = Image.open(folder / name).convert("RGB")
        bw, bh = box[2] - box[0], box[3] - box[1]
        s = max(bw / im.width, bh / im.height)
        im = im.resize((math.ceil(im.width * s), math.ceil(im.height * s)), Image.LANCZOS)
        ox, oy = int((im.width - bw) * focus[0]), int((im.height - bh) * focus[1])
        im = im.crop([ox, oy, ox + bw, oy + bh])
        m = Image.new("L", (bw, bh), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, bw, bh], radius=radius, fill=255)
        self.img.paste(im, (box[0], box[1]), m)

    def fit(self, name, box, folder=SITE, bg=None, crop=None, radius=22):
        im = Image.open(folder / name).convert("RGB")
        if crop:
            im = im.crop([int(crop[0] * im.width), int(crop[1] * im.height), int(crop[2] * im.width), int(crop[3] * im.height)])
        bw, bh = box[2] - box[0], box[3] - box[1]
        if bg is not None:
            self.d.rounded_rectangle(box, radius=radius, fill=bg)
        s = min(bw / im.width, bh / im.height)
        im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
        self.img.paste(im, (box[0] + (bw - im.width) // 2, box[1] + (bh - im.height) // 2))

    def trace(self, x, y, w, h, color, kind, seed=0, width=4):
        pts = []
        for i in range(0, int(w), 3):
            u = i / w
            if kind == "eeg":
                v = 0.35 * math.sin(40 * u + seed) + 0.3 * math.sin(97 * u + 2 * seed) + 0.2 * math.sin(190 * u)
            elif kind == "ecg":
                ph = (u * 9 + seed * 0.1) % 1
                v = 0.95 if 0.48 < ph < 0.52 else (-0.3 if 0.52 <= ph < 0.56 else 0.08 * math.sin(6.3 * ph))
            elif kind == "emg":
                v = 0.5 * math.sin(160 * u + seed) * (0.25 + 0.75 * max(0, math.sin(6.3 * u * 1.5)) ** 2)
            elif kind == "noisy":
                ph = (u * 9) % 1
                v = (0.6 if 0.48 < ph < 0.52 else 0) + 0.45 * math.sin(55 * u) + 0.3 * math.sin(131 * u + 1) + 0.2 * math.sin(277 * u)
            else:
                v = 0.5 * math.sin(14 * u + seed) + 0.25 * math.sin(31 * u)
            pts.append((x + i, y + h / 2 - v * h / 2))
        self.d.line(pts, fill=color, width=width, joint="curve")

    def arrow(self, x0, y0, x1, y1, color=INK, width=5):
        self.d.line([x0, y0, x1, y1], fill=color, width=width)
        a = math.atan2(y1 - y0, x1 - x0)
        for da in (2.6, -2.6):
            self.d.line([x1, y1, x1 + 22 * math.cos(a + da), y1 + 22 * math.sin(a + da)], fill=color, width=width)

    def box(self, x0, y0, x1, y1, fill=WHITE, outline=RULE, radius=20, width=3):
        self.d.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=fill, outline=outline, width=width)


def dim(c, a=0.25):
    return tuple(int(PAPER[i] + (c[i] - PAPER[i]) * a) for i in range(3))


def shade(img, a0, a1):
    """Vertical dark gradient over a photo so white text stays readable."""
    g = Image.new("L", (1, H), 0)
    for y in range(H):
        g.putpixel((0, y), int(255 * (a0 + (a1 - a0) * y / H)))
    img.paste(Image.new("RGB", (W, H), (8, 14, 18)), (0, 0), g.resize((W, H)))


def full_photo(name, focus=(0.5, 0.5)):
    c = C(False, DARK)
    c.photo(name, [0, 0, W, H], radius=0, focus=focus)
    return c


LIGHT = (205, 212, 214)


# ---------------------------------------------------------------- presentation
def p1_over():
    """Title over the muted poster-presentation clip that opens the video."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([90, 70, 1010, 260], radius=26, fill=(20, 38, 46, 225))
    d.text((130, 92), "ICTRA", font=serif(40, 600), fill=(150, 214, 230))
    d.text((130, 150), "The seizures nobody sees", font=serif(70, 600), fill=WHITE)
    return im


def p1(step):
    if step == 0:
        return None  # muted clip plays full frame with p1_over on top
    if step == 1:
        c = full_photo("p2-night-bedroom.jpg")
        shade(c.img, 0.7, 0.25)
        text(c.d, 120, 130, "What frightens her most are the seizures\nthat happen when nobody is around", serif(72, 600), WHITE, 1650, 1.15)
        c.d.text((120, 864), "Concept render (AI-generated)", font=inter(22, 450), fill=LIGHT)
        return c.img
    c = full_photo("p12-asleep-ear-patch.jpg")
    shade(c.img, 0.72, 0.55)
    text(c.d, 120, 130, "More than half", serif(150, 600), WHITE, 1500, 1.05)
    y = text(c.d, 120, 316, "of seizures go unreported, especially during sleep", inter(50, 500), WHITE, 1400, 1.25)
    if step >= 3:
        text(c.d, 120, y + 50, "Without an accurate record, doctors cannot tell how often\nseizures happen or whether treatment is working.",
             inter(38, 450), (225, 230, 232), 1500, 1.35)
    # Source as cited on the project website (Problem page).
    c.d.text((120, 864), "Source: Hoppe, Poepel, Elger. Arch Neurol 2007;64:1595-1599. Image: concept render (AI-generated).",
             font=inter(22, 500), fill=LIGHT)
    return c.img


def p2(step):
    c = C(True)
    c.tag("Why it matters")
    c.photo("p9-empty-waiting-room.jpg", [c.x0, 118, c.x1, 390])
    y = c.body("Unwitnessed night-time convulsions are a major risk factor for sudden unexpected death in epilepsy (SUDEP).", 414, 33, wght=500)
    if step >= 1:
        # 0.83 EMU beds per 1,000 people with refractory epilepsy in BC: as cited on the project website.
        c.d.text((c.x0, y + 2), "0.83", font=serif(128, 600), fill=TEAL)
        text(c.d, c.x0 + 320, y + 26, "monitoring beds per 1,000 people with refractory epilepsy in British Columbia", inter(32, 500), INK, c.w - 330, 1.3)
    if step >= 2:
        c.box(c.x0, 786, c.x1, 866, fill=TEAL, outline=TEAL)
        c.d.text((c.x0 + 28, 806), "Can monitoring move outside the hospital?", font=inter(34, 600), fill=WHITE)
    c.note("Source: Couper et al., Can J Neurol Sci 2024. Image: concept render (AI-generated)." if step >= 1
           else "Image: concept render (AI-generated).")
    return c.img


def signal_rows(c, y, lit, row_h=116, question=False):
    kinds = ["eeg", "ecg", "emg", "acc"]
    for i, (name, sub, col) in enumerate(SIG):
        on = i in lit
        col2 = col if on else dim(col, 0.22)
        yy = y + i * row_h
        c.box(c.x0, yy, c.x1, yy + row_h - 16, fill=WHITE if on else PAPER, outline=col2)
        c.d.text((c.x0 + 26, yy + 14), name, font=inter(34, 650), fill=col2)
        c.d.text((c.x0 + 26, yy + 58), sub, font=inter(23, 450), fill=MUTED if on else dim(MUTED, 0.4))
        c.trace(c.x0 + 270, yy + 14, c.w - (390 if question else 300), row_h - 44, col2, kinds[i], seed=i)
        if question and i > 0:
            c.d.text((c.x1 - 60, yy + 14), "?", font=serif(60, 600), fill=col2, anchor="ma")
    return y + 4 * row_h


def p3(step):
    c = C(True)
    c.tag("Starting point")
    y = c.title("First model: EEG only", size=58)
    y = c.body("Two channels behind the ear", y - 12, 30, MUTED)
    y = signal_rows(c, y + 4, {0} if step < 2 else {0, 1, 2, 3}, question=step >= 2)
    if step >= 1:
        # RESULTS.md, v02g model A: FBTC 0.811, focal_nonmotor 0.086.
        c.chip(c.x0, y + 2, "Convulsive seizures: 81% detected", EEG, 27)
        c.chip(c.x0, y + 62, "Focal non-motor seizures: 9% detected", ALERT, 27)
        c.note("Locked test, EEG-only model (v02g). Traces are illustrations, not recordings.", 864)
    else:
        c.note("Traces are illustrations, not recordings.", 864)
    return c.img


def p4(step):
    if step == 0:
        c = C(False, (6, 8, 12))
        c.fit("four-signals-body.webp", [0, 0, W, 930], folder=WORK)
        return c.img
    c = C(False)
    c.tag("Multimodal fusion")
    if step < 3:
        y = c.title("Four signals, one classifier")
        kinds = ["eeg", "ecg", "emg", "acc"]
        cy = y + 10 + 1.5 * 112 + 46
        for i, (name, sub, col) in enumerate(SIG):
            yy = y + 10 + i * 112
            c.box(c.x0, yy, c.x0 + 560, yy + 92, outline=col)
            c.d.text((c.x0 + 24, yy + 24), name, font=inter(34, 650), fill=col)
            c.trace(c.x0 + 240, yy + 14, 290, 64, col, kinds[i], seed=i)
            c.arrow(c.x0 + 575, yy + 46, c.x0 + 700, cy + (i - 1.5) * 30, col, 4)
        c.box(c.x0 + 715, cy - 110, c.x0 + 1130, cy + 110, fill=INK, outline=INK)
        c.d.text((c.x0 + 922, cy - 44), "Classifier", font=serif(54, 600), fill=WHITE, anchor="ma")
        c.d.text((c.x0 + 922, cy + 36), "learns patterns, no hand-written rules", font=inter(21, 450), fill=(200, 210, 214), anchor="ma")
        c.arrow(c.x0 + 1145, cy, c.x0 + 1260, cy, INK)
        c.box(c.x0 + 1275, cy - 70, c.x1, cy + 70, outline=TEAL)
        mx = (c.x0 + 1275 + c.x1) // 2
        c.d.text((mx, cy - 46), "Seizure", font=inter(34, 600), fill=TEAL, anchor="ma")
        c.d.text((mx, cy), "probability", font=inter(34, 600), fill=TEAL, anchor="ma")
        if step == 2:
            yy = y + 10 + 4 * 112 + 20
            c.d.text((c.x0, yy), "Compared under the same conditions:", font=inter(30, 600), fill=INK)
            x = c.x0 + 610
            x = c.chip(x, yy - 10, "A: EEG", EEG, 26) + 16
            x = c.chip(x, yy - 10, "B: EEG + ECG", ECG, 26) + 16
            c.chip(x, yy - 10, "C: all four signals", TEAL, 26)
        c.note("Traces are illustrations, not recordings.")
        return c.img
    y = c.title("False alarms per 24 hours")
    c.chip(c.x0, y - 4, "Locked test, same detection rate", TEAL, 34)
    base, top = 790, y + 230
    scale = (base - top) / 0.86
    # RESULTS.md H1 (v02g): A 0.86 at its frozen threshold, C 0.04 at matched sensitivity 0.381.
    for i, (lab, val, col) in enumerate([("EEG only", 0.86, EEG), ("All four signals", 0.04, TEAL)]):
        x = c.x0 + 300 + i * 620
        hgt = max(8, int(val * scale))
        c.d.rounded_rectangle([x, base - hgt, x + 300, base], radius=10, fill=col)
        c.d.text((x + 150, base - hgt - 150), f"{val:.2f}", font=serif(128, 600), fill=col, anchor="ma")
        c.d.text((x + 150, base + 16), lab, font=inter(38, 600), fill=INK, anchor="ma")
    c.d.line([c.x0 + 200, base, c.x1 - 200, base], fill=INK, width=4)
    c.note("29 unseen patients (v02g). EEG-only model at its frozen threshold; four-signal model at matched sensitivity (0.38).")
    return c.img


def p5(step):
    c = C(True)
    c.tag("What we learned")
    y = c.title("More information is not always better", size=54)
    if step >= 1:
        half = c.w // 2
        c.d.text((c.x0, y), "Heart signal at rest", font=inter(25, 600), fill=MUTED)
        c.trace(c.x0, y + 34, half - 30, 86, ECG, "ecg")
        c.d.text((c.x0 + half + 10, y), "During a convulsion: movement artefact", font=inter(25, 600), fill=MUTED)
        c.trace(c.x0 + half + 10, y + 34, half - 10, 86, ECG, "noisy")
        y += 136
    if step >= 2:
        c.fit("watch-compare@2x.png", [c.x0, y, c.x1, y + 396], folder=FIGS, bg=DARK, crop=(0, 0, 1, 0.89))
        y += 408
    if step >= 3:
        c.body("So we tested how the signals work together, instead of assuming each sensor helps.", y, 29, wght=600, fill=TEAL)
    if step >= 1:
        c.note("Traces are illustrations, not recordings.", 864)
    return c.img


def p6(step):
    c = C(False)
    c.tag("Training")
    y = c.title("Patient-level five-fold cross-validation")
    sizes = [20, 19, 19, 19, 19]  # data/catalog/splits.json dev_folds
    gw = (c.w - 4 * 40) // 5
    for g, n in enumerate(sizes):
        x = c.x0 + g * (gw + 40)
        test = step >= 1 and g == 3
        col = ECG if test else TEAL
        c.box(x, y + 10, x + gw, y + 420, fill=WHITE, outline=col if step >= 1 else RULE, width=5 if test else 3)
        c.d.text((x + gw // 2, y + 26), f"Group {g + 1}", font=inter(30, 650), fill=INK, anchor="ma")
        for k in range(n):
            px, py = x + 44 + (k % 5) * ((gw - 88) // 4), y + 100 + (k // 5) * 62
            c.d.ellipse([px - 11, py - 20, px + 11, py + 2], fill=col)
            c.d.pieslice([px - 20, py + 4, px + 20, py + 50], 180, 360, fill=col)
        c.d.text((x + gw // 2, y + 366), f"{n} patients" if step == 0 else ("Test" if test else "Train"), font=inter(28, 600),
                 fill=col if step else MUTED, anchor="ma")
    yy = y + 446
    c.body("96 development patients, split into five groups.", yy, 34, wght=500)
    if step >= 1:
        c.body("All of a patient's recordings stay in one group: the model is never tested on someone it trained on.", yy + 50, 34, wght=500)
    if step >= 2:
        c.chip(c.x0, yy + 112, "Alert threshold tuned on training patients only", TEAL, 32)
    return c.img


def p7(step):
    c = C(True)
    c.tag("Locked test")
    y = 124
    items = ["Predictions registered publicly (hashed)", "Testing procedure locked", "29 unseen patients, run once"]
    for i, s in enumerate(items):
        c.d.ellipse([c.x0, y, c.x0 + 54, y + 54], fill=TEAL)
        c.d.text((c.x0 + 27, y + 8), str(i + 1), font=inter(32, 700), fill=WHITE, anchor="ma")
        c.d.text((c.x0 + 76, y + 6), s, font=inter(34, 550), fill=INK)
        if i < 2:
            c.d.line([c.x0 + 27, y + 58, c.x0 + 27, y + 76], fill=TEAL, width=4)
        y += 78
    if step >= 1:
        # RESULTS.md v02g model C: FBTC 0.774 [0.527, 0.952]; FA/24h 0.23 [0.06, 0.48].
        y += 6
        c.d.text((c.x0, y), "77%", font=serif(120, 600), fill=TEAL)
        text(c.d, c.x0 + 270, y + 30, "of convulsive seizures detected", inter(32, 550), INK, 250, 1.25)
        c.d.text((c.x0 + 540, y), "0.23", font=serif(120, 600), fill=TEAL)
        text(c.d, c.x0 + 820, y + 30, "false alarms per day", inter(32, 550), INK, 200, 1.25)
        y += 156
    if step >= 2:
        # locked_test_recompute README: dev per-patient 0.402 / 1.47; locked 0.331 / 0.23. Focal non-motor 0.167.
        c.box(c.x0, y, c.x1, y + 200)
        cols = [c.x0 + 24, c.x0 + 500, c.x0 + 770]
        for xx, s in zip(cols, ["All seizure types", "Development", "Locked test"]):
            c.d.text((xx, y + 16), s, font=inter(26, 650), fill=MUTED)
        for r, (lab, a, b) in enumerate([("Sensitivity", "0.40", "0.33"), ("False alarms per 24 h", "1.47", "0.23")]):
            yy = y + 60 + r * 48
            c.d.text((cols[0], yy), lab, font=inter(30, 500), fill=INK)
            c.d.text((cols[1], yy), a, font=inter(32, 650), fill=INK)
            c.d.text((cols[2], yy), b, font=inter(32, 650), fill=TEAL)
        c.d.text((cols[0], y + 160), "96 development patients vs 29 unseen patients (procedures differ)", font=inter(21, 450), fill=MUTED)
        c.chip(c.x0, y + 214, "Focal non-motor seizures: 17% detected", ALERT, 27)
    if step >= 1:
        c.note("Four-signal model, v02g. Convulsive = focal to bilateral tonic-clonic, 22 seizures, 95% CI 53% to 95%.", 864)
    return c.img


def qr_img(size):
    q = qrcode.QRCode(border=2, box_size=10, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data("https://ictra.vercel.app/")
    q.make(fit=True)
    return q.make_image(fill_color=INK, back_color=WHITE).convert("RGB").resize((size, size), Image.NEAREST)


def p8_over():
    """Overlay on top of the website's device concept animation."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([90, 70, 1010, 250], radius=26, fill=(20, 38, 46, 228))
    d.text((130, 90), "ICTRA is a research prototype,", font=serif(56, 600), fill=WHITE)
    d.text((130, 160), "not a medical device", font=serif(56, 600), fill=WHITE)
    d.rounded_rectangle([90, 850, 800, 904], radius=20, fill=(20, 38, 46, 205))
    d.text((114, 862), "Concept animation of the proposed patch (AI-generated)", font=inter(23, 500), fill=WHITE)
    return im


def p8(step):
    if step == 0:
        return None  # device concept animation plays full frame with p8_over on top
    if step == 1:
        c = full_photo("p8-bedside-hub.jpg")
        shade(c.img, 0.72, 0.5)
        text(c.d, 120, 130, "No alert does not mean no seizure", serif(92, 600), WHITE, 1500, 1.1)
        text(c.d, 120, 390, "A missed seizure can give a family false reassurance.\nWe report what the results show, and what they do not.",
             inter(42, 450), (228, 232, 234), 1500, 1.35)
        c.d.text((120, 864), "Concept render (AI-generated)", font=inter(22, 450), fill=LIGHT)
        return c.img
    if step == 2:
        c = C(False)
        c.tag("Next steps")
        y = c.title("What comes next")
        c.photo("p3-three-sensors-macro.jpg", [c.x0 + 900, y + 10, c.x1, y + 500])
        for i, (h, s) in enumerate([("More seizure types", "Improve detection of non-convulsive seizures"),
                                    ("More patient groups", "Test on recordings from other hospitals")]):
            yy = y + 40 + i * 200
            c.d.ellipse([c.x0, yy, c.x0 + 60, yy + 60], fill=TEAL)
            c.d.text((c.x0 + 30, yy + 9), str(i + 1), font=inter(34, 700), fill=WHITE, anchor="ma")
            c.d.text((c.x0 + 86, yy - 8), h, font=serif(52, 600), fill=INK)
            c.d.text((c.x0 + 86, yy + 66), s, font=inter(32, 450), fill=MUTED)
        c.note("Image: concept render of the proposed sensors (AI-generated).")
        return c.img
    c = full_photo("p12-asleep-ear-patch.jpg")
    shade(c.img, 0.78, 0.6)
    c.d.text((120, 110), "ICTRA", font=serif(150, 600), fill=WHITE)
    text(c.d, 120, 320, "A more reliable picture of what happens\nbetween doctor's appointments", inter(46, 500), WHITE, 1300, 1.3)
    c.d.text((120, 500), "Research prototype. Not a medical device.", font=inter(34, 600), fill=(255, 214, 170))
    c.d.text((120, 580), "ictra.vercel.app", font=inter(40, 600), fill=WHITE)
    c.img.paste(qr_img(300), (W - 120 - 300, 520))
    c.d.text((120, 864), "Concept render (AI-generated)", font=inter(22, 450), fill=LIGHT)
    return c.img


# ------------------------------------------------------------------------ demo
def chain(c, x0, x1, y, items, hi=None, h=170):
    n = len(items)
    gap = 46
    bw = (x1 - x0 - (n - 1) * gap) // n
    for i, (head, sub) in enumerate(items):
        x = x0 + i * (bw + gap)
        sel = bool(hi) and i in hi
        c.box(x, y, x + bw, y + h, fill=TEAL if sel else WHITE, outline=TEAL)
        text(c.d, x + bw // 2, y + 24, head, inter(29, 650), WHITE if sel else INK, bw - 24, 1.2, anchor="ma")
        text(c.d, x + bw // 2, y + h - 56, sub, inter(21, 450), (220, 232, 236) if sel else MUTED, bw - 20, 1.2, anchor="ma")
        if i < n - 1:
            c.arrow(x + bw + 6, y + h // 2, x + bw + gap - 6, y + h // 2, TEAL, 4)
    return y + h + 20


def d1(step):
    c = C(True)
    c.tag("Hardware prototype")
    y = c.title("Live EMG from our bench setup", size=58)
    y = c.body("A fist clench shows up on screen as muscle activity, in real time.", y, 34, wght=500)
    y = chain(c, c.x0, c.x1, y + 30, [("Fist clench", "muscle"), ("Electrodes", "on the skin"), ("Board + Arduino", "acquisition"), ("Screen", "live trace")])
    c.chip(c.x0, y + 30, "Recorded on healthy volunteers only", TEAL, 28, filled=False)
    c.note("Diagram of the signal path.")
    return c.img


def d2(step):
    c = C(False)
    c.tag("Hardware and software")
    y = c.title("From electrode to screen")
    c.d.rectangle([D2_BOX[0] - 4, D2_BOX[1] - 4, D2_BOX[0] + D2_BOX[2] + 4, D2_BOX[1] + D2_BOX[3] + 4], fill=DARK)  # bench footage plays here
    x2 = c.x0 + 570
    yy = chain(c, x2, c.x1, y + 6, [("Clinical electrodes", "skin contact"), ("Acquisition board", "commercial"), ("Arduino", "microcontroller")])
    on = step >= 1
    c.box(x2, yy, c.x1, yy + 150, fill=TEAL if on else WHITE, outline=TEAL)
    c.d.text((x2 + 30, yy + 24), "Firmware and software: written by us", font=inter(36, 650), fill=WHITE if on else INK)
    c.d.text((x2 + 30, yy + 84), "plus procedures to test the signal pathway", font=inter(27, 450), fill=(220, 232, 236) if on else MUTED)
    if step >= 2:
        y3 = y + 412
        half = (c.w - 40) // 2
        c.box(c.x0, y3, c.x0 + half, y3 + 190, outline=EMG, width=4)
        c.d.text((c.x0 + 28, y3 + 16), "Hardware prototype", font=serif(40, 600), fill=EMG)
        text(c.d, c.x0 + 28, y3 + 84, "Shows signal acquisition.\nNot used for detection results.", inter(28, 450), INK, half - 50, 1.35)
        c.box(c.x0 + half + 40, y3, c.x1, y3 + 190, outline=EEG, width=4)
        c.d.text((c.x0 + half + 68, y3 + 16), "Detection results", font=serif(40, 600), fill=EEG)
        text(c.d, c.x0 + half + 68, y3 + 84, "Come from a separate clinical dataset\n(SeizeIT2, 125 patients).", inter(28, 450), INK, half - 50, 1.35)
    c.note("Video: our bench prototype, live EMG recording.")
    return c.img


def d3(step):
    c = C(True)
    c.tag("Pipeline")
    # docs/PLAN.md: 125 patients, 11,626 h. ictra_lib CFG: win_s=4, step_s=2. Alarm rule 3 of 5.
    c.d.text((c.x0, 108), "11,626", font=serif(104, 600), fill=TEAL)
    text(c.d, c.x0 + 410, 128, "hours of clinical recordings\nfrom 125 patients (SeizeIT2)", inter(31, 500), INK, 600, 1.3)
    y = 256
    if step >= 1:
        c.d.text((c.x0, y), "4-second windows, advancing every 2 seconds", font=inter(30, 650), fill=INK)
        c.trace(c.x0, y + 44, c.w, 60, EEG, "eeg", width=3)
        for k in range(5):
            x = c.x0 + 40 + k * 150
            c.d.rounded_rectangle([x, y + 112 + (k % 2) * 22, x + 300, y + 128 + (k % 2) * 22], radius=8, fill=TEAL if k == 2 else dim(TEAL, 0.45))
        y += 176
    if step >= 2:
        y = chain(c, c.x0, c.x1, y + 6, [("Features", "from each window"), ("Classifier", "four signals"), ("Probability", "of a seizure")], h=150)
    if step >= 3:
        c.d.text((c.x0, y + 6), "Alert: 3 of the last 5 windows above the threshold", font=inter(30, 650), fill=INK)
        for k, on in enumerate([0, 1, 1, 0, 1]):
            x = c.x0 + k * 96
            c.d.rounded_rectangle([x, y + 56, x + 78, y + 134], radius=14, fill=ALERT if on else WHITE, outline=ALERT if on else RULE, width=3)
        c.arrow(c.x0 + 500, y + 95, c.x0 + 600, y + 95, ALERT)
        c.chip(c.x0 + 620, y + 66, "ALERT", ALERT, 34)
    if step >= 1:
        c.note("Trace is an illustration, not a recording.", 864)
    return c.img


VERSIONS = [("v01", "Baseline", "Baseline", TEAL), ("v03", "Threshold stability", "Rejected", ALERT),
            ("v02", "All recording hours", "Reference", TEAL), ("v03b", "Sensitivity floor", "Rejected", ALERT),
            ("v02g", "Threshold grid fix", "Correction", ACC), ("v11", "Real-time (causal)", "Causal reference", TEAL)]


def d6(step):
    c = C(True)
    c.tag("Iteration")
    y = c.title("Six versions, one change at a time", size=52)
    c.d.line([c.x0 + 26, y + 20, c.x0 + 26, y + 20 + 5 * 74], fill=RULE, width=6)
    for i, (v, what, dec, col) in enumerate(VERSIONS):  # results/ITERATION_LOG.md
        yy = y + i * 74
        c.d.ellipse([c.x0 + 6, yy, c.x0 + 46, yy + 40], fill=col)
        c.d.text((c.x0 + 70, yy - 2), v, font=inter(32, 700), fill=INK)
        c.d.text((c.x0 + 190, yy), what, font=inter(30, 450), fill=INK)
        c.chip(c.x1 - 300, yy - 8, dec, col, 24, filled=dec == "Rejected")
    y += 6 * 74 + 6
    if step >= 1:
        c.body("Expected result written down before each run.", y, 30, wght=600, fill=TEAL)
    if step >= 2:
        c.body("Accepted or rejected by a fixed rule, not by the highest score.", y + 48, 30, wght=600, fill=TEAL)
    return c.img


def d7(step):
    c = C(False)
    c.tag("Example: version 3")
    y = c.title("Better F1, fewer false alarms, still rejected")
    # ITERATION_LOG v03 vs v01 (C xgb): dF1 +0.061; FA/24h 9.67 -> 4.48; sensitivity 0.442 -> 0.379; cap -0.02.
    rows = [("F1 score", "+0.061", "improved", EMG), ("False alarms per 24 h", "9.67 to 4.48", "improved", EMG)]
    if step >= 1:
        rows.append(("Sensitivity", "0.442 to 0.379", "more seizures missed (limit: -0.02)", ALERT))
    for i, (lab, val, verdict, col) in enumerate(rows):
        yy = y + 10 + i * 128
        c.box(c.x0, yy, c.x1, yy + 108, outline=col, width=5 if col == ALERT else 3)
        c.d.text((c.x0 + 34, yy + 28), lab, font=inter(40, 600), fill=INK)
        c.d.text((c.x0 + 600, yy + 14), val, font=serif(58, 600), fill=col)
        c.d.text((c.x0 + 1130, yy + 34), verdict, font=inter(29, 550), fill=col)
    yy = y + 10 + 3 * 128
    if step >= 2:
        c.chip(c.x0, yy + 4, "REJECTED: detecting seizures comes first", ALERT, 38)
    if step >= 3:
        c.body("Later we corrected an error in the threshold search (v02g) and repeated the evaluation.", yy + 96, 32, wght=500)
    c.note("Development folds, four-signal model, v03 compared with v01 by paired patient bootstrap.")
    return c.img


def d8(step):
    c = C(True)
    c.tag("Caregiver app")
    c.title("Design prototype", size=54)
    px, py, pw, ph = c.x0 + 20, 206, 400, 664
    c.d.rounded_rectangle([px, py, px + pw, py + ph], radius=54, fill=INK)
    c.d.rounded_rectangle([px + 14, py + 14, px + pw - 14, py + ph - 14], radius=42, fill=PAPER)
    c.d.text((px + 40, py + 40), "ICTRA", font=serif(34, 600), fill=INK)
    c.d.text((px + pw - 40, py + 50), "monitoring", font=inter(20, 600), fill=EMG, anchor="ra")
    for i, (kind, col) in enumerate([("eeg", EEG), ("ecg", ECG), ("emg", EMG), ("acc", ACC)]):
        c.trace(px + 40, py + 104 + i * 52, pw - 80, 40, col, kind, seed=i, width=3)
    x = px + pw + 50
    if step >= 1:
        c.d.rounded_rectangle([px + 34, py + 330, px + pw - 34, py + 560], radius=24, fill=WHITE, outline=ALERT, width=4)
        c.d.text((px + 56, py + 346), "Possible seizure", font=inter(28, 700), fill=ALERT)
        c.d.text((px + 56, py + 388), "02:14, alert sent", font=inter(22, 450), fill=MUTED)
        c.d.rounded_rectangle([px + 56, py + 432, px + pw - 56, py + 482], radius=16, fill=TEAL)
        c.d.text((px + pw // 2, py + 443), "Acknowledge", font=inter(22, 650), fill=WHITE, anchor="ma")
        c.d.rounded_rectangle([px + 56, py + 494, px + pw - 56, py + 544], radius=16, outline=TEAL, width=3)
        c.d.text((px + pw // 2, py + 505), "This was not a seizure", font=inter(22, 650), fill=TEAL, anchor="ma")
        text(c.d, x, py + 30, "Shows the signals and the alerts", inter(32, 550), INK, c.x1 - x, 1.3)
        text(c.d, x, py + 170, "A caregiver can acknowledge an alert, or report that it was wrong", inter(32, 550), INK, c.x1 - x, 1.3)
    if step >= 2:
        c.box(x, py + 390, c.x1, py + 600, fill=(253, 240, 228), outline=ECG)
        text(c.d, x + 26, py + 414, "No alert does not necessarily mean no seizure occurred.", inter(33, 650), ECG, c.x1 - x - 52, 1.3)
        c.d.rounded_rectangle([px + 34, py + 576, px + pw - 34, py + 626], radius=14, fill=(253, 240, 228))
        c.d.text((px + pw // 2, py + 590), "No alert is not a guarantee", font=inter(19, 650), fill=ECG, anchor="ma")
    c.note("Mock-up drawn for this video. Not a working app.", 864)
    return c.img


def d9(step):
    c = C(True)
    if step < 2:
        c.tag("Limits")
        y = c.title("What does not work yet", size=58)
        # RESULTS.md: offline-causal dF1 (C) -0.073; duration < 15 s, model C: 0 of 45 seizures.
        c.box(c.x0, y, c.x1, y + 150, outline=ALERT)
        c.d.text((c.x0 + 30, y + 22), "-0.07", font=serif(84, 600), fill=ALERT)
        text(c.d, c.x0 + 300, y + 32, "F1 when the pipeline runs in real time (causal), locked test", inter(30, 500), INK, c.w - 330, 1.3)
        c.box(c.x0, y + 170, c.x1, y + 320, outline=ALERT)
        c.d.text((c.x0 + 30, y + 192), "0 of 45", font=serif(84, 600), fill=ALERT)
        text(c.d, c.x0 + 380, y + 202, "seizures shorter than 15 s detected by the four-signal model", inter(30, 500), INK, c.w - 410, 1.3)
        if step >= 1:
            c.body("Documented alongside the results.", y + 344, 32, wght=600, fill=TEAL)
        return c.img
    c.tag("Open research")
    y = c.title("Methods and findings are public", size=54)
    half = (c.w - 30) // 2
    c.photo("abf2ee0c5486d8f98ee8a9c975ffc520.jpg", [c.x0, y, c.x0 + half, y + 400], folder=RAW, focus=(0.5, 0.25))
    c.photo("ae40a2fdb6128d52c63261ccdec9db39.jpg", [c.x0 + half + 30, y, c.x1, y + 400], folder=RAW, focus=(0.5, 0.3))
    c.img.paste(qr_img(210), (c.x1 - 210, y + 424))
    c.d.text((c.x0, y + 436), "ictra.vercel.app", font=inter(46, 650), fill=TEAL)
    c.d.text((c.x0, y + 506), "Others can examine our work and build on it.", font=inter(29, 500), fill=INK)
    c.d.text((c.x0, y + 556), "Research prototype. Not a medical device.", font=inter(25, 500), fill=MUTED)
    return c.img


def name_chip(name, portrait=None):
    """Name tag (RGBA)."""
    f = inter(34, 650)
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    tw = int(probe.textlength(name, font=f))
    pad = 84 if portrait else 30
    im = Image.new("RGBA", (tw + pad + 32, 72), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, 71], radius=36, fill=(13, 108, 134, 240))
    if portrait:
        p = Image.open(SITE / portrait).convert("RGB")
        s = int(min(p.width, p.height) * 0.6)
        ox, oy = (p.width - s) // 2, int(p.height * 0.14)
        p = p.crop([ox, oy, ox + s, oy + s]).resize((60, 60), Image.LANCZOS)
        m = Image.new("L", (60, 60), 0)
        ImageDraw.Draw(m).ellipse([0, 0, 59, 59], fill=255)
        im.paste(p, (6, 6), m)
    d.text((pad, 13), name, font=f, fill=WHITE)
    return im


def subtitle(text_):
    """One subtitle cue as an RGBA strip, max two lines."""
    f = inter(40, 600)
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    lines = wrap(probe, text_, f, 1500)
    wmax = int(max(probe.textlength(l, font=f) for l in lines))
    hh = 54 * len(lines) + 26
    im = Image.new("RGBA", (wmax + 56, hh), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, hh - 1], radius=16, fill=(12, 22, 27, 220))
    for i, l in enumerate(lines):
        d.text((im.width // 2, 10 + i * 54), l, font=f, fill=WHITE, anchor="ma")
    return im


# ------------------------------------------------- added: opening + panel variants
def panel_photo(name, a0=0.7, a1=0.45, focus=(0.5, 0.5)):
    """Speaker panel on the left, a full-height photo with a dark gradient on the right."""
    c = C(True)
    c.photo(name, [PANEL_W + 6, 0, W, H], radius=0, focus=focus)
    g = Image.new("L", (1, H), 0)
    for y in range(H):
        g.putpixel((0, y), int(255 * (a0 + (a1 - a0) * y / H)))
    c.img.paste(Image.new("RGB", (W - PANEL_W - 6, H), (8, 14, 18)), (PANEL_W + 6, 0), g.resize((W - PANEL_W - 6, H)))
    return c


def p0_over():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([90, 70, 1130, 262], radius=26, fill=(20, 38, 46, 228))
    d.text((130, 92), "ICTRA", font=serif(40, 600), fill=(150, 214, 230))
    d.text((130, 150), "Presented beyond the classroom", font=serif(62, 600), fill=WHITE)
    return im


def p0(step):
    """Outreach opening. Places are as stated by the team; photos are not individually captioned."""
    c = C(False, INK)
    c.d.text((120, 60), "ICTRA", font=serif(40, 600), fill=(150, 214, 230))
    c.d.text((120, 112), "Presented beyond the classroom", font=serif(66, 600), fill=WHITE)
    names = ["ffb2d695e1108dff153f63ab90b36164.jpg", "2d7baa7b763111dc4b5dce990b289171.jpg", "8838c950b015572e1294cdf638badd43.jpg"]
    gw = (W - 240 - 2 * 30) // 3
    for i, n in enumerate(names):
        x = 120 + i * (gw + 30)
        c.photo(n, [x, 230, x + gw, 760], folder=RAW, focus=(0.5, 0.3))
    x = 120
    for s in ["Parliament Hill, Ottawa", "Office of the Hon. Gregor Robertson", "Community showcases"]:
        x = c.chip(x, 800, s, TEAL, 32) + 24
    return c.img


def p1r(step):
    c = panel_photo("p2-night-bedroom.jpg" if step == 0 else "p12-asleep-ear-patch.jpg", 0.72, 0.5, focus=(0.35, 0.5))
    x = c.x0
    if step == 0:
        c.d.text((x, 80), "ICTRA", font=serif(38, 600), fill=(150, 214, 230))
        text(c.d, x, 150, "The seizures nobody sees", serif(84, 600), WHITE, c.w, 1.1)
        c.d.text((x, 864), "Concept render (AI-generated)", font=inter(21, 450), fill=LIGHT)
        return c.img
    text(c.d, x, 110, "More than half", serif(124, 600), WHITE, c.w, 1.05)
    y = text(c.d, x, 270, "of seizures go unreported, especially during sleep", inter(44, 500), WHITE, c.w, 1.25)
    if step >= 2:
        text(c.d, x, y + 44, "Without an accurate record, doctors cannot tell how often seizures happen or whether treatment is working.",
             inter(34, 450), (225, 230, 232), c.w, 1.35)
    text(c.d, x, 838, "Source: Hoppe, Poepel, Elger. Arch Neurol 2007;64:1595-1599.\nImage: concept render (AI-generated).", inter(21, 500), LIGHT, c.w, 1.3)
    return c.img


P8_BOX = (PANEL_W + 6, 290, W - PANEL_W - 6, 648)


def p8r_base():
    c = C(True, (252, 252, 250))
    c.d.rectangle([PANEL_W + 6, 0, W, 250], fill=INK)
    text(c.d, c.x0, 60, "ICTRA is a research prototype, not a medical device", serif(56, 600), WHITE, c.w, 1.15)
    c.d.text((c.x0, 864), "Concept animation of the proposed patch (AI-generated)", font=inter(22, 500), fill=MUTED)
    return c.img


def p8r(step):
    if step == 1:
        c = panel_photo("p8-bedside-hub.jpg", 0.74, 0.5)
        text(c.d, c.x0, 110, "No alert does not mean no seizure", serif(78, 600), WHITE, c.w, 1.1)
        text(c.d, c.x0, 400, "A missed seizure can give a family false reassurance. We report what the results show, and what they do not.",
             inter(36, 450), (228, 232, 234), c.w, 1.35)
        c.d.text((c.x0, 864), "Concept render (AI-generated)", font=inter(21, 450), fill=LIGHT)
        return c.img
    if step == 2:
        c = C(True)
        c.tag("Next steps")
        y = c.title("What comes next", size=58)
        for i, (h, s) in enumerate([("More seizure types", "Improve detection of non-convulsive seizures"),
                                    ("More patient groups", "Test on recordings from other hospitals")]):
            yy = y + 16 + i * 150
            c.d.ellipse([c.x0, yy, c.x0 + 56, yy + 56], fill=TEAL)
            c.d.text((c.x0 + 28, yy + 9), str(i + 1), font=inter(32, 700), fill=WHITE, anchor="ma")
            c.d.text((c.x0 + 80, yy - 8), h, font=serif(46, 600), fill=INK)
            c.d.text((c.x0 + 80, yy + 58), s, font=inter(29, 450), fill=MUTED)
        c.photo("p3-three-sensors-macro.jpg", [c.x0, y + 330, c.x1, 860])
        c.note("Image: concept render of the proposed sensors (AI-generated).", 864)
        return c.img
    c = panel_photo("p12-asleep-ear-patch.jpg", 0.8, 0.62, focus=(0.35, 0.5))
    c.d.text((c.x0, 90), "ICTRA", font=serif(130, 600), fill=WHITE)
    text(c.d, c.x0, 280, "A more reliable picture of what happens between doctor's appointments", inter(40, 500), WHITE, c.w, 1.3)
    c.d.text((c.x0, 470), "Research prototype. Not a medical device.", font=inter(30, 600), fill=(255, 214, 170))
    c.d.text((c.x0, 560), "ictra.vercel.app", font=inter(42, 600), fill=WHITE)
    c.img.paste(qr_img(250), (c.x1 - 250, 540))
    c.d.text((c.x0, 864), "Concept render (AI-generated)", font=inter(21, 450), fill=LIGHT)
    return c.img


# ------------------------------------------------- added: panel variants for Constance's demo recordings
D5_BOX = (PANEL_W + 26, 236, 1114, 627)


def d5r_base():
    c = C(True)
    c.tag("A seizure the model missed")
    c.title("34-second focal seizure, no convulsions", size=46)
    c.d.rectangle([D5_BOX[0] - 4, D5_BOX[1] - 4, D5_BOX[0] + D5_BOX[2] + 4, D5_BOX[1] + D5_BOX[3] + 4], fill=DARK)
    # PREREGISTRATION.md: frozen threshold 0.989742, alarm rule 3 of 5.
    c.chip(c.x0, 868, "Alert threshold 0.989 (dashed line): no alert", ALERT, 26)
    return c.img


def d7r(step):
    c = C(True)
    c.tag("Example: version 3")
    y = c.title("Better F1, fewer false alarms, still rejected", size=50)
    # ITERATION_LOG v03 vs v01 (C xgb): dF1 +0.061; FA/24h 9.67 -> 4.48; sensitivity 0.442 -> 0.379; cap -0.02.
    rows = [("F1 score", "+0.061", "improved", EMG), ("False alarms per 24 h", "9.67 to 4.48", "improved", EMG)]
    if step >= 1:
        rows.append(("Sensitivity", "0.442 to 0.379", "more seizures missed (limit: -0.02)", ALERT))
    for i, (lab, val, verdict, col) in enumerate(rows):
        yy = y + 6 + i * 138
        c.box(c.x0, yy, c.x1, yy + 120, outline=col, width=5 if col == ALERT else 3)
        c.d.text((c.x0 + 28, yy + 18), lab, font=inter(34, 600), fill=INK)
        c.d.text((c.x0 + 28, yy + 70), verdict, font=inter(25, 550), fill=col)
        c.d.text((c.x1 - 28, yy + 24), val, font=serif(54, 600), fill=col, anchor="ra")
    yy = y + 6 + 3 * 138
    if step >= 2:
        c.chip(c.x0, yy + 2, "REJECTED: detecting seizures comes first", ALERT, 32)
    if step >= 3:
        c.body("Later we corrected an error in the threshold search (v02g) and repeated the evaluation.", yy + 76, 28, wght=500)
    c.note("Development folds, four-signal model, v03 vs v01, paired patient bootstrap.", 864)
    return c.img


# ------------------------------------------------- added: real bench footage (videos/hardware.mp4)
D1_BOX = (PANEL_W + 6, 150, W - PANEL_W - 6, 866)
D2_BOX = (120, 211, 520, 390)


def d1r_base():
    c = C(True, DARK)
    c.d.rectangle([PANEL_W + 6, 0, W, 150], fill=INK)
    c.d.text((c.x0, 36), "HARDWARE PROTOTYPE", font=inter(26, 650), fill=(150, 214, 230))
    c.d.text((c.x0, 74), "Live EMG: a fist clench on screen", font=serif(46, 600), fill=WHITE)
    return c.img