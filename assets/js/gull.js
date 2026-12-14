/* 鷗鷗睏 3D 角色系統 — 來源：鷗鷗睏動畫IP/engine（core.js + gull.js + characters.js），改角色請改原檔後重新複製 */
/* 鷗鷗睏・海鷗好眠日記 — 核心工具：數學、緩動、關鍵影格、材質、幾何、標牌
   所有動畫皆為「時間 t 的純函數」，同一個 t 永遠得到同一個畫面（可重算、可局部重輸出）。 */
'use strict';
const T=THREE,W=1080,H=1920,PI=Math.PI,TAU=PI*2,D2R=PI/180;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>cl((t-a)/(b-a));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const EASE={lin:x=>x,io:x=>x*x*(3-2*x),io2:x=>x<.5?16*x**5:1-(-2*x+2)**5/2,in:x=>x*x*x,out:x=>1-(1-x)**3,
 back:x=>{const c=1.70158;return 1+(c+1)*(x-1)**3+c*(x-1)**2},
 el:x=>x<=0?0:x>=1?1:2**(-9*x)*Math.sin((x*8-.75)*TAU/3)+1,
 bounce:x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375},
 step:x=>x<1?0:1};
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%1e6)/1e6}}
const vnoise=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return mix(hash(i+s*57.3),hash(i+1+s*57.3),u)*2-1};

/* ── 品牌色（單一來源；改這裡，全系列一起改）── */
const PAL={cream:'#FFF7EA',creamShade:'#F3E6D2',blue:'#1E84C4',sky:'#BFE1F2',skyDeep:'#8CC4E6',sea:'#7FB6D6',greyBlue:'#9DB4CB',
 slate:'#3D5A78',beige:'#EBDCC6',wood:'#D9B48A',woodDark:'#B88D62',yellow:'#F8D978',beak:'#F6C453',feet:'#F3A65C',
 coral:'#EE9C8A',coralSoft:'#F6C4B8',ink:'#3A3F4B',night:'#27365A',white:'#FFFFFF',leaf:'#9CC3A0',brown:'#A47B58'};

/* ── 關鍵影格：欄位各自成軌，沒寫的欄位沿用上一個值 ── */
/* 規則（pose-to-pose）：某欄位的變化只發生在「上一個影格 → 這個影格」之間；沒寫的欄位維持原值。
   需要跨越多個影格的長動作（例如一邊走路一邊換表情），把影格拆成多層：[[身體層…],[表情層…]]。 */
function compile(keys,expand,def){const tr={},layers=Array.isArray(keys[0])?keys:[keys];
 for(const L of layers){const E=L.map(k=>expand?expand(k):k);
  E.forEach((k,i)=>{for(const n in k){if(n==='t'||n==='e')continue;const a=(tr[n]??=[]);
    if(i>0){const pt=E[i-1].t,last=a[a.length-1];if(last){if(last.t<pt)a.push({t:pt,v:last.v,e:'io'})}else if(def&&n in def)a.push({t:pt,v:def[n],e:'io'})}
    a.push({t:k.t,v:k[n],e:k.e||'io'})}})}
 for(const n in tr)tr[n].sort((p,q)=>p.t-q.t);return tr}
function evalTracks(tr,t,out){
 for(const n in tr){const a=tr[n];let i=0;while(i<a.length-1&&t>=a[i+1].t)i++;
  if(t<=a[0].t||typeof a[i].v!=='number'){out[n]=a[t<=a[0].t?0:i].v;continue}
  if(i>=a.length-1){out[n]=a[i].v;continue}
  const p=a[i],q=a[i+1];out[n]=typeof q.v!=='number'?p.v:mix(p.v,q.v,EASE[q.e](seg(t,p.t,q.t)))}
 return out}

/* ── 材質（快取）── */
const _m={};
function mt(color,o={}){const k=color+JSON.stringify(o);if(_m[k])return _m[k];
 const plush=o.plush;const p={color,roughness:o.r??.82,metalness:o.m??0,transparent:o.op!==undefined,opacity:o.op??1,side:o.side??T.FrontSide,
  emissive:o.em||'#000',emissiveIntensity:o.ei??1,flatShading:!!o.flat};
 let m;if(plush){m=new T.MeshPhysicalMaterial({...p,sheen:.55,sheenRoughness:.55,sheenColor:new T.Color(o.sheen||'#fff')})}
 else m=new T.MeshStandardMaterial(p);
 if(o.map){m.map=o.map}if(o.dw===false)m.depthWrite=false;return _m[k]=m}
const basic=(color,o={})=>new T.MeshBasicMaterial({color,transparent:o.op!==undefined||!!o.map,opacity:o.op??1,map:o.map||null,side:o.side??T.FrontSide,depthWrite:o.dw??true,toneMapped:false,blending:o.add?T.AdditiveBlending:T.NormalBlending,fog:o.fog??true});

/* ── 幾何 ── */
function M(geo,mat,x=0,y=0,z=0,parent,sh=3){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=!!(sh&1);m.receiveShadow=!!(sh&2);if(parent)parent.add(m);return m}
const G=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g};
const _g={};
const sph=(r=1,ws=28,hs=20)=>_g['s'+r+ws+hs]??=new T.SphereGeometry(r,ws,hs);
const cyl=(r1,r2,h,s=24)=>new T.CylinderGeometry(r1,r2,h,s);
function weld(geo){geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal,map=new Map();
 for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4);let a=map.get(k);if(!a)map.set(k,a=[0,0,0,[]]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);a[3].push(i)}
 for(const a of map.values()){const l=Math.hypot(a[0],a[1],a[2])||1;for(const i of a[3])n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}n.needsUpdate=true;return geo}
/* 圓角方塊（細分方塊向內夾再往外推）；頂面網格夠密，可做凹陷 */
function rbox(w,h,d,r=.05,sx=8,sy=4,sz=8){r=Math.min(r,w/2,h/2,d/2);const g=new T.BoxGeometry(w,h,d,sx,sy,sz),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ix=cl(x,-w/2+r,w/2-r),iy=cl(y,-h/2+r,h/2-r),iz=cl(z,-d/2+r,d/2-r);
  const dx=x-ix,dy=y-iy,dz=z-iz,l=Math.hypot(dx,dy,dz);if(l>1e-6)p.setXYZ(i,ix+dx/l*r,iy+dy/l*r,iz+dz/l*r)}
 g.userData.base=p.array.slice();return weld(g)}
/* 對 rbox 頂面做凹陷／鼓起：dents=[{x,z,d(深度,正=下陷),r}] */
function dent(geo,dents,hTop){const p=geo.attributes.position,b=geo.userData.base;
 for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],z=b[i*3+2];let dy=0;const k=cl((y/hTop+1)/2*1.6-.6);
  if(k>0)for(const q of dents){const rr=((x-q.x)**2+(z-q.z)**2)/(q.r*q.r);if(rr<9)dy-=q.d*Math.exp(-rr*1.4)}
  p.setY(i,y+dy*k)}
 p.needsUpdate=true;weld(geo)}
function tube(pts,r=.02,seg=24,rs=8){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),seg,r,rs,false)}
function helix(R,h,turns,r=.03,seg=120){const pts=[];for(let i=0;i<=seg;i++){const a=i/seg*turns*TAU;pts.push(V(Math.cos(a)*R,i/seg*h,Math.sin(a)*R))}
 return new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,r,6,false)}

/* ── 貼圖／標牌 ── */
const FONT='"Noto Sans TC","PingFang TC",sans-serif';
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function rrect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
/* 文字牌：lines=[{s,size,weight,color,dy}]；回傳雙面平面 */
function sign(wm,hm,lines,o={}){const px=o.px||320,w=Math.round(wm*px),h=Math.round(hm*px);
 const t=tex(w,h,c=>{if(o.bg){c.fillStyle=o.bg;rrect(c,0,0,w,h,(o.rad??.08)*px);c.fill()}
  if(o.border){c.strokeStyle=o.border;c.lineWidth=(o.bw??.02)*px;rrect(c,c.lineWidth/2,c.lineWidth/2,w-c.lineWidth,h-c.lineWidth,(o.rad??.08)*px);c.stroke()}
  c.textAlign=o.align||'center';c.textBaseline='middle';
  for(const l of lines){c.font=`${l.weight||700} ${Math.round((l.size||.2)*px)}px ${FONT}`;c.fillStyle=l.color||PAL.ink;
   if(l.ls)c.letterSpacing=l.ls*px+'px';else c.letterSpacing='0px';
   c.fillText(l.s,o.align==='left'?(.08*px):w/2+(l.dx||0)*px,h/2+(l.dy||0)*px)}
  if(o.draw)o.draw(c,w,h,px)});
 const m=new T.Mesh(new T.PlaneGeometry(wm,hm),new T.MeshStandardMaterial({map:t,roughness:.9,transparent:!o.bg,side:T.DoubleSide,alphaTest:o.bg?.5:.02}));
 m.castShadow=!!o.bg;m.receiveShadow=true;return m}
/* 漸層天空球 */
function skyDome(top,mid,bot,o={}){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(top)},b:{value:new T.Color(mid)},c:{value:new T.Color(bot)},h:{value:o.h??.12}},
 vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 p;uniform vec3 a,b,c;uniform float h;void main(){float y=normalize(p).y;vec3 k=y>h?mix(b,a,smoothstep(h,.75,y)):mix(c,b,smoothstep(-.35,h,y));gl_FragColor=vec4(k,1.);}'});
 const s=new T.Mesh(new T.SphereGeometry(o.R||80,32,20),m);s.frustumCulled=false;s.renderOrder=-10;return s}
/* 柔和接地陰影（圓形漸層貼片）*/
let _blob;function blob(r=.4,op=.28){_blob??=tex(128,128,c=>{const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(40,50,80,1)');g.addColorStop(1,'rgba(40,50,80,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:_blob,transparent:true,opacity:op,depthWrite:false,toneMapped:false}));m.rotation.x=-PI/2;m.renderOrder=2;return m}
/* 標準燈組：半球光＋主光（陰影）＋補光 */
function lightRig(g,o={}){const hemi=new T.HemisphereLight(o.sky||'#dbeeff',o.ground||'#f2dcc0',o.hemi??1.5);g.add(hemi);
 const key=new T.DirectionalLight(o.key||'#fff3df',o.keyI??2.6);const kp=o.keyP||[3,6,4];key.position.set(...kp);key.castShadow=true;
 const s=key.shadow,R=o.shR||6;s.mapSize.set(2048,2048);s.camera.left=-R;s.camera.right=R;s.camera.top=R;s.camera.bottom=-R;s.camera.near=.5;s.camera.far=o.shFar||30;s.bias=-.0006;s.normalBias=.025;s.radius=3;
 g.add(key);g.add(key.target);if(o.keyT)key.target.position.set(...o.keyT);
 const fill=new T.DirectionalLight(o.fill||'#cfe4ff',o.fillI??.7);fill.position.set(...(o.fillP||[-4,3,2]));g.add(fill);
 return{hemi,key,fill,keyBase:V(...kp)}}

/* 海鷗角色工廠 — 所有居民共用同一副骨架與比例規則，只換 characters/characters.json 裡的參數與配件。
   面向 +Z；角色的左翅在 +X。身高（不含呆毛）約 1.18 單位。 */
'use strict';
const GULL={LEG:.13,C:.46,LAY_Y:-.13};
/* 表情預設（寫在關鍵影格的 ex:'happy'）*/
const EX={
 sleepy:{lid:.32,joy:0,eye:1,brow:0,browA:0},
 open:{lid:.06,joy:0,eye:1.04,brow:.2,browA:0},
 smile:{lid:.2,joy:0,eye:1,brow:.25,browA:-.1},
 happy:{lid:.2,joy:1,eye:1,brow:.45,browA:-.15},
 wow:{lid:0,joy:0,eye:1.22,brow:1.1,browA:-.1},
 sad:{lid:.42,joy:0,eye:1,brow:.25,browA:-.9},
 worry:{lid:.08,joy:0,eye:1.08,brow:.7,browA:-.8},
 angry:{lid:.3,joy:0,eye:1,brow:-.55,browA:.95},
 smug:{lid:.52,joy:0,eye:1,brow:.15,browA:.4},
 think:{lid:.22,joy:0,eye:1,brow:.7,browA:-.25},
 dead:{lid:.5,joy:0,eye:1,brow:-.35,browA:0},
 sleep:{lid:1,joy:0,eye:1,brow:-.15,browA:-.1}};
/* 翅膀預設（arms:'hold'）*/
const ARMS={
 down:{lwx:0,lwy:0,lwz:.12,rwx:0,rwy:0,rwz:.12},
 out:{lwx:0,lwz:1.25,rwx:0,rwz:1.25},
 up:{lwx:.1,lwz:2.55,rwx:.1,rwz:2.55},
 hold:{lwx:1.2,lwz:-.3,rwx:1.2,rwz:-.3},
 hug:{lwx:1.35,lwz:-.55,rwx:1.35,rwz:-.55},
 hips:{lwx:-.25,lwz:.55,rwx:-.25,rwz:.55},
 pointL:{lwx:1.45,lwz:.25},pointR:{rwx:1.45,rwz:.25},
 raiseL:{lwx:.2,lwz:2.3},raiseR:{rwx:.2,rwz:2.3},
 chin:{rwx:1.75,rwz:-.55},
 cover:{lwx:2.05,lwz:-.5,rwx:2.05,rwz:-.5},
 back:{lwx:-.6,lwz:.2,rwx:-.6,rwz:.2}};
const POSE0={x:0,y:0,z:0,ry:0,rx:0,rz:0,s:1,sq:0,hx:0,hy:0,hz:0,lid:.32,joy:0,eye:1,brow:0,browA:0,beak:0,blush:.55,
 lwx:0,lwy:0,lwz:.12,rwx:0,rwy:0,rwz:.12,gait:0,gf:10,talk:0,flap:0,shake:0,vis:1,breath:1,blink:1,tuftK:1,legs:1};
function expandPose(k){const o={};for(const n in k){if(n==='ex')Object.assign(o,EX[k.ex]);else if(n==='arms')Object.assign(o,ARMS[k.arms]);else if(n==='p'){o.x=k.p[0];o.y=k.p[1];o.z=k.p[2]}}
 for(const n in k)if(n!=='ex'&&n!=='arms'&&n!=='p')o[n]=k[n];return o}

function beakGeo(len=1){const g=new T.SphereGeometry(1,20,14),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=cl(z),tp=mix(1,.3,k*k*(3-2*k));x*=tp;y=y*tp-(z>0?.32*z*z:0);if(y<0)y*=.45;p.setXYZ(i,x,y,z*len)}
 g.computeVertexNormals();return g}
const dirYP=(yaw,pit)=>V(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));
const ZAX=V(0,0,1);

function makeGull(cfg={}){
 const o={body:PAL.cream,wing:PAL.greyBlue,tip:PAL.slate,beak:PAL.beak,feet:PAL.feet,brow:'#8E97A6',cheek:PAL.coral,scale:1,fat:1,head:1,tall:1,eyeR:.052,eyeYaw:23,
  browW:1,browH:1,tuft:'curl',acc:[],seed:1,...cfg};
 const bodyM=mt(o.body,{plush:1,r:.92}),wingM=mt(o.wing,{plush:1,r:.9}),tipM=mt(o.tip,{plush:1,r:.85}),beakM=mt(o.beak,{r:.45}),feetM=mt(o.feet,{r:.6}),
  eyeM=mt('#2B2226',{r:.12}),lineM=mt('#5A4A48',{r:.7}),browM=mt(o.brow,{plush:1}),hlM=basic('#ffffff');
 const {LEG,C}=GULL,R=.29*o.head,f=o.fat;
 const root=G(),sc=G(root),tilt=G(sc,0,C,0),sq=G(tilt,0,-C,0),bodyG=G(sq,0,LEG,0);
 const US=sph(1,40,28),us=sph(1,20,14);
 const body=M(US,bodyM,0,.33,0,bodyG);body.scale.set(.36*f,.36*o.tall,.33*f);
 /* 尾羽 */
 const tail=G(bodyG,0,.25,-.27*f);tail.rotation.x=.5;
 M(us,wingM,0,0,-.1,tail).scale.set(.12,.045,.16);M(us,tipM,0,.004,-.215,tail).scale.set(.095,.04,.07);
 /* 翅膀 */
 const wings=[],hands=[];
 for(const s of[1,-1]){const w=G(bodyG,s*.3*f,.5*o.tall,0);
  M(us,wingM,s*.035,-.2,-.01,w).scale.set(.065,.24,.15);M(us,tipM,s*.04,-.385,-.03,w).scale.set(.055,.105,.11);
  const h=new T.Object3D();h.position.set(s*.04,-.44,.02);w.add(h);wings.push(w);hands.push(h)}
 /* 腳 */
 const feet=[];
 for(const s of[1,-1]){const ft=G(sq,s*.115*f,0,.03);M(cyl(.021,.021,.17,10),feetM,0,.085,0,ft);
  M(us,feetM,0,.02,.05,ft).scale.set(.072,.022,.1);for(const tx of[-.045,0,.045])M(us,feetM,tx,.018,.125-Math.abs(tx)*.25,ft).scale.set(.027,.018,.042);feet.push(ft)}
 /* 頭 */
 const headG=G(bodyG,0,.53*o.tall,.02),hc=V(0,.2,.03);
 M(US,bodyM,hc.x,hc.y,hc.z,headG).scale.setScalar(R);
 const eyes=[];
 for(const s of[1,-1]){const d=dirYP(s*o.eyeYaw*D2R,6*D2R),e=G(headG);e.position.copy(hc).addScaledVector(d,R*.965);e.quaternion.setFromUnitVectors(ZAX,d);
  const er=o.eyeR*o.head;e.scale.set(er,er*1.22,er*.5);e.userData.er=er;
  const ball=M(us,eyeM,0,0,0,e,0);const h1=M(us,hlM,-.3,.4,.8,e,0);h1.scale.setScalar(.2);const h2=M(us,hlM,.3,-.28,.86,e,0);h2.scale.setScalar(.09);
  const lid=G(e);M(new T.SphereGeometry(1.12,20,10,0,TAU,0,PI/2),bodyM,0,0,0,lid,0);const rim=M(new T.TorusGeometry(1.12,.085,6,20,PI),lineM,0,0,0,lid,0);rim.rotation.x=PI/2;
  const mk=(rot,y)=>{const a=M(new T.TorusGeometry(.82,.17,8,18,PI*.78),lineM,0,y,.5,e,0);a.rotation.z=rot;a.visible=false;return a};
  const joy=mk(PI*.11,-.3),shut=mk(PI*1.11,.35);
  const ck=new T.Mesh(new T.CircleGeometry(.048*o.head,20),new T.MeshBasicMaterial({color:o.cheek,transparent:true,opacity:.5,depthWrite:false,toneMapped:false}));
  const cd=dirYP(s*42*D2R,-13*D2R);ck.position.copy(hc).addScaledVector(cd,R*1.004);ck.quaternion.setFromUnitVectors(ZAX,cd);ck.scale.set(1.2,.8,1);headG.add(ck);
  const bg=G(headG),brow=M(us,browM,0,0,0,bg,0);brow.scale.set(.05*o.browW*o.head,.014*o.browH*o.head,.014);
  eyes.push({s,e,ball,h1,h2,lid,joy,shut,ck,bg,brow})}
 /* 嘴 */
 const beakG=G(headG,hc.x,hc.y-.05,hc.z+R*.9);
 const up=M(beakGeo(),beakM,0,.01,.03,beakG,1);up.scale.set(.068,.06,.19);
 const jaw=G(beakG,0,-.008,0);const lo=M(us,beakM,0,-.012,.05,jaw,0);lo.scale.set(.047,.022,.118);
 for(const s of[1,-1])M(us,mt('#E2664F',{r:.5}),s*.03,-.014,.105,jaw,0).scale.set(.012,.012,.02);
 const mouth=M(us,mt('#8C3F3F',{r:.9}),0,-.004,.04,beakG,0);mouth.scale.set(.04,.012,.08);
 /* 呆毛（招牌特徵）*/
 const tuftG=G(headG,0,hc.y+R*.96,hc.z-.02);
 const strand=(pts,r)=>{M(tube(pts,r,20,8),bodyM,0,0,0,tuftG,1);const l=pts[pts.length-1];M(us,bodyM,l[0],l[1],l[2],tuftG,1).scale.setScalar(r)};
 if(o.tuft==='curl'){strand([[0,-.02,0],[0,.07,-.015],[.022,.135,.015],[.065,.155,.065],[.092,.115,.1],[.075,.07,.09]],.019);strand([[-.012,-.02,0],[-.03,.05,-.02],[-.065,.075,.0]],.015)}
 else if(o.tuft==='spike'){for(const[a,l]of[[-.5,.09],[0,.13],[.5,.09]]){const c=M(new T.ConeGeometry(.028,l,10),bodyM,Math.sin(a)*.04,l/2-.01,0,tuftG,1);c.rotation.z=-a*.8}}
 else if(o.tuft==='leaf'){const l=M(us,bodyM,0,.07,0,tuftG,1);l.scale.set(.03,.085,.055);l.rotation.x=-.4}
 else if(o.tuft==='puff'){M(us,bodyM,-.03,.035,0,tuftG,1).scale.setScalar(.05);M(us,bodyM,.035,.03,.01,tuftG,1).scale.setScalar(.042)}
 else if(o.tuft==='thin'){strand([[0,-.02,0],[.01,.06,-.02],[.0,.1,-.05]],.012);strand([[-.02,-.02,0],[-.04,.04,-.03]],.011)}
 /* 配件 */
 const acc={};
 for(const a of o.acc){
  if(a==='glasses'){const gm=mt('#9A7648',{r:.35,m:.4});for(const s of[1,-1]){const d=dirYP(s*o.eyeYaw*D2R,6*D2R),t=M(new T.TorusGeometry(o.eyeR*o.head*1.6,.0075,8,28),gm,0,0,0,headG,0);t.position.copy(hc).addScaledVector(d,R*1.055);t.quaternion.setFromUnitVectors(ZAX,d)}
   const br=M(cyl(.006,.006,.07,6),gm,0,hc.y+R*.1,hc.z+R*1.03,headG,0);br.rotation.z=PI/2}
  if(a==='stache')for(const s of[1,-1]){const m=M(us,mt('#F4F0E8',{plush:1}),s*.075,hc.y-.095,hc.z+R*.88,headG,0);m.scale.set(.07,.034,.04);m.rotation.z=-s*.45}
  if(a==='beard'){M(us,mt('#EDEAE3',{plush:1}),0,hc.y-.17,hc.z+R*.78,headG,0).scale.set(.085,.07,.05)}
  if(a==='apron'){const ap=M(new T.SphereGeometry(1.04,32,20,PI/2-1,2,PI*.36,PI*.5),mt('#C99A68',{r:.95,side:T.DoubleSide}),0,.33,0,bodyG,1);ap.scale.copy(body.scale);
   const st=M(new T.TorusGeometry(.215*f,.012,6,28),mt('#A97C50'),0,.56,.0,bodyG,0);st.rotation.x=PI/2+.25;const pk=M(rbox(.13,.09,.02,.01,2,2,1),mt('#B88753'),0,.25,.345*f,bodyG,0);pk.rotation.x=-.12}
  if(a==='visor'){const h=.165*o.head,rb=Math.sqrt(R*R-h*h)+.006,vg=G(headG,hc.x,hc.y+h,hc.z);vg.rotation.x=.26;const vm=mt('#4FA37A',{r:.5});
   const b=M(new T.TorusGeometry(rb,.02,8,36),vm,0,0,0,vg,1);b.rotation.x=PI/2;M(new T.CylinderGeometry(rb+.11,rb+.11,.012,32,1,false,-.62,1.24),mt('#63BE8E',{r:.4,op:.9}),0,-.005,0,vg,1)}
  if(a==='band'){const h=.13*o.head,rb=Math.sqrt(R*R-h*h)+.004,b=M(new T.TorusGeometry(rb,.03,8,36),mt(o.accColor||'#3E8E9C',{plush:1}),hc.x,hc.y+h,hc.z,headG,0);b.rotation.x=PI/2+.1;b.scale.z=.8}
  if(a==='scarf'){const sm=mt(o.accColor||PAL.coral,{plush:1}),s1=M(new T.TorusGeometry(.225*f,.05,10,32),sm,0,.585,.01,bodyG,1);s1.rotation.x=PI/2;s1.scale.set(1,.95,.8);
   const tl=M(rbox(.085,.2,.035,.016,2,3,1),sm,.12,.47,.27*f,bodyG,1);tl.rotation.set(-.25,0,-.2)}
  if(a==='bow'){const bm=mt(o.accColor||PAL.coral,{plush:1}),bg=G(headG,.15*o.head,hc.y+R*.86,hc.z+.06);bg.rotation.z=-.5;for(const s of[1,-1])M(us,bm,s*.045,0,0,bg,1).scale.set(.045,.032,.022);M(us,bm,0,0,.005,bg,1).scale.setScalar(.02)}
  if(a==='lashes')for(const ey of eyes)for(const k of[0,1]){const l=M(us,lineM,ey.s*(1.05+k*.12),.55-k*.5,.3,ey.e,0);l.scale.set(.42,.1,.2);l.rotation.z=ey.s*(.55-k*.5)}
 }
 const sh=blob(.42*f*o.scale,.3);sh.position.y=.012;root.add(sh);
 const api={root,cfg:o,headG,bodyG,tilt,hands,wings,feet,acc,sh,
  anchor(n){return n==='handL'?hands[0]:n==='handR'?hands[1]:n==='head'?tuftG:bodyG},
  set(P,t,Pp){Pp=Pp||P;
   root.visible=P.vis>.5;if(!root.visible)return;
   const jit=P.shake?Math.sin(t*61)*.012*P.shake:0;
   root.position.set(P.x+jit,P.y,P.z);root.rotation.y=P.ry;sc.scale.setScalar(o.scale*P.s);
   const g=P.gait,ph=t*P.gf+o.seed,sway=Math.sin(ph)*.075*g,bob=Math.abs(Math.sin(ph))*.028*g;
   tilt.rotation.set(P.rx,0,P.rz+sway);
   const br=P.breath*Math.sin(t*2.1+o.seed*1.7)*.012,s=P.sq+br,k=1/Math.sqrt(Math.max(.2,1+s));sq.scale.set(k,1+s,k);
   bodyG.position.y=LEG+bob;
   feet[0].position.y=Math.max(0,Math.sin(ph))*.07*g;feet[0].position.z=.03+Math.cos(ph)*.06*g;feet[0].rotation.x=-Math.max(0,Math.sin(ph))*.5*g;
   feet[1].position.y=Math.max(0,-Math.sin(ph))*.07*g;feet[1].position.z=.03-Math.cos(ph)*.06*g;feet[1].rotation.x=-Math.max(0,-Math.sin(ph))*.5*g;
   feet[0].visible=feet[1].visible=P.legs>.5;const tk=P.talk,tw=tk?tk*(.3+.7*Math.max(0,Math.sin(t*21+o.seed))*(.55+.45*Math.sin(t*7.3+o.seed*3))):0;
   headG.rotation.set(P.hx+tk*Math.sin(t*8.5)*.035,P.hy,P.hz-sway*.6+tk*Math.sin(t*5.1)*.03);
   let L=P.lid;if(P.blink>.5&&L<.8&&P.joy<.5){const b=(t+hash(o.seed)*3.7)%3.7;if(b<.15)L=Math.max(L,Math.sin(b/.15*PI))}
   for(const ey of eyes){const joy=P.joy>.5,shut=!joy&&L>.9;ey.joy.visible=joy;ey.shut.visible=shut;const op=!(joy||shut);ey.ball.visible=ey.h1.visible=ey.h2.visible=ey.lid.visible=op;
    const er=ey.e.userData.er*P.eye;ey.e.scale.set(er,er*1.22,er*.5);ey.lid.rotation.x=(-78+168*L)*D2R;
    ey.ck.material.opacity=.5*P.blush;
    const d=dirYP(ey.s*(o.eyeYaw+1)*D2R,(6+17+P.brow*5.5)*D2R);ey.bg.position.copy(hc).addScaledVector(d,R*1.0);ey.bg.quaternion.setFromUnitVectors(ZAX,d);ey.brow.rotation.z=ey.s*P.browA*.55}
   jaw.rotation.x=Math.max(P.beak,tw*.75)*.6;mouth.visible=Math.max(P.beak,tw)>.05;
   const fl=P.flap?Math.sin(t*26)*.5*P.flap+.5*P.flap:0;
   wings[0].rotation.set(-P.lwx,P.lwy,P.lwz+fl+sway*.5);wings[1].rotation.set(-P.rwx,-P.rwy,-(P.rwz+fl)+sway*.5);
   tuftG.rotation.z=cl(((P.hz-Pp.hz)*3+(P.x-Pp.x)*-2.5+(P.rz-Pp.rz)*2)*P.tuftK,-1,1)+Math.sin(t*1.9+o.seed)*.04;
   tuftG.rotation.x=cl(((P.hx-Pp.hx)*-3+(P.y-Pp.y)*-3+(P.z-Pp.z)*-2)*P.tuftK,-1,1)+Math.sin(t*1.3+o.seed)*.03;
   sh.visible=Math.abs(P.rx)<.6&&P.y<.6&&P.shadow!==0;sh.position.y=.012-P.y;sh.material.opacity=.3*cl(1-P.y*1.6)}};
 return api}

/* 中央角色設定檔 — 全系列唯一來源。改這裡 = 全部集數一起改。
   不可變更的設計細節請見 brand/IP_BIBLE.md「角色鎖定規格」。 */
const CHARS={
 /* 主角 小鷗 Gully：奶油白、灰藍翅、海軍藍翅尖、睡醒翹起的捲捲呆毛、半垂的睏睏眼 */
 gully:{name:'小鷗',en:'Gully',seed:1,tuft:'curl'},
 /* 鷗師傅：工坊老師傅。圓框眼鏡、白鬍子、帆布圍裙、濃白眉 */
 master:{name:'鷗師傅',en:'Master Ou',seed:2,scale:1.1,fat:1.06,wing:'#8798AD',tip:'#34495F',brow:'#F1EDE4',browW:1.5,browH:1.9,tuft:'thin',acc:['glasses','stache','apron']},
 /* 小省鷗：愛省錢。綠色會計帽簷、精明的小眉毛 */
 saver:{name:'小省鷗',en:'Penny',seed:3,scale:.97,fat:.95,wing:'#A3B3BF',brow:'#6F7785',browW:.9,tuft:'spike',acc:['visor']},
 saverOld:{name:'十年後的小省鷗',en:'Future Penny',seed:4,scale:.97,fat:.98,wing:'#A9B4BC',tip:'#5B6877',brow:'#ECE8DF',browW:1.4,browH:1.8,tuft:'spike',acc:['visor','beard','glasses']},
 /* 小棉：溫柔、愛柔軟。珊瑚色圍巾與蝴蝶結、睫毛 */
 cotton:{name:'小棉',en:'Cotton',seed:5,scale:.95,wing:'#B6C5D8',tip:'#5F7892',tuft:'puff',acc:['scarf','bow','lashes']},
 /* 阿硬：直率、愛運動。運動頭帶、粗眉 */
 firm:{name:'阿硬',en:'Hardy',seed:6,scale:1.04,fat:1.08,wing:'#8194A8',tip:'#2F4257',brow:'#4E5868',browW:1.25,browH:1.6,tuft:'spike',acc:['band']},
 /* ── 主角造型提案（僅供設定圖比較；A 為定案）── */
 optA:{seed:1,tuft:'curl'},
 optB:{seed:1,tuft:'spike',fat:.9,head:.93,tall:1.12,eyeR:.046,wing:'#A9BDD0'},
 optC:{seed:1,tuft:'leaf',fat:1.13,head:1.1,scale:.92,eyeR:.058,eyeYaw:26,wing:'#B4C4D4',tip:'#5B7692'}};
