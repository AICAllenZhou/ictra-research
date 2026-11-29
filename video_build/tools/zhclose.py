import json, sys
from pathlib import Path
p = Path(sys.argv[1]); z = json.loads(p.read_text(encoding="utf-8"))
z["presentation"] = [t for t in z["presentation"] if t not in ("医院监测能看到每一次发作，但需要一张床位。", "癫痫手表会漏掉没有抽搐的发作。", "已发表的最好的耳戴式检测器，每天有 149 次误报。", "四路信号能做得更好吗？")]
close = ["已发表的最好的耳戴式检测器，每天有 149 次误报。", "ICTRA 大约每四天才有一次误报，而且是在它从未见过的患者身上。", "它能检出四分之三的抽搐性发作，漏掉的每一次我们都如实公布。", "因为家人信得过的报警，才是他们愿意一直开着的报警。"]
if z["demo"][-1] != close[-1]:
    z["demo"] += close
p.write_text(json.dumps(z, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(z["presentation"]), len(z["demo"]))
