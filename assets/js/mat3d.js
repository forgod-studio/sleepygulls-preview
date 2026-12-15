/* 鷗鷗睏官網 — 首頁開場即時 3D 床墊（原型）
   捲動直接驅動：轉到正面 → 靠近看標章 → 一層一層拆開。
   標章用真實標章素材畫成貼圖，遠近都清楚。依賴：three.min.js */
(function(){
'use strict';
const T=THREE;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=x=>{x=clamp(x);return x*x*(3-2*x)};
const low=()=>(navigator.hardwareConcurrency||4)<4;

/* ── 尺寸（公尺）── */
const W=1.88,D=1.52,R=.07;
const BAND_H=.052,BAND_B=.0245,BASE=.012,NB=4;
const HB=BASE+NB*BAND_H;            /* 針織側帶頂 */
const QH=.075,QB=.024;               /* 鋪棉頂 */
const LABEL_X=-W/2+.34;

function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c,o={}){const t=new T.CanvasTexture(c);if(o.srgb!==false)t.colorSpace=T.SRGBColorSpace;t.anisotropy=o.an||8;
 if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(o.rep[0],o.rep[1])}return t}
/* 高度場 → 法線貼圖（可無縫）*/
function normalTex(hf,w,h,str,rep){const c=cv(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const l=hf[j*w+(i-1+w)%w],r=hf[j*w+(i+1)%w],u=hf[((j-1+h)%h)*w+i],dn=hf[((j+1)%h)*w+i];
  const nx=(l-r)*str,ny=(dn-u)*str,k=1/Math.hypot(nx,ny,1),o=(j*w+i)*4;d[o]=(nx*k*.5+.5)*255;d[o+1]=(ny*k*.5+.5)*255;d[o+2]=(k*.5+.5)*255;d[o+3]=255}
 x.putImageData(im,0,0);return tex(c,{srgb:false,rep})}
function colorTex(hf,w,h,fn,rep){const c=cv(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 for(let i=0;i<w*h;i++){const v=fn(hf[i],i);d[i*4]=v[0];d[i*4+1]=v[1];d[i*4+2]=v[2];d[i*4+3]=255}x.putImageData(im,0,0);return tex(c,{rep})}
/* 可無縫雜訊 */
function noise(w,h,cell){const gw=w/cell|0,gh=h/cell|0,g=new Float32Array(gw*gh).map(()=>Math.random()),o=new Float32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const fx=i/cell,fy=j/cell,x0=fx|0,y0=fy|0,tx=ss(fx-x0),ty=ss(fy-y0),
  a=g[(y0%gh)*gw+x0%gw],b=g[(y0%gh)*gw+(x0+1)%gw],c=g[((y0+1)%gh)*gw+x0%gw],e=g[((y0+1)%gh)*gw+(x0+1)%gw];o[j*w+i]=lerp(lerp(a,b,tx),lerp(c,e,tx),ty)}return o}

/* ── 布料貼圖 ── */
function quiltMaps(){const N=512,hf=new Float32Array(N*N),n1=noise(N,N,4),n2=noise(N,N,32);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=(i+j)/256,b=(i-j+N)/256,fa=a-Math.floor(a),fb=b-Math.floor(b);
  let h=Math.pow(Math.sin(Math.PI*fa)*Math.sin(Math.PI*fb),.42);
  const ln=Math.min(fa,1-fa,fb,1-fb)*256;if(ln<3.2){const along=(fa<.02||fa>.98)?b:a;if(((along*256/7)|0)%2===0)h-=.08*(1-ln/3.2)}
  hf[j*N+i]=h*.9+n1[j*N+i]*.06+n2[j*N+i]*.04}
 return{map:colorTex(hf,N,N,v=>{const k=.74+.26*Math.min(1,v*1.2);return[k*238,k*238,k*234]},[4,4]),normal:normalTex(hf,N,N,7,[4,4])}}
function knitMaps(){const N=256,hf=new Float32Array(N*N),n1=noise(N,N,4),n2=noise(N,N,16),n3=noise(N,N,64),fl=new Float32Array(N*N),P=32,Q=12.8;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const tri=Math.abs(i%P-P/2),t=(j+tri*1.15)/Q,rib=Math.pow(.5+.5*Math.sin(2*Math.PI*t),1.3),o=j*N+i;
  hf[o]=rib*.62+n1[o]*.22+n2[o]*.16;fl[o]=n1[o]*.3+n2[o]*.4+n3[o]*.3}
 return{map:colorTex(hf,N,N,(v,i)=>{const k=.085+.4*v*(.35+1.0*fl[i]);return[k*252,k*252,k*256]},[7.7,7.7]),normal:normalTex(hf,N,N,1.5,[7.7,7.7])}}
function smoothFabric(){const N=256,n=noise(N,N,8),hf=n.map(v=>v*.5);return normalTex(hf,N,N,1.2,[10,10])}
/* 真的鼓起來的菱格鋪棉頂面 */
function quiltGeo(seg){const w=W-2*QB,d=D-2*QB,r=R-QB,nz=Math.round(seg*d/w),g=new T.PlaneGeometry(w,d,seg,nz);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,uv=g.attributes.uv,col=new Float32Array(p.count*3),CX=.198,CZ=.217,ix=w/2-r,iz=d/2-r;
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),e;const ax=Math.abs(x),az=Math.abs(z);
  if(ax>ix&&az>iz){const dx=ax-ix,dz=az-iz,l=Math.hypot(dx,dz);if(l>r){x=Math.sign(x)*(ix+dx/l*r);z=Math.sign(z)*(iz+dz/l*r)}e=r-Math.min(l,r)}else e=Math.min(w/2-ax,d/2-az);
  const a=x/CX+z/CZ+.5,b=x/CX-z/CZ+.5,fa=a-Math.floor(a),fb=b-Math.floor(b),puff=Math.pow(Math.sin(Math.PI*fa)*Math.sin(Math.PI*fb),.5),ed=ss(e/.06);
  p.setXYZ(i,x,.021*puff*ed,z);uv.setXY(i,x,z);const k=lerp(1,.58+.42*Math.min(1,puff*1.7),ed);col[i*3]=col[i*3+1]=col[i*3+2]=k}
 g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g}
function goldText(){const c=cv(1024,128),x=c.getContext('2d'),g=x.createLinearGradient(0,20,0,108);g.addColorStop(0,'#F3DFA6');g.addColorStop(.5,'#D6B26E');g.addColorStop(1,'#B58F47');
 x.fillStyle=g;x.font='500 92px "Cormorant Garamond","Times New Roman",Georgia,serif';x.textBaseline='middle';const str='OCEAN STAR';let tw=0;const sp=14;for(const ch of str)tw+=x.measureText(ch).width+sp;
 let px=(1024-tw+sp)/2;for(const ch of str){x.fillText(ch,px,68);px+=x.measureText(ch).width+sp}return tex(c,{an:16})}
function latexMaps(){const N=256,hf=new Float32Array(N*N).fill(1);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i%32)-16,y=(j%32)-16,ox=((i/32|0)+(j/32|0))%2?0:0,r=Math.hypot(x,y);if(r<4.5)hf[j*N+i]=Math.max(0,r/4.5)*.6}
 return{normal:normalTex(hf,N,N,3,[22,22])}}
function gridMap(){const c=cv(128,128),x=c.getContext('2d');x.fillStyle='#59606d';x.fillRect(0,0,128,128);x.strokeStyle='#818a99';x.lineWidth=5;
 for(let k=0;k<=128;k+=32){x.beginPath();x.moveTo(k,0);x.lineTo(k,128);x.stroke();x.beginPath();x.moveTo(0,k);x.lineTo(128,k);x.stroke()}return tex(c,{rep:[30,30]})}
function pocketMap(){const c=cv(64,256),x=c.getContext('2d');x.fillStyle='#F1F0EB';x.fillRect(0,0,64,256);x.strokeStyle='rgba(150,150,145,.55)';x.lineWidth=4;
 for(const y of[40,128,216]){x.beginPath();x.moveTo(0,y);x.lineTo(64,y);x.stroke()}return tex(c)}

/* ── 標章：用真實素材重畫（白帶＋藍綠帶）── */
const LW=1200,LH=1320;
function img(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
function labelTex(base){const c=cv(LW,LH),x=c.getContext('2d'),t=tex(c,{an:16});
 const half=LW*.5,pad=26;
 const draw=(ims)=>{x.clearRect(0,0,LW,LH);
  /* 白帶 */
  x.fillStyle='#F8F6EF';x.fillRect(0,0,half,LH);
  /* 十年徽章 */
  const cx=half/2,cy=200,R0=150;x.fillStyle='#5E9A56';x.beginPath();
  for(let k=0;k<=360;k++){const a=k/360*Math.PI*2,r=R0*(.8+.2*Math.pow(Math.abs(Math.cos(2*a)),8))+R0*.05*Math.pow(Math.abs(Math.cos(4*a+Math.PI/4)),12);x.lineTo(cx+Math.sin(a)*r,cy-Math.cos(a)*r)}x.fill();
  x.strokeStyle='#F8F6EF';x.lineWidth=7;x.beginPath();x.arc(cx,cy,R0*.62,0,7);x.stroke();
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='800 120px "Helvetica Neue",Arial,sans-serif';x.fillText('10',cx,cy-18);
  x.font='700 40px "Helvetica Neue",Arial,sans-serif';x.fillText('YEAR',cx,cy+62);
  x.fillStyle='#4E8A49';x.font='600 46px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';x.fillText('10年全床保固',cx,390);
  const put=(im,y,w)=>{if(!im)return;const h=w*im.naturalHeight/im.naturalWidth;x.save();x.globalCompositeOperation='multiply';x.drawImage(im,cx-w/2,y,w,h);x.restore();return h};
  put(ims[0],455,300);put(ims[1],790,320);put(ims[2],1075,360);
  /* 藍綠帶 */
  const g=x.createLinearGradient(half,0,LW,0);g.addColorStop(0,'#0B6483');g.addColorStop(.5,'#0F7191');g.addColorStop(1,'#0C6786');x.fillStyle=g;x.fillRect(half,0,half,LH);
  if(ims[3]){const w=half*.86,h=w*ims[3].naturalHeight/ims[3].naturalWidth;x.save();x.drawImage(ims[3],half+(half-w)/2,(LH-h)/2-10,w,h);x.restore()}
  /* 布紋與縫線 */
  x.globalAlpha=.06;for(let y=0;y<LH;y+=3){x.fillStyle=y%6?'#000':'#fff';x.fillRect(0,y,LW,1)}x.globalAlpha=1;
  x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=3;x.strokeRect(1.5,1.5,LW-3,LH-3);x.beginPath();x.moveTo(half,0);x.lineTo(half,LH);x.stroke();
  t.needsUpdate=true};
 draw([]);
 Promise.all(['c-reach.webp','c-greenfirst.webp','c-tencel.webp','label-logo.png'].map(f=>img(base+f))).then(draw);
 return t}

/* ── 幾何 ── */
function rrShape(w,d,r){const s=new T.Shape(),x0=-w/2,z0=-d/2,x1=w/2,z1=d/2;r=Math.max(.002,Math.min(r,w/2,d/2));
 s.moveTo(x0+r,z0);s.lineTo(x1-r,z0);s.quadraticCurveTo(x1,z0,x1,z0+r);s.lineTo(x1,z1-r);s.quadraticCurveTo(x1,z1,x1-r,z1);s.lineTo(x0+r,z1);s.quadraticCurveTo(x0,z1,x0,z1-r);s.lineTo(x0,z0+r);s.quadraticCurveTo(x0,z0,x0+r,z0);return s}
function slab(w,d,h,r,b,seg=8){const g=new T.ExtrudeGeometry(rrShape(w-2*b,d-2*b,r-b),{depth:Math.max(.0005,h-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:seg,curveSegments:12,steps:1});
 g.rotateX(-Math.PI/2);g.translate(0,b,0);g.computeVertexNormals();return g}
function piping(w,d,r,y,inset,rad){const pts=rrShape(w-2*inset,d-2*inset,r-inset).getSpacedPoints(260).map(p=>new T.Vector3(p.x,y,-p.y));pts.pop();
 return new T.TubeGeometry(new T.CatmullRomCurve3(pts,true,'centripetal'),520,rad,8,true)}
/* 側帶凸起輪廓：高度 y 處的內縮量 */
function bandInset(y){const k=clamp((y-BASE)/BAND_H,0,NB-1e-4),yy=(k-Math.floor(k))*BAND_H,m=Math.min(yy,BAND_H-yy);if(m>=BAND_B)return 0;const t=1-m/BAND_B;return BAND_B*(1-Math.sqrt(Math.max(0,1-t*t)))}

/* ── 一整張床墊（主體與倒影各一份）── */
function buildMattress(M,mirror){
 const g=new T.Group(),L=[];
 /* 內層（拆開時出現），由下而上 */
 const layer=(obj,y0,h)=>{const o=new T.Group();o.add(obj);o.userData={y0,h};g.add(o);L.push(o);return o};
 const bottom=new T.Mesh(slab(W-.03,D-.03,.012,R,.004,3),M.grid);
 const coilsG=new T.Group();{
  const H5=HB-BASE-.03-.025-.031-.002, ring=.08;
  const lat=new T.LatheGeometry([[.001,0],[.028,0],[.033,H5*.2],[.034,H5*.5],[.033,H5*.8],[.028,H5],[.001,H5]].map(p=>new T.Vector2(p[0],p[1])),14);
  const nx=Math.floor((W-.06-2*ring)/.07),nz=Math.floor((D-.06-2*ring)/.07),im=new T.InstancedMesh(lat,M.pocket,nx*nz),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();let k=0;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){e.set(0,Math.random()*6,0);q.setFromEuler(e);m4.compose(new T.Vector3(-(nx-1)*.035+i*.07,0,-(nz-1)*.035+j*.07),q,new T.Vector3(1,1,1));im.setMatrixAt(k++,m4)}
  im.castShadow=true;coilsG.add(im);
  const fr=new T.Shape();const o=rrShape(W-.06,D-.06,R),hole=rrShape(W-.06-2*ring,D-.06-2*ring,.02);fr.curves=o.curves;fr.holes=[hole];
  const fg=new T.ExtrudeGeometry(fr,{depth:H5,bevelEnabled:false,curveSegments:12});fg.rotateX(-Math.PI/2);
  const frame=new T.Mesh(fg,M.edge);frame.castShadow=true;coilsG.add(frame);coilsG.userData.h=H5}
 const miniG=new T.Group();{
  const H4=.03,lat=new T.LatheGeometry([[.001,0],[.015,0],[.018,H4*.5],[.015,H4],[.001,H4]].map(p=>new T.Vector2(p[0],p[1])),10);
  const nx=Math.floor((W-.06)/.04),nz=Math.floor((D-.06)/.04),im=new T.InstancedMesh(lat,M.pocket,nx*nz),m4=new T.Matrix4();let k=0;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){m4.makeTranslation(-(nx-1)*.02+i*.04,0,-(nz-1)*.02+j*.04);im.setMatrixAt(k++,m4)}im.castShadow=true;miniG.add(im)}
 const memory=new T.Mesh(slab(W-.04,D-.04,.025,R,.006,3),M.memory);
 const latex=new T.Mesh(slab(W-.04,D-.04,.031,R,.008,3),M.latex);
 [bottom,memory,latex].forEach(o=>{o.castShadow=o.receiveShadow=true});
 let y=0;const add=(o,h)=>{const l=layer(o,y,h);o.position.y=0;l.position.y=y;y+=h;return l};
 add(bottom,BASE);add(coilsG,coilsG.userData.h);add(miniG,.03);add(memory,.025);add(latex,.031);
 /* 鋪棉頂（第一層）*/
 const top=new T.Group();const q=new T.Mesh(slab(W,D,QH,R,QB,10),[M.border,M.border]);q.castShadow=q.receiveShadow=true;top.add(q);
 if(!mirror){const qt=new T.Mesh(quiltGeo(low()?200:320),M.quilt);qt.position.y=QH+.0004;qt.castShadow=qt.receiveShadow=true;top.add(qt)}
 top.add(new T.Mesh(piping(W,D,R,QH-.008,.011,.0055),M.pipe));top.add(new T.Mesh(piping(W,D,R,.006,.009,.0055),M.pipe));
 const lt=layer(top,HB,QH);
 /* 外殼：針織側帶＋滾邊＋標章 */
 const shell=new T.Group();
 for(let i=0;i<NB;i++){const b=new T.Mesh(slab(W,D,BAND_H,R,BAND_B,9),[M.knitCap,M.knit]);b.position.y=BASE+i*BAND_H;b.castShadow=b.receiveShadow=true;shell.add(b)}
 for(let i=0;i<=NB;i++)shell.add(new T.Mesh(piping(W,D,R,BASE+i*BAND_H,BAND_B*.72,.0048),M.pipe));
 const base=new T.Mesh(slab(W-.01,D-.01,BASE+.004,R,.004,2),M.pipe);shell.add(base);
 /* 標章：沿著側帶起伏縫上 */
 /* 標章拉直、平貼，像舊版影片一樣橫跨下面三條側帶 */
 const lh=3*BAND_H-.004,lw=lh*LW/LH,lg=new T.PlaneGeometry(lw,lh);lg.translate(0,BASE+.002+lh/2,D/2+.0045);
 const label=new T.Mesh(lg,M.label);label.position.x=LABEL_X;label.castShadow=true;shell.add(label);
 const nm=new T.Mesh(new T.PlaneGeometry(.5,.0625),M.gold);nm.position.set(.42,BASE+1.5*BAND_H,D/2+.004);shell.add(nm);
 g.add(shell);
 return{g,L,shell,top:lt,label}}

/* ── 攝影棚環境光（給布料反光）── */
function studioEnv(R){const s=new T.Scene();s.add(new T.Mesh(new T.BoxGeometry(20,10,20),new T.MeshBasicMaterial({color:'#0c1c40',side:T.BackSide})));
 const box=(w,h,pos,rot,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(...pos);m.rotation.set(...rot);s.add(m)};
 box(6,4,[0,4.9,0],[Math.PI/2,0,0],new T.Color(3.2,3.1,3));      /* 頂燈 */
 box(1.4,5,[-6,2,2],[0,Math.PI/2,0],new T.Color(2.2,2.1,2));     /* 左長條 */
 box(1.2,4,[6,1.6,-3],[0,-Math.PI/2,0],new T.Color(.9,1.4,2.6)); /* 右後冷光 */
 box(5,2,[0,1.5,9.9],[0,Math.PI,0],new T.Color(1.2,1.2,1.25));       /* 前方補光 */
 const pm=new T.PMREMGenerator(R),rt=pm.fromScene(s,.035);pm.dispose();return rt.texture}

/* ── 鏡頭關鍵格（p = 0 海上 … 3 拆開）── */
const KEY=[
 {pos:[3.0,1.9,5.0],tgt:[0,.2,0],yaw:-.8,ex:0},
 {pos:[2.2,1.5,3.8],tgt:[.05,.1,0],yaw:.06,ex:0},
 {pos:[LABEL_X+.4,.27,D/2+.8],tgt:[LABEL_X+.06,.12,D/2],yaw:0,ex:0},
 {pos:[2.6,2.6,4.1],tgt:[0,.46,0],yaw:-.12,ex:1}];
const V3=a=>new T.Vector3(a[0],a[1],a[2]);

class Mattress3D{
 constructor(host,sec,opt={}){
  this.host=host;this.sec=sec;this.opt=opt;this.p=0;this.pp=-1;this.t=0;this.mx=0;this.my=0;this.tmx=0;this.tmy=0;this.vis=true;this.dead=false;
  const Rn=this.R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  Rn.setPixelRatio(Math.min(devicePixelRatio,low()?1.25:2));Rn.outputColorSpace=T.SRGBColorSpace;Rn.toneMapping=T.ACESFilmicToneMapping;Rn.toneMappingExposure=1.02;
  Rn.shadowMap.enabled=true;Rn.shadowMap.type=T.PCFSoftShadowMap;Rn.setClearColor(0,0);host.appendChild(Rn.domElement);
  const S=this.S=new T.Scene();S.environment=studioEnv(Rn);
  this.cam=new T.PerspectiveCamera(30,1,.05,60);
  /* 材質 */
  const k=knitMaps(),sf=smoothFabric(),lx=latexMaps(),env=.6;
  const M=this.M={
   quilt:new T.MeshPhysicalMaterial({color:'#FAFAF8',vertexColors:true,normalMap:sf,normalScale:new T.Vector2(.3,.3),roughness:.93,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color('#ffffff'),envMapIntensity:env}),
   gold:new T.MeshStandardMaterial({map:goldText(),transparent:true,metalness:.55,roughness:.38,emissive:new T.Color('#D6B26E'),emissiveIntensity:.25,envMapIntensity:1.2}),
   border:new T.MeshPhysicalMaterial({color:'#F6F6F4',normalMap:sf,normalScale:new T.Vector2(.2,.2),roughness:.9,sheen:.6,sheenRoughness:.5,sheenColor:new T.Color('#fff'),envMapIntensity:env}),
   knit:new T.MeshPhysicalMaterial({map:k.map,normalMap:k.normal,normalScale:new T.Vector2(1,1),roughness:.95,sheen:.5,sheenRoughness:.7,sheenColor:new T.Color('#9a9ca4'),envMapIntensity:.45}),
   knitCap:new T.MeshStandardMaterial({color:'#2a2e35',roughness:.95}),
   pipe:new T.MeshStandardMaterial({color:'#08090b',roughness:.62,envMapIntensity:.6}),
   label:new T.MeshPhysicalMaterial({map:null,emissive:new T.Color('#ffffff'),emissiveIntensity:.22,roughness:.55,sheen:.35,sheenColor:new T.Color('#fff'),envMapIntensity:.5}),
   grid:new T.MeshStandardMaterial({map:gridMap(),roughness:.95}),
   pocket:new T.MeshPhysicalMaterial({map:pocketMap(),roughness:.85,sheen:.6,sheenColor:new T.Color('#fff'),envMapIntensity:env}),
   edge:new T.MeshStandardMaterial({color:'#D9D3C4',roughness:.95,envMapIntensity:env}),
   memory:new T.MeshPhysicalMaterial({color:'#C9D9E3',roughness:.92,sheen:.4,sheenColor:new T.Color('#fff'),envMapIntensity:env}),
   latex:new T.MeshPhysicalMaterial({color:'#F2E9CF',normalMap:lx.normal,roughness:.88,envMapIntensity:env})};
  {const lt=labelTex(opt.base||'img/');M.label.map=lt;M.label.emissiveMap=lt;M.label.needsUpdate=true}
  this.fade=[M.knit,M.knitCap,M.label];
  /* 主體＋倒影 */
  this.root=new T.Group();S.add(this.root);
  this.A=buildMattress(M);this.root.add(this.A.g);
  this.B=buildMattress(M,true);this.B.g.scale.y=-1;this.root.add(this.B.g);this.B.g.traverse(o=>{o.castShadow=false});
  /* 地板（半透明，透出倒影）＋接觸陰影 */
  const fl=cv(256,256),fx=fl.getContext('2d'),gr=fx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#bbb');gr.addColorStop(1,'#000');fx.fillStyle=gr;fx.fillRect(0,0,256,256);
  this.floor=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshStandardMaterial({color:'#0a1b40',roughness:.4,transparent:true,opacity:.93,alphaMap:tex(fl,{srgb:false}),depthWrite:false}));
  this.floor.rotation.x=-Math.PI/2;this.floor.receiveShadow=true;this.floor.renderOrder=1;S.add(this.floor);
  const sh=cv(128,128),sx=sh.getContext('2d'),sg=sx.createRadialGradient(64,64,10,64,64,64);sg.addColorStop(0,'rgba(0,0,0,.9)');sg.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=sg;sx.fillRect(0,0,128,128);
  this.cs=new T.Mesh(new T.PlaneGeometry(W+.7,D+.7),new T.MeshBasicMaterial({map:tex(sh),transparent:true,depthWrite:false,opacity:.75}));this.cs.rotation.x=-Math.PI/2;this.cs.position.y=.002;this.cs.renderOrder=2;S.add(this.cs);
  /* 燈 */
  S.add(new T.HemisphereLight('#e6ecff','#1a2238',.45));
  const key=this.key=new T.DirectionalLight('#FFFFFF',2.3);key.position.set(-3.6,3.1,2.4);key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:.5,far:14});key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=12;S.add(key);
  const rim=new T.DirectionalLight('#9FC0FF',1.3);rim.position.set(3,2.2,-4);S.add(rim);
  const fill=new T.DirectionalLight('#ffffff',.7);fill.position.set(3,1,5);S.add(fill);
  /* 層號（金色點）*/
  this.dots=[...Array(6)].map((_,i)=>{const d=document.createElement('i');d.textContent=i+1;host.appendChild(d);return d});
  this._mm=e=>{this.tmx=e.clientX/innerWidth*2-1;this.tmy=e.clientY/innerHeight*2-1};addEventListener('pointermove',this._mm,{passive:true});
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(host);this.resize();
  this.io=new IntersectionObserver(es=>{this.vis=es[0].isIntersecting},{threshold:0});this.io.observe(sec);
  this.clock=new T.Clock();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
 }
 resize(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.w=w;this.h=h;this.R.setSize(w,h,false);this.cam.aspect=w/h;this.narrow=w<=900;
  this.cam.fov=this.narrow?Math.min(52,30*1.6/(w/h)):30;
  if(this.narrow)this.cam.setViewOffset(w,h,0,h*.2,w,h);else this.cam.setViewOffset(w,h,-w*.19,0,w,h);this.cam.updateProjectionMatrix()}
 progress(){const r=this.sec.getBoundingClientRect(),span=r.height-innerHeight;return clamp(-r.top/span)*3}
 pose(p){const i=Math.min(2,Math.floor(p)),f=p-i,a=KEY[i],b=KEY[i+1],e=f;
  return{pos:V3(a.pos).lerp(V3(b.pos),e),tgt:V3(a.tgt).lerp(V3(b.tgt),e),yaw:lerp(a.yaw,b.yaw,e),ex:lerp(a.ex,b.ex,ss(e))}}
 apply(P,ex){
  for(const S of[this.A,this.B]){
   S.L.forEach((l,i)=>{l.position.y=l.userData.y0+ex*i*.17;l.visible=i===5||ex>.004});
   const sv=1-ss(ex*2.4);S.shell.visible=sv>.01;S.shell.scale.set(1+.05*(1-sv),1,1+.05*(1-sv));
   S.shell.position.y=-.02*(1-sv)}
  const sv=1-ss(ex*2.4);this.fade.forEach(m=>{const tr=sv<.999;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.opacity=sv;m.depthWrite=sv>.6});
  this.M.gold.opacity=sv;this.cs.material.opacity=.75*(1-ex*.55);this.cs.scale.setScalar(1+ex*.25)}
 loop(){if(this.dead)return;requestAnimationFrame(this.loop);const dt=Math.min(this.clock.getDelta(),.1);if(!this.vis||document.hidden)return;this.t+=dt;
  const tg=this.progress(),first=this.pp<0;this.pp=first?tg:this.pp+(tg-this.pp)*(1-Math.exp(-dt*6.5));if(Math.abs(tg-this.pp)<1e-4)this.pp=tg;
  this.mx+=(this.tmx-this.mx)*(1-Math.exp(-dt*3));this.my+=(this.tmy-this.my)*(1-Math.exp(-dt*3));
  const p=this.pp,P=this.pose(p),on=ss((p-.18)/.6);this.host.style.opacity=on;if(on<=0.001)return;
  /* 待機微動＋滑鼠視差 */
  const idle=Math.sin(this.t*.35)*.035,par=this.narrow?0:1;
  this.root.rotation.y=P.yaw+idle*(1-P.ex)+this.mx*.06*par;
  const ex=P.ex;this.apply(P,ex);
  const c=this.cam;c.position.copy(P.pos);c.position.x+=this.mx*.12*par;c.position.y-=this.my*.08*par;
  if(this.narrow){c.position.sub(P.tgt).multiplyScalar(1.24).add(P.tgt)}
  c.lookAt(P.tgt);
  this.R.render(this.S,c);
  /* 層號位置 */
  const show=ex>.85;this.dots.forEach((d,i)=>{const l=this.A.L[5-i],v=new T.Vector3(W/2-.02,l.position.y+l.userData.h*.5,D/2-.05);
   l.localToWorld?0:0;v.applyMatrix4(this.root.matrixWorld);v.project(c);
   d.style.transform=`translate(${(v.x*.5+.5)*this.w}px,${(-v.y*.5+.5)*this.h}px)`;d.classList.toggle('on',show)})}
 dispose(){this.dead=true;removeEventListener('pointermove',this._mm);this.ro.disconnect();this.io.disconnect();this.R.dispose();this.R.domElement.remove();this.dots.forEach(d=>d.remove())}
}
window.SGMat3D={mount:(host,sec,opt)=>{try{return window.__m3=new Mattress3D(host,sec,opt)}catch(e){console.warn('3D 床墊無法啟動',e);return null}}};
})();
