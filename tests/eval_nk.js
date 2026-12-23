const { load } = require("./wasmhr.js");
const hr = load(process.argv[2]); const d = require("/tmp/eval/nk.json");
const R = d.r, fs = d.fs, ppg = d.ppg;
function refHR(a, b) { const rr = []; for (let i = 1; i < R.length; i++) if (R[i-1] >= a && R[i] <= b) rr.push(R[i]-R[i-1]); rr.sort((x,y)=>x-y); return rr.length ? 60/rr[rr.length>>1] : 0; }
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const gauss = () => Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());
function run(name, mk) {
  const errs = [], ptt = []; let n = 0;
  const T = ppg.length / fs;
  for (let s = 0; s + 10 <= T; s += 1) {
    const { t, v } = mk(s, s + 10);
    const st = hr.analyzeRG(t, v, v); n++;
    const ref = refHR(s + 5, s + 10) || refHR(s, s + 10);
    if (st.bpm > 0 && st.quality >= 0.4) errs.push(Math.abs(st.bpm - ref));
    // beat timing vs ECG: delay from each R peak to the next found beat
    for (const b of st.beats) { if (b < s + 2 || b > s + 8) continue; let last = null; for (const r of R) { if (r <= b) last = r; else break; } if (last !== null) ptt.push(b - last); }
  }
  errs.sort((a,b)=>a-b); const m = ptt.reduce((p,c)=>p+c,0)/ptt.length; const sd = Math.sqrt(ptt.reduce((p,c)=>p+(c-m)**2,0)/ptt.length);
  console.log(`${name}: shown ${(100*errs.length/n).toFixed(0)}% of windows, MAE ${(errs.reduce((p,c)=>p+c,0)/errs.length).toFixed(2)} bpm, max ${errs[errs.length-1].toFixed(1)}, within5 ${(100*errs.filter(x=>x<=5).length/errs.length).toFixed(0)}%; ECG-to-beat delay ${(m*1000).toFixed(0)}±${(sd*1000).toFixed(0)} ms`);
}
// 1. As a MAX30102 would give it: raw light (inverted), 100 Hz.
run("finger sensor 100 Hz", (a, b) => { const t = [], v = []; for (let i = Math.round(a*fs); i < Math.round(b*fs); i++) { t.push(i/fs); v.push(50000 - 1000*ppg[i]); } return { t, v }; });
// 2. As a phone camera would give it: ~30 fps with jitter and dropped frames, 8-bit-ish, drift, noise.
run("camera-like 30 fps + noise", (a, b) => { const t = [], v = []; let x = a;
  while (x < b) { const i = Math.min(ppg.length-1, Math.round(x*fs)); t.push(x); v.push(Math.round((180 - 1.5*ppg[i] + 6*Math.sin(x*0.3) + 0.25*gauss())*16)/16); x += 1/30 + (rnd()-0.5)*0.01 + (rnd() < 0.03 ? 1/30 : 0); }
  return { t, v }; });
