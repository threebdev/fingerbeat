const { load } = require("./wasmhr.js"); const hr = load(process.argv[2]);
let seed = 3; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const gauss = () => Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());
function pulse(ph) { return Math.exp(-((ph-0.15)**2)/0.006) + 0.35*Math.exp(-((ph-0.45)**2)/0.01); }
function sig(bpm, { secs = 10, amp = 1.5, noise = 0.3, spike = null, fps = 30, hrv = 0.03 } = {}) {
  seed = 3; const t = [], v = []; let ph = 0, x = 0, rate = bpm;
  while (x < secs) { t.push(x); let y = 180 - amp*pulse(ph) + 4*Math.sin(x*0.5) + noise*gauss(); if (spike && x > spike && x < spike + 0.6) y += 40; v.push(y);
    const dt = 1/fps + (rnd()-0.5)*0.008; x += dt; ph += dt*rate/60; if (ph >= 1) { ph -= 1; rate = bpm*(1+hrv*gauss()); } }
  return { t, v };
}
const rows = [];
function check(name, s, want) { const st = hr.analyzeRG(s.t, s.v, s.v); const shown = st.bpm > 0 && st.quality >= 0.4;
  let verdict; if (want === null) verdict = shown ? "WRONG (gave a number)" : "ok (no number)"; else verdict = !shown ? "no number" : Math.abs(st.bpm - want) <= 5 ? "ok" : "WRONG";
  rows.push(`${name.padEnd(34)} bpm ${st.bpm.toFixed(1).padStart(6)} q ${st.quality.toFixed(2)} motion ${st.motion ? "Y" : "n"}  ${verdict}`); }
for (const b of [40, 45, 55, 72, 90, 110, 130, 150, 160, 170, 180, 200]) check(`clean ${b} bpm`, sig(b), b);
for (const nz of [0.5, 1.0, 1.5]) check(`72 bpm, noise ${nz}x pulse`, sig(72, { noise: nz * 1.5 }), 72);
check("72 bpm, 15 fps phone", sig(72, { fps: 15 }), 72);
check("72 bpm, motion spike at 8 s", sig(72, { spike: 8 }), 72);
check("72 bpm, motion spike at 3 s", sig(72, { spike: 3 }), 72);
check("72 bpm, irregular (20% HRV)", sig(72, { hrv: 0.2 }), 72);
check("no finger: noise only", sig(72, { amp: 0, noise: 1 }), null);
check("no finger: flat", sig(72, { amp: 0, noise: 0.001 }), null);
check("only 4 s of data", sig(72, { secs: 4 }), 72);
console.log(rows.join("\n"));
