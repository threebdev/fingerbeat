// Replays colour traces exactly as the page does: 12 s window, analysis every 0.5 s, face_settle for the number.
const fs=require('fs');const {load}=require('./fw.js');const [inp,out]=process.argv.slice(2);const M=load(process.env.WASM||'/tmp/w/fm/hr.wasm');
const D=JSON.parse(fs.readFileSync(inp));const R={};
for(const k in D){const {t,rgb}=D[k];const o=[];let a=0,last=-9,ht=[],hb=[],hg=[];for(let i=0;i<t.length;i++){while(t[i]-t[a]>12)a++; if(t[i]-last<.5||i-a<60)continue;last=t[i];
 const c=rgb.slice(a,i+1);const s=M.pulse(t.slice(a,i+1),c.map(v=>v[0]),c.map(v=>v[1]),c.map(v=>v[2]));ht.push(t[i]);hb.push(s[8]);hg.push(s[13]);if(ht.length>40){ht.shift();hb.shift();hg.shift();}
 o.push([t[i],t[a],M.settle(ht,hb,hg,t[i]),s[8],s[13]]);}R[k]=o;}
fs.writeFileSync(out,JSON.stringify(R));
