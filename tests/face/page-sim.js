// Runs the real page script in jsdom with a pretend camera fed from a video file. Checks logic, not looks.
const {JSDOM}=require('jsdom'),fs=require('fs'),{spawnSync}=require('child_process');
const [page,button,vid,vw,vh,fps,clock,mode]=process.argv.slice(2);const VW=+vw,VH=+vh,F=+fps;
const cache={};function frames(w,h){const k=w+'x'+h;if(!cache[k]){const r=spawnSync('ffmpeg',['-v','error','-i',vid,'-vf',`scale=${w}:${h}:flags=area,format=rgba`,'-f','rawvideo','-fps_mode','passthrough','-'],{maxBuffer:4e9});cache[k]=r.stdout;}return cache[k];}
const html=fs.readFileSync(page,'utf8');const errs=[];const {VirtualConsole}=require('jsdom');const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.detail||e.message).slice(0,300)));
let cur=0,now=0,cbs=[],rafs=[];const ev=[];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:false,virtualConsole:vc,url:'https://x.test/',beforeParse(w){
  w.WebAssembly=WebAssembly;w.Uint8Array=Uint8Array;w.Float64Array=Float64Array;w.matchMedia=()=>({matches:false});w.IntersectionObserver=class{observe(){}};w.AudioContext=undefined;w.requestAnimationFrame=f=>{rafs.push(f);return 1;};
  w.HTMLElement.prototype.scrollIntoView=()=>{};w.fetch=()=>Promise.reject(1);Object.defineProperty(w.performance,'now',{value:()=>now*1000});
  const V=w.HTMLVideoElement.prototype;for(const [k,g] of [['videoWidth',()=>VW],['videoHeight',()=>VH],['currentTime',()=>now]])Object.defineProperty(V,k,{get:g});
  let so=new WeakMap();Object.defineProperty(w.HTMLMediaElement.prototype,'srcObject',{get(){return so.get(this)||null},set(v){so.set(this,v);ev.push(this.id+(v?' on':' off'));}});w.HTMLMediaElement.prototype.play=async function(){};w.HTMLMediaElement.prototype.pause=()=>{};
  if(clock!=='raf')V.requestVideoFrameCallback=function(f){cbs.push([this,f]);return 1;};
  w.HTMLCanvasElement.prototype.getContext=function(){const c=this;return c._x||(c._x=new Proxy({},{get(o,k){if(k==='getImageData')return(x,y,W,H)=>{const b=frames(W,H),N=W*H*4,i=Math.min(cur,b.length/N-1);return{data:new Uint8ClampedArray(b.buffer,b.byteOffset+i*N,N)};};if(k==='drawImage')return()=>{};if(k in o)return o[k];return()=>{};},set(o,k,v){o[k]=v;return true;}}));};
  Object.defineProperty(w.navigator,'mediaDevices',{value:{getUserMedia:async c=>{ev.push('open '+JSON.stringify(c.video.facingMode)+' '+c.video.width.ideal);if(mode==='denied')throw Object.assign(new Error('x'),{name:'NotAllowedError'});const tr={stop(){ev.push('stop')},getCapabilities:()=>c.video.facingMode&&c.video.facingMode.ideal==='environment'?{torch:true}:{},getSettings:()=>({deviceId:'a'}),applyConstraints:async()=>ev.push('torch')};return{getVideoTracks:()=>[tr],getTracks:()=>[tr]};},enumerateDevices:async()=>[]}});
}});
const $=i=>dom.window.document.getElementById(i);const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{for(let i=0;i<20;i++)await tick();
 const go=async(b,secs)=>{$(b).click();for(let i=0;i<30;i++)await tick();const L=[];const n=Math.round(secs*F);for(let i=0;i<n;i++){cur=i;now+=1/F;const c=cbs;cbs=[];const mt=clock==='zero'?0:now;for(const [v,f] of c)f(now*1000,{mediaTime:mt,captureTime:undefined});if(clock==='raf'){const q=rafs;rafs=[];for(const f of q)f(now*1000);}
   if(i%Math.round(F*2.5)===Math.round(F*2.5)-1)L.push(`${((i+1)/F).toFixed(0)}s ${$('bpm').textContent} | ${$('status').textContent}${$('tech')?' | '+$('tech').textContent:''}`);}return L;};
 for(const b of button.split(',')){const secs=mode==='denied'?1:20;console.log(`== ${page.split('/').pop()} ${b} clock=${clock} ${mode||''}\n`+(await go(b,secs)).join('\n'),'\nmirror hidden:',$('mirror')&&$('mirror').hidden,'body:',dom.window.document.body.className,'status:',$('status').textContent);}
 $('stop').click();console.log('events:',ev.join('; '),'\nerrors:',errs.join(' / ')||'none');process.exit(0);})();
