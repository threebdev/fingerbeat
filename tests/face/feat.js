// replays colour traces as the page would: window W s, analysis every STEP s; writes features
const fs=require('fs');const {load}=require('./fw.js');const [inp,out,W,STEP]=process.argv.slice(2);const M=load(process.env.WASM||'/tmp/w/fm/hr.wasm');
const D=JSON.parse(fs.readFileSync(inp));const R={};let ms=0,nc=0;
for(const k in D){const {t,rgb}=D[k];const o=[];let a=0,last=-9;for(let i=0;i<t.length;i++){while(t[i]-t[a]>+W)a++; if(t[i]-last<+STEP||i-a<60)continue;last=t[i];
 const s=t.slice(a,i+1),c=rgb.slice(a,i+1);const t0=performance.now();const x=M.pulse(s,c.map(v=>v[0]),c.map(v=>v[1]),c.map(v=>v[2]));ms+=performance.now()-t0;nc++;
 o.push({now:t[i],span:t[i]-t[a],st:x});}R[k]=o;}
fs.writeFileSync(out,JSON.stringify(R));console.log(out,'windows',nc,'ms per analysis',(ms/nc).toFixed(2));
