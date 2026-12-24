// Full pipeline on real face videos, with changes made to the picture. node vidpage.js video w h fps|tsfile kind
const {spawn}=require('child_process'),fs=require('fs'); const {load}=require('./fw.js');
const [v,W,H,tsf,kind,name]=process.argv.slice(2); const w=+W,h=+H,N=w*h*4; const M=load('/tmp/w/fm/hr.wasm');
const ts=isNaN(+tsf)?fs.readFileSync(tsf,'utf8').trim().split('\n').slice(1).map(l=>+l.split(',')[1]):null;
const VF={ // moves the picture itself
 sway:`crop=${w}:${h}:'(iw-${w})/2+(iw-${w})/2*sin(2*PI*1.3*t)':'(ih-${h})/2'`, slow:`crop=${w}:${h}:'(iw-${w})/2+(iw-${w})/2*sin(2*PI*0.2*t)':'(ih-${h})/2+(ih-${h})/3*sin(2*PI*0.13*t)'`, bigsway:`crop=${w}:${h}:'(iw-${w})/2+(iw-${w})/2*sin(2*PI*1.3*t)':'(ih-${h})/2'`};
const pre=kind==='bigsway'?1.45:(kind==='sway'?1.06:1.15);
const vf=VF[kind]?`scale=${2*Math.round(w*pre/2)}:${2*Math.round(h*pre/2)}:flags=area,${VF[kind]},format=rgba`:`scale=${w}:${h}:flags=area,format=rgba`;
const p=spawn('ffmpeg',['-v','error','-i',v,'-vf',vf,'-f','rawvideo','-fps_mode','passthrough','-']);
const gs=new Float32Array(1<<18).map(()=>Math.sqrt(-2*Math.log(Math.random()+1e-12))*Math.cos(6.2831853*Math.random()));
let q=Buffer.alloc(0),i=0,face=new Array(8).fill(0),T=[],R=[],G=[],B=[],fx=[],fy=[],fs_=[],ft=[],ht=[],hb=[],hg=[],last=-9,res=[],first=null,lostN=0,tfind=0,nf=0,adv={},t00=null;
function noisy(f,gain,sd){const o=Buffer.from(f);let j=(Math.random()*200000)|0;for(let k=0;k<N;k++){if(k%4===3)continue;j=(j+1)&262143;const x=f[k]*gain+sd*gs[j];o[k]=x<0?0:x>255?255:Math.round(x);}return o;}
p.stdout.on('data',d=>{q=Buffer.concat([q,d]); while(q.length>=N){let f=Buffer.from(q.subarray(0,N)); q=q.subarray(N); let t=ts?ts[i]:i/(+tsf); if(t00===null)t00=t; t-=t00;
  if(kind==='photo'){ if(!first)first=f; f=noisy(first,1,2);} if(kind==='dim')f=noisy(f,.35,3); if(kind==='dark')f=noisy(f,.15,3); if(kind==='noisy')f=noisy(f,1,5);
  M.setPx(f); if(i%3===0){const a=performance.now();const r=M.find(w,h,face);tfind+=performance.now()-a;nf++;if(r[0]){face=r[1];ft.push(t);fx.push(face[0]);fy.push(face[1]);fs_.push(face[2]);while(t-ft[0]>2){ft.shift();fx.shift();fy.shift();fs_.shift();}lostN=0;}else{face[3]=0;lostN++;}}
  i++; if(!face[7])continue; const c=M.colour(w,h,face); adv[c[6]]=(adv[c[6]]||0)+1; T.push(t);R.push(c[0]);G.push(c[1]);B.push(c[2]);while(t-T[0]>12){T.shift();R.shift();G.shift();B.shift();}
  if(t-last>=.5&&T.length>60){last=t;const s=M.pulse(T,R,G,B);M.put(M.P.t,fx);M.put(M.P.r,fy);M.put(M.P.g,fs_);const mv=M.e.hr_face_moving(M.P.t,fx.length,M.P.r,fx.length,M.P.g,fx.length);
   ht.push(t);hb.push(s[8]);hg.push((process.env.NOMV?0:mv)||lostN>5?0:s[13]);res.push([t,T[0],M.settle(ht,hb,hg,t),mv,s[9],s[11]]);}}});
p.on('close',()=>{const k={};k[name]=res;fs.writeFileSync(`/tmp/w/vp_${kind}_${name}.json`,JSON.stringify(k));const L=res.filter(x=>x[0]>=9.5);
 console.log(kind.padEnd(8),name,'shown',L.filter(x=>x[2]>0).length+'/'+L.length,'values',[...new Set(L.map(x=>Math.round(x[2])))].join(','),'moving',L.filter(x=>x[3]).length,'purity',(L.reduce((a,x)=>a+x[4],0)/L.length).toFixed(2),'find ms',(tfind/nf).toFixed(1),'advice',JSON.stringify(adv));});
