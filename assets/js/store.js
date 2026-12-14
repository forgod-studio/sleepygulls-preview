/* 鷗鷗睏官網 — 資料層（購物車、會員、訂單、預約、保固登錄、聯絡訊息、商品價格）
   預覽版：資料存在瀏覽器 localStorage（每台裝置各自一份），方便看流程。
   正式上線：把 Local 換成雲端資料庫（建議 Supabase，見 README「正式上線」），前台與後台程式不用改，
   因為兩邊都只透過這裡的 SG.db.* 函式讀寫。 */
(function(){
'use strict';
const KEY='sg_site_v1';
const now=()=>new Date().toISOString();
const uid=(p='')=>p+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,6).toUpperCase();
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
let S=Object.assign({users:[],orders:[],bookings:[],warranties:[],messages:[],subscribers:[],cart:[],wish:[],session:null,admin:null,catalog:{},notice:null},load());
const save=()=>{localStorage.setItem(KEY,JSON.stringify(S));listeners.forEach(f=>f())};
const listeners=new Set();

async function hash(pw,salt){const txt=salt+'|'+pw;
 if(crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 let h=5381;for(const c of txt)h=(h*33^c.charCodeAt(0))>>>0;return 'x'+h.toString(16)}

const D=()=>window.SG_DATA;
/* 商品（後台可覆寫價格、上下架、交期說明）*/
function products(all){return D().products.map(p=>{const o=S.catalog[p.id]||{};return{...p,price:o.price??p.price,active:o.active??true,lead:p.lead,stock:o.stock??'接單製作'}}).filter(p=>all||p.active)}
function product(id){return products(true).find(p=>p.id===id)}
function priceOf(p,sizeId,custom){if(sizeId==='custom'&&custom){const area=(custom.w*custom.l)/(152*188);return Math.round(p.price*Math.max(.55,area)*1.12/100)*100}
 const s=p.sizes.find(s=>s.id===sizeId)||p.sizes[0];return Math.round(p.price*s.k/100)*100}

const db={
 on(f){listeners.add(f);return()=>listeners.delete(f)},
 raw:()=>S,
 products,product,priceOf,
 /* ── 購物車 ── */
 cart:()=>S.cart,
 cartCount:()=>S.cart.reduce((a,b)=>a+b.qty,0),
 cartTotal:()=>S.cart.reduce((a,b)=>a+b.price*b.qty,0),
 addToCart(item){const k=JSON.stringify([item.pid,item.size,item.custom,item.firm]);const f=S.cart.find(x=>x.key===k);
  if(f)f.qty+=item.qty;else S.cart.push({...item,key:k,id:uid()});save()},
 setQty(id,q){const f=S.cart.find(x=>x.id===id);if(!f)return;f.qty=Math.max(1,Math.min(9,q));save()},
 removeItem(id){S.cart=S.cart.filter(x=>x.id!==id);save()},
 clearCart(){S.cart=[];save()},
 /* ── 收藏 ── */
 wish:()=>S.wish,
 toggleWish(pid){S.wish=S.wish.includes(pid)?S.wish.filter(x=>x!==pid):[...S.wish,pid];save();return S.wish.includes(pid)},
 /* ── 會員 ── */
 me(){return S.users.find(u=>u.id===S.session)||null},
 async register({name,email,phone,password,news}){email=email.trim().toLowerCase();
  if(S.users.some(u=>u.email===email))throw new Error('這個 Email 已經註冊過，請直接登入');
  const salt=uid();const u={id:uid('M'),name:name.trim(),email,phone:(phone||'').trim(),salt,pw:await hash(password,salt),created:now(),addresses:[],news:!!news};
  S.users.push(u);S.session=u.id;if(news&&!S.subscribers.includes(email))S.subscribers.push(email);save();return u},
 async login(email,password){email=email.trim().toLowerCase();const u=S.users.find(u=>u.email===email);
  if(!u||u.pw!==await hash(password,u.salt))throw new Error('Email 或密碼不正確');S.session=u.id;save();return u},
 logout(){S.session=null;save()},
 updateMe(patch){const u=db.me();if(!u)return;Object.assign(u,patch);save()},
 async changePw(oldPw,newPw){const u=db.me();if(u.pw!==await hash(oldPw,u.salt))throw new Error('目前密碼不正確');u.salt=uid();u.pw=await hash(newPw,u.salt);save()},
 /* ── 訂單 ── */
 placeOrder(o){const order={id:'SG'+new Date().toISOString().slice(2,10).replace(/-/g,'')+Math.random().toString().slice(2,6),created:now(),status:'new',user:S.session,items:S.cart.map(({key,...x})=>x),
  subtotal:db.cartTotal(),log:[{t:now(),s:'new'}],...o};order.total=order.subtotal;S.orders.unshift(order);S.cart=[];save();return order},
 myOrders(){return S.orders.filter(o=>o.user&&o.user===S.session)},
 orders:()=>S.orders,
 setOrderStatus(id,s){const o=S.orders.find(o=>o.id===id);if(!o)return;o.status=s;o.log.push({t:now(),s});save()},
 /* ── 預約試躺／試睡 ── */
 book(b){const x={id:uid('B'),created:now(),user:S.session,status:'pending',...b};S.bookings.unshift(x);save();return x},
 myBookings(){return S.bookings.filter(b=>b.user&&b.user===S.session)},
 bookings:()=>S.bookings,
 setBooking(id,s){const b=S.bookings.find(b=>b.id===id);if(b){b.status=s;save()}},
 /* ── 保固登錄 ── */
 registerWarranty(w){const p=product(w.pid);const end=new Date(w.date);end.setFullYear(end.getFullYear()+(p?p.warranty:10));
  const x={id:uid('W'),created:now(),user:S.session,end:end.toISOString().slice(0,10),status:'pending',...w};S.warranties.unshift(x);save();return x},
 myWarranties(){return S.warranties.filter(w=>w.user===S.session)},
 warranties:()=>S.warranties,
 setWarranty(id,s){const w=S.warranties.find(w=>w.id===id);if(w){w.status=s;save()}},
 /* ── 聯絡／電子報 ── */
 message(m){S.messages.unshift({id:uid('Q'),created:now(),read:false,...m});save()},
 messages:()=>S.messages,
 subscribe(e){e=e.trim().toLowerCase();if(!S.subscribers.includes(e)){S.subscribers.push(e);save()}},
 subscribers:()=>S.subscribers,
 users:()=>S.users,
 /* ── 後台 ── */
 adminSet:()=>!!S.admin,
 async adminInit(pw){const salt=uid();S.admin={salt,pw:await hash(pw,salt)};save()},
 async adminLogin(pw){if(!S.admin)return false;const ok=S.admin.pw===await hash(pw,S.admin.salt);if(ok)sessionStorage.setItem('sg_admin','1');return ok},
 adminOk:()=>sessionStorage.getItem('sg_admin')==='1',
 adminLogout(){sessionStorage.removeItem('sg_admin')},
 setCatalog(id,patch){S.catalog[id]=Object.assign(S.catalog[id]||{},patch);save()},
 notice:()=>S.notice,
 setNotice(n){S.notice=n;save()},
 exportAll:()=>JSON.stringify(S,null,1),
 importAll(json){S=Object.assign(S,JSON.parse(json));save()},
 wipe(keepAdmin=true){const a=S.admin;S={users:[],orders:[],bookings:[],warranties:[],messages:[],subscribers:[],cart:[],wish:[],session:null,admin:keepAdmin?a:null,catalog:{},notice:null};save()},
 STATUS:{new:'訂單成立',confirm:'已確認・製作中',ship:'安排配送',done:'已送達安置',cancel:'已取消'},
 uid,
};
addEventListener('storage',e=>{if(e.key===KEY){S=Object.assign(S,load());listeners.forEach(f=>f())}});
window.SG=window.SG||{};window.SG.db=db;
})();
