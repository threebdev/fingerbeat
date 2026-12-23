const { load } = require("./wasmhr.js");
const hr = load(process.argv[2]);
const d = require("/tmp/eval/mths.json");
const WIN = 10, STEP = 1, FS = 30, QMIN = +(process.argv[3] || 0.3);
let all = [], kept = [], per = [];
for (const [sid, { rgb, label }] of Object.entries(d)) {
  const n = rgb.length, errs = [];
  for (let s = 0; s + WIN * FS <= n; s += STEP * FS) {
    const t = [], r = [], g = [];
    for (let i = s; i < s + WIN * FS; i++) { t.push(i / FS + (i % 3 === 0 ? 0.004 : -0.002)); r.push(rgb[i][0]); g.push(rgb[i][1]); }
    const st = hr.analyzeRG(t, r, g);
    // Reference: mean of the 1 Hz labels in the last 5 s of the window (the rate shown "now").
    const a = Math.floor(s / FS) + WIN - 5, b = Math.floor(s / FS) + WIN;
    const lab = label.slice(a, b).map(x => x[0]).filter(x => x > 0);
    if (!lab.length) continue;
    const ref = lab.reduce((p, c) => p + c, 0) / lab.length;
    const rec = { sid, ref, bpm: st.bpm, q: st.quality, green: st.green };
    all.push(rec);
    if (st.bpm > 0 && st.quality >= QMIN) { kept.push(rec); errs.push(Math.abs(st.bpm - ref)); }
  }
  per.push({ sid, n: errs.length, mae: errs.length ? errs.reduce((p, c) => p + c, 0) / errs.length : NaN });
}
function summ(xs) {
  const e = xs.map(x => Math.abs(x.bpm - x.ref)).sort((a, b) => a - b);
  const m = e.reduce((p, c) => p + c, 0) / e.length;
  return { windows: xs.length, mae: m.toFixed(2), median: e[Math.floor(e.length / 2)].toFixed(2), within5: (100 * e.filter(x => x <= 5).length / e.length).toFixed(1) + "%", within10: (100 * e.filter(x => x <= 10).length / e.length).toFixed(1) + "%" };
}
const shown = all.filter(x => x.bpm > 0);
console.log("subjects", per.length, "windows", all.length, "QMIN", QMIN);
console.log("every window with a number:", summ(shown));
console.log("windows passing quality:", summ(kept), "coverage", (100 * kept.length / all.length).toFixed(1) + "%");
console.log("green chosen in", (100 * all.filter(x => x.green).length / all.length).toFixed(1) + "% of windows");
per.sort((a, b) => b.mae - a.mae);
console.log("worst subjects", per.slice(0, 8).map(p => `${p.sid}:${p.mae.toFixed(1)}(${p.n})`).join(" "));
const subjMae = per.filter(p => p.n > 0).map(p => p.mae).sort((a,b)=>a-b);
console.log("subjects with MAE<=5:", subjMae.filter(x=>x<=5).length, "/", subjMae.length);
