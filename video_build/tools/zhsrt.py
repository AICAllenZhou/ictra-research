import json, sys
from pathlib import Path
m, out = Path(sys.argv[1]), Path(sys.argv[2])
zh = json.loads((m / "src" / "zh.json").read_text(encoding="utf-8"))
def st(t):
    ms = int(round(t * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
for which, stem in (("presentation", "PresentationVideo"), ("demo", "DemoVideo")):
    cues = json.loads((m / "src" / "data" / f"{which}.json").read_text(encoding="utf-8"))["cues"]
    assert len(cues) == len(zh[which]), (which, len(cues), len(zh[which]))
    assert not any("\u2014" in t for t in zh[which])
    (out / f"Main_High_ICTRA_{stem}_ZH.srt").write_text("".join(f"{i+1}\n{st(c['s'])} --> {st(c['e'])}\n{t}\n\n" for i, (c, t) in enumerate(zip(cues, zh[which]))), encoding="utf-8")
    print(which, len(cues), "cues ok")
