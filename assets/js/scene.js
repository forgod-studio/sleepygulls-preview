/* 鷗鷗睏官網 — 3D 場景
   HeroScene：夜海上漂著一張床墊，小鷗在上面睡覺；捲動時天色由夜轉晨；點小鷗會醒來拍翅。
   LayerScene：床墊結構爆炸圖（首頁捲動釘選、商品頁「3D 看結構」共用）。
   依賴：three.min.js、gull.js（鷗鷗睏動畫IP 的角色系統，提供 PAL、mt、rbox、makeGull、CHARS…） */
(function(){
'use strict';
const lerp=(a,b,k)=>a+(b-a)*k, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>x*x*(3-2*x);
const lowEnd=()=>(navigator.hardwareConcurrency||4)<=4||Math.min(innerWidth,innerHeight)<500;

function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
/* 鋪棉菱格（床墊頂面）*/
const quiltTex=rep=>canvasTex(512,512,(c,w,h)=>{c.fillStyle='#FAFAF7';c.fillRect(0,0,w,h);
 for(let i=0;i<3000;i++){c.fillStyle=`rgba(${200+Math.random()*40|0},${205+Math.random()*40|0},${215+Math.random()*30|0},.18)`;c.fillRect(Math.random()*w,Math.random()*h,2,2)}
 c.strokeStyle='rgba(150,160,175,.55)';c.lineWidth=3;const s=128;
 for(let k=-4;k<8;k++){c.beginPath();c.moveTo(k*s,0);c.lineTo(k*s+h,h);c.stroke();c.beginPath();c.moveTo(k*s+h,0);c.lineTo(k*s,h);c.stroke()}
 c.fillStyle='rgba(120,130,150,.5)';for(let x=0;x<=w;x+=s)for(let y=0;y<=h;y+=s){c.beginPath();c.arc(x,y,4,0,7);c.fill();c.beginPath();c.arc(x+s/2,y+s/2,4,0,7);c.fill()}},rep||[3,2]);
/* 側邊針織帶＋藍色標籤 */
const sideTex=()=>canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#2E3443';c.fillRect(0,0,w,h);
 c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=2;for(let x=-h;x<w;x+=10){c.beginPath();c.moveTo(x,0);c.lineTo(x+h,h);c.stroke()}
 c.fillStyle='#F4F4F1';c.fillRect(0,0,w,16);c.fillRect(0,h-12,w,12);
 c.fillStyle='#1E84C4';c.fillRect(w*.62,18,70,h-32);c.fillStyle='#fff';c.font='600 15px sans-serif';c.save();c.translate(w*.62+35,h/2);c.rotate(-Math.PI/2);c.textAlign='center';c.fillText('Sleepy Gulls',0,5);c.restore()});
const dotsTex=(bg,dot,rep)=>canvasTex(256,256,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=dot;for(let x=16;x<w;x+=32)for(let y=16;y<h;y+=32){c.beginPath();c.arc(x+((y/32)%2?16:0),y,5,0,7);c.fill()}},rep);
const gridTex=(bg,ln,rep)=>canvasTex(256,256,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=ln;c.lineWidth=6;for(let x=0;x<=w;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();c.beginPath();c.moveTo(0,x);c.lineTo(w,x);c.stroke()}},rep);
const pocketTex=()=>canvasTex(128,256,(c,w,h)=>{c.fillStyle='#F2F2EE';c.fillRect(0,0,w,h);c.strokeStyle='rgba(120,130,145,.45)';c.lineWidth=3;
 for(let y=-20;y<h+20;y+=26){c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+14,w*.7,y+14,w,y);c.stroke()}
 c.fillStyle='rgba(255,255,255,.5)';c.fillRect(w*.15,0,6,h)});

/* 一張完整床墊（主視覺用）*/
function makeMattress(w=2.2,h=.42,d=1.6){
 const g=new THREE.Group();
 const top=new THREE.Mesh(rbox(w,h*.42,d,.09,10,3,10),new THREE.MeshPhysicalMaterial({map:quiltTex([3,2]),roughness:.95,sheen:.6,sheenColor:new THREE.Color('#ffffff'),sheenRoughness:.5}));
 top.position.y=h*.79;top.castShadow=top.receiveShadow=true;g.add(top);
 const band=new THREE.Mesh(rbox(w*.995,h*.6,d*.995,.05,6,2,6),new THREE.MeshStandardMaterial({color:'#2E3443',roughness:.9}));
 band.position.y=h*.3;band.castShadow=true;g.add(band);
 const s=sideTex();const front=new THREE.Mesh(new THREE.PlaneGeometry(w*.96,h*.6),new THREE.MeshStandardMaterial({map:s,roughness:.9}));
 front.position.set(0,h*.3,d*.5);g.add(front);
 return g}

/* ═════════════════ HeroScene ═════════════════ */
class HeroScene{
 constructor(host,opt={}){
  this.host=host;this.opt=opt;this.t=0;this.mouse={x:0,y:0,tx:0,ty:0};this.p=0;this.wake=-9;this.visible=true;
  const R=this.renderer=new THREE.WebGLRenderer({antialias:!lowEnd(),powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,lowEnd()?1.25:1.75));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(R.domElement);
  const S=this.scene=new THREE.Scene();
  this.cam=new THREE.PerspectiveCamera(34,1,.1,200);
  /* 天空：夜 → 晨 */
  this.skyN=[new THREE.Color('#0B1428'),new THREE.Color('#22355A'),new THREE.Color('#40587D')];
  this.skyD=[new THREE.Color('#8CC4E6'),new THREE.Color('#F6D9B8'),new THREE.Color('#F3B694')];
  this.sky=skyDome('#0B1428','#22355A','#40587D',{R:90,h:.05});S.add(this.sky);
  S.fog=new THREE.Fog('#22355A',18,60);
  /* 月亮與光暈 */
  const glow=canvasTex(256,256,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,240,210,1)');g.addColorStop(.18,'rgba(255,236,200,.85)');g.addColorStop(.4,'rgba(255,220,170,.18)');g.addColorStop(1,'rgba(255,220,170,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
  this.moon=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
  this.moon.scale.set(12,12,1);this.moon.position.set(-13,6,-40);S.add(this.moon);
  /* 星星 */
  const n=lowEnd()?500:1100,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,e=Math.random()*.9+.06,r=80;pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  this.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#FFF4DC',size:.22,sizeAttenuation:true,transparent:true,opacity:.9,fog:false,depthWrite:false}));S.add(this.stars);
  /* 海 */
  const seg=lowEnd()?70:120;const sea=new THREE.PlaneGeometry(90,90,seg,seg);sea.rotateX(-Math.PI/2);
  this.seaBase=sea.attributes.position.array.slice();
  this.seaMat=new THREE.MeshStandardMaterial({color:'#1F3E66',roughness:.32,metalness:.15,flatShading:true});
  this.sea=new THREE.Mesh(sea,this.seaMat);this.sea.receiveShadow=true;S.add(this.sea);
  /* 燈光 */
  this.hemi=new THREE.HemisphereLight('#8FB0DD','#1A2740',.9);S.add(this.hemi);
  this.key=new THREE.DirectionalLight('#FFE8C4',2.2);this.key.position.set(-6,8,-4);this.key.castShadow=true;
  const sh=this.key.shadow;sh.mapSize.set(1024,1024);sh.camera.left=-4;sh.camera.right=4;sh.camera.top=4;sh.camera.bottom=-4;sh.bias=-.0008;sh.normalBias=.03;S.add(this.key);
  this.rim=new THREE.DirectionalLight('#9CC7F0',1.1);this.rim.position.set(5,3,6);S.add(this.rim);
  this.lamp=new THREE.PointLight('#FFD79A',6,6,1.6);this.lamp.position.set(.9,1.6,.9);S.add(this.lamp);
  /* 床墊＋小鷗 */
  this.raft=new THREE.Group();S.add(this.raft);
  this.mat=makeMattress();this.raft.add(this.mat);
  const pillow=new THREE.Mesh(rbox(.72,.16,.42,.08,6,3,6),new THREE.MeshPhysicalMaterial({color:'#FFFFFF',roughness:.9,sheen:.7,sheenColor:new THREE.Color('#fff')}));
  pillow.position.set(-.55,.5,-.38);pillow.rotation.y=.12;pillow.castShadow=true;this.raft.add(pillow);
  /* 小被子 */
  const blanket=new THREE.Mesh(rbox(1.1,.07,.9,.035,8,2,8),new THREE.MeshPhysicalMaterial({color:'#BFE1F2',roughness:.95,sheen:.6,sheenColor:new THREE.Color('#fff')}));
  blanket.position.set(.45,.46,.25);blanket.rotation.y=-.18;blanket.castShadow=true;this.raft.add(blanket);
  this.gull=makeGull({...CHARS.gully});this.gull.root.position.set(-.15,.42,-.05);this.gull.root.scale.setScalar(1.05);this.raft.add(this.gull.root);
  this.gull.root.traverse(o=>{if(o.isMesh)o.castShadow=true});
  this.pose={...POSE0,...expandPose({ex:'sleep',arms:'hug'}),ry:.35};this.prevPose={...this.pose};
  /* Zzz */
  this.zz=[];const zt=canvasTex(128,128,(c,w)=>{c.fillStyle='#FFF7EA';c.font='700 92px "Noto Serif TC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('z',w/2,w/2+4)});
  for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:zt,transparent:true,depthWrite:false,fog:false}));s.userData.o=i/3;this.raft.add(s);this.zz.push(s)}
  /* 遠方的小海鷗剪影 */
  this.birds=[];const bm=new THREE.MeshBasicMaterial({color:'#0E1830',side:THREE.DoubleSide,fog:false,transparent:true,opacity:.8});
  for(let i=0;i<5;i++){const b=new THREE.Group();for(const s of[1,-1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(.7,.12),bm);w.position.x=s*.35;w.userData.s=s;b.add(w)}
   b.userData={r:14+i*3,sp:.04+Math.random()*.03,ph:Math.random()*6,y:6+Math.random()*4};S.add(b);this.birds.push(b)}
  /* 浮光 */
  const fp=new Float32Array(60*3);for(let i=0;i<60;i++){fp[i*3]=(Math.random()-.5)*10;fp[i*3+1]=Math.random()*3+.3;fp[i*3+2]=(Math.random()-.5)*8}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));this.fly=new THREE.Points(fg,new THREE.PointsMaterial({color:'#FFD99A',size:.06,transparent:true,opacity:.8,depthWrite:false}));S.add(this.fly);
  /* 互動 */
  this.ray=new THREE.Raycaster();this.ndc=new THREE.Vector2();this.hover=false;
  const el=R.domElement;
  this._mm=e=>{const r=el.getBoundingClientRect();this.mouse.tx=((e.clientX-r.left)/r.width)*2-1;this.mouse.ty=((e.clientY-r.top)/r.height)*2-1;this.ndc.set(this.mouse.tx,-this.mouse.ty);
   this.ray.setFromCamera(this.ndc,this.cam);const hit=this.ray.intersectObject(this.gull.root,true).length>0;if(hit!==this.hover){this.hover=hit;el.style.cursor=hit?'pointer':'';opt.onHover&&opt.onHover(hit)}};
  this._ck=e=>{this._mm(e);if(this.hover)this.wakeUp()};
  addEventListener('pointermove',this._mm,{passive:true});el.addEventListener('click',this._ck);
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(host);this.resize();
  this.io=new IntersectionObserver(es=>{this.visible=es[0].isIntersecting},{threshold:0});this.io.observe(host);
  this.clock=new THREE.Clock();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
 }
 wakeUp(){if(this.t-this.wake<3.2)return;this.wake=this.t;this.opt.onWake&&this.opt.onWake()}
 setProgress(p){this.p=clamp(p)}
 resize(){const w=this.host.clientWidth,h=this.host.clientHeight;this.renderer.setSize(w,h,false);this.cam.aspect=w/h;
  this.cam.fov=w/h<.8?48:34;this.narrow=w/h<.8;if(this.narrow)this.cam.setViewOffset(w,h,0,h*.17,w,h);else this.cam.clearViewOffset();this.cam.updateProjectionMatrix()}
 wave(x,z,t){return Math.sin(x*.45+t*.9)*.16+Math.sin(z*.6+t*1.3)*.12+Math.sin((x+z)*.9+t*1.7)*.05}
 loop(){requestAnimationFrame(this.loop);if(!this.visible||document.hidden)return;
  const dt=Math.min(this.clock.getDelta(),.05);this.t+=dt;const t=this.t,p=smooth(this.p);
  /* 海浪 */
  const a=this.sea.geometry.attributes.position,b=this.seaBase;for(let i=0;i<a.count;i++){const x=b[i*3],z=b[i*3+2];a.array[i*3+1]=this.wave(x,z,t)}a.needsUpdate=true;this.sea.geometry.computeVertexNormals();
  /* 床墊隨浪起伏 */
  const y=this.wave(0,0,t),tx=this.wave(.8,0,t)-this.wave(-.8,0,t),tz=this.wave(0,.6,t)-this.wave(0,-.6,t);
  this.raft.position.set(this.narrow?0:.9,y-.08,0);this.raft.rotation.set(tz*.35,-.55+Math.sin(t*.2)*.05,-tx*.35);
  /* 天色 */
  const k=p*.9;for(let i=0;i<3;i++){const u=this.sky.material.uniforms[['a','b','c'][i]].value;u.copy(this.skyN[i]).lerp(this.skyD[i],k)}
  this.scene.fog.color.copy(this.skyN[1]).lerp(this.skyD[2],k);
  this.seaMat.color.set('#1F3E66').lerp(new THREE.Color('#5E9CC4'),k);
  this.stars.material.opacity=.9*(1-k*1.4);this.moon.position.y=6-k*5;this.moon.material.color.set('#ffffff').lerp(new THREE.Color('#FFC98F'),k);
  this.hemi.intensity=.9+k*.9;this.key.intensity=2.2+k*1.2;this.lamp.intensity=6*(1-k);
  /* 小鷗：睡覺／被點醒 */
  const w=t-this.wake,P=this.pose;Object.assign(this.prevPose,P);
  if(w<3.2){const e=w<.25?smooth(w/.25):w>2.6?1-smooth((w-2.6)/.6):1;
   Object.assign(P,expandPose(w<1.6?{ex:'wow',arms:'up'}:{ex:'happy',arms:'out'}));P.flap=w<1.4?e:0;P.y=Math.max(0,Math.sin(Math.min(w,1)*Math.PI))*.35*e;P.sq=w<.15?-.12:0;
   if(w>2.6){const s=expandPose({ex:'sleep',arms:'hug'});for(const n in s)P[n]=lerp(P[n],s[n],1-e)}}
  else{Object.assign(P,expandPose({ex:'sleep',arms:'hug'}));P.flap=0;P.y=0;P.sq=0}
  P.hz=Math.sin(t*.7)*.06;P.hx=.12+Math.sin(t*.5)*.03;
  this.gull.set(P,t,this.prevPose);
  this.zz.forEach((s,i)=>{const u=((t*.28+s.userData.o)%1);s.position.set(.1+u*.45+Math.sin(u*6)*.06,1.42+u*.8,.1);const sc=.1+u*.16;s.scale.set(sc,sc,1);s.material.opacity=(w<3.2?0:1)*Math.sin(u*Math.PI)*.9});
  this.birds.forEach(b=>{const d=b.userData,ang=t*d.sp+d.ph;b.position.set(Math.cos(ang)*d.r-4,d.y+Math.sin(t*.6+d.ph)*.4,Math.sin(ang)*d.r-22);b.rotation.y=-ang;
   b.children.forEach(wg=>{wg.rotation.z=wg.userData.s*Math.sin(t*5+d.ph)*.5})});
  this.fly.rotation.y=t*.03;this.fly.material.opacity=.8*(1-k);
  /* 鏡頭：滑鼠視差＋捲動上升 */
  this.mouse.x=lerp(this.mouse.x,this.mouse.tx,.04);this.mouse.y=lerp(this.mouse.y,this.mouse.ty,.04);
  const cx=this.narrow?0:.2;this.cam.position.set(cx+this.mouse.x*.8,2.0-this.mouse.y*.35+p*1.6,this.narrow?9.5:7.6);
  this.cam.lookAt(this.narrow?0:-.2+this.mouse.x*.2,.85+p*.4,0);
  this.renderer.render(this.scene,this.cam)}
 destroy(){removeEventListener('pointermove',this._mm);this.ro.disconnect();this.io.disconnect();this.loop=()=>{};this.renderer.dispose();this.renderer.domElement.remove()}
}

/* ═════════════════ LayerScene：床墊結構爆炸圖 ═════════════════ */
const LAYER_INFO={
 tencel:{n:'比利時頂級天絲表布',d:'TENCEL™ 天絲，細緻親膚，吸濕排汗快，睡感乾爽。',h:.06},
 latex:{n:'天然純淨環保乳膠',d:'天生自帶彈性與支撐力，具天然抗菌防蟎特質。',h:.12},
 memory:{n:'釋壓舒適記憶膠',d:'記得你的每一個姿勢，貼合身形，安靜地包覆。',h:.12},
 foam:{n:'高回彈冷膠泡棉',d:'扎實中帶柔軟，吸震抗干擾。',h:.12},
 module:{n:'可拆式舒適模組',d:'冷膠、記憶膠、乳膠、Mini 獨立筒，從軟到硬任您搭配。',h:.12},
 mini:{n:'Mini 獨立筒',d:'更懂身體線條，精準支撐每一寸壓力點。',h:.16},
 spring:{n:'中鋼高碳錳鋼獨立筒',d:'承擔身體主要重量，提供整體承托與彈力。',h:.42},
 honey:{n:'蜂巢獨立筒',d:'蜂巢排列，彈簧更緊密，支撐面更連續。',h:.42},
 edge:{n:'8 cm 加固環狀泡棉',d:'包覆床墊四周的加固護邊。',h:.42},
 aps:{n:'A.P.S 防滑透氣底布',d:'格狀設計加強對流，止滑不位移。',h:.03}};

class LayerScene{
 constructor(host,layers,opt={}){
  this.host=host;this.layers=layers;this.opt=opt;this.p=opt.p??0;this.tp=this.p;this.rot={y:-.6,x:.42,ty:-.6,tx:.42};this.t=0;this.visible=true;this.auto=opt.auto??false;
  const R=this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,lowEnd()?1.25:2));
  R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(R.domElement);
  const S=this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(30,1,.1,100);
  S.add(new THREE.HemisphereLight('#ffffff','#E9D9C2',1.6));
  const k=new THREE.DirectionalLight('#FFF4E2',2.4);k.position.set(3,6,4);k.castShadow=true;k.shadow.mapSize.set(1024,1024);
  Object.assign(k.shadow.camera,{left:-3,right:3,top:3,bottom:-3});k.shadow.bias=-.0006;S.add(k);
  const f=new THREE.DirectionalLight('#CFE4FF',.8);f.position.set(-4,2,-2);S.add(f);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.ShadowMaterial({opacity:.12}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;floor.receiveShadow=true;S.add(floor);
  this.root=new THREE.Group();S.add(this.root);this.build();
  /* 拖曳旋轉 */
  const el=R.domElement;let drag=null;
  el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ry:this.rot.ty,rx:this.rot.tx};el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'});
  el.addEventListener('pointermove',e=>{if(!drag)return;this.rot.ty=drag.ry+(e.clientX-drag.x)*.008;this.rot.tx=clamp(drag.rx+(e.clientY-drag.y)*.004,.1,1.1)});
  const up=()=>{drag=null;el.style.cursor=''};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(host);this.resize();
  this.io=new IntersectionObserver(es=>{this.visible=es[0].isIntersecting});this.io.observe(host);
  this.clock=new THREE.Clock();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
 }
 build(){
  const W=2.4,D=1.7;let y=0;this.items=[];
  const order=[...this.layers].reverse(); /* 由下往上疊 */
  for(const id of order){const L=LAYER_INFO[id];if(!L)continue;const g=new THREE.Group();const h=L.h;
   if(id==='aps'){g.add(this.slab(W,h,D,new THREE.MeshStandardMaterial({map:gridTex('#3A4050','#2A2F3B',[8,6]),roughness:.95}),.01))}
   else if(id==='tencel'){g.add(this.slab(W,h,D,new THREE.MeshPhysicalMaterial({map:quiltTex([3,2]),roughness:.9,sheen:.6,sheenColor:new THREE.Color('#fff')}),.03))}
   else if(id==='latex'){g.add(this.slab(W,h,D,new THREE.MeshStandardMaterial({map:dotsTex('#F3E3C3','#D8C29B',[6,4]),roughness:.85}),.04))}
   else if(id==='memory'){g.add(this.slab(W,h,D,new THREE.MeshPhysicalMaterial({color:'#C9DCEA',roughness:.55,clearcoat:.3}),.04))}
   else if(id==='foam'){g.add(this.slab(W,h,D,new THREE.MeshStandardMaterial({color:'#DCEFE8',roughness:.8}),.04))}
   else if(id==='module'){const cols=['#DCEFE8','#C9DCEA','#F3E3C3','#F2F2EE'];for(let i=0;i<4;i++){const m=this.slab(W/2-.03,h,D/2-.03,new THREE.MeshStandardMaterial({color:cols[i],roughness:.7}),.04);m.position.set((i%2?.5:-.5)*W/2,0,(i<2?-.5:.5)*D/2);g.add(m)}}
   else if(id==='mini'||id==='spring'||id==='honey'){const r=id==='mini'?.045:.075,cols=Math.floor(W/(r*2.15)),rows=Math.floor(D/(r*2.15)),hex=id==='honey';
    const geo=new THREE.CylinderGeometry(r,r,h,14,1),mat=new THREE.MeshStandardMaterial({map:pocketTex(),roughness:.9});
    const n=cols*rows,im=new THREE.InstancedMesh(geo,mat,n),m4=new THREE.Matrix4();let i=0;
    for(let c=0;c<cols;c++)for(let rr=0;rr<rows;rr++){const x=(c-(cols-1)/2)*r*2.15+(hex&&rr%2?r*1.07:0),z=(rr-(rows-1)/2)*r*(hex?1.86:2.15);if(Math.abs(x)>W/2-r)continue;m4.makeTranslation(x,h/2,z);im.setMatrixAt(i++,m4)}
    im.count=i;im.castShadow=true;im.receiveShadow=true;g.add(im)}
   else if(id==='edge'){const m=new THREE.MeshStandardMaterial({color:'#B9C2CC',roughness:.9}),t=.08;
    for(const[x,z,w,d]of[[0,D/2-t/2,W,t],[0,-D/2+t/2,W,t],[W/2-t/2,0,t,D-2*t],[-W/2+t/2,0,t,D-2*t]]){const b=this.slab(w,h,d,m,.02);b.position.set(x,0,z);g.add(b)}}
   g.userData={id,base:y,h};this.root.add(g);this.items.push(g);
   if(id!=='edge')y+=h;} /* 護邊與彈簧同高：同一層，不往上疊 */
  this.total=y;this.root.position.y=0;
 }
 slab(w,h,d,mat,r){const m=new THREE.Mesh(rbox(w,h,d,Math.min(r,h/2.2),4,2,4),mat);m.position.y=h/2;m.castShadow=m.receiveShadow=true;return m}
 setProgress(p){this.tp=clamp(p)}
 resize(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
 /* 每層標籤的螢幕座標 */
 anchors(){const out=[],v=new THREE.Vector3(),r=this.host.getBoundingClientRect();
  for(const g of this.items){if(g.userData.id==='edge'){v.set(1.2,g.position.y+g.userData.h*.85,.8)}else v.set(1.2,g.position.y+g.userData.h/2,-.0);
   v.applyMatrix4(this.root.matrixWorld).project(this.cam);out.push({id:g.userData.id,x:(v.x*.5+.5)*r.width,y:(-v.y*.5+.5)*r.height,left:false})}
  return out}
 loop(){requestAnimationFrame(this.loop);if(!this.visible||document.hidden)return;const dt=Math.min(this.clock.getDelta(),.05);this.t+=dt;
  this.p=lerp(this.p,this.tp,.08);const e=smooth(clamp(this.p*1.15));const gap=e*(this.opt.gap??.42);
  const n=this.items.length;let lvl=0;
  this.items.forEach(g=>{if(g.userData.id==='edge'){g.position.y=g.userData.base+gap*lvl;const s=1+e*.06;g.scale.set(s,1,s);return}
   g.position.y=g.userData.base+gap*lvl;lvl++});
  if(this.auto)this.rot.ty+=dt*.15;
  this.rot.y=lerp(this.rot.y,this.rot.ty+Math.sin(this.t*.4)*.04,.08);this.rot.x=lerp(this.rot.x,this.rot.tx,.08);
  const span=this.total+gap*n,dist=(this.opt.dist??6.4)+e*1.6;
  this.root.rotation.y=this.rot.y;this.root.position.y=0;
  const cy=span*.42;this.cam.position.set(0,cy+Math.sin(this.rot.x)*dist,Math.cos(this.rot.x)*dist);this.cam.lookAt(0,cy,0);
  if(this.opt.offsetX){this.cam.setViewOffset(this.host.clientWidth,this.host.clientHeight,-this.host.clientWidth*this.opt.offsetX,0,this.host.clientWidth,this.host.clientHeight)}
  this.root.updateMatrixWorld();this.renderer.render(this.scene,this.cam);this.opt.onFrame&&this.opt.onFrame(this,e)}
 destroy(){this.ro.disconnect();this.io.disconnect();this.loop=()=>{};this.renderer.dispose();this.renderer.domElement.remove()}
}

window.SG3D={HeroScene,LayerScene,LAYER_INFO,canvasTex,quiltTex,dotsTex,gridTex,pocketTex,lowEnd,ok:(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})()};
})();
