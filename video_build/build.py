"""Assemble the two WAICY videos from raw clips, voice-over and cards.

    python build.py <transcripts_dir> presentation|demo draft|final

Raw files are only read. Output goes to videos/final/. One video stream is composed frame by frame
(cards, speaker panel, replays, subtitles) and piped to ffmpeg; the audio track is built separately with
exact sample counts so picture and sound stay in sync."""
import json
import os
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from PIL import Image

import cards as K

FPS, SR = 30, 48000
SPF = SR // FPS
W, H = K.W, K.H
RAW, WORK = K.RAW, K.WORK
DEMO = K.ROOT / "results" / "demo"
OUT = RAW / "final"
TR = Path(sys.argv[1])
WHICH, MODE = sys.argv[2], sys.argv[3]
LEAD, TAIL = 0.20, 0.35
HOOK = True
MUSIC_RMS = 0.032  # about 10 dB under the voices (speech is normalised to RMS 0.10); was about 15 dB under
HARDWARE = RAW / "hardware.mp4"

CLIPS = {p.name[:6]: p for p in RAW.glob("*.mp4")}
SILENT = {"hardware.mp4"}
PORTRAIT = {"Constance": "constance-full.png", "Carina": "carina-full.jpg"}

# Whisper mis-hearings corrected against the script; everything else is kept as spoken.
FIXES = [(r"\bCaregiver\b", "caregiver"), (r"death and epilepsy", "death in epilepsy"), (r"were together", "worked together"), (r"What finds my", "What frightens my"), (r"built: (Extra|Ick-tra|Iktra|Icktra)\.", "built: ICTRA."), (r"\bIstra\b", "ICTRA"), (r"\bIck-tra\b", "ICTRA"), (r"We also turned the alert", "We also tuned the alert"), (r"point mark zero", "point marked zero"), (r"We used in Arduino", "We used an Arduino"), (r"clinical data set\.", "clinical dataset."), (r"false alarms drop from", "false alarms dropped from"), (r"demonstrates acquisition,$", "demonstrates acquisition."), (r"then triggers an alert$", "then triggers an alert."), (r"^and epilepsy\.", "in epilepsy."), (r"(\d) %", r"\1%"), (r"(\d) ,(\d)", r"\1,\2"), (r"\bSippany\b", "Tiffany"), (r"\bKarina\b", "Carina"),
         (r"4 second long", "4-second-long"), (r"34 second focal", "34-second focal"), (r"threshold search", "threshold-search"), (r"â€”", ", "), (r"^but our alert", "But our alert"), (r"Seize-IT 2", "SeizeIT2"), (r"an Arduino a commercial signal acquisition board and", "an Arduino, a commercial signal-acquisition board, and"),
         (r"components along with", "components, along with"), (r"acquisition while our", "acquisition, while our"), (r"The seizures began", "The seizure began"), (r"Constance,$", "Constance.")]
# 5ba1f4: the first sentence is spoken fast and whisper garbled it; text below follows the script (to be confirmed by ear).
OVERRIDE = {"5ba1f4": (7.0, [("Making the system work causally reduced F1 by seven points.", 1.20, 3.72),
                             ("and no model detected seizures shorter than 15 seconds.", 4.08, 6.66)])}


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, **kw)


def clip_words(key):
    j = json.loads(next(TR.glob(key + "*.json")).read_text(encoding="utf-8"))
    ws = []
    for w in j["words"]:
        if ws and (w["w"].startswith(".") or w["w"].startswith("-")):
            ws[-1] = (ws[-1][0] + w["w"], ws[-1][1], w["e"])
        else:
            ws.append((w["w"], w["s"], w["e"]))
    if key in OVERRIDE:
        cut, sents = OVERRIDE[key]
        new = []
        for s, a, b in sents:
            toks = s.split(" ")
            for i, t in enumerate(toks):
                new.append((t, a + (b - a) * i / len(toks), a + (b - a) * (i + 1) / len(toks)))
        ws = new + [w for w in ws if w[1] >= cut]
    return ws


def vo_words(name, tempo):
    j = json.loads((WORK / "vo" / f"{name}.json").read_text(encoding="utf-8"))
    ws, cur, a = [], "", None
    for ch, s, e in zip(j["chars"], j["start"], j["end"]):
        if ch == " ":
            if cur:
                ws.append((cur, a / tempo, last / tempo))
            cur, a = "", None
        else:
            if a is None:
                a = s
            cur += ch
            last = e
    if cur:
        ws.append((cur, a / tempo, last / tempo))
    return ws, j["end"][-1] / tempo


def find_time(words, phrase):
    toks = [re.sub(r"[^a-z0-9']", "", w[0].lower()) for w in words]
    want = [re.sub(r"[^a-z0-9']", "", t.lower()) for t in phrase.split()]
    for i in range(len(toks) - len(want) + 1):
        if toks[i:i + len(want)] == want:
            return words[i][1]
    raise ValueError(f"phrase not found: {phrase!r} in {' '.join(toks)[:200]}")


class Seg:
    pass


def real(name, who, key, card, steps, pieces=None, cx=0.5, hold=0.0):
    s = Seg()
    s.name, s.who, s.kind, s.card = name, who, "real", card
    words = clip_words(key)
    s.pieces = pieces or [(max(0.0, words[0][1] - 0.18), words[-1][2] + 0.25)]
    s.clip = CLIPS[key]

    def seg_t(t):
        acc = 0.0
        for a, b in s.pieces:
            if t < a:
                return acc
            if t <= b:
                return acc + t - a
            acc += b - a
        return acc

    # a word is kept when it starts before the piece ends and ends inside it (the transcriber stretches a first word back
    # into the silence before it, and a cut-off next word can start just inside the piece but ends well after it)
    s.words = [(w, seg_t(max(a, pa)), seg_t(b)) for w, a, b in words for pa, pb in s.pieces if a < pb and pa < b <= pb + 0.3]
    # hold: seconds of silence after the last piece (the picture holds the speaker's last frame).
    s.dur = sum(b - a for a, b in s.pieces) + hold
    # a step can be a phrase (starts when it is spoken) or a number (seconds into the segment)
    s.steps = [(0.0 if ph is None else (float(ph) if isinstance(ph, (int, float)) else seg_t(find_time(words, ph)) - 0.15), spec)
               for ph, spec in steps]
    s.cx = cx
    s.hold = hold
    return s


def vo(name, who, voname, card, steps, tempo=1.0, hold=0.0):
    s = Seg()
    s.name, s.who, s.kind, s.card, s.voname, s.tempo = name, who, "vo", card, voname, tempo
    words, d = vo_words(voname, tempo)
    s.words = [(w, a + LEAD, b + LEAD) for w, a, b in words]
    s.vo_end = LEAD + d
    s.hold = hold
    s.dur = s.vo_end + TAIL + hold
    s.steps = [(0.0 if ph is None else find_time(s.words, ph) - 0.15, spec) for ph, spec in steps]
    return s


def outro(name, dur):
    """Closing card with no speech, so the video does not stop on the last word."""
    s = Seg()
    s.name, s.who, s.kind, s.card, s.voname, s.tempo = name, None, "vo", None, None, 1.0
    s.words, s.vo_end, s.hold, s.dur, s.steps = [], 0.0, 0.0, dur, [(0.0, None)]
    return s


def presentation(tempo):
    # Opening hook: wording still being decided by the team, so it is left out until HOOK is switched on.
    hook = [vo("P0", None, "P0_hook", None, [(None, None), ("We took", None), ("This is what", None)], tempo, hold=1.2)] if HOOK else []
    # Team introduction right after the hook and before Constance (moved here from the start of the Demo).
    # v3: ends after "and I'm Constance." The cut line "together we built an epileptic seizure detection wearable" overstated
    # what exists (an AI model on clinical data plus a bench prototype); the lower-third now says what was built.
    hook = hook + [real("P0B", None, "openin", None, [(None, None)], pieces=[(0.0, 6.70)], hold=1.0)]
    return hook + [
        real("P1", "Constance", "c6b8ce", K.p1r, [(None, 0), ("More than half", 1), ("Without an accurate", 2)]),
        real("P2", "Tiffany", "279e31", K.p2, [(None, 0), ("Yet in", 1), ("We wanted", 2)]),
        real("P3", "Helena", "0ff39f", K.p3, [(None, 0), ("Our first model", 1), ("We wondered", 2)], cx=0.45),
        real("P4", "Carina", "2c5afc", K.p4, [(None, 0), ("Instead of", 1), ("We compared", 2)], pieces=[(0.58, 20.05)]),
        # Same scene continued with her re-take of the last sentence ("0.86"; her first take said 0.83). Earlier steps
        # are already done (negative times); the chart animates in as she starts speaking.
        real("P4B", "Carina", "c4939_", K.p4, [(None, 0), (-3.0, 1), (-3.0, 2), (0.0, 3)], pieces=[(0.55, 6.10)], hold=2.5),
        real("P5", "Tiffany", "8f51ef", K.p5, [(None, 0), ("During convulsions", 1), ("and wrist-based", 2), ("That made", 3)], hold=1.5),
        real("P6", "Carina", "33c1d1", K.p6, [(None, 0), ("We kept", 1), ("We also turned", 2)]),
        real("P7", "Tiffany", "7b1be0", K.p7, [(None, 0), ("The model detected", 1), ("We also found", 2)],
             # v4: "publicly" cut (6.12-6.50 s, quiet gaps either side): hashed before the download, public only after it
             pieces=[(0.0, 6.12), (6.50, 16.12), (21.92, 26.20)]),
        real("P8", "Constance", "72d311", K.p8r,
             [(None, dict(vid=WORK / "site" / "intro.mp4", ss=0.0, box=K.P8_BOX, base=K.p8r_base())),
              ("And because", 1), ("Our next steps", 2), ("For families", 3)]),
        outro("NEXT", 2.5),  # title card that leads into the Demo in the combined video
    ]

def demo(tempo):
    # Carina's take, cut in the pause before "The system then triggers an alert 26 seconds..." (the replay shows +28 s;
    # the team decided to cut the spoken number and let the on-screen ALARM +28 s carry it).
    d4 = real("D4", "Carina", "e86313", None, [(None, None)], pieces=[(0.75, 15.45)])
    # Last sentence from her re-take ("28 seconds"; her first take said 26). The replay continues where D4 left off.
    d4b = real("D4B", "Carina", "c4964_", None, [(None, None)], pieces=[(0.55, 4.90)], hold=2.0)
    freeze_t = (d4b.dur - d4b.hold) + 0.3
    # replay_causal_sub-070: the ALARM +28 s label is on screen by video time 30.2 s (checked on extracted frames).
    d4.steps = [(0.0, dict(vid=DEMO / "replay_causal_sub-070_run-12_6x.mp4", ss=23.5, freeze=999.0))]
    d4b.steps = [(0.0, dict(vid=DEMO / "replay_causal_sub-070_run-12_6x.mp4", ss=23.5 + d4.dur, freeze=freeze_t))]
    # Starts 1.5 s before the annotated onset (video time 25.0 s) and skips the flat baseline; the alarm fires at video time
    # 29.7 s and its "ALARM +28 s" label stays on the plot, so the final hold still shows it.
    return [
        real("D1", "Tiffany", "7cc007", None, [(None, dict(vid=HARDWARE, ss=1.0, box=K.D1_BOX, base=K.d1r_base()))]),
        # Carina's full re-take (her first take stopped mid-sentence). Trimmed past the record-button taps at both ends.
        real("D2", "Carina", "c4961_", None,
             [(ph, dict(vid=HARDWARE, ss=10.5, cont=True, box=K.D2_BOX, base=K.d2(i)))
              for i, ph in enumerate([None, "the firmware", "The hardware demonstrates"])], pieces=[(0.45, 16.55)], hold=0.6),
        real("D3", "Helena", "c9a9fc", K.d3, [(None, 0), ("We divided", 1), ("from each window", 2), ("For an alert", 3)]),
        d4,
        d4b,
        # v2: "The model assigns a probability of 0.8," is cut (the held-out output peaks at 0.967 during this seizure);
        # she continues "But our alert threshold is 0.989". The chart is drawn from the saved model output (motion D5).
        real("D5", "Constance", "caf65b", None, [(None, 0), ("but our alert", 1), ("Although lowering", 2)],
             pieces=[(0.0, 7.30), (10.30, 22.59)]),
        # v5: ends after "what actually happened." (silence 13.8-14.5 s); the third sentence is cut to pay for the honest closing
        real("D6", "Helena", "c436f6", K.d6, [(None, 0), ("We changed", 1), ("documenting", 2)], pieces=[(1.12, 13.91)]),
        real("D7", "Constance", "e14fc9", K.d7r, [(None, 0), ("but it also", 1), ("Because detecting", 2), ("We also corrected", 3)]),
        real("D8", "Helena", "fcd85b", K.d8, [(None, 0), ("It displays", 1), ("We would also", 2)]),
        # v2: "and no model detected seizures shorter than 15 seconds" is cut: the EEG-only model detected 1 of those 45
        # (RESULTS.md, v02g A, duration < 15 s, pooled 0.022). The card keeps the accurate "0 of 45, four-signal model".
        real("D9", "Tiffany", "5ba1f4", K.d9, [(None, 0), ("These limitations", 1), ("We've published", 2)],
             pieces=[(1.02, 3.98), (7.10, 14.83)]),
        # v2: narrated (was a silent 4.5 s card the judges could not read in time)
        vo("OWN", None, "OWN_line6", None, [(None, None), ("Our finding", None), ("a test registered", None), ("models checked", None), ("and a real-time", None)], 1.0, hold=0.0),
        # v2: each false-alarm figure is paired with its detection rate, "best" is dropped, and the caveat is spoken.
        vo("DZ", None, "DZ_close7", None, [(None, None), ("A detector", None), ("Different patient", None), ("Next: catching", None)], 1.0, hold=0.5),
        outro("END", 3.0),
    ]


# ------------------------------------------------------------------ audio
def decode(path, ss=None, t=None, af=None):
    cmd = ["ffmpeg", "-v", "error"]
    if ss is not None:
        cmd += ["-ss", f"{ss:.3f}"]
    if t is not None:
        cmd += ["-t", f"{t:.3f}"]
    cmd += ["-i", str(path), "-vn", "-ac", "2", "-ar", str(SR)]
    if af:
        cmd += ["-af", af]
    cmd += ["-f", "s16le", "-"]
    return np.frombuffer(run(cmd).stdout, dtype=np.int16).astype(np.float32).reshape(-1, 2) / 32768.0


def fade(x, n_in=0, n_out=0):
    if n_in:
        x[:n_in] *= np.linspace(0, 1, n_in)[:, None]
    if n_out:
        x[-n_out:] *= np.linspace(1, 0, n_out)[:, None]
    return x


def normalise(x):
    mono = np.abs(x).max(axis=1)
    loud = x[mono > 0.02]
    if len(loud) < SR // 4:
        return x
    g = 0.10 / max(1e-6, float(np.sqrt((loud ** 2).mean())))
    g = min(g, 0.92 / max(1e-6, float(np.abs(x).max())))
    return x * g


def seg_audio(s, n_frames):
    n = n_frames * SPF
    if s.kind == "vo" and s.voname is None:  # silent outro: only the music bed plays
        return np.zeros((n, 2), np.float32)
    if s.kind == "real":
        parts = [fade(decode(s.clip, a, b - a), int(0.03 * SR), int(0.03 * SR)) for a, b in s.pieces]
        x = np.concatenate(parts)
    else:
        v = decode(WORK / "vo" / f"{s.voname}.mp3", af=f"atempo={s.tempo:.4f}" if abs(s.tempo - 1) > 1e-3 else None)
        x = np.concatenate([np.zeros((int(LEAD * SR), 2), np.float32), v])
    x = normalise(x.copy())
    out = np.zeros((n, 2), np.float32)
    m = min(n, len(x))
    out[:m] = x[:m]
    return fade(out, int(0.01 * SR), int(0.01 * SR))


# -------------------------------------------------------------- subtitles
def cues_for(s, t0):
    cues, cur = [], []

    def flush():
        if cur:
            txt = " ".join(w[0] for w in cur)
            for pat, rep in FIXES:
                txt = re.sub(pat, rep, txt)
            assert "â€”" not in txt and "â€“" not in txt, txt
            cues.append([t0 + cur[0][1], t0 + cur[-1][2] + 0.12, txt, [round(t0 + w[1], 3) for w in cur]])
            cur.clear()

    for w in s.words:
        cur.append(w)
        ln = len(" ".join(x[0] for x in cur))
        end = w[0][-1:]
        if end in ".?!" or ln > 84 or (end in ",:;" and ln > 48):
            flush()
    flush()
    for i, c in enumerate(cues):
        nxt = cues[i + 1][0] if i + 1 < len(cues) else t0 + s.dur
        c[1] = min(max(c[1], c[0] + 1.0), nxt - 0.02)
    return cues


def srt_time(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


# ------------------------------------------------------------------ video
class Reader:
    def __init__(self, path, ss, w, h, vf):
        self.n = w * h * 3
        self.size = (w, h)
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{max(0, ss):.3f}", "-i", str(path), "-an",
                                   "-vf", f"fps={FPS},{vf}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                                  stdout=subprocess.PIPE, bufsize=self.n * 2)
        self.last = None
        self.done = False

    def next(self, hold=False):
        if not hold and not self.done:
            b = self.p.stdout.read(self.n)
            if len(b) == self.n:
                self.last = Image.frombuffer("RGB", self.size, b, "raw", "RGB", 0, 1)
            else:
                self.done = True
        return self.last

    def close(self):
        self.p.kill()


def speaker_vf(path, cx):
    info = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(path)]).stdout.decode().strip().split(",")
    w, h = int(info[0]), int(info[1])
    if h > w:
        return f"scale={K.PANEL_W}:-2,crop={K.PANEL_W}:{H}:0:(ih-{H})*0.30"
    return f"scale=-2:{H},crop={K.PANEL_W}:{H}:(iw-{K.PANEL_W})*{cx}:0"


FULL_VF = f"scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:-1:-1:color=black"


def render(segs, out_mp4, draft):
    frames = [round(s.dur * FPS) for s in segs]
    total = sum(frames)
    # audio
    audio = np.concatenate([seg_audio(s, n) for s, n in zip(segs, frames)])
    # v5: a short synthetic two-note alert chime in the silent hold after the replay's ALARM (D4B), and one soft note when
    # the caregiver app shows the alert (D8 step 1). Made here with numpy; no downloaded sound.
    def tone(hz, dur, peak):
        t = np.arange(int(dur * SR)) / SR
        x = np.sin(2 * np.pi * hz * t) * np.exp(-6 * t) * peak
        x = fade(np.stack([x, x], 1).astype(np.float32), int(0.01 * SR), int(0.01 * SR))
        return x
    t0 = 0.0
    for s_, n_ in zip(segs, frames):
        at = None
        if s_.name == "D4B":
            at = [(t0 + (s_.dur - s_.hold) + 0.10, tone(880, 0.30, 0.12)), (t0 + (s_.dur - s_.hold) + 0.40, tone(1175, 0.30, 0.12))]
        if s_.name == "D8":
            at = [(t0 + s_.steps[1][0] + 0.05, tone(1175, 0.25, 0.06))]
        for when, x in at or []:
            i = int(when * SR)
            audio[i:i + len(x)] += x[:max(0, len(audio) - i)]
        t0 += n_ / FPS
    music = Path(os.environ.get("ICTRA_MUSIC", str(WORK / "music" / "music_D_modern_pulse.mp3")))
    if music.exists():
        # Soft bed under the voices; track chosen by the team (option D), level set by MUSIC_RMS.
        m = decode(music, 0, total / FPS + 0.5)[:len(audio)]
        # level the bed to a fixed RMS so swapping tracks does not change how loud it sits under the voices
        m = m * (MUSIC_RMS / max(1e-6, float(np.sqrt((m ** 2).mean()))))
        m = fade(m.copy(), int(1.5 * SR), int(3.0 * SR))
        audio[:len(m)] += m
    wav = WORK / f"{WHICH}_audio.wav"
    with wave.open(str(wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    # subtitles
    cues, t0 = [], 0.0
    starts = []
    for s, n in zip(segs, frames):
        starts.append(t0)
        cues += cues_for(s, t0)
        t0 += n / FPS
    srt = out_mp4.with_suffix(".srt")
    srt.write_text("".join(f"{i + 1}\n{srt_time(a)} --> {srt_time(b)}\n{txt}\n\n" for i, (a, b, txt, _) in enumerate(cues)), encoding="utf-8")
    if MODE == "export":
        # Timing for the React (Remotion) picture track in ./motion. Audio and captions stay defined here.
        def steps_out(s):
            out = []
            for ts, spec in sorted(s.steps, key=lambda x: x[0]):
                d = {"t": round(ts, 3)}  # negative = step already done when the segment starts
                if isinstance(spec, dict):
                    d["vid"] = Path(spec["vid"]).name
                    d["ss"] = round(spec["ss"], 3)
                    if spec.get("freeze") is not None:
                        d["freeze"] = round(spec["freeze"], 3)
                out.append(d)
            return out

        data = {"fps": FPS, "frames": total, "audio": wav.name,
                "segments": [{"name": s.name, "who": s.who, "kind": s.kind, "start": round(st * FPS), "dur": n,
                              "clip": s.clip.name if s.kind == "real" else None,
                              "pieces": [[round(a, 3), round(b, 3)] for a, b in s.pieces] if s.kind == "real" else [],
                              "steps": steps_out(s)} for s, n, st in zip(segs, frames, starts)],
                "cues": [{"s": round(a, 3), "e": round(b, 3), "text": txt, "wt": wt} for a, b, txt, wt in cues]}
        dst = Path(__file__).parent / "motion" / "src" / "data"
        dst.mkdir(parents=True, exist_ok=True)
        (dst / f"{WHICH}.json").write_text(json.dumps(data, indent=1), encoding="utf-8")
        print(f"exported {WHICH}: {total / FPS:.2f}s, {len(cues)} cues")
        return
    sub_imgs = [K.subtitle(c[2]) for c in cues]

    vcodec = ["-vf", "scale=960:540", "-c:v", "libx264", "-preset", "veryfast", "-crf", "27"] if draft else \
             ["-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high"]
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-i", str(wav), *vcodec, "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "128k" if draft else "192k",
                            "-ar", str(SR), "-movflags", "+faststart", "-shortest", str(out_mp4)], stdin=subprocess.PIPE)
    ci = 0
    gframe = 0
    black = Image.new("RGB", (W, H), (0, 0, 0))
    for s, n, st in zip(segs, frames, starts):
        steps = sorted(s.steps, key=lambda x: x[0])
        imgs = {}

        def step_img(k):
            spec = steps[k][1]
            if isinstance(spec, dict) or spec is None:
                return None
            if k not in imgs:
                imgs[k] = s.card(spec)
            return imgs[k]

        readers = {}
        spk = []
        if s.kind == "real":
            acc = 0.0
            for a, b in s.pieces:
                spk.append((acc, acc + b - a, Reader(s.clip, a, K.PANEL_W, H, speaker_vf(s.clip, s.cx))))
                acc += b - a
        chip = K.name_chip(s.who or "ICTRA", PORTRAIT.get(s.who) if s.kind == "vo" else None)
        chip_pos = (40, 40) if s.kind == "real" else (W - chip.width - 40, 770)
        chip_on = s.who is not None
        prev_bytes, prev_key = None, None
        for f in range(n):
            t = f / FPS
            k = max(i for i, (ts, _) in enumerate(steps) if ts <= t or i == 0)
            spec = steps[k][1]
            dynamic = False
            if isinstance(spec, dict):
                box = spec.get("box")
                if k not in readers:
                    readers[k] = Reader(spec["vid"], spec["ss"] + (steps[k][0] if spec.get("cont") else 0), box[2] if box else W, box[3] if box else H,
                                        f"scale={box[2]}:{box[3]}:force_original_aspect_ratio=increase,crop={box[2]}:{box[3]}" if box else FULL_VF)
                fr = readers[k].next(hold=spec.get("freeze") is not None and t >= spec["freeze"])
                if box:
                    img = spec["base"].copy()
                    if fr is not None:
                        img.paste(fr, (box[0], box[1]))
                else:
                    img = (fr or black).copy()
                if spec.get("over") is not None:
                    img.paste(spec["over"], (0, 0), spec["over"])
                dynamic = True
            else:
                img = step_img(k)
                dt = t - steps[k][0]
                if k > 0 and dt < 0.33 and step_img(k - 1) is not None:
                    img = Image.blend(step_img(k - 1), img, dt / 0.33)
                    dynamic = True
                else:
                    img = img.copy()
            for a, b, rd in spk:
                if a <= t < b:
                    fr = rd.next()
                    if fr is not None:
                        img.paste(fr, (0, 0))
                    dynamic = True
            if chip_on and 0.3 <= t < 4.3:
                alpha = min(1.0, (t - 0.3) / 0.25, (4.3 - t) / 0.25)
                c2 = chip.copy()
                c2.putalpha(c2.getchannel("A").point(lambda v: int(v * alpha)))
                img.paste(c2, chip_pos, c2)
                dynamic = dynamic or alpha < 1
            gt = st + t
            while ci < len(cues) and cues[ci][1] <= gt:
                ci += 1
            cue_on = ci < len(cues) and cues[ci][0] <= gt
            if cue_on:
                si = sub_imgs[ci]
                img.paste(si, ((W - si.width) // 2, H - 20 - si.height), si)
            key = (k, ci if cue_on else -1, 0.3 <= t < 4.3)
            if dynamic or key != prev_key:
                prev_bytes = img.tobytes()
            prev_key = None if dynamic else key
            enc.stdin.write(prev_bytes)
            gframe += 1
        for r in readers.values():
            r.close()
        for _, _, r in spk:
            r.close()
        print(f"{s.name} {s.who:9s} {s.kind:4s} start {st:6.2f}s dur {n / FPS:5.2f}s", flush=True)
    enc.stdin.close()
    enc.wait()
    print(f"TOTAL {total / FPS:.2f}s -> {out_mp4.name}", flush=True)
    (WORK / f"{WHICH}_timeline.json").write_text(json.dumps([{"name": s.name, "who": s.who, "kind": s.kind, "start": st, "dur": n / FPS}
                                                             for s, n, st in zip(segs, frames, starts)], indent=1))


if __name__ == "__main__":
    build = presentation if WHICH == "presentation" else demo
    segs = build(1.0)
    total = sum(s.dur for s in segs)
    limit = 187.4 if WHICH == "presentation" else 202.6  # the team chose 6:30 in total (the WAICY guidebook states a 3:00 maximum each)
    if total > limit:
        vo_sum = sum(s.vo_end - LEAD for s in segs if s.kind == "vo" and s.voname)
        tempo = min(1.10, vo_sum / (vo_sum - (total - limit)))
        print(f"total {total:.1f}s > {limit}s: voice-over tempo {tempo:.3f}")
        segs = build(tempo)
    OUT.mkdir(exist_ok=True)
    stem = f"Main_High_ICTRA_{'PresentationVideo' if WHICH == 'presentation' else 'DemoVideo'}"
    render(segs, OUT / (stem + ("_DRAFT_540p.mp4" if MODE == "draft" else ".mp4")), MODE == "draft")
