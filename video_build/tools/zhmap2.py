import json, sys
from pathlib import Path
m, old = Path(sys.argv[1]), Path(sys.argv[2])
zh_old = json.loads((old / "zh.json").read_text(encoding="utf-8"))
lut = {
 "With all four signals, false alarms dropped to 0.04.": "用上全部四路信号后，误报降到了每天 0.04 次。",
 "The hardware demonstrates acquisition.": "硬件演示的是信号采集。",
 "The system then triggers an alert.": "随后系统触发了报警。",
 "We kept each patient's recordings together so the model couldn't learn from one part of": "每位患者的记录都放在同一组，这样模型就不会学了某人记录的一部分，",
 "someone's recording and then be tested on another.": "又在另一部分上测试。",
 "We use an Arduino, a commercial signal acquisition board,": "我们使用了 Arduino、一块商用信号采集板",
 "We develop the firmware and software connecting these components along with the procedure": "我们开发了连接这些部件的固件和软件，以及",
 "to test the signal pathway.": "测试信号通路的流程。",
 "The seizures began at the point marked zero, based on a clinician's annotation that the": "发作从标记为零的位置开始，依据是临床医生的标注，",
 "heart activity, and muscle activity.": "心脏活动和肌肉活动的变化。",
}
for w in ("presentation", "demo"):
    en = [c["text"] for c in json.loads((old / f"{w}.json").read_text(encoding="utf-8"))["cues"]]
    for e, z in zip(en, zh_old[w]):
        lut.setdefault(e, z)
out, todo = {}, []
for w in ("presentation", "demo"):
    out[w] = []
    for i, c in enumerate(json.loads((m / "src" / "data" / f"{w}.json").read_text(encoding="utf-8"))["cues"]):
        z = lut.get(c["text"])
        if z is None: todo.append((w, i, c["text"]))
        out[w].append(z or "TODO")
if todo:
    for t in todo: print("TODO", t)
else:
    (m / "src" / "zh.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("zh.json written", len(out["presentation"]), len(out["demo"]))

