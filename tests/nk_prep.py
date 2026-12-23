import json, numpy as np, pandas as pd, neurokit2 as nk
df = pd.read_csv("/tmp/data/bio.csv")
_, info = nk.ecg_peaks(nk.ecg_clean(df.ECG, sampling_rate=100), sampling_rate=100)
r = np.array(info["ECG_R_Peaks"]) / 100.0
ppg = df.PPG.values
dp = np.diff(ppg); print("deriv skew (pulse-up PPG has positive skew):", float(((dp-dp.mean())**3).mean()/dp.std()**3))
print("ECG HR mean", 60/np.median(np.diff(r)), "n R", len(r))
json.dump({"ppg": ppg.tolist(), "r": r.tolist(), "fs": 100}, open("nk.json", "w"))
