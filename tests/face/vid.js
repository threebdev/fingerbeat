// node vid.js video w h out.json [shot frame idx]
const {spawn}=require('child_process'),fs=require('fs'); const {load}=require('./fw.js');
const [v,W,H,out,every]=process.argv.slice(2); const w=+W,h=+H,N=w*h*4; const M=load('/tmp/w/fm/hr.wasm');
const p=spawn('ffmpeg',['-v','error','-i',v,'-vf',`scale=${w}:${h}:flags=area,format=rgba`,'-f','rawvideo','-fps_mode','passthrough','-']);
let q=Buffer.alloc(0),i=0,face=[0,0,0,0],S=null,rows=[],tf=0,tc=0,miss=0;
p.stdout.on('data',d=>{q=Buffer.concat([q,d]); while(q.length>=N){const f=q.subarray(0,N); q=q.subarray(N); M.setPx(f);
  let t0=performance.now(); let [ok,b]=M.find(w,h,face); tf+=performance.now()-t0; if(!ok){miss++;[ok,b]=M.find(w,h,[0,0,0,0]);} face=ok?b:[0,0,0,0];
  if(ok){ S=S?S.map((x,k)=>x+(+(every||0.15))*(b[k]-x)):b.slice(); }
  t0=performance.now(); const c=S?M.colour(w,h,S):[0,0,0,0,0,0]; tc+=performance.now()-t0; rows.push({i,ok,raw:b,s:S&&S.slice(0,3),c});
  if(i===60) fs.writeFileSync(out+'.rgba',f); i++; }});
p.on('close',()=>{fs.writeFileSync(out,JSON.stringify(rows)); console.log(v.split('/').pop(),'frames',i,'miss',miss,'find ms',(tf/i).toFixed(2),'colour ms',(tc/i).toFixed(2),'box',rows[60].s.map(x=>x.toFixed(1)).join(' '),'score',rows[60].raw[3].toFixed(1),'rgb',rows[60].c.map(x=>x.toFixed(2)).join(' '));});
