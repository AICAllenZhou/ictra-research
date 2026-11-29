"""Model output for one demo run, for a clean chart in the video. Read-only on the project.
python missed_series.py <run_stem> <model meta path rel. to repo> <out.json> [before_s] [after_s]"""
import json, sys
from pathlib import Path
import numpy as np, pandas as pd
ROOT = Path(r"C:\Users\allen\Documents\Projects\ICTRA")
sys.path.insert(0, str(ROOT / "src"))
import ictra_lib as L
run, mpath, out = sys.argv[1], sys.argv[2], sys.argv[3]
before = float(sys.argv[4]) if len(sys.argv) > 4 else 60; after = float(sys.argv[5]) if len(sys.argv) > 5 else 60
runs = {}
for line in (ROOT / "docs/DEMO_RUNS.txt").read_text().splitlines():
    if line.startswith("#") or "|" not in line: continue
    p = [x.strip() for x in line.split("|")]
    runs[p[0]] = {"onset": float(p[1]), "duration": float(p[2]), "group": p[4]}
ev = runs[run]
meta = json.loads((ROOT / mpath).read_text())
sub = run.split("_run-")[0]
assert sub in meta["held_out_subjects"], "patient was in training folds"
L.set_mode(meta["causal"])
import xgboost as xgb
m = xgb.XGBClassifier(); m.load_model(str(ROOT / mpath.replace(".meta.json", ".json")))
F = pd.read_parquet(ROOT / meta["features_dir"] / f"{run}.parquet")
win = L.CFG["win_s"]; t_end = F.t0.values + win
on, off = ev["onset"], ev["onset"] + ev["duration"]
sel = (t_end >= on - before) & (t_end <= off + after)
X = F.reindex(columns=meta["columns"])[sel]
P = m.predict_proba(X)[:, 1]
mask = (F.impd.values | F.flat_eeg.fillna(False).astype(bool).values)[sel]
te = t_end[sel] - on
keys = {k: meta[k] for k in meta if k in ("tau", "post_k", "post_n", "version", "causal", "fold", "lib_version")}
inside = (te > 0) & (te <= ev["duration"] + win)
res = {"run": run, "onset": on, "duration": ev["duration"], "group": ev["group"], "meta": keys,
       "t": [round(float(x), 2) for x in te], "p": [round(float(x), 4) for x in P], "masked": [bool(x) for x in mask],
       "peak_during": round(float(P[inside].max()), 4), "peak_t": round(float(te[inside][P[inside].argmax()]), 2),
       "peak_any": round(float(P.max()), 4), "n_above_tau": int((P[inside] > meta.get("tau", 1)).sum())}
Path(out).write_text(json.dumps(res))
print({k: v for k, v in res.items() if k not in ("t", "p", "masked")})
