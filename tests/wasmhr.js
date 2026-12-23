// Small loader for the Blood heart-rate core (same calls the web page makes).
const fs = require("fs");
function load(path) {
  const inst = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path)), {});
  const e = inst.exports;
  if (e.__wasm_call_ctors) e.__wasm_call_ctors();
  const CAP = 4096;
  const buf = {};
  for (const k of ["t", "a", "b", "wave", "beats"]) buf[k] = e.blood_alloc(CAP * 8, 16) >>> 0;
  buf.stats = e.blood_alloc(16 * 8, 16) >>> 0;
  function put(p, arr) { new Float64Array(e.memory.buffer, p, arr.length).set(arr); }
  function stats() { const s = new Float64Array(e.memory.buffer, buf.stats, 8);
    return { bpm: s[0], quality: s[1], ac_bpm: s[2], motion: s[3] > 0.5, n_beats: s[4], t0: s[5], fs: s[6], green: s[7] > 0.5 }; }
  return {
    e,
    analyze(t, v) { const n = t.length; put(buf.t, t); put(buf.a, v);
      e.hr_analyze(buf.t, n, buf.a, n, buf.wave, CAP, buf.beats, CAP, buf.stats, 8); return stats(); },
    analyzeRG(t, r, g) { const n = t.length; put(buf.t, t); put(buf.a, r); put(buf.b, g);
      const nw = e.hr_analyze_rg(buf.t, n, buf.a, n, buf.b, n, buf.wave, CAP, buf.beats, CAP, buf.stats, 8);
      const st = stats(); st.beats = Array.from(new Float64Array(e.memory.buffer, buf.beats, st.n_beats)); st.nw = nw; return st; },
  };
}
module.exports = { load };
