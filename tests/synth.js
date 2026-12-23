const { load } = require("./wasmhr.js"); const hr = load(process.argv[2]);
let e=[], none=0; for (let bpm=40; bpm<=180; bpm+=5) for (let k=0;k<5;k++){ const t=[],v=[]; const off=k*0.137; for(let i=0;i<300;i++){const x=i/30+(i%3?-0.002:0.004); t.push(x); const ph=((x+off)*bpm/60)%1; v.push(180-1.5*(Math.exp(-((ph-0.15)**2)/0.006)+0.35*Math.exp(-((ph-0.45)**2)/0.01)));}
 const st=hr.analyzeRG(t,v,v); if (st.bpm>0 && st.quality>=0.4) e.push(Math.abs(st.bpm-bpm)); else none++; }
console.log(`clean made-up 40-180: ${e.length} shown, ${none} not shown, MAE ${(e.reduce((p,c)=>p+c,0)/e.length).toFixed(2)}, max ${Math.max(...e).toFixed(2)}`);
