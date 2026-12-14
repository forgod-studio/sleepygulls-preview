/* 鷗鷗睏官網 — 首頁滾動故事（StoryScene）
   一個釘選的 3D 畫面，隨捲動進度 sp(0→1) 走完：
   序幕（夜海、小鷗睡在海洋之星上）→ 小鷗醒來跳到旁邊、夜海退成攝影棚、床墊轉正
   → 認證標章飛出 → 舒適（分層打開）→ 耐用（透視彈簧與護邊）→ 全無毒（葉子升起）→ 小鷗回床上睡覺。
   依賴：three.min.js、gull.js、scene.js（SG3D 工具） */
(function(){
'use strict';
if(!window.SG3D)return;
const {canvasTex,quiltTex,dotsTex,gridTex,pocketTex,lowEnd}=SG3D;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
/* 關鍵影格：[[sp,值],…]，值可以是數字或陣列 */
function kf(p,arr){if(p<=arr[0][0])return arr[0][1];
 for(let i=1;i<arr.length;i++){const[a,va]=arr[i-1],[b,vb]=arr[i];if(p<=b){const k=sm((p-a)/((b-a)||1));return Array.isArray(va)?va.map((v,j)=>mix(v,vb[j],k)):mix(va,vb,k)}}
 return arr[arr.length-1][1]}
const win=(p,a,b,f=.03)=>sm((p-a)/f)*(1-sm((p-b)/f)); /* 區間內 1，兩端淡入淡出 */

/* 章節（捲動進度）*/
const CH=[{id:'hero',a:0,b:.075},{id:'certs',a:.25,b:.39},{id:'comfort',a:.43,b:.57},{id:'durable',a:.61,b:.73},{id:'nontoxic',a:.77,b:.88},{id:'outro',a:.93,b:1.2}];
const JUMP1=[.095,.19],JUMP2=[.885,.935];

/* ── 材質貼圖 ── */
const knitTex=()=>canvasTex(512,256,(c,w,h)=>{c.fillStyle='#5E646D';c.fillRect(0,0,w,h);
 const n=4;for(let i=0;i<n;i++){const y0=i*h/n,g=c.createLinearGradient(0,y0,0,y0+h/n);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.28)');c.fillStyle=g;c.fillRect(0,y0,w,h/n)}
 for(let i=0;i<5000;i++){c.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},255,.05)`;c.fillRect(Math.random()*w,Math.random()*h,2,1)}});
const sideWhite=()=>canvasTex(512,128,(c,w,h)=>{c.fillStyle='#F6F5F1';c.fillRect(0,0,w,h);c.strokeStyle='rgba(150,155,165,.35)';c.lineWidth=2;
 for(let x=0;x<w;x+=22){c.beginPath();c.moveTo(x,10);c.lineTo(x+8,h-10);c.stroke()}});
/* 床墊正面：OCEAN STAR 金字＋藍白標籤（照官網照片）*/
function decalTex(){return canvasTex(2048,224,(c,w,h)=>{
 const x=150;c.fillStyle='#FFFFFF';c.fillRect(x,18,64,h-36);c.fillStyle='#1E84C4';c.fillRect(x+64,18,54,h-36);
 c.fillStyle='#4FAE5B';for(let i=0;i<4;i++){c.beginPath();c.arc(x+32,48+i*42,13,0,7);c.fill()}
 c.save();c.translate(x+91,h/2);c.rotate(-Math.PI/2);c.fillStyle='#fff';c.font='600 22px sans-serif';c.textAlign='center';c.fillText('鷗鷗睏',0,8);c.restore();
 c.fillStyle='#D8BF86';c.font='500 92px "Cormorant Garamond",Georgia,serif';try{c.letterSpacing='10px'}catch(e){}c.textAlign='center';c.fillText('OCEAN STAR',w*.72,h/2+30)})}
const leafTex=()=>canvasTex(128,128,(c,w)=>{c.translate(w/2,w/2);c.rotate(-.6);c.fillStyle='#7DBB8A';c.beginPath();c.moveTo(0,-52);c.bezierCurveTo(40,-30,40,30,0,52);c.bezierCurveTo(-40,30,-40,-30,0,-52);c.fill();
 c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.beginPath();c.moveTo(0,-44);c.lineTo(0,46);c.stroke()});
const glowTex=(col)=>canvasTex(256,256,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
function badgeTex(src){const t=canvasTex(256,256,(c,w)=>{c.fillStyle='#fff';c.beginPath();c.arc(w/2,w/2,w/2-6,0,7);c.fill();c.strokeStyle='#E7DCC8';c.lineWidth=6;c.stroke()});
 const im=new Image();im.onload=()=>{const c=t.image.getContext('2d'),w=256,s=Math.min(170/im.width,170/im.height);c.save();c.beginPath();c.arc(w/2,w/2,w/2-16,0,7);c.clip();
  c.drawImage(im,w/2-im.width*s/2,w/2-im.height*s/2,im.width*s,im.height*s);c.restore();t.needsUpdate=true};im.src=src;return t}


/* ── 寫實質感用的貼圖：菱格鋪棉（顏色＋凹凸）、針織凹凸、絨毛凹凸、攝影棚環境光 ── */
function quiltPair(rep){const S=1024,n=4,cell=S/n;
 const draw=(c,bump)=>{c.fillStyle=bump?'#8a8a8a':'#FBFAF6';c.fillRect(0,0,S,S);
  for(let gx=-1;gx<=n*2;gx++)for(let gy=-1;gy<=n*2;gy++){if((gx+gy)%2)continue;const cx=gx*cell/2,cy=gy*cell/2,r=cell*.5;
   const g=c.createRadialGradient(cx,cy,0,cx,cy,r);
   if(bump){g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#d0d0d0');g.addColorStop(.85,'#7a7a7a');g.addColorStop(1,'#2a2a2a')}
   else{g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(250,249,245,1)');g.addColorStop(.88,'rgba(226,228,230,1)');g.addColorStop(1,'rgba(196,200,206,1)')}
   c.fillStyle=g;c.beginPath();c.moveTo(cx,cy-r);c.lineTo(cx+r,cy);c.lineTo(cx,cy+r);c.lineTo(cx-r,cy);c.closePath();c.fill()}
  /* 車縫線與釘扣 */
  c.strokeStyle=bump?'#111':'rgba(150,156,166,.55)';c.lineWidth=bump?5:2;if(!bump)c.setLineDash([7,5]);
  for(let k=-n;k<=n*2;k++){c.beginPath();c.moveTo(k*cell,0);c.lineTo(k*cell+S,S);c.stroke();c.beginPath();c.moveTo(k*cell+S,0);c.lineTo(k*cell,S);c.stroke()}
  c.setLineDash([]);
  /* 布料細紋 */
  for(let i=0;i<26000;i++){const v=Math.random();c.fillStyle=bump?`rgba(${v<.5?0:255},${v<.5?0:255},${v<.5?0:255},.07)`:`rgba(${v<.5?120:255},${v<.5?125:255},${v<.5?135:255},.05)`;c.fillRect(Math.random()*S,Math.random()*S,1.5,1.5)}};
 return{map:canvasTex(S,S,c=>draw(c,false),rep),bump:canvasTex(S,S,c=>draw(c,true),rep)}}
function knitPair(){const W=1024,H=256,n=4;
 const draw=(c,bump)=>{c.fillStyle=bump?'#808080':'#636973';c.fillRect(0,0,W,H);
  for(let i=0;i<n;i++){const y0=i*H/n,g=c.createLinearGradient(0,y0,0,y0+H/n);
   if(bump){g.addColorStop(0,'#101010');g.addColorStop(.18,'#d8d8d8');g.addColorStop(.5,'#ffffff');g.addColorStop(.82,'#d8d8d8');g.addColorStop(1,'#101010')}
   else{g.addColorStop(0,'rgba(0,0,0,.34)');g.addColorStop(.2,'rgba(255,255,255,.06)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(.85,'rgba(0,0,0,.08)');g.addColorStop(1,'rgba(0,0,0,.34)')}
   c.fillStyle=g;c.fillRect(0,y0,W,H/n)}
  /* 針織紋：細小的人字斜線 */
  c.lineWidth=1;for(let y=0;y<H;y+=4)for(let x=(y/4%2)*3;x<W;x+=6){c.strokeStyle=bump?(Math.random()<.5?'rgba(255,255,255,.22)':'rgba(0,0,0,.22)'):(Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.1)');c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y+4);c.stroke()}};
 const a=canvasTex(W,H,c=>draw(c,false)),b=canvasTex(W,H,c=>draw(c,true));
 for(const t of[a,b]){t.wrapS=THREE.RepeatWrapping;t.repeat.set(2,1)}return{map:a,bump:b}}
const fuzzTex=()=>{const t=canvasTex(256,256,(c,w)=>{c.fillStyle='#808080';c.fillRect(0,0,w,w);for(let i=0;i<9000;i++){const v=Math.random()*255|0;c.strokeStyle=`rgba(${v},${v},${v},.5)`;c.lineWidth=1;const x=Math.random()*w,y=Math.random()*w,a=Math.random()*6.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*3,y+Math.sin(a)*3);c.stroke()}},[10,10]);return t};
/* 柔光攝影棚：給材質一點真實的環境反光 */
function studioEnv(renderer){const sc=new THREE.Scene();
 sc.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:canvasTex(16,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#f3ead9');g.addColorStop(.55,'#d9cfbd');g.addColorStop(1,'#8f8676');c.fillStyle=g;c.fillRect(0,0,w,h)})})));
 const box=(x,y,z,w,h,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i*.96),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);sc.add(m)};
 box(-8,9,6,9,6,6);box(9,5,-4,6,8,3);box(0,12,-6,10,4,4);
 const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(sc,.03).texture;pm.dispose();return t}

/* ── 海洋之星（照實際外觀：白色菱格枕頂＋黑色滾邊、灰色針織側邊、金色 OCEAN STAR）── */
const L=2.5,W=2.0;
const LAY=[{id:'aps',h:.02},{id:'spring',h:.19},{id:'mini',h:.07},{id:'memory',h:.04},{id:'latex',h:.04},{id:'tencel',h:.04}];
const BODY_H=.28,TOP_H=.12,BED_H=BODY_H+TOP_H;
function slab(w,h,d,mat,r){const m=new THREE.Mesh(rbox(w,h,d,Math.min(r,h/2.2),4,2,4),mat);m.position.y=h/2;m.castShadow=m.receiveShadow=true;return m}
function piping(y,inset=0){const r=.09,hw=L/2-inset,hd=W/2-inset,pts=[];
 for(const[cx,cz,a0]of[[hw-r,hd-r,0],[-hw+r,hd-r,Math.PI/2],[-hw+r,-hd+r,Math.PI],[hw-r,-hd+r,Math.PI*1.5]])for(let i=0;i<=6;i++){const a=a0+i/6*Math.PI/2;pts.push(new THREE.Vector3(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r))}
 const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),160,.011,6,true),new THREE.MeshStandardMaterial({color:'#1B1E25',roughness:.6,transparent:true}));return m}
function makeOceanStar(){
 const bed=new THREE.Group(),layers=[],fx={};let y=0;
 for(const Ly of LAY){const g=new THREE.Group(),h=Ly.h,id=Ly.id;
  if(id==='aps')g.add(slab(L,h,W,new THREE.MeshStandardMaterial({map:gridTex('#3A4050','#2A2F3B',[8,6]),roughness:.95}),.01));
  else if(id==='tencel'){const qp=quiltPair([2,1.6]);g.add(slab(L-.02,h,W-.02,new THREE.MeshPhysicalMaterial({map:qp.map,bumpMap:qp.bump,bumpScale:5,roughness:.92,sheen:.7,sheenColor:new THREE.Color('#fff'),sheenRoughness:.6}),.03))}
  else if(id==='latex')g.add(slab(L-.04,h,W-.04,new THREE.MeshStandardMaterial({map:dotsTex('#F3E3C3','#D8C29B',[6,5]),roughness:.85}),.03));
  else if(id==='memory')g.add(slab(L-.04,h,W-.04,new THREE.MeshPhysicalMaterial({color:'#C9DCEA',roughness:.55,clearcoat:.3}),.03));
  else{const mini=id==='mini',r=mini?.045:.075,iw=L-.2,id2=W-.2,cols=Math.floor(iw/(r*2.15)),rows=Math.floor(id2/(r*2.15));
   const mat=new THREE.MeshStandardMaterial({map:pocketTex(),roughness:.9,emissive:new THREE.Color('#1E84C4'),emissiveIntensity:0});
   const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(r,r,h,12,1),mat,cols*rows),m4=new THREE.Matrix4();let i=0;
   for(let c=0;c<cols;c++)for(let rr=0;rr<rows;rr++){m4.makeTranslation((c-(cols-1)/2)*r*2.15,h/2,(rr-(rows-1)/2)*r*2.15);im.setMatrixAt(i++,m4)}
   im.castShadow=im.receiveShadow=true;g.add(im);fx[id]=mat;
   if(!mini){const em=new THREE.MeshStandardMaterial({color:'#B9C2CC',roughness:.9,emissive:new THREE.Color('#E8C77E'),emissiveIntensity:0}),t=.08;fx.edge=em;
    for(const[x,z,w,d]of[[0,W/2-t/2,L,t],[0,-W/2+t/2,L,t],[L/2-t/2,0,t,W-2*t],[-L/2+t/2,0,t,W-2*t]]){const b=slab(w,h,d,em,.02);b.position.x=x;b.position.z=z;g.add(b)}}}
  g.userData={id,base:y,h};bed.add(g);layers.push(g);y+=h}
 /* 外布：下半部灰色針織、上半部白色枕頂 */
 const shellM=[];const T=(m)=>{m.transparent=true;shellM.push(m);return m};
 const kp=knitPair();
 const body=new THREE.Mesh(rbox(L+.02,BODY_H+.004,W+.02,.05,16,4,16),T(new THREE.MeshPhysicalMaterial({map:kp.map,bumpMap:kp.bump,bumpScale:2.6,roughness:.97,sheen:.12,sheenColor:new THREE.Color('#aab4c4'),sheenRoughness:.7})));body.position.y=BODY_H/2;body.castShadow=body.receiveShadow=true;bed.add(body);
 const dt=decalTex();document.fonts&&document.fonts.ready.then(()=>{const n=decalTex();dt.image=n.image;dt.needsUpdate=true});
 for(const s of[1,-1]){const d=new THREE.Mesh(new THREE.PlaneGeometry(L*.97,BODY_H*.92),T(new THREE.MeshStandardMaterial({map:dt,roughness:.9,transparent:true,polygonOffset:true,polygonOffsetFactor:-2})));
  d.position.set(0,BODY_H/2,s*(W/2+.012));if(s<0)d.rotation.y=Math.PI;bed.add(d)}
 const sw=sideWhite(),qp2=quiltPair([2,1.6]);
 const sideM=T(new THREE.MeshPhysicalMaterial({map:sw,roughness:.9,sheen:.5,sheenColor:new THREE.Color('#fff')})),topM=T(new THREE.MeshPhysicalMaterial({map:qp2.map,bumpMap:qp2.bump,bumpScale:6,roughness:.93,sheen:.8,sheenColor:new THREE.Color('#fff'),sheenRoughness:.55}));
 const top=new THREE.Mesh(rbox(L+.01,TOP_H,W+.01,.055,16,4,16),[sideM,sideM,topM,sideM,sideM,sideM]);top.position.y=BODY_H+TOP_H/2;top.castShadow=top.receiveShadow=true;bed.add(top);
 const p1=piping(BED_H-.004,.006),p2=piping(BODY_H+.004,.006);shellM.push(p1.material,p2.material);bed.add(p1,p2);
 return{bed,layers,fx,shellM}}

/* ═════════════════ StoryScene ═════════════════ */
class StoryScene{
 constructor(host,opt={}){
  this.host=host;this.opt=opt;this.t=0;this.sp=0;this.tsp=0;this.mouse={x:0,y:0,tx:0,ty:0};this.wake=-9;this.visible=true;
  const lo=lowEnd();
  const R=this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,lo?1.5:2));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(R.domElement);
  const S=this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(34,1,.1,200);
  /* 天空：夜 → 攝影棚米白 */
  this.skyN=['#0B1428','#22355A','#40587D'].map(c=>new THREE.Color(c));this.skyS=['#EFE5D3','#F8F0E2','#FFF7EA'].map(c=>new THREE.Color(c));
  this.sky=skyDome('#0B1428','#22355A','#40587D',{R:90,h:.05});S.add(this.sky);S.fog=new THREE.Fog('#22355A',18,60);
  const moonT=glowTex('rgba(255,240,210,1)');this.moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonT,transparent:true,depthWrite:false,fog:false,toneMapped:false}));this.moon.scale.set(12,12,1);this.moon.position.set(-13,6,-40);S.add(this.moon);
  const n=lo?500:1000,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,e=Math.random()*.9+.06,r=80;pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  this.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#FFF4DC',size:.22,transparent:true,opacity:.9,fog:false,depthWrite:false}));S.add(this.stars);
  const seg=lo?90:150,sea=new THREE.PlaneGeometry(90,90,seg,seg);sea.rotateX(-Math.PI/2);this.seaBase=sea.attributes.position.array.slice();
  this.seaMat=new THREE.MeshPhysicalMaterial({color:'#1B3A63',roughness:.24,metalness:.12,clearcoat:.5,clearcoatRoughness:.25,transparent:true});
  this.sea=new THREE.Mesh(sea,this.seaMat);this.sea.receiveShadow=true;S.add(this.sea);
  this.floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:0,depthWrite:false}));this.floor.rotation.x=-Math.PI/2;this.floor.receiveShadow=true;S.add(this.floor);
  /* 燈光 */
  this.hemi=new THREE.HemisphereLight('#8FB0DD','#1A2740',.9);S.add(this.hemi);
  this.key=new THREE.DirectionalLight('#FFE8C4',2.2);this.key.castShadow=true;const sh=this.key.shadow;sh.mapSize.set(lo?1024:2048,lo?1024:2048);
  Object.assign(sh.camera,{left:-4,right:4,top:4,bottom:-4});sh.bias=-.0005;sh.normalBias=.025;sh.radius=6;S.add(this.key);S.add(this.key.target);
  this.rim=new THREE.DirectionalLight('#9CC7F0',1.1);this.rim.position.set(5,3,6);S.add(this.rim);
  this.lamp=new THREE.PointLight('#FFD79A',6,6,1.6);this.lamp.position.set(.9,1.7,.9);S.add(this.lamp);
  /* 床墊 */
  this.raft=new THREE.Group();S.add(this.raft);const os=makeOceanStar();Object.assign(this,os);this.raft.add(this.bed);
  this.pillow=new THREE.Mesh(rbox(.78,.16,.46,.08,6,3,6),new THREE.MeshPhysicalMaterial({color:'#FFFFFF',roughness:.9,sheen:.7,sheenColor:new THREE.Color('#fff'),transparent:true}));
  this.pillow.position.set(-.72,BED_H+.08,-.5);this.pillow.rotation.y=.1;this.pillow.castShadow=true;this.raft.add(this.pillow);
  this.blanket=new THREE.Mesh(rbox(1.15,.07,.95,.035,8,2,8),new THREE.MeshPhysicalMaterial({color:'#BFE1F2',roughness:.95,sheen:.6,sheenColor:new THREE.Color('#fff'),transparent:true}));
  this.blanket.position.set(.5,BED_H+.035,.25);this.blanket.rotation.y=-.18;this.blanket.castShadow=true;this.raft.add(this.blanket);
  this.bedSpot=new THREE.Vector3(-.2,BED_H,-.02);
  /* 小鷗 */
  this.gw=new THREE.Group();S.add(this.gw);
  this.gull=makeGull({...CHARS.gully});this.gw.add(this.gull.root);this.gull.root.traverse(o=>{if(o.isMesh)o.castShadow=true});
  this.pose={...POSE0,...expandPose({ex:'sleep',arms:'hug'})};this.prevPose={...this.pose};
  this.zz=[];const zt=canvasTex(128,128,(c,w)=>{c.fillStyle='#FFF7EA';c.font='700 92px "Noto Serif TC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('z',w/2,w/2+4)});
  for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:zt,transparent:true,depthWrite:false,fog:false}));s.userData.o=i/3;S.add(s);this.zz.push(s)}
  /* 遠方海鷗剪影 */
  this.birds=[];const bm=new THREE.MeshBasicMaterial({color:'#0E1830',side:THREE.DoubleSide,fog:false,transparent:true,opacity:.8});this.birdMat=bm;
  for(let i=0;i<5;i++){const b=new THREE.Group();for(const s of[1,-1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(.7,.12),bm);w.position.x=s*.35;w.userData.s=s;b.add(w)}
   b.userData={r:14+i*3,sp:.04+Math.random()*.03,ph:Math.random()*6,y:6+Math.random()*4};S.add(b);this.birds.push(b)}

  /* 環境反光＋床墊落地的柔影＋小鷗的絨毛感 */
  this.envMats=[];try{const env=studioEnv(R),fz=fuzzTex(),seen=new Set();
   const add=(m,k)=>{if(!m||seen.has(m)||!('envMapIntensity' in m))return;seen.add(m);m.envMap=env;m.userData.ek=k;this.envMats.push(m);m.needsUpdate=true};
   this.raft.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>add(m,.55))});
   this.gull.root.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m&&m.isMeshPhysicalMaterial&&m.sheen>0&&!m.bumpMap){m.bumpMap=fz;m.bumpScale=1.6;m.sheen=1;m.sheenRoughness=.75;m.roughness=.96}add(m,m&&m.roughness<.3?1.2:.45)});
   add(this.seaMat,.9)}catch(e){}
  this.contact=new THREE.Mesh(new THREE.PlaneGeometry(L*1.42,W*1.5),new THREE.MeshBasicMaterial({map:canvasTex(256,256,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(45,32,15,.95)');g.addColorStop(.62,'rgba(45,32,15,.8)');g.addColorStop(.8,'rgba(45,32,15,.3)');g.addColorStop(1,'rgba(45,32,15,0)');c.fillStyle=g;c.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,opacity:0}));
  this.contact.rotation.x=-Math.PI/2;this.contact.position.y=.012;this.contact.renderOrder=2;this.raft.add(this.contact);
  /* 認證標章 */
  this.badges=(opt.badges||[]).map((src,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:badgeTex(src),transparent:true,depthWrite:false}));s.userData.i=i;S.add(s);return s});
  /* 全無毒：葉子＋光暈 */
  const lt=leafTex();this.leaves=[];for(let i=0;i<(lo?22:40);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:lt,transparent:true,depthWrite:false,opacity:0}));
   s.userData={a:Math.random()*Math.PI*2,r:1.1+Math.random()*1.1,o:Math.random(),sp:.08+Math.random()*.07,s:.1+Math.random()*.1,rot:Math.random()*6};S.add(s);this.leaves.push(s)}
  this.halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(214,240,214,.95)'),transparent:true,depthWrite:false,opacity:0}));this.halo.scale.set(7,4.5,1);this.halo.position.set(0,.6,-1.4);S.add(this.halo);
  /* 互動 */
  this.ray=new THREE.Raycaster();this.ndc=new THREE.Vector2();this.hover=false;const el=R.domElement;
  this._mm=e=>{const r=el.getBoundingClientRect();this.mouse.tx=((e.clientX-r.left)/r.width)*2-1;this.mouse.ty=((e.clientY-r.top)/r.height)*2-1;this.ndc.set(this.mouse.tx,-this.mouse.ty);
   this.ray.setFromCamera(this.ndc,this.cam);const hit=this.ray.intersectObject(this.gull.root,true).length>0;if(hit!==this.hover){this.hover=hit;el.style.cursor=hit?'pointer':'';opt.onHover&&opt.onHover(hit)}};
  this._ck=e=>{this._mm(e);if(this.hover&&(this.sp<.08||this.sp>.95)&&this.t-this.wake>3.2){this.wake=this.t;opt.onWake&&opt.onWake()}};
  addEventListener('pointermove',this._mm,{passive:true});el.addEventListener('click',this._ck);
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(host);this.resize();
  this.io=new IntersectionObserver(es=>{this.visible=es[0].isIntersecting},{threshold:0});this.io.observe(host);
  this.clock=new THREE.Clock();this._v=new THREE.Vector3();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
 }
 setProgress(p){this.tsp=clamp(p)}
 resize(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);this.cam.aspect=w/h;this.narrow=w/h<.9;this.cam.fov=this.narrow?46:34;this.cam.updateProjectionMatrix()}
 wave(x,z,t){return Math.sin(x*.45+t*.9)*.15+Math.sin(z*.6+t*1.3)*.11+Math.sin((x+z)*.9+t*1.7)*.05+Math.sin(x*1.9-z*1.3+t*2.3)*.022+Math.sin(x*2.7+z*3.1+t*2.9)*.012}
 /* 各分層標籤的螢幕座標（舒適章節用）*/
 anchors(){const out=[],r=this.host.getBoundingClientRect(),v=this._v;
  for(const g of this.layers){v.set(L/2,g.userData.h/2,W/2);g.localToWorld(v);v.project(this.cam);out.push({id:g.userData.id,x:(v.x*.5+.5)*r.width,y:(-v.y*.5+.5)*r.height})}return out}
 loop(){requestAnimationFrame(this.loop);if(!this.visible||document.hidden){this.clock.getDelta();return}
  const dt=Math.min(this.clock.getDelta(),.05);this.t+=dt;const t=this.t;
  this.sp=mix(this.sp,this.tsp,1-Math.pow(.0015,dt));const sp=this.sp,N=this.narrow;
  const st=sm((sp-.09)/.13); /* 夜海 → 攝影棚 */
  /* 海浪與天色 */
  if(st<1){const a=this.sea.geometry.attributes.position,b=this.seaBase;for(let i=0;i<a.count;i++)a.array[i*3+1]=this.wave(b[i*3],b[i*3+2],t);a.needsUpdate=true;this.sea.geometry.computeVertexNormals()}
  this.sea.visible=st<1;this.sea.position.y=-st*2.5;this.seaMat.opacity=1-st;
  for(let i=0;i<3;i++)this.sky.material.uniforms[['a','b','c'][i]].value.copy(this.skyN[i]).lerp(this.skyS[i],st);
  this.scene.fog.color.copy(this.skyN[1]).lerp(this.skyS[2],st);this.scene.fog.near=18+st*20;this.scene.fog.far=60+st*60;
  this.stars.material.opacity=.9*(1-st*1.6);this.moon.material.opacity=1-st;this.birdMat.opacity=.8*(1-st);
  this.floor.material.opacity=.2*st;this.contact.material.opacity=st*.5;this.envMats.forEach(m=>{m.envMapIntensity=m.userData.ek*(m===this.seaMat?.1:mix(.1,1,st))});
  this.hemi.color.set('#8FB0DD').lerp(new THREE.Color('#FFFFFF'),st);this.hemi.groundColor.set('#1A2740').lerp(new THREE.Color('#E6D6BE'),st);this.hemi.intensity=.9+st*.9;
  this.key.color.set('#FFE8C4').lerp(new THREE.Color('#FFF6EA'),st);this.key.intensity=2.2+st*.4;this.key.position.set(mix(-6,3,st),mix(8,7,st),mix(-4,5,st));
  this.rim.intensity=1.1*(1-st)+.5*st;this.lamp.intensity=6*(1-st);this.renderer.toneMappingExposure=1.05-st*.05;
  /* 床墊：漂浮 → 落地轉正 → 各章節角度 */
  const wy=this.wave(0,0,t),tx=this.wave(.8,0,t)-this.wave(-.8,0,t),tz=this.wave(0,.6,t)-this.wave(0,-.6,t),f=1-st;
  const ry=kf(sp,[[0,-.55],[.1,-.55],[.22,0],[.37,0],[.47,-.6],[.57,-.6],[.64,.4],[.73,.4],[.8,-.32],[.88,-.32],[.95,-.42]])+Math.sin(t*.25)*.03*st;
  this.raft.position.set(mix(N?0:1.75,0,st),mix(wy-.08,0,st),0);this.raft.rotation.set(tz*.35*f,ry,-tx*.35*f);
  /* 舒適：打開分層／耐用：透視 */
  const ex=kf(sp,[[.43,0],[.5,1],[.56,1],[.61,0]]),xr=kf(sp,[[.61,0],[.65,1],[.72,1],[.76,0]]);
  const gap=ex*.34;this.layers.forEach((g,i)=>{g.position.y=g.userData.base+gap*i+(i>=2?xr*.95:0)});
  const sOp=Math.min(1-sm(ex*4),1-sm(xr*3));this.shellM.forEach(m=>{m.opacity=sOp;m.depthWrite=sOp>.98});
  this.bed.children.forEach(o=>{if(o.isMesh&&o.material&&(Array.isArray(o.material)?o.material[0]:o.material).transparent)o.visible=sOp>.01});
  const hideDeco=Math.max(sm((sp-.2)/.04)*(1-sm((sp-.9)/.04)),0);this.pillow.material.opacity=this.blanket.material.opacity=1-hideDeco;this.pillow.visible=this.blanket.visible=hideDeco<.99;
  this.fx.spring.emissiveIntensity=xr*(.45+.2*Math.sin(t*3));this.fx.edge.emissiveIntensity=xr*(.9+.3*Math.sin(t*3+1.5));this.fx.mini.emissiveIntensity=0;
  /* 認證標章：從床墊飛出排成弧形 */
  const bk=kf(sp,[[.24,0],[.32,1],[.39,1],[.44,0]]),nb=this.badges.length;
  this.badges.forEach((s,i)=>{const k=sm(bk*1.6-i*.15),a=Math.PI*(.76-.52*i/Math.max(1,nb-1)),R=N?1.15:1.65,y0=N?1.05:1.05;
   s.position.set(mix(0,Math.cos(a)*R,k),mix(.25,y0+Math.sin(a)*(N?.75:.85),k)+Math.sin(t*1.5+i)*.04*k,mix(0,.45,k));const sc=(N?.6:.78)*k;s.scale.set(sc,sc,1);s.material.opacity=k;s.visible=k>.01});
  /* 全無毒：葉子升起 */
  const lk=kf(sp,[[.76,0],[.8,1],[.87,1],[.91,0]]);this.halo.material.opacity=lk*.8;
  this.leaves.forEach(s=>{const d=s.userData,u=(t*d.sp+d.o)%1,a=d.a+t*.25;s.position.set(Math.cos(a)*d.r*1.15,.1+u*2.6,Math.sin(a)*d.r*.9);s.material.opacity=lk*Math.sin(u*Math.PI);s.material.rotation=d.rot+t*.6;s.scale.setScalar(d.s*(.6+lk*.4));s.visible=lk>.01});
  /* 小鷗 */
  this.raft.updateMatrixWorld();const bedW=this.bedSpot.clone();this.raft.localToWorld(bedW);
  const floor=N?new THREE.Vector3(1.05,0,1.35):new THREE.Vector3(1.75,0,.8);
  let gp,gry,ph;const j1=(sp-JUMP1[0])/(JUMP1[1]-JUMP1[0]),j2=(sp-JUMP2[0])/(JUMP2[1]-JUMP2[0]);
  if(j1<0){gp=bedW;gry=ry+.35;ph='sleep'}
  else if(j1<1){const k=sm(j1);gp=bedW.clone().lerp(floor,k);gp.y+=Math.sin(Math.PI*clamp(j1))*1.1;gry=mix(ry+.35,N?-.4:-.45,k);ph='jump'}
  else if(j2<0){gp=floor;gry=N?-.4:-.45;ph='floor'}
  else if(j2<1){const k=sm(j2);gp=floor.clone().lerp(bedW,k);gp.y+=Math.sin(Math.PI*clamp(j2))*1.1;gry=mix(-.45,ry+.35,k);ph='jump'}
  else{gp=bedW;gry=ry+.35;ph='sleep'}
  this.gw.position.copy(gp);this.gw.rotation.y=gry;
  const P=this.pose;Object.assign(this.prevPose,P);let tgt;const wk=t-this.wake;
  if(ph==='sleep'&&wk<3.2)tgt={...expandPose(wk<1.6?{ex:'wow',arms:'up'}:{ex:'happy',arms:'out'}),flap:wk<1.4?1:0,y:Math.max(0,Math.sin(Math.min(wk,1)*Math.PI))*.35};
  else if(ph==='sleep')tgt={...expandPose({ex:'sleep',arms:'hug'}),flap:0,y:0};
  else if(ph==='jump')tgt={...expandPose({ex:'wow',arms:'up'}),flap:1,y:0};
  else{const c=sp<.41?{ex:'happy',arms:'raiseL'}:sp<.59?{ex:'smile',arms:'pointR',talk:1}:sp<.75?{ex:'smug',arms:'hips'}:{ex:'happy',arms:'out'};
   tgt={...expandPose({...{talk:0},...c}),flap:0,y:Math.max(0,Math.sin(t*2.2))*.04};}
  for(const k in tgt){if(typeof tgt[k]==='number')P[k]=k==='flap'||k==='y'?tgt[k]:mix(P[k]??0,tgt[k],.12)}
  if(ph!=='sleep'||wk>=3.2)P.talk=tgt.talk||0;
  P.hz=Math.sin(t*.7)*.05;P.hx=ph==='sleep'?.12+Math.sin(t*.5)*.03:.02;P.x=0;P.z=0;
  this.gull.set(P,t,this.prevPose);
  const zOn=ph==='sleep'&&wk>=3.2?1:0;this.zz.forEach(s=>{const u=((t*.28+s.userData.o)%1);this._v.set(.25+u*.45+Math.sin(u*6)*.06,1.35+u*.8,.1).applyAxisAngle(new THREE.Vector3(0,1,0),gry);s.position.copy(gp).add(this._v);
   const sc=.1+u*.16;s.scale.set(sc,sc,1);s.material.opacity=zOn*Math.sin(u*Math.PI)*.9;s.material.color.set(st>.5?'#7C8AA0':'#FFF7EA')});
  this.birds.forEach(b=>{const d=b.userData,ang=t*d.sp+d.ph;b.position.set(Math.cos(ang)*d.r-4,d.y+Math.sin(t*.6+d.ph)*.4,Math.sin(ang)*d.r-22);b.rotation.y=-ang;b.visible=st<.99;
   b.children.forEach(wg=>{wg.rotation.z=wg.userData.s*Math.sin(t*5+d.ph)*.5})});
  /* 鏡頭 */
  this.mouse.x=mix(this.mouse.x,this.mouse.tx,.04);this.mouse.y=mix(this.mouse.y,this.mouse.ty,.04);
  const hero=N?[0,2.2,10.5,0,.85,0]:[.5,2.1,8.4,.1,.85,0];
  const stu=kf(sp,[[.2,[0,1.55,6.6,0,.45,0]],[.27,[0,1.5,7.7,0,.9,0]],[.38,[0,1.5,7.7,0,.9,0]],[.46,[0,2.9,7.4,0,1.1,0]],[.57,[0,2.9,7.4,0,1.1,0]],[.64,[0,3.9,6.5,0,.45,0]],[.73,[0,3.9,6.5,0,.45,0]],[.8,[0,1.7,6.8,0,.75,0]],[.88,[0,1.7,6.8,0,.75,0]],[.95,[0,2.1,7.0,0,.55,0]]]);
  const c=hero.map((v,i)=>mix(v,stu[i],st));let d=N?1+st*.35:1;
  const px=c[3]+(c[0]-c[3])*d,py=c[4]+(c[1]-c[4])*d,pz=c[5]+(c[2]-c[5])*d;
  this.cam.position.set(px+this.mouse.x*.6,py-this.mouse.y*.3,pz);this.cam.lookAt(c[3]+this.mouse.x*.15,c[4],c[5]);
  const w=this.host.clientWidth,h=this.host.clientHeight;
  if(N)this.cam.setViewOffset(w,h,0,h*mix(.17,.24,st),w,h);else{const ox=st*kf(sp,[[.2,.13],[.9,.13],[.95,.17]]);this.cam.setViewOffset(w,h,-w*ox,0,w,h)}
  this.renderer.render(this.scene,this.cam);
  this.opt.onFrame&&this.opt.onFrame(this,{sp,st,ex})}
 destroy(){removeEventListener('pointermove',this._mm);this.ro.disconnect();this.io.disconnect();this.loop=()=>{};this.renderer.dispose();this.renderer.domElement.remove()}
}
SG3D.StoryScene=StoryScene;SG3D.STORY_CH=CH;
})();
