// Replays each MTHS recording through the same steps the web page takes.
const { load } = require("./wasmhr.js"); const hr = load(process.argv[2]); const e = hr.e;
const d = require("/tmp/eval/mths.json");
const CAP = 1024, P = {}; for (const k of ["ht","hb","hq"]) P[k] = e.blood_alloc(CAP*8,16)>>>0;
const put = (p,a)=> new Float64Array(e.memory.buffer,p,a.length).set(a);
let errs=[], secs=0, shownSecs=0, firsts=[];
for (const [sid,{rgb,label}] of Object.entries(d)) {
  let T=[],R=[],G=[], H={t:[],b:[],q:[]}, last=0, shown=0, first=null;
  for (let i=0;i<rgb.length;i++) {
    const t=i/30; T.push(t); R.push(rgb[i][0]); G.push(rgb[i][1]);
    while (t-T[0]>10) {T.shift();R.shift();G.shift();}
    if (t-last>=0.25 && T.length>=30) { last=t;
      const st=hr.analyzeRG(T,R,G);
      H.t.push(t);H.b.push(st.bpm);H.q.push(st.quality); if(H.t.length>40) for(const k of ["t","b","q"]) H[k].shift();
      const m=H.t.length; put(P.ht,H.t);put(P.hb,H.b);put(P.hq,H.q); shown=e.hr_settle(P.ht,m,P.hb,m,P.hq,m,t); }
    if (i%30===0 && t>=1) { const s=Math.round(t); const lab=label.slice(Math.max(0,s-5),s).map(x=>x[0]).filter(x=>x>0); if(!lab.length) continue;
      secs++; if (shown>0) { shownSecs++; const ref=lab.reduce((p,c)=>p+c,0)/lab.length; errs.push(Math.abs(shown-ref)); if(first===null) first=s; } }
  }
  if (first!==null) firsts.push(first);
}
errs.sort((a,b)=>a-b); firsts.sort((a,b)=>a-b);
console.log(`as the page shows it: number on screen ${(100*shownSecs/secs).toFixed(1)}% of seconds, MAE ${(errs.reduce((p,c)=>p+c,0)/errs.length).toFixed(2)}, median ${errs[errs.length>>1].toFixed(2)}, within5 ${(100*errs.filter(x=>x<=5).length/errs.length).toFixed(1)}%, within10 ${(100*errs.filter(x=>x<=10).length/errs.length).toFixed(1)}%, first number median ${firsts[firsts.length>>1]} s (${firsts.length}/62 people got a number)`);
