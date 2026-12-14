/* 小鷗互動角色：站在首頁海洋之星床墊上的即時 3D 小鷗。
   會呼吸、眨眼、頭跟著游標轉；游標靠近會開心揮翅，點一下會跳，太久沒理牠會打瞌睡。
   依賴：three.min.js、gull.js */
(function(){
if(!window.THREE||typeof makeGull!=='function')return;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function mount(host,opt={}){
 const cv=document.createElement('canvas');cv.className='pet-cv';cv.setAttribute('role','button');cv.setAttribute('aria-label','小鷗，點一下會跳');host.appendChild(cv);
 let R;try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){cv.remove();return null}
 R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.5;
 const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,50);
 cam.position.set(0,1.75,4.3);cam.lookAt(0,.62,0);
 /* 月光：右後上方冷光；前方一點暖補光，讓臉看得清楚 */
 S.add(new THREE.HemisphereLight('#E6ECFA','#6F7FA0',1.7));
 const moon=new THREE.DirectionalLight('#DDE9FF',2.3);moon.position.set(3.5,5,-2.2);S.add(moon);
 const fill=new THREE.DirectionalLight('#FFF1DE',1.9);fill.position.set(-2.4,2.6,5);S.add(fill);
 const rim=new THREE.DirectionalLight('#8FB8F0',.9);rim.position.set(-4,2,-3);S.add(rim);
 const g=makeGull({...CHARS.gully});S.add(g.root);
 const BASE={...POSE0,ry:-.28,lid:.16,brow:.35,browA:-.1};
 let P={...BASE},Pp={...P},tgt={...BASE};
 let mx=0,my=0,near=0,last=performance.now(),idle=0,hop=null,hops=0,land=0,wake=0,t=0,run=true,seen=true,raf=0;
 const size=()=>{const w=cv.clientWidth||300,h=cv.clientHeight||300;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 size();addEventListener('resize',size);
 const onMove=e=>{const b=cv.getBoundingClientRect();if(!b.width)return;const cx=b.left+b.width/2,cy=b.top+b.height*.45;
  mx=cl((e.clientX-cx)/(innerWidth*.5),-1,1);my=cl((e.clientY-cy)/(innerHeight*.5),-1,1);
  const d=Math.hypot(e.clientX-cx,e.clientY-cy)/Math.max(b.width,b.height);near=d<.62?1:0;
  if(idle>9)wake=.7;idle=0};
 addEventListener('pointermove',onMove,{passive:true});
 const jump=()=>{if(hop)return;hops++;hop={t:0,spin:hops%3===0};idle=0;wake=0;host.classList.add('pet-played');opt.onHop&&opt.onHop(hops)};
 cv.addEventListener('click',jump);
 cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();jump()}});cv.tabIndex=0;
 const io=new IntersectionObserver(es=>{seen=es[0].isIntersecting},{threshold:.05});io.observe(cv);
 function frame(now){raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;if(!cv.isConnected){api.destroy();return}if(!run||!seen||document.hidden)return;t+=dt;idle+=dt;
  let ex='idle',arms='down',extra={};
  if(hop){hop.t+=dt;const u=hop.t/.62;
   if(u<1){ex='wow';arms='up';extra={y:Math.sin(u*Math.PI)*.42,flap:1,sq:u<.12?-.16:.06,ry:BASE.ry+(hop.spin?u*Math.PI*2:0)}}
   else{hop=null;land=1.5}}
  if(!hop){
   if(land>0){land-=dt;ex='happy';arms='out';extra={sq:land>1.32?-.18:0,y:Math.max(0,Math.sin(t*9))*.03}}
   else if(wake>0){wake-=dt;ex='wow';arms='out'}
   else if(idle>9){ex='sleep';arms='hug';extra={hx:.3,hz:.12,rz:Math.sin(t*.9)*.03}}
   else if(near){ex='happy';arms='raiseR';extra={rwz:2.1+Math.sin(t*9)*.38}}}
  tgt={...BASE,...(ex==='idle'?{}:expandPose({ex})),...expandPose({arms}),...extra};
  if(ex!=='sleep'&&!(hop&&hop.spin)){tgt.hy=mx*.55;tgt.hx=(tgt.hx||0)+my*.28;tgt.ry=(extra.ry??BASE.ry)+mx*.22}
  Pp={...P};const k=1-Math.exp(-dt*(hop?22:9));
  for(const n in tgt){const a=P[n],b=tgt[n];if(typeof b!=='number')continue;P[n]=(n==='joy'||n==='flap'||n==='blink')?b:(typeof a==='number'?a+(b-a)*k:b)}
  if(hop){P.y=tgt.y;if(hop.spin)P.ry=tgt.ry}
  g.set(P,t,Pp);R.render(S,cam)}
 raf=requestAnimationFrame(frame);
 const api={el:cv,jump,pause(v){run=!v},destroy(){cancelAnimationFrame(raf);removeEventListener('pointermove',onMove);removeEventListener('resize',size);io.disconnect();R.dispose();R.forceContextLoss&&R.forceContextLoss();cv.remove()}};return api}
window.SGPet={mount};
})();
