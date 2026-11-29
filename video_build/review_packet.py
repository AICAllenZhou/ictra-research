"""Build a review packet for one version of the two videos, for the rubric reviewers.

    python review_packet.py <version> <packet_dir>

Reads the exported timelines (motion/src/data/*.json), renders stills (two per segment: mid build and end state) with
motion/stills.mjs, and writes storyboard.md: segment order, speaker, timing, the exact captions spoken, which voice is
synthetic, and the still paths. Reviewers read the storyboard and open the stills; they cannot play the video."""
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
MOTION = HERE / "motion"
DATA = MOTION / "src" / "data"
FPS = 30

# who speaks in each segment (kind "vo" = synthetic narration voice; "real" = the student's own recording)
DESCR = {
    "P0": "Opening hook (synthetic narrator voice)", "P0B": "Team introduction (all four students, group shot)",
    "END": "Closing card (no speech)", "NEXT": "Title card 'Project Demo' (no speech)", "OWN": "Card: what we built vs built on (synthetic narrator voice)",
    "DZ": "Closing highlight (synthetic narrator voice)", "RES": "Results recap card (no speech)",
}


def mmss(t):
    return f"{int(t // 60)}:{t % 60:04.1f}"


def main():
    version, packet = sys.argv[1], Path(sys.argv[2])
    stills = packet / "stills"
    stills.mkdir(parents=True, exist_ok=True)
    lines = [f"# Review packet, version {version}", ""]
    total = 0.0
    for comp, name in (("Presentation", "presentation"), ("Demo", "demo")):
        d = json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))
        total += d["frames"] / FPS
        frames, rows = [], []
        for s in d["segments"]:
            a = s["start"]
            picks = sorted({a + int(s["dur"] * 0.40), a + max(0, s["dur"] - 6)})
            frames += picks
            rows.append((s, picks))
        env = dict(os.environ, STILL_SCALE="0.75")
        subprocess.run(["node", "stills.mjs", comp, str(stills)] + [str(f) for f in frames], cwd=MOTION, env=env, check=True,
                       stdout=subprocess.DEVNULL)
        lines += [f"## {comp} video: {mmss(d['frames'] / FPS)} ({d['frames'] / FPS:.1f} s)", ""]
        for s, picks in rows:
            a, b = s["start"] / FPS, (s["start"] + s["dur"]) / FPS
            who = DESCR.get(s["name"]) or (f"{s['who']} (own recording)" if s["kind"] == "real" else f"{s['who'] or 'narrator'} (synthetic narrator voice)")
            cues = [c["text"] for c in d["cues"] if a <= c["s"] < b]
            lines.append(f"### {s['name']}  {mmss(a)} to {mmss(b)}  ({b - a:.1f} s)  {who}")
            lines.append("Spoken: " + (" ".join(cues) if cues else "(no speech)"))
            lines.append("Stills: " + ", ".join(str(stills / f"{comp}_{f:05d}.jpg") for f in picks))
            lines.append("")
    lines.insert(2, f"Total running time of both videos: {mmss(total)} ({total:.1f} s). Every frame also carries burned-in English captions of the speech.")
    lines.insert(3, "")
    (packet / "storyboard.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"packet {version}: {len(list(stills.glob('*.jpg')))} stills, total {total:.1f} s")


if __name__ == "__main__":
    main()
