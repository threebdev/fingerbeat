const fs=require('fs');
function load(path){const e=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path)),{}).exports; if(e.__wasm_call_ctors)e.__wasm_call_ctors();
 const CAP=1024,P={}; for(const k of ['t','r','g','b','wave','beats','m'])P[k]=e.blood_alloc(CAP*8,16)>>>0; P.stats=e.blood_alloc(256,16)>>>0; P.face=e.blood_alloc(64,16)>>>0; P.out=e.blood_alloc(64,16)>>>0;
 const tr=fs.readFileSync(process.env.TREES||'DATA/pico/core/facefinder'); P.trees=e.blood_alloc(tr.length,16)>>>0; new Uint8Array(e.memory.buffer,P.trees,tr.length).set(tr); let px=0,pxn=0;
 const F=(p,n)=>new Float64Array(e.memory.buffer,p,n); const put=(p,a)=>F(p,a.length).set(a);
 return {e,P,F,put,CAP, setPx(buf){ if(buf.length!==pxn){px=e.blood_alloc(buf.length,16)>>>0;pxn=buf.length;} new Uint8Array(e.memory.buffer,px,pxn).set(buf);},
  find(w,h,face){put(P.face,face); const ok=e.hr_face_find(px,pxn,P.trees,tr.length,w,h,P.face,8); return [ok,Array.from(F(P.face,8))];},
  colour(w,h,face){put(P.face,face); e.hr_face_colour(px,pxn,w,h,P.face,8,P.out,7); return Array.from(F(P.out,7));},
  settle(t,b,g,now){const n=t.length;put(P.t,t);put(P.r,b);put(P.g,g);return e.hr_face_settle(P.t,n,P.r,n,P.g,n,now);},
  pulse(t,r,g,b){const n=t.length; put(P.t,t);put(P.r,r);put(P.g,g);put(P.b,b); e.hr_face_pulse(P.t,n,P.r,n,P.g,n,P.b,n,P.wave,CAP,P.beats,CAP,P.stats,14); return Array.from(F(P.stats,14));} };}
module.exports={load};
