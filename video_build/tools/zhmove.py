import json, sys
from pathlib import Path
p = Path(sys.argv[1]); z = json.loads(p.read_text(encoding="utf-8"))
if z["demo"][0].startswith("大家好"):
    intro, z["demo"] = z["demo"][:3], z["demo"][3:]
    z["presentation"] = z["presentation"][:3] + intro + z["presentation"][3:]
    p.write_text(json.dumps(z, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(z["presentation"]), len(z["demo"]))
