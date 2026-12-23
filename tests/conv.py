import json, glob, os, sys, numpy as np
src = sys.argv[1]; out = {}
for f in sorted(glob.glob(os.path.join(src, "signal_*.npy"))):
    sid = f.split("_")[-1][:-4]
    s = np.load(f); l = np.load(os.path.join(src, f"label_{sid}.npy"))
    if s.shape[0] in (3,) and s.shape[1] != 3: s = s.T
    out[sid] = {"rgb": s.tolist(), "label": l.tolist()}
print(len(out), {k: (len(v["rgb"]), len(v["label"])) for k, v in list(out.items())[:5]}, np.array(out[next(iter(out))]["rgb"]).shape)
json.dump(out, open("mths.json", "w"))
