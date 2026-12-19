/* 鷗鷗睏官網 — 前台主程式（單頁式，網址 #/… 切換頁面）
   文字內容全部取自現行官網；商品價格為示意（見 source/build.py）。 */
(function(){
'use strict';
const D=window.SG_DATA,db=SG.db,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nt=n=>'NT$ '+Number(n).toLocaleString('en-US');
const STORE_INFO={sanchong:{phone:'02-2971-6660｜0966-888-691',hours:'週二至週六 10:30–20:30・週日 11:00–20:00・週一公休'},
 chongxin:{hours:'依萬家福賣場營業時間為準'},tianmu:{hours:'依萬家福賣場營業時間為準'},yilan:{hours:'依新月廣場營業時間為準'}};

/* ── 圖示 ── */
const I={
 gull:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 40c0-12 9-22 22-22 10 0 18 6 21 15"/><path d="M53 33c3 1 6 3 6 5-3 1-6 0-8-1"/><path d="M38 30c2 2 5 2 7 0"/><path d="M10 40c4 8 13 12 22 12s16-3 20-9"/><path d="M28 18c-1-4 1-8 5-8 2 0 3 2 2 4"/><path d="M6 52h52" opacity=".5"/></svg>',
 bag:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
 user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.6-9 9-9 9z"/></svg>',
 menu:'<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>',
 truck:'<svg viewBox="0 0 24 24"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
 shield:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
 ruler:'<svg viewBox="0 0 24 24"><path d="M3 15L15 3l6 6L9 21z"/><path d="M7 11l2 2M10 8l2 2M13 5l2 2"/></svg>',
 bed:'<svg viewBox="0 0 24 24"><path d="M3 18V8M21 18v-5H3M3 13h18M6 11h5V9H6z"/></svg>',
 arrow:'<span class="arr">→</span>'};
const LOGO=`<a href="#/" class="logo" data-cur="首頁" aria-label="鷗鷗睏 首頁"><span class="lm"><img class="lb" src="img/mark.png" alt=""><img class="lw" src="img/mark-white.png" alt=""></span><span>鷗鷗睏<small>SLEEPY GULLS</small></span></a>`;

/* ── 官網原文：常見問題 ── */
const FAQ=[
 ['如何保養我的床墊？',['鷗鷗睏床墊採用單面設計，擺放後無需翻面，簡化您的日常維護。','一、初期保養：收到床墊後的前 6 個月內，每隔 1～2 個月，將床墊 180 度頭尾對調，使其受力均勻。','二、後續保養：6 個月後，只需每隔 3～6 個月將床墊頭尾對調一次即可。','特別提醒：若為單人使用，請儘量臥躺於床墊中間，避免局部受力過重，確保泡棉層均勻支撐。']],
 ['床墊要如何清潔？',['一、日常清潔：建議搭配保潔墊（具防水、防塵蟎功能）及床包，並經常更換清洗。使用吸塵器定期清潔床墊表面，建議選用軟毛刷頭或無刷頭設計，避免損傷天絲布面。','二、局部污漬處理：使用酵素清潔劑搭配溫水，並以軟毛牙刷輕柔擦拭。清潔後，請務必完全陰乾再加上床包。','三、深度清潔（建議每年 1 次）：將乾淨的大毛巾鋪在床墊表面，用蒸氣熨斗輕輕蒸燙處理，待完全乾燥後，再用吸塵器進一步清潔。深度清潔不宜頻繁進行。']],
 ['多久適應新的床墊？',['就像穿新鞋需要一段適應期一樣，您的身體可能已習慣了舊床墊的軟硬度與躺感。剛開始使用時，可能會感到些許不習慣。','請給自己至少 21 天的時間，讓身體逐漸適應新床墊的支撐與舒適感。']],
 ['床墊一定要套床單嗎？',['雖然表布採用棉柔材質，觸感極為舒適，我們仍然建議您使用床單與保潔墊。多一層保護能保持床墊乾淨整潔，還能延長其使用壽命。']],
 ['哪裡可試躺或購買？',['一、到店試躺：非常歡迎您親臨鷗鷗睏門市，來躺躺坐坐，感受真正的舒適與支撐。','二、預約試睡：如果您認為試躺還不足以感受，我們提供試睡服務，請記得事先預約，以便安排最適合的試睡環境。預約專線 02-2971-6660（三重門市：新北市三重區大勇街 82 巷 4 號 1 樓）。']],
 ['床墊可訂製尺寸嗎？',['可以，我們可依照您提供的任意尺寸量身打造床墊。從製作到出貨約需 1～2 週。','訂單一經確認後，將無法取消或退款，請務必確認尺寸與需求。特殊尺寸床墊同樣享有 10 年保固。']],
 ['床墊多久可以收到？',['皆為訂單完成後製作，從下單到製作完成約需 7～15 個工作天。製作完成後，我們將安排專人配送並協助將商品安置至您指定的位置。訂單完成後，客服人員會致電與您確認配送時間。']],
 ['是否提供搬運上樓及安置服務？',['有電梯：配送及安置服務不另收費。','無電梯：3 樓以下免收樓層費；4 樓及以上（含 4 樓）需收取樓層費，由物流司機現場代收。']],
 ['有回收舊家具嗎？',['購買鷗鷗睏床墊或其他商品後，您可享有同等物值「免費搬運至一樓」的服務，舊床墊及舊家具需自行聯繫當地環保單位進行回收。','若需協助搬運其他私人家具下樓，將依照現場情況另行計價。若申請退換貨，所回收的舊家具將無法歸還。']]];

/* ── 官網原文：國際認證 ── */
const CERTS=[
 {k:'reach',img:D.img['c-reach'],n:'REACH',s:'歐盟化學品法規',d:'我們嚴格把關每一塊泡棉、每一層布料、每一分膠黏劑，讓它們都通過 REACH 要求，不含歐盟列管的高風險化學物質（SVHC）。'},
 {k:'greenfirst',img:D.img['c-greenfirst'],n:'GREENFIRST®',s:'法國防螨認證',d:'專門針對天然防螨處理的環保認證。使用天然植物萃取物，有效驅趕塵蟎，無化學藥劑殘留，經歐盟 REACH 法規測試。'},
 {k:'tencel',img:D.img['c-tencel'],n:'TENCEL™',s:'天絲表布',d:'來自永續管理木材的再生纖維素纖維。細緻親膚、吸濕排汗、天然抗菌抑異味；生產溶劑可回收超過 99%。'}];
const VALUES=[['舒適耐用','四十年製床經驗的工廠，從彈簧、泡棉到車縫，每一處細節皆為極致睡眠而生。','<path class="dr" d="M10 60h66M14 60V34h58v26M20 34v-8h18v8M48 34v-8h18v8"/><path class="dr" d="M14 70v6M72 70v6"/>'],
 ['全無毒健康','每一層看不見的細節，都是鷗鷗睏對無毒環境的堅定選擇。泡棉、布料、膠黏劑皆依 REACH 把關。','<path class="dr" d="M43 12c18 10 26 26 18 42-6 12-22 16-32 6C17 48 22 26 43 12z"/><path class="dr" d="M30 64c6-14 14-26 26-36"/>'],
 ['服務專業','下單後專人致電確認、專人配送並安置到您指定的位置；購買後享舊床墊同等物值免費搬運至一樓。','<circle class="dr" cx="43" cy="30" r="13"/><path class="dr" d="M17 76c3-16 13-24 26-24s23 8 26 24"/>']];

/* ═════════ 外框 ═════════ */
function shell(){
 const ribbonOff=sessionStorage.getItem('sg_rb')==='0';
 document.body.insertAdjacentHTML('afterbegin',`
 <div class="loader" id="loader"><div class="c"><img class="lgo" src="img/logo-white.png" alt="鷗鷗睏"></div></div>
 ${ribbonOff?'':`<div class="ribbon" id="ribbon">預覽版｜<b>商品價格為示意</b>，會員與訂單資料只存在這台裝置，不會真的扣款。<button aria-label="關閉" id="rbx">×</button></div>`}
 <header class="hdr ${ribbonOff?'':'with-ribbon'}" id="hdr"><div class="wrap in">${LOGO}
  <nav class="nav" id="nav"><a href="#/shop">床墊選購</a><a href="#/about">品牌故事</a><a href="#/certs">無毒認證</a><a href="#/journal">睡眠新知</a><a href="#/homes">真實開箱</a><a href="#/stores">門市</a><a href="#/faq">常見問題</a></nav>
  <div class="icons"><a class="ic" href="#/account" aria-label="會員中心" data-cur="會員">${I.user}</a><button class="ic" id="cartBtn" aria-label="購物車">${I.bag}<span class="badge" id="badge">0</span></button><button class="ic burger" id="burger" aria-label="選單">${I.menu}</button></div></div></header>
 <div class="mnav" id="mnav"><button class="x" id="mnx">×</button>${['shop:床墊選購','about:品牌故事','certs:無毒認證','journal:睡眠新知','homes:真實開箱','stores:門市與預約','faq:常見問題','account:會員中心'].map((x,i)=>{const[a,b]=x.split(':');return`<a href="#/${a}" style="transition-delay:${.1+i*.05}s">${b}</a>`}).join('')}</div>
 <main id="view"></main>
 <div class="scrim" id="scrim"></div>
 <aside class="drawer" id="drawer" aria-label="購物車"><div class="hd"><h3>購物車</h3><button id="dx">×</button></div><div class="bd" id="cartBody"></div><div class="ft" id="cartFoot"></div></aside>
 <div class="modal" id="modal"><div class="bx" id="modalBox"></div></div>
 <div class="lightbox" id="lb"><img alt=""><button class="x">×</button><button class="p">‹</button><button class="n">›</button></div>
 <div class="curtain" id="curtain"><svg viewBox="0 0 100 130" preserveAspectRatio="none"><path id="cpath" d="M0 130 L100 130 L100 130 Q50 130 0 130Z"/></svg><div class="mark"><img src="img/mark-white.png" alt="" style="width:110px"></div></div>
 <div class="toast" id="toast"><i></i><span></span></div>
 <div class="cur" id="cur"><span></span></div>
 <div class="readbar" id="readbar"></div>`);
 document.body.classList.add('grain');
 $('#rbx')&&($('#rbx').onclick=()=>{$('#ribbon').remove();$('#hdr').classList.remove('with-ribbon');sessionStorage.setItem('sg_rb','0')});
 $('#burger').onclick=()=>{$('#mnav').classList.add('open');document.body.classList.add('lock')};
 const closeM=()=>{$('#mnav').classList.remove('open');document.body.classList.remove('lock')};$('#mnx').onclick=closeM;$$('#mnav a').forEach(a=>a.addEventListener('click',closeM));
 $('#cartBtn').onclick=openCart;$('#dx').onclick=closeAll;$('#scrim').onclick=closeAll;
 $('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeAll()});
 addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
 db.on(()=>{renderBadge();if($('#drawer').classList.contains('on'))renderCart()});renderBadge();
 cursor();headerScroll();
}
function toast(msg){const t=$('#toast');t.querySelector('span').textContent=msg;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('on'),2600)}
function closeAll(){$('#drawer').classList.remove('on');$('#modal').classList.remove('on');$('#scrim').classList.remove('on');$('#lb').classList.remove('on');document.body.classList.remove('lock')}
function renderBadge(){const b=$('#badge'),n=db.cartCount();if(b.textContent!==String(n)&&n>0){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}b.textContent=n;b.classList.toggle('on',n>0)}

/* 自訂游標 */
function cursor(){if(matchMedia('(hover:none)').matches)return;const c=$('#cur');let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;
 addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;const t=e.target.closest('[data-cur]');c.classList.toggle('big',!!t);c.querySelector('span').textContent=t?t.dataset.cur:''},{passive:true});
 (function f(){cx+=(x-cx)*.2;cy+=(y-cy)*.2;c.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(f)})()}
/* 頁首：往下捲隱藏、往上捲出現；深色主視覺上用淺色字 */
function headerScroll(){let last=0;const h=$('#hdr');
 addEventListener('scroll',()=>{const y=scrollY;h.classList.toggle('hide',y>last&&y>300&&!document.body.classList.contains('lock'));last=y;
  const dark=document.querySelector('[data-hdr=dark]');const overDark=dark&&dark.getBoundingClientRect().bottom>80;
  h.classList.toggle('dark',!!overDark&&y<innerHeight*.85);h.classList.toggle('solid',!overDark||y>innerHeight*.85);
  const rb=$('#readbar');if(document.querySelector('.article')){rb.style.width=(y/(document.body.scrollHeight-innerHeight)*100)+'%'}else rb.style.width=0},{passive:true})}

/* ═════════ 動態效果工具 ═════════ */
let io;
function animate(root){
 io&&io.disconnect();
 io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');if(e.target.dataset.count)countUp(e.target);io.unobserve(e.target)}}),{threshold:.01,rootMargin:'0px 0px -8% 0px'});
 $$('.split',root).forEach(el=>{if(el.dataset.done)return;el.dataset.done=1;const parts=el.innerHTML.split(/(<br>|<em>.*?<\/em>)/);let i=0;
  el.innerHTML=parts.map(p=>p==='<br>'?p:p.startsWith('<em>')?'<em>'+[...p.slice(4,-5)].map(c=>`<span class="ch" style="transition-delay:${(i++)*.035}s">${c}</span>`).join('')+'</em>':[...p].map(c=>c===' '?' ':`<span class="ch" style="transition-delay:${(i++)*.035}s">${c}</span>`).join('')).join('')});
 $$('.rv,.split,.mask,.clip,.val,[data-count]',root).forEach(el=>io.observe(el));
 /* 商品卡 3D 傾斜 */
 $$('.card',root).forEach(c=>{const ph=$('.ph',c);if(!ph||matchMedia('(hover:none)').matches)return;
  c.addEventListener('pointermove',e=>{const r=ph.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;ph.style.transform=`rotateY(${(x-.5)*8}deg) rotateX(${(.5-y)*8}deg)`;ph.style.setProperty('--mx',x*100+'%');ph.style.setProperty('--my',y*100+'%')});
  c.addEventListener('pointerleave',()=>ph.style.transform='')});
 /* 磁吸按鈕 */
 $$('.btn',root).forEach(b=>{if(matchMedia('(hover:none)').matches)return;b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.15}px,${(e.clientY-r.top-r.height/2)*.25}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
 /* 收藏 */
 $$('[data-fav]',root).forEach(b=>{b.classList.toggle('on',db.wish().includes(b.dataset.fav));b.onclick=e=>{e.preventDefault();e.stopPropagation();const on=db.toggleWish(b.dataset.fav);b.classList.toggle('on',on);toast(on?'已加入收藏':'已從收藏移除')}});
 /* 拖曳橫向捲動 */
 $$('.rail',root).forEach(r=>{let d=null;r.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;d={x:e.clientX,s:r.scrollLeft,m:0}});
  addEventListener('pointermove',e=>{if(!d)return;d.m=Math.abs(e.clientX-d.x);r.scrollLeft=d.s-(e.clientX-d.x)});addEventListener('pointerup',()=>{setTimeout(()=>d=null,0)});
  r.addEventListener('click',e=>{if(d&&d.m>6){e.preventDefault();e.stopPropagation()}},true)});
}
function countUp(el){const to=+el.dataset.count,dur=1800,t0=performance.now(),b=el.querySelector('i')||el;
 (function f(t){const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,4);b.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f)})(t0)}

/* ═════════ 共用區塊 ═════════ */
function card(p){const g=p.gallery[0]||p.img;return`<a class="card" href="#/product/${p.id}" data-cur="查看">
 <div class="ph"><span class="tagl">${esc(p.tier)}</span><button class="fav" data-fav="${p.id}" aria-label="收藏">${I.heart}</button>
 <img class="a cut${CUT_SOFT[p.id]?' soft':''}" src="img/cut/${p.id}.webp" alt="${esc(p.name)}" loading="lazy"><img class="b" src="${g}" alt="" loading="lazy"><span class="shine"></span>
 <div class="quick"><span class="btn btn-sm">選尺寸・加入購物車</span></div></div>
 <div class="meta"><div><h3>${esc(p.name)}</h3><span class="en">${esc(p.en)}</span></div><span class="pr">${nt(db.priceOf(p,p.sizes[0].id))}<small>起</small></span></div>
 <div class="line">${esc(p.line)}・${p.warranty} 年保固</div></a>`}
function footer(){return`<footer class="foot"><div class="wrap"><div class="cols">
 <div><a href="#/"><img src="img/logo-white.png" alt="鷗鷗睏 Sleepy Gulls" style="width:120px"></a><p class="mt" style="max-width:340px">四十年製床工廠的年輕品牌。專注全無毒防蟎床墊，也提供沙發、衣櫃與各式家具，一站完成你的空間。</p>
  <form class="news" id="newsF"><input type="email" required placeholder="留下 Email，收到活動消息" aria-label="Email"><button>訂閱</button></form></div>
 <div><h4>選購</h4><a href="#/shop">全部床墊</a><a href="#/shop?t=旗艦">旗艦系列</a><a href="#/shop?t=薄墊">海寶寶薄墊</a><a href="#/size">尺寸指南</a><a href="#/events">活動訊息</a></div>
 <div><h4>服務</h4><a href="#/book">預約試躺・試睡</a><a href="#/account/warranty">保固登錄</a><a href="#/faq">常見問題</a><a href="#/contact">聯繫我們</a><a href="#/account">會員中心</a></div>
 <div><h4>聯絡</h4><p>三重旗艦店　02-2971-6660</p><a href="https://line.me/R/ti/p/@469xzquv" target="_blank" rel="noopener">LINE　@469xzquv</a><a href="https://www.instagram.com/sleepy__gulls/" target="_blank" rel="noopener">Instagram　sleepy__gulls</a><a href="https://www.facebook.com/search/top?q=%E9%B7%97%E9%B7%97%E7%9D%8F%E5%AE%B6%E5%B1%85" target="_blank" rel="noopener">Facebook　鷗鷗睏家居</a></div>
 </div><div class="big">SLEEPY GULLS</div>
 <div class="bot"><span>鷗鷗睏版權所有 Copyright © ${new Date().getFullYear()} Sleepy gulls Inc.</span><span>* 保固實際範圍依各床款保固條款　<a href="admin.html" style="display:inline;color:inherit">管理後台</a></span></div></div></footer>`}
function bindFooter(){const f=$('#newsF');if(f)f.onsubmit=e=>{e.preventDefault();db.subscribe(f[0].value);f.reset();toast('謝謝訂閱，有活動會第一時間通知你')}}
function faqHTML(list=FAQ){return`<div class="faq">${list.map(([q,a])=>`<details class="rv"><summary>${esc(q)}<i></i></summary><div class="a">${a.map(x=>`<p>${esc(x)}</p>`).join('')}</div></details>`).join('')}</div>`}
function storesHTML(){return`<div class="stores">${D.stores.map((s,i)=>{const x=STORE_INFO[s.id]||{};return`<div class="store rv rv-d${i}"><span class="k">${i?'門市':'旗艦店'}</span><h3>${esc(s.name)}</h3><p>${esc(s.address)}</p>${x.phone?`<p>電話　${esc(x.phone)}</p>`:''}<p class="small" style="margin-top:6px">${esc(x.hours||'')}</p>
 <div class="act"><a class="link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}">地圖</a><a class="link" href="#/book?store=${s.id}">預約試躺</a></div></div>`}).join('')}</div>`}

/* ═════════ 頁面 ═════════ */
let scenes=[],cleanups=[];
function destroyScenes(){scenes.forEach(s=>s.destroy&&s.destroy());scenes=[];cleanups.forEach(f=>f());cleanups=[]}
function onScroll(f){addEventListener('scroll',f,{passive:true});cleanups.push(()=>removeEventListener('scroll',f));f()}

const pages={};
/* ── 首頁 ── */
const M3D=/[?&]3d\b/.test(location.search);
const PK3=()=>['oceanstar','modules','double'].map(id=>db.product(id)).filter(p=>p&&p.active!==false);
const CUT_SOFT={ouying:1,wave:1,surge:1};
pages.home=()=>{const P=db.products(),flag=P.filter(p=>p.tier!=='薄墊');
 return`
 <section class="pk" id="pk" data-ch="0">
  <div class="pk-stick" id="pkStick">
   <div class="pk-img sea"><div class="bx"><img src="img/os-sea.webp?v=6" alt="床墊漂在月光下的海面上"><video id="pkSeaV" muted loop playsinline preload="none" poster="img/os-sea.webp?v=6"></video><div class="pet" id="pkPet"><span class="pet-hint">點點小鷗</span></div></div></div>
   ${M3D?`<div class="pk-glow" aria-hidden="true"><i class="g1"></i><i class="g2"></i><i class="g3"></i></div><div class="pk-word" aria-hidden="true"><b data-ch="1">COMFORT</b><b data-ch="2">NON-TOXIC</b><b data-ch="3">DURABLE</b></div><div class="pk-img m3" id="pk3d" role="img" aria-label="鷗鷗睏床墊 3D：轉到正面、靠近看標章、再一層一層拆開"></div>`:''}
   <div class="pk-img mv"${M3D?' hidden':''}><div class="bx"><video class="fr on" id="pkVF" muted playsinline preload="none" aria-label="鷗鷗睏床墊：轉到正面、靠近看標章、再一層一層拆開"></video><video class="fr" id="pkVR" muted playsinline preload="none" aria-hidden="true"></video><i style="left:40.4%;top:10.6%;--d:0ms">1</i><i style="left:40.6%;top:22.4%;--d:90ms">2</i><i style="left:40.6%;top:29.4%;--d:180ms">3</i><i style="left:40.6%;top:41.2%;--d:270ms">4</i><i style="left:40.2%;top:58%;--d:360ms">5</i><i style="left:40.4%;top:79.5%;--d:450ms">6</i></div></div>
   <div class="pk-p pk-hero on" data-ch="0"><span class="eyebrow">Sleepy Gulls ・ 鷗鷗睏家居</span>
    <h1>好好睡，<br>是一件<em>認真</em>的事。</h1><p class="slogan">鷗鷗睏，侯哩侯侯啊睏。</p>
    <ul class="pk-three"><li><b>舒適</b><span>身體被好好接住</span></li><li><b>全無毒</b><span>認證標章看得見</span></li><li><b>耐用</b><span>全床十年保固*</span></li></ul>
    <div class="row"><a class="btn btn-light" href="#/shop" data-cur="選床">挑一張床墊 ${I.arrow}</a><a class="btn btn-ghost-light" href="#/book">預約試躺</a></div>
    <button class="down" id="pkGo">往下滑，看我們怎麼做床 ↓</button></div>
   <div class="pk-p pk-card" data-ch="1"><div class="in" id="pkC1"></div></div>
   <div class="pk-p pk-card" data-ch="2"><div class="in" id="pkC2"></div></div>
   <div class="pk-p pk-card" data-ch="3"><div class="in" id="pkC3"></div></div>
   <nav class="pk-nav" id="pkNav">${['開始','舒適','全無毒','耐用'].map((n,i)=>`<button data-go="${i}"><i></i><span>${n}</span></button>`).join('')}</nav>
  </div></section>

 <section class="sec"><div class="wrap"><div class="manifesto">
  <div class="pic clip"><img src="${D.img.family}" alt="鷗鷗睏家族" loading="lazy"><div class="tag rv rv-d3"><b>40 年</b>以床墊為起點的堅持</div></div>
  <div><span class="eyebrow rv">Sleepy Gulls Story</span><h2 class="h2 split">四十年床墊世家，<br>全家一起做。</h2>
   <p class="lead rv">以床墊為起點，擁有四十年的歷史，年輕的鷗老闆接手後打造全新品牌「鷗鷗睏家居」，專注打造全無毒防蟎床墊。鷗老闆全家投入，把家庭的溫暖與專業，帶給每一位客戶。</p>
   <p class="mt rv"><a class="link" href="#/about">閱讀品牌故事 →</a></p></div></div>
  <div class="stats">${[[40,'年','製床經驗'],[10,'年','全床保固*'],[15,'天','下單到完成（7–15 工作天）'],[4,'間','門市・可試躺']].map(([n,u,t],i)=>`<div class="stat rv rv-d${i}"><b data-count="${n}"><i>0</i><sup>${u}</sup></b><span>${t}</span></div>`).join('')}</div></div></section>

 <section class="sec" style="padding-top:clamp(60px,8vw,120px)"><div class="wrap">
  <div class="sec-head"><div><span class="eyebrow rv">The Collection</span><h2 class="h2 split">一張適合你的床。</h2></div>
   <div class="chips rv" id="homeChips"><button class="chip on" data-t="">全部</button><button class="chip" data-t="旗艦">旗艦</button><button class="chip" data-t="經典">經典</button><button class="chip" data-t="薄墊">薄墊</button></div></div>
  <div class="rail" id="homeRail">${P.map(card).join('')}</div>
  <div class="center mt"><a class="btn btn-line" href="#/shop" data-cur="全部">看全部床墊 ${I.arrow}</a></div></div></section>

 <section class="sec sand"><div class="wrap twofeel">
  <div><span class="eyebrow rv">Same mattress, different comfort</span><h2 class="h2 split">一張床墊，<br>兩種躺感。</h2>
   <p class="lead rv">每個人的睡眠都值得被細心呵護。依個人身型和習慣，同一張床墊的左右兩側可以選不同軟硬度，兩個人一起睡，不必再互相妥協。</p>
   <p class="small rv mt">適用床款：海洋之星、頂級模組床墊（雙人尺寸）。實際可選組合請洽門市。</p>
   <p class="mt rv"><a class="btn btn-dark" href="#/product/oceanstar" data-cur="看看">看海洋之星 ${I.arrow}</a></p></div>
  <div class="bedx rv rv-d2" id="bedx"></div></div></section>

 <section class="sec dark" style="padding-top:0;background:linear-gradient(180deg,var(--cream) 0 30%,var(--night) 30%)"><div class="wrap">
  <div class="film clip" id="film" data-cur="播放"><video src="media/brandfilm.mp4" poster="img/brandfilm-poster.webp" playsinline preload="none"></video><div class="play"><span>PLAY</span></div><div class="cap">鷗鷗睏・品牌形象</div></div></div></section>

 <section class="sec dark" style="padding-top:clamp(60px,8vw,120px)"><div class="wrap event" id="eventBox"></div></section>

 <section class="sec"><div class="wrap">
  <div class="sec-head"><div><span class="eyebrow rv">Real deliveries</span><h2 class="h2 split">這麼多人，<br>把鷗鷗睏帶回家。</h2><p class="lead rv" style="margin-top:14px">每一張，都是真實送到客人家裡的照片。</p></div><a class="link rv" href="#/homes">看更多真實開箱 →</a></div>
  <div class="wall" id="homeGrid">${D.homes.bed.map((x,i)=>[x,D.homes.sofa[i],D.homes.cabinet[i]]).flat().filter(Boolean).map((s,i)=>`<i class="rv rv-d${i%4}"><img src="${s}" alt="" loading="lazy" draggable="false"></i>`).join('')}</div></div></section>

 <section class="sec sand"><div class="wrap">
  <div class="sec-head"><div><span class="eyebrow rv">Sleep journal</span><h2 class="h2 split">睡眠新知。</h2></div><a class="link rv" href="#/journal">全部文章 →</a></div>
  <div class="posts">${D.articles.slice(0,3).map(postCard).join('')}</div></div></section>

 <section class="sec"><div class="wrap">
  <div class="sec-head"><div><span class="eyebrow rv">Visit us</span><h2 class="h2 split">來店裡，躺躺看。</h2></div><a class="btn btn-blue rv" href="#/book" data-cur="預約">預約試躺・試睡 ${I.arrow}</a></div>
  ${storesHTML()}</div></section>

 <section class="sec sand"><div class="wrap" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:60px"><div><span class="eyebrow rv">FAQ</span><h2 class="h2 split">常見問題。</h2><p class="lead rv mt">找不到答案？<a class="link" href="#/contact">留言給我們</a>或加 LINE @469xzquv。</p></div>${faqHTML(FAQ.slice(0,6))}</div></section>
 ${footer()}`};
pages.home.after=()=>{
 /* 首頁開頭：先選床墊，往下一段一段看這張床的 舒適／耐用／全無毒／拆解 */
 {const sec=$('#pk'),P=PK3().slice(0,1),its=$$('.pk-it',sec),dots=$$('#pkDots i'),nav=$$('#pkNav button'),panels=$$('.pk-p',sec),hdr=$('#hdr');
  const LAST=3;let sel=0,ch=0,anim=false,lockT=0;
  const LC={tencel:'#FFFFFF',latex:'#FBF0CF',memory:'#D9EEF2',foam:'#EDEFF2',module:'#CFE6F6',mini:'#F3F3EE',spring:'#E6E9EE',honey:'#F1E7C8',edge:'#D8DCE2',aps:'#3A4150'};
  const fill=()=>{
   $('#pkC1').innerHTML=`<span class="eyebrow">01 ・ 舒適</span><h2 class="big">舒適</h2><p class="desc">躺下去的那一刻，身體被好好接住。表層柔軟包覆、下層穩穩撐起，翻身也不吵醒身邊的人。</p><ol class="pts">${[['先包覆，再支撐','天絲表布貼膚乾爽；乳膠、記憶膠等舒適層順著身形服貼，下面的獨立筒再把重量撐好。'],['一顆一顆各自出力','獨立筒每顆分開包覆、各自受力，一個人翻身，另一邊不跟著晃。'],['一張床，兩種軟硬','旗艦床款雙人尺寸可左右選不同軟硬，兩個人一起睡也不用將就。']].map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol><a class="link" href="#/shop">看看每一張床的躺感 →</a>`;
   $('#pkC2').innerHTML=`<span class="eyebrow">02 ・ 全無毒</span><h2 class="big">全無毒</h2><p class="desc">看不見的地方，也不隨便。每一張床墊側邊都縫著這條標章，泡棉、布料、膠黏劑都經得起檢驗。</p><ul class="cer-x">${CERTS.map(c=>`<li><img src="${c.img}" alt=""><div><b>${c.n}</b><span>${c.s}</span></div></li>`).join('')}</ul><a class="link" href="#/certs">完整認證說明 →</a>`;
   $('#pkC3').innerHTML=`<span class="eyebrow">03 ・ 耐用</span><h2 class="big">耐用</h2><p class="desc">床墊要陪你睡很多年。四十年製床工廠、正港台灣製造，拆開來，每一層都做得扎實。</p><div class="ten"><b>10</b><span>年<br>全床保固*</span></div><ol class="lay6">${[['天絲表布','TENCEL™ 天絲，細緻親膚、吸濕排汗。'],['天然乳膠','天然彈性，具抗菌防蟎特質。'],['記憶膠','與乳膠疊成同一層舒適層，貼合身形。'],['Mini 獨立筒','第一層彈簧，柔軟包覆。'],['中鋼高碳錳鋼獨立筒','第二層彈簧，主要支撐；8 cm 加固護邊，坐床邊也穩。'],['防滑透氣底布','格狀設計加強對流，止滑不位移。']].map((r,i)=>`<li style="--d:${i*90}ms"><i>${i+1}</i><div><b>${r[0]}</b><span>${r[1]}</span></div></li>`).join('')}</ol><p class="note">*實際範圍依各床款保固條款。圖為旗艦床款結構，各床款用料不同。</p>`};
  const lay=()=>{const n=P.length;its.forEach((el,i)=>{let d=i-sel;if(d>n/2)d-=n;if(d<-n/2)d+=n;const ad=Math.abs(d);
    el.style.setProperty('--d',d);el.style.setProperty('--ad',ad);el.classList.toggle('on',d===0);el.classList.toggle('far',ad>2);el.tabIndex=ad>2?-1:0});
   dots.forEach((x,i)=>x.classList.toggle('on',i===sel))};
  const pick=i=>{const n=P.length;sel=(i+n)%n;lay();fill()};
  const topOf=k=>k?sec.offsetTop+k/LAST*(sec.offsetHeight-innerHeight):0;
  const spOf=()=>{const r=sec.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))};
  const near=()=>Math.round(spOf()*LAST);
  const pinned=()=>{const r=sec.getBoundingClientRect();return r.top<=90&&r.bottom>=innerHeight-2};
  const glide=(to,ms=950)=>{anim=true;const from=scrollY,t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,from+(to-from)*e);if(k<1)requestAnimationFrame(f);else{lockT=performance.now()+380;anim=false}})(t0)};
  const step=dir=>{if(anim)return true;const j=near()+dir;if(j<0)return false;if(j>LAST)return false;glide(topOf(j));return true};
  const upd=()=>{const c=near();if(c!==ch||!sec.dataset.r){ch=c;sec.dataset.r=1;sec.dataset.ch=c;panels.forEach(x=>x.classList.toggle('on',+x.dataset.ch===c));nav.forEach((b,i)=>b.classList.toggle('on',i===c))}
   const inS=sec.getBoundingClientRect().bottom>80;hdr.classList.toggle('dark',inS);hdr.classList.toggle('solid',!inS&&scrollY>10)};
  its.forEach((el,i)=>el.onclick=()=>{if(ch===0)pick(i)});dots.forEach((el,i)=>el.onclick=()=>pick(i));
  $('#pkGo').onclick=()=>glide(topOf(1));
  nav.forEach((b,i)=>b.onclick=()=>glide(topOf(i)));
  /* 一段一段：電腦用滾輪／鍵盤，手機用滑動。最後一段往下才回到一般捲動 */
  const wheel=e=>{if(!pinned()||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;const dir=e.deltaY>0?1:-1,k=near();
   if(k===LAST&&dir>0&&!anim&&spOf()>=.985)return;if(k===0&&dir<0&&!anim)return;e.preventDefault();if(anim||performance.now()<lockT||Math.abs(e.deltaY)<4)return;step(dir)};
  const key=e=>{if(!pinned()||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key;
   
   const dir=(k==='ArrowDown'||k==='PageDown'||k===' ')?1:(k==='ArrowUp'||k==='PageUp')?-1:0;if(!dir)return;if(near()===LAST&&dir>0)return;if(near()===0&&dir<0)return;e.preventDefault();step(dir)};
  let tx=null,ty=null,ax=0;
  const ts=e=>{if(!pinned()||e.target.closest('a,.btn,.ar,.pk-dots,.pk-nav')){tx=null;return}tx=e.touches[0].clientX;ty=e.touches[0].clientY;ax=0};
  const tm=e=>{if(anim){e.cancelable&&e.preventDefault();return}if(tx==null)return;const dx=e.touches[0].clientX-tx,dy=e.touches[0].clientY-ty;
   if(!ax&&Math.hypot(dx,dy)>8)ax=Math.abs(dx)>Math.abs(dy)?1:2;
   if(ax===2&&near()===LAST&&dy<0&&spOf()>=.985){tx=null;return}if(ax===2&&near()===0&&dy>0){tx=null;return}e.cancelable&&e.preventDefault()};
  const te=e=>{if(tx==null||anim)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;
   if(ax===2&&Math.abs(dy)>30)step(dy<0?1:-1)};
  let idle=0;const sc=()=>{upd();clearTimeout(idle);idle=setTimeout(()=>{if(anim||tx!=null||!pinned())return;const sp=spOf();if(sp>=.995)return;const v=near()/LAST;if(Math.abs(v-sp)>.004)glide(topOf(near()),600)},170)};
  sec.addEventListener('wheel',wheel,{passive:false});sec.addEventListener('touchstart',ts,{passive:true});sec.addEventListener('touchmove',tm,{passive:false});sec.addEventListener('touchend',te,{passive:true});
  addEventListener('keydown',key);addEventListener('scroll',sc,{passive:true});cleanups.push(()=>{removeEventListener('keydown',key);removeEventListener('scroll',sc)});
  pick(0);upd();/* 逐格影片：每滑一步就播一段真的在動的畫面 */
  const mkSeq=(cv,base,n,first,fps=26)=>{const c=cv.getContext('2d'),im=[];let cur=0,tg=0,raf=0,lt=0,started=false;
   const ok=x=>x&&x.complete&&x.naturalWidth;const draw=()=>{let i=Math.floor(cur),x=im[i];for(let k=0;k<n&&!ok(x);k++){i=Math.max(0,i-1);x=im[i]}if(!ok(x))return;c.globalAlpha=1;c.drawImage(x,0,0,cv.width,cv.height);const f=cur-Math.floor(cur),y=im[Math.floor(cur)+1];if(i===Math.floor(cur)&&f>.02&&ok(y)){c.globalAlpha=f;c.drawImage(y,0,0,cv.width,cv.height);c.globalAlpha=1}};
   const load=()=>{if(started)return;started=true;for(let i=0;i<n;i++){const x=new Image();x.onload=()=>{if(i===Math.round(cur))draw()};x.src=`${base}/${String(i).padStart(3,'0')}.webp?v=2`;im[i]=x}};
   const f0=new Image();f0.onload=()=>{if(!started||!im[Math.round(cur)]?.complete)c.drawImage(f0,0,0,cv.width,cv.height)};f0.src=first;
   const tick=now=>{raf=0;if(!cv.isConnected)return;const dt=Math.min(.25,(now-lt)/1000||.016);lt=now;const d=tg-cur,st=dt*fps;if(Math.abs(d)<=st){cur=tg;draw();return}cur+=Math.sign(d)*st;draw();raf=requestAnimationFrame(tick)};
   return{get cur(){return cur},get tg(){return tg},load,to(f){tg=Math.max(0,Math.min(n-1,f));load();if(!raf){lt=performance.now();raf=requestAnimationFrame(tick)}},set(f){cur=tg=f;draw()}}};
  /* 開場影片：直接播原片（1080p），往下順播、往回用倒轉版，畫質與原片相同 */
  const mkVid=(f,r)=>{const T=[0,2.6,5.6,11.66],D=11.7,sfx=innerWidth<=900?'-m':'',RATE=2.4;let lp=0,act=f,raf=0,loaded=false,job=0,playing=false;
   let rl=false;const loadF=()=>{if(loaded)return;loaded=true;f.src=`media/open-f${sfx}.mp4?v=3`;f.preload='auto';f.load()};const load=()=>{loadF();if(rl)return;rl=true;r.src=`media/open-r${sfx}.mp4?v=3`;r.preload='auto';r.load()};
   const show=v=>{act=v;f.classList.toggle('on',v===f);r.classList.toggle('on',v===r)};
   const pos=()=>playing?(act===f?f.currentTime:D-r.currentTime):lp;
   const seek=(v,t)=>new Promise(res=>{t=Math.max(0,Math.min(D-.04,t));let done=false;const ok=()=>{if(done)return;done=true;v.removeEventListener('seeked',ok);res()};v.addEventListener('seeked',ok);const go=()=>{try{v.currentTime=t}catch(e){ok()}setTimeout(ok,1500)};if(v.readyState<1)v.addEventListener('loadedmetadata',go,{once:true});else go()});
   const run=async c=>{const id=++job;load();const p=pos(),goal=T[c];f.pause();r.pause();playing=false;lp=p;cancelAnimationFrame(raf);if(Math.abs(goal-p)<.04){lp=goal;return}
    const fwd=goal>p,v=fwd?f:r,end=fwd?goal:D-goal;await seek(v,fwd?p:D-p);if(id!==job)return;show(v);v.playbackRate=RATE;playing=true;v.play().catch(()=>{});
    const tick=()=>{if(id!==job||!v.isConnected)return;if(v.currentTime>=end-.03||v.ended){v.pause();playing=false;lp=goal;if(v.currentTime>end+.07)seek(v,end);seek(fwd?r:f,fwd?D-goal:goal);return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};
   return{load,loadF,to:run,set(c){job++;load();f.pause();r.pause();playing=false;lp=T[c];show(f);seek(f,T[c]);seek(r,D-T[c])}}};
  const fseq=M3D?{set(){},to(){},load(){}}:mkVid($('#pkVF'),$('#pkVR'));
  if(M3D&&window.SGMat3D){const m=SGMat3D.mount($('#pk3d'),sec);if(m)cleanups.push(()=>m.dispose())}
  let filmAt=0;
  const seaV=$('#pkSeaV');let seaOn=false;const seaGo=()=>{if(seaOn||matchMedia('(prefers-reduced-motion:reduce)').matches)return;seaOn=true;seaV.src='img/os-sea.mp4?v=6';seaV.addEventListener('playing',()=>seaV.classList.add('on'),{once:true});seaV.play().catch(()=>{})};
  const seqSync=()=>{const c=+sec.dataset.ch||0;if(Math.abs(c-filmAt)>1)fseq.set(c+(c>filmAt?-1:1));fseq.to(c);filmAt=c;if(seaOn){c===0?seaV.play().catch(()=>{}):seaV.pause()}};
  setTimeout(()=>{if(sec.isConnected)seaGo()},600);
  new MutationObserver(seqSync).observe(sec,{attributes:true,attributeFilter:['data-ch']});if(+sec.dataset.ch){filmAt=+sec.dataset.ch;fseq.set(filmAt)}
  /* 先只預載往下播的影片；倒轉版等訪客真的往下滑了才載，手機省流量 */
  const warm=()=>{if(sec.isConnected)(fseq.loadF||fseq.load)()};(window.requestIdleCallback||setTimeout)(()=>setTimeout(warm,1200),{timeout:3000});
  if(window.SGPet){const pet=SGPet.mount($('#pkPet'));if(pet){const sync=()=>pet.pause(sec.dataset.ch!=='0');new MutationObserver(sync).observe(sec,{attributes:true,attributeFilter:['data-ch']});sync()}}
  window.__pk={pick,glide,topOf,near,fseq}}
 /* 商品篩選 */
 $$('#homeChips .chip').forEach(c=>c.onclick=()=>{$$('#homeChips .chip').forEach(x=>x.classList.toggle('on',x===c));const t=c.dataset.t;
  $('#homeRail').innerHTML=db.products().filter(p=>!t||p.tier===t).map(card).join('');animate($('#homeRail'));$$('#homeRail .card').forEach(x=>x.classList.add('in'))});
 twoFeel($('#bedx'));film($('#film'));eventBox($('#eventBox'));};

/* 一床兩感：左右軟硬互動 */
function twoFeel(host){
 /* 同一張床、兩個人並排躺。先看到俯視（兩個人躺在同一張床上），往下滑時轉成從床尾看的剖面：
    兩雙腳朝著你，左半邊、右半邊各自依軟硬下陷。左右顏色一致，只用下陷深淺表現。 */
 const quilt=`<pattern id="tfq" width="38" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="38" height="38" fill="#FBFAF6"/><path d="M0 0H38M0 0V38" stroke="#D5DAE0" stroke-width="1.4"/></pattern>`;
 host.innerHTML=`<div class="tfview">
  <svg class="tfB" viewBox="0 0 600 330"><defs><linearGradient id="tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#EEF3F7"/></linearGradient></defs>
   <g id="tfX"></g><rect x="20" y="268" width="560" height="14" rx="5" fill="#2E3443"/>
   <line x1="300" y1="92" x2="300" y2="266" stroke="#1D2738" stroke-dasharray="3 7" opacity=".22"/>
   <text x="165" y="312" text-anchor="middle" font-size="14" fill="#47536A" letter-spacing="3">左側</text><text x="435" y="312" text-anchor="middle" font-size="14" fill="#47536A" letter-spacing="3">右側</text></svg>
  <svg class="tfA" viewBox="0 0 600 330"><defs>${quilt}</defs>
   <rect x="120" y="8" width="360" height="314" rx="26" fill="#5E646D"/><rect x="126" y="12" width="348" height="302" rx="22" fill="url(#tfq)" stroke="#1B1E25" stroke-width="2.5"/>
   <rect x="150" y="26" width="130" height="58" rx="20" fill="#fff" stroke="#C9D2DC"/><rect x="320" y="26" width="130" height="58" rx="20" fill="#fff" stroke="#C9D2DC"/>
   <circle cx="215" cy="62" r="25" fill="#FFF1DC" stroke="#9DB4CB"/><circle cx="385" cy="62" r="25" fill="#FFF1DC" stroke="#9DB4CB"/>
   <path d="M136 104 Q300 88 464 104 V292 Q464 306 450 306 H150 Q136 306 136 292Z" fill="#BFE1F2" stroke="#9DB4CB"/>
   <path d="M136 120 Q300 104 464 120" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>
   <ellipse cx="215" cy="200" rx="52" ry="92" fill="#fff" opacity=".28"/><ellipse cx="385" cy="200" rx="52" ry="92" fill="#fff" opacity=".28"/>
   <line x1="300" y1="14" x2="300" y2="312" stroke="#1D2738" stroke-dasharray="3 7" opacity=".25"/></svg></div>
  <p class="tfcap" id="tfCap">同一張床，兩個人。</p>
  <div class="sliders"><div class="sl"><label>左側 <b id="tfLv"></b></label><input type="range" min="0" max="100" value="0" id="tfLs"><div class="ends"><span>偏軟</span><span>偏硬</span></div></div><div class="sl"><label>右側 <b id="tfRv"></b></label><input type="range" min="0" max="100" value="100" id="tfRs"><div class="ends"><span>偏軟</span><span>偏硬</span></div></div></div>`;
 const SINK=[34,9],names=['偏軟','偏硬'];let cur={L:SINK[0],R:SINK[1]},tgt={L:SINK[0],R:SINK[1]},p=0,tp=0;
 const N=18,X0=34,STEP=29.6,BASE=268,H=112,TH=28;
 function draw(t){const dip=x=>cur.L*Math.exp(-Math.pow((x-165)/78,2))+cur.R*Math.exp(-Math.pow((x-435)/78,2));
  const top=x=>BASE-H+dip(x);let s='';
  /* 人（在床墊後面畫，下半身被床面遮住，看起來就是陷進去）*/
  for(const xc of[165,435]){const y=top(xc)-TH,b=Math.sin(t*1.6+xc)*1.2;
   s+=`<circle cx="${xc}" cy="${y-50+b}" r="24" fill="#FFF1DC" stroke="#9DB4CB"/><ellipse cx="${xc}" cy="${y-12+b}" rx="92" ry="36" fill="#BFE1F2" stroke="#9DB4CB"/>`}
  /* 彈簧：一整排、中間不斷開 */
  for(let i=0;i<N;i++){const x=X0+i*STEP,xm=x+12,h=BASE-top(xm);s+=`<rect x="${x}" y="${BASE-h}" width="24" height="${h}" rx="9" fill="#F2F2EE" stroke="#B9C2CC"/>`;
   for(let k=1;k<5;k++)s+=`<line x1="${x+2}" x2="${x+22}" y1="${BASE-h*k/5}" y2="${BASE-h*k/5+4}" stroke="#C6CDD6"/>`}
  /* 舒適層：一整片 */
  let up='',dn='';for(let x=26;x<=574;x+=8){up+=` L${x} ${top(x)-TH}`;dn=` L${x} ${top(x)}`+dn}
  s+=`<path d="M26 ${top(26)-TH}${up}${dn}Z" fill="url(#tf)" stroke="#9DB4CB" stroke-linejoin="round"/><path d="M26 ${top(26)-TH}${up}" fill="none" stroke="#1B1E25" stroke-width="2.2"/>`;
  /* 兩雙腳朝著你 */
  for(const xc of[165,435]){const y=top(xc)-TH,b=Math.sin(t*1.6+xc)*1.2;
   for(const dx of[-22,22])s+=`<ellipse cx="${xc+dx}" cy="${y-21+b}" rx="12.5" ry="19" fill="#FFF1DC" stroke="#9DB4CB"/><path d="M${xc+dx-7} ${y-33+b} q7 -5 14 0" fill="none" stroke="#9DB4CB" stroke-width="1.2"/>`}
  X.innerHTML=s}
 const X=$('#tfX',host),A=$('.tfA',host),B=$('.tfB',host),cap=$('#tfCap',host),Ls=$('#tfLs',host),Rs=$('#tfRs',host);
 const upd=()=>{const l=+Ls.value>=50?1:0,r=+Rs.value>=50?1:0;tgt.L=SINK[l];tgt.R=SINK[r];$('#tfLv',host).textContent=names[l];$('#tfRv',host).textContent=names[r]};
 /* 只有兩段：放開後滑桿自己滑到最近的那一端 */
 const snap=el=>{const to=+el.value>=50?100:0,from=+el.value,t0=performance.now();cancelAnimationFrame(el._a);(function f(t){const k=Math.min(1,(t-t0)/420),e=1-Math.pow(1-k,3);el.value=from+(to-from)*e;if(k<1)el._a=requestAnimationFrame(f)})(t0);upd();tp=1};
 [Ls,Rs].forEach(el=>{el.oninput=()=>{cancelAnimationFrame(el._a);upd();tp=1};el.onchange=()=>snap(el);el.addEventListener('pointerup',()=>snap(el));el.addEventListener('touchend',()=>snap(el),{passive:true})});upd();
 /* 俯視 → 床尾視角：電腦跟著捲動走；手機進到畫面後一次播完（一段式）*/
 const view=$('.tfview',host);
 if(matchMedia('(pointer:coarse)').matches){let tm;const io=new IntersectionObserver(es=>{const e=es[0];clearTimeout(tm);if(e.intersectionRatio>=.75)tm=setTimeout(()=>tp=1,650);else if(e.intersectionRatio===0)tp=0},{threshold:[0,.75]});io.observe(view);cleanups.push(()=>io.disconnect())}
 else onScroll(()=>{const r=view.getBoundingClientRect();tp=Math.min(1,Math.max(0,(innerHeight*.62-r.top)/(innerHeight*.34)))});
 let alive=true;cleanups.push(()=>alive=false);
 (function f(t){if(!alive)return;cur.L+=(tgt.L-cur.L)*.1;cur.R+=(tgt.R-cur.R)*.1;p+=(tp-p)*.07;const e=p*p*(3-2*p);
  A.style.opacity=Math.max(0,1-e*1.7);A.style.transform=`translateY(${e*46}px) rotateX(${e*72}deg) scale(${1-e*.12})`;
  B.style.opacity=Math.min(1,Math.max(0,(e-.3)/.5));B.style.transform=`translateY(${(1-e)*-26}px) scale(${.94+e*.06})`;
  cap.textContent=e>.55?'從床尾看：左右兩邊，各自的軟硬。':'同一張床，兩個人。';
  draw(t/1000);requestAnimationFrame(f)})(0)}
function film(el){if(!el)return;const v=$('video',el);el.onclick=()=>{if(v.paused){v.play();el.classList.add('playing');el.dataset.cur='暫停'}else{v.pause();el.classList.remove('playing');el.dataset.cur='播放'}};v.onended=()=>el.classList.remove('playing')}
/* 活動（官網「活動訊息」：年末床墊舊換新）*/
function eventBox(el){if(!el)return;const end=new Date('2027-01-25T21:00:00+08:00');const n=db.notice();
 el.innerHTML=`<div class="ph mask"><img src="${D.img['ev-yearend']}" alt="年末床墊舊換新" loading="lazy"></div><div class="tx"><span class="eyebrow">Event・限三重旗艦店</span>
 <h2 class="h2" style="margin:14px 0 8px">年末床墊舊換新！</h2><p class="lead">歲末換好床，好眠迎新年。不管你喜歡偏軟、偏硬，還是剛剛好的支撐感，都歡迎來門市親自試躺。</p>
 <ul><li><b>8 折</b>鷗鷗睏展示品床墊出清</li><li><b>滿萬折千</b>鷗鷗睏新品床墊</li><li><b>7 折</b>其他系列床墊新品</li></ul>
 <div class="small" style="color:rgba(255,247,234,.6)">活動即日起至 2027 年 1 月 25 日・限量優惠，售完為止・活動僅限【三重店｜旗艦店】門市・贈送商品為訂製品，無法退貨需以原市價購回</div>
 <div class="count" id="cd"></div>${n&&n.text?`<p class="small" style="color:var(--gold)">${esc(n.text)}</p>`:''}<a class="btn btn-light" href="#/book?store=sanchong" data-cur="預約">預約到店 ${I.arrow}</a></div>`;
 const cd=$('#cd',el);const tick=()=>{let s=Math.max(0,(end-Date.now())/1000|0);const d=s/86400|0;s%=86400;const h=s/3600|0;s%=3600;const m=s/60|0;s%=60;
  cd.innerHTML=[[d,'天'],[h,'時'],[m,'分'],[s,'秒']].map(([v,u])=>`<div><b>${String(v).padStart(2,'0')}</b><span>${u}</span></div>`).join('')};tick();const iv=setInterval(tick,1000);cleanups.push(()=>clearInterval(iv))}
function gallery(grid){if(!grid)return;const lb=$('#lb'),img=$('img',lb);let list=[],i=0;const show=()=>{img.src=list[i]};
 grid.addEventListener('click',e=>{const f=e.target.closest('figure');if(!f)return;list=$$('img',grid).map(x=>x.src);i=list.indexOf($('img',f).src);show();lb.classList.add('on')});
 $('.x',lb).onclick=()=>lb.classList.remove('on');$('.p',lb).onclick=()=>{i=(i-1+list.length)%list.length;show()};$('.n',lb).onclick=()=>{i=(i+1)%list.length;show()};lb.onclick=e=>{if(e.target===lb)lb.classList.remove('on')}}
function postCard(a,i=0){return`<a class="post rv rv-d${i%3}" href="#/journal/${a.slug}" data-cur="閱讀"><div class="ph"><img src="${a.cover}" alt="" loading="lazy"></div><h3>${esc(a.title)}</h3><p>${esc(a.sub)}</p></a>`}

/* ── 商品列表 ── */
pages.shop=(q)=>{const t=q.get('t')||'';return`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 床墊選購</div><span class="eyebrow">Shop mattresses</span><h1 class="h1 split">床墊選購。</h1>
 <p class="lead rv">每一張床墊都在訂單完成後製作，約 7–15 個工作天，專人配送並安置到您指定的位置。任意尺寸皆可訂製。</p></div></section>
 <section class="wrap" style="padding-bottom:120px"><div class="bar"><div class="chips" id="fl">${['','旗艦','經典','薄墊'].map(x=>`<button class="chip ${x===t?'on':''}" data-t="${x}">${x||'全部'}</button>`).join('')}</div>
 <select class="sel" id="sort" aria-label="排序"><option value="">推薦排序</option><option value="lo">價格：低到高</option><option value="hi">價格：高到低</option><option value="soft">躺感：偏軟優先</option><option value="firm">躺感：偏硬優先</option></select></div>
 <div class="grid" id="grid"></div>
 <div class="sizer mt2 rv" style="margin-top:120px"><div><span class="eyebrow">Size guide</span><h2 class="h2" style="margin:14px 0">不確定尺寸？</h2><p class="lead">台灣床墊常見五種尺寸，也可以依您的床架量身訂製。</p><p class="mt"><a class="btn btn-line" href="#/size">打開尺寸指南 ${I.arrow}</a></p></div><div></div></div></section>${footer()}`};
pages.shop.after=(q)=>{let t=q.get('t')||'',sort='';const draw=()=>{let L=db.products().filter(p=>!t||p.tier===t);
  if(sort==='lo')L.sort((a,b)=>a.price-b.price);if(sort==='hi')L.sort((a,b)=>b.price-a.price);if(sort==='soft')L.sort((a,b)=>a.firm-b.firm);if(sort==='firm')L.sort((a,b)=>b.firm-a.firm);
  $('#grid').innerHTML=L.map((p,i)=>card(p).replace('class="card"',`class="card rv rv-d${i%4}"`)).join('');animate($('#grid'))};
 $$('#fl .chip').forEach(c=>c.onclick=()=>{t=c.dataset.t;$$('#fl .chip').forEach(x=>x.classList.toggle('on',x===c));draw()});$('#sort').onchange=e=>{sort=e.target.value;draw()};draw()};

/* ── 商品頁 ── */
pages.product=(q,id)=>{const p=db.product(id);if(!p||!p.active)return pages.notfound();const imgs=['img/cut/'+p.id+'.webp',p.img,...p.gallery];
 const firm=p.firm,firmTxt=['','很軟','偏軟','適中','偏硬','很硬'][firm];
 return`<section class="wrap pdp"><div class="media"><div class="stage" id="stage">${imgs.map((s,i)=>`<img src="${s}" class="${i?'':'on'}" alt="${esc(p.name)}">`).join('')}<div class="lbls" id="plbls"></div>
  ${SG3D.ok?`<div class="mode"><button class="on" data-m="photo">照片</button><button data-m="3d">3D 看結構</button></div>`:''}</div>
  <div class="thumbs" id="thumbs">${imgs.map((s,i)=>`<button class="${i?'':'on'}" data-i="${i}"><img src="${s}" alt=""></button>`).join('')}</div></div>
 <div class="info"><div class="crumb"><a href="#/">首頁</a> / <a href="#/shop">床墊選購</a> / ${esc(p.name)}</div>
  <span class="eyebrow">${esc(p.tier)}・${esc(p.line)}</span><h1 class="h1" style="margin-top:14px">${esc(p.name)}</h1><div class="en">${esc(p.en)}</div>
  <p class="lead mt">${esc(p.tagline)}</p>
  <div class="price"><span id="price"></span><small>含專人配送安置</small></div><div class="small">示意價格・正式售價以門市公告為準</div>
  <div class="opt"><label>尺寸 <a class="link small" href="#/size">尺寸指南</a></label><div class="opts" id="sizes">${p.sizes.map((s,i)=>`<button class="optb ${i?'':'on'}" data-s="${s.id}"><b>${s.name}</b><span>${s.dim}</span></button>`).join('')}<button class="optb" data-s="custom"><b>訂製尺寸</b><span>任意尺寸</span></button></div>
   <div class="custom" id="custom"><input class="field" id="cw" type="number" min="60" max="220" placeholder="寬 cm"><span>×</span><input class="field" id="cl" type="number" min="150" max="230" placeholder="長 cm"><span class="small">訂製品確認後無法取消或退款</span></div></div>
  ${p.twofeel?`<div class="opt" id="twof"><label>左右軟硬（雙人尺寸可分開選）<span></span></label><div class="two" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><div class="small">左側</div><div class="firm" data-side="L">${['偏軟','偏硬'].map((x,i)=>`<button class="${i===0?'on':''}">${x}</button>`).join('')}</div></div><div><div class="small">右側</div><div class="firm" data-side="R">${['偏軟','偏硬'].map((x,i)=>`<button class="${i===1?'on':''}">${x}</button>`).join('')}</div></div></div></div>`:
   `<div class="opt"><label>躺感 <span>${firmTxt}</span></label><div style="display:flex;gap:4px">${[1,2,3,4,5].map(i=>`<i style="flex:1;height:6px;border-radius:3px;background:${i<=firm?'var(--blue)':'var(--line)'}"></i>`).join('')}</div><div class="small" style="display:flex;justify-content:space-between;margin-top:6px"><span>軟</span><span>硬</span></div></div>`}
  <div class="buy"><div class="qty"><button id="qm">−</button><span id="qv">1</span><button id="qp">+</button></div><button class="btn btn-dark" id="add" data-cur="加入">加入購物車</button><button class="ic" data-fav="${p.id}" aria-label="收藏" style="border:1px solid var(--line);width:52px;height:52px">${I.heart}</button></div>
  <a class="btn btn-line" href="#/book" style="width:100%;margin-top:10px">先到門市試躺</a>
  <div class="perks"><div>${I.truck}<span>專人配送並安置到指定位置；有電梯免樓層費</span></div><div>${I.shield}<span>全床 ${p.warranty} 年保固<br><span class="small">實際範圍依保固條款</span></span></div><div>${I.ruler}<span>任意尺寸可訂製，約 1–2 週</span></div><div>${I.bed}<span>同等物值舊床墊免費搬運至一樓</span></div></div>
  <p class="lead mt2">${esc(p.lead)}</p>
  <table class="spec">${p.spec.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}<tr><th>製作</th><td>訂單完成後製作，約 7–15 個工作天</td></tr></table>
 </div></section>
 <section class="wrap"><div class="points">${p.points.map(([a,b])=>`<div class="rv"><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div></section>
 <section class="sec"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">You may also like</span><h2 class="h2">其他床墊</h2></div></div><div class="rail">${db.products().filter(x=>x.id!==p.id).slice(0,6).map(card).join('')}</div></div></section>${footer()}`};
pages.product.after=(q,id)=>{const p=db.product(id);if(!p)return;let size=p.sizes[0].id,qty=1,i=0,firm={L:'偏軟',R:'偏硬'};const stage=$('#stage');
 const imgs=$$('img',stage),th=$$('#thumbs button');const go=n=>{i=n;imgs.forEach((x,k)=>x.classList.toggle('on',k===i));th.forEach((x,k)=>x.classList.toggle('on',k===i))};
 th.forEach(b=>b.onclick=()=>{set3d(false);go(+b.dataset.i)});
 let ls=null;const set3d=on=>{stage.classList.toggle('is3d',on);$$('.mode button',stage).forEach(b=>b.classList.toggle('on',(b.dataset.m==='3d')===on));
  if(on&&!ls){const lb=$('#plbls');const m={};p.layers.forEach(id=>{const d=document.createElement('div');d.className='lbl on';d.innerHTML=`<div class="t"><b>${SG3D.LAYER_INFO[id].n}</b></div>`;lb.appendChild(d);m[id]=d});
   ls=new SG3D.LayerScene(stage,p.layers,{p:0,gap:.34,dist:6.8,auto:true,onFrame:sc=>{sc.anchors().forEach(o=>{const d=m[o.id];if(!d)return;d.style.flexDirection=o.left?'row-reverse':'row';d.style.transform=`translate(${o.left?o.x-d.offsetWidth:o.x}px,${o.y-d.offsetHeight/2}px)`})}});
   $('canvas',stage)&&stage.insertBefore($('canvas',stage),$('#plbls'));scenes.push(ls);setTimeout(()=>ls.setProgress(1),300)}};
 $$('.mode button',stage).forEach(b=>b.onclick=()=>set3d(b.dataset.m==='3d'));
 const custom=()=>size==='custom'?{w:+$('#cw').value,l:+$('#cl').value}:null;
 const price=()=>{const c=custom();const ok=!c||(c.w>=60&&c.l>=150);$('#price').textContent=ok?nt(db.priceOf(p,size,c)*qty):'請輸入尺寸';return ok};
 $$('#sizes .optb').forEach(b=>b.onclick=()=>{size=b.dataset.s;$$('#sizes .optb').forEach(x=>x.classList.toggle('on',x===b));$('#custom').classList.toggle('on',size==='custom');
  const tf=$('#twof');if(tf)tf.style.opacity=/^d/.test(size)||size==='custom'?1:.4;price()});
 ['cw','cl'].forEach(k=>$('#'+k).oninput=price);
 $$('.firm').forEach(g=>$$('button',g).forEach(b=>b.onclick=()=>{$$('button',g).forEach(x=>x.classList.toggle('on',x===b));firm[g.dataset.side]=b.textContent}));
 $('#qm').onclick=()=>{qty=Math.max(1,qty-1);$('#qv').textContent=qty;price()};$('#qp').onclick=()=>{qty=Math.min(9,qty+1);$('#qv').textContent=qty;price()};
 const tf=$('#twof');if(tf)tf.style.opacity=.4;
 $('#add').onclick=e=>{if(!price())return toast('請輸入訂製的寬與長（公分）');const s=p.sizes.find(s=>s.id===size);const c=custom();
  db.addToCart({pid:p.id,name:p.name,img:p.img,size,sizeName:c?`訂製 ${c.w}×${c.l} cm`:`${s.name}（${s.dim}）`,custom:c,firm:p.twofeel&&(/^d/.test(size)||c)?`左${firm.L}・右${firm.R}`:'',price:db.priceOf(p,size,c),qty});
  flyToCart(e.currentTarget,p.img);setTimeout(openCart,650)};
 price()};
function flyToCart(from,src){const r=from.getBoundingClientRect(),to=$('#cartBtn').getBoundingClientRect();const im=document.createElement('img');im.src=src;
 Object.assign(im.style,{position:'fixed',zIndex:500,left:r.left+r.width/2-40+'px',top:r.top-20+'px',width:'80px',height:'80px',objectFit:'cover',borderRadius:'50%',transition:'all .7s cubic-bezier(.6,-0.2,.4,1)',pointerEvents:'none'});
 document.body.appendChild(im);requestAnimationFrame(()=>Object.assign(im.style,{left:to.left+to.width/2-10+'px',top:to.top+to.height/2-10+'px',width:'20px',height:'20px',opacity:.3}));setTimeout(()=>im.remove(),750)}

/* ── 購物車抽屜 ── */
function openCart(){renderCart();$('#drawer').classList.add('on');$('#scrim').classList.add('on');document.body.classList.add('lock')}
function renderCart(){const c=db.cart();
 $('#cartBody').innerHTML=c.length?c.map(x=>`<div class="line-item"><img src="${x.img}" alt=""><div><h4>${esc(x.name)}</h4><div class="v">${esc(x.sizeName)}${x.firm?'<br>'+esc(x.firm):''}</div>
  <div class="r"><div class="qty"><button data-q="${x.id}" data-d="-1">−</button><span>${x.qty}</span><button data-q="${x.id}" data-d="1">+</button></div><b>${nt(x.price*x.qty)}</b></div><button class="rm" data-rm="${x.id}">移除</button></div></div>`).join('')
  :`<div class="empty"><svg viewBox="0 0 120 80" fill="none" stroke="#9DB4CB" stroke-width="2"><rect x="10" y="40" width="100" height="22" rx="8"/><path d="M20 62v8M100 62v8"/><path d="M44 30c-4-10 8-18 16-10 8-8 20 0 16 10" stroke="#EE9C8A"/></svg><p>購物車還是空的</p><p class="mt"><a class="btn btn-dark btn-sm" href="#/shop">去逛逛床墊</a></p></div>`;
 $('#cartFoot').innerHTML=c.length?`<div class="sum"><span>小計</span><span>${nt(db.cartTotal())}</span></div><div class="sum"><span>配送安置</span><span>有電梯免費</span></div><div class="sum total"><span>合計</span><span>${nt(db.cartTotal())}</span></div>
  <a class="btn btn-dark" href="#/checkout" style="width:100%;margin-top:14px" id="goCk">前往結帳 ${I.arrow}</a><p class="small center" style="margin-top:10px">示意價格・預覽版不會真的扣款</p>`:'';
 $$('[data-q]',$('#drawer')).forEach(b=>b.onclick=()=>{const it=db.cart().find(x=>x.id===b.dataset.q);db.setQty(it.id,it.qty+ +b.dataset.d)});
 $$('[data-rm]',$('#drawer')).forEach(b=>b.onclick=()=>db.removeItem(b.dataset.rm));const g=$('#goCk');if(g)g.onclick=closeAll}

/* ── 結帳 ── */
pages.checkout=()=>{if(!db.cart().length)return`<section class="page-top"><div class="wrap center"><h1 class="h1">購物車是空的</h1><p class="mt"><a class="btn btn-dark" href="#/shop">去選床墊</a></p></div></section>${footer()}`;
 const u=db.me()||{};return`<section class="page-top" style="padding-bottom:30px"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 結帳</div><h1 class="h1">結帳</h1></div></section>
 <section class="wrap checkout"><form id="ckf" class="form" novalidate><div class="steps"><div class="on">1　收件資料</div><div>2　配送安置</div><div>3　付款</div></div>
  ${db.me()?'':`<div class="note" style="margin-bottom:6px">已經是會員？<a class="link" href="#" id="ckLogin">登入</a>，訂單會自動存進會員中心。也可以直接以訪客身分結帳。</div>`}
  <div class="box"><h3>收件資料</h3><div class="form"><div class="two"><label>姓名<input class="field" name="name" required value="${esc(u.name||'')}"></label><label>手機<input class="field" name="phone" required pattern="[0-9\\-+ ]{8,}" value="${esc(u.phone||'')}"></label></div>
   <label>Email<input class="field" type="email" name="email" required value="${esc(u.email||'')}"></label>
   <div class="two"><label>縣市<select class="field" name="city">${['台北市','新北市','基隆市','桃園市','新竹市','新竹縣','宜蘭縣','苗栗縣','台中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','台南市','高雄市','屏東縣','花蓮縣','台東縣'].map(c=>`<option ${c==='新北市'?'selected':''}>${c}</option>`).join('')}</select></label><label>樓層<input class="field" type="number" name="floor" min="1" max="60" value="1"></label></div>
   <label>地址<input class="field" name="addr" required value="${esc((u.addresses||[])[0]||'')}"></label></div></div>
  <div class="box"><h3>配送安置</h3><div class="radio"><label><input type="radio" name="lift" value="yes" checked><span>有電梯<small>配送及安置服務不另收費</small></span></label><label><input type="radio" name="lift" value="no"><span>沒有電梯<small>3 樓以下免樓層費；4 樓（含）以上由物流司機現場代收樓層費</small></span></label></div>
   <label class="chk mt"><input type="checkbox" name="haul"> 需要把舊床墊搬到一樓（同等物值免費；舊床墊需自行聯繫環保單位回收）</label>
   <label class="mt" style="display:grid;gap:7px;font-size:12.5px;letter-spacing:.14em;color:var(--ink2)">方便聯絡的時段・備註<textarea class="field" name="note" placeholder="例如：平日晚上 7 點後、需要先量床架尺寸"></textarea></label></div>
  <div class="box"><h3>付款方式</h3><div class="radio"><label><input type="radio" name="pay" value="card" checked><span>信用卡<small>正式上線後串接金流（綠界／藍新等），預覽版不會扣款</small></span></label><label><input type="radio" name="pay" value="atm"><span>ATM 轉帳<small>客服致電確認後提供帳號</small></span></label><label><input type="radio" name="pay" value="store"><span>到門市付款<small>三重旗艦店</small></span></label></div></div>
  <label class="chk"><input type="checkbox" name="agree" required> 我了解所有床墊皆為訂單完成後製作，訂製尺寸一經確認無法取消或退款。</label><div class="err" id="ckErr"></div>
  <button class="btn btn-dark" style="width:100%">送出訂單 ${I.arrow}</button></form>
 <aside class="side"><div class="box"><h3>訂單內容</h3>${db.cart().map(x=>`<div class="line-item" style="grid-template-columns:64px 1fr"><img src="${x.img}" style="width:64px;height:72px" alt=""><div><h4>${esc(x.name)} × ${x.qty}</h4><div class="v">${esc(x.sizeName)}${x.firm?'・'+esc(x.firm):''}</div><b>${nt(x.price*x.qty)}</b></div></div>`).join('')}
  <div class="sum mt"><span>小計</span><span>${nt(db.cartTotal())}</span></div><div class="sum"><span>配送安置</span><span>依樓層</span></div><div class="sum total"><span>合計</span><span>${nt(db.cartTotal())}</span></div>
  <div class="note mt">下單後客服會致電確認配送時間。製作約 7–15 個工作天。</div></div></aside></section>${footer()}`};
pages.checkout.after=()=>{const f=$('#ckf');if(!f)return;const l=$('#ckLogin');if(l)l.onclick=e=>{e.preventDefault();authModal('login',()=>route())};
 const steps=$$('.steps div');f.addEventListener('focusin',e=>{const b=e.target.closest('.box');const i=$$('.box',f).indexOf(b);steps.forEach((s,k)=>s.classList.toggle('on',k<=i))});
 f.onsubmit=e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(f));if(!f.checkValidity()){$('#ckErr').textContent='請把必填欄位填完整，並勾選同意。';f.reportValidity();return}
  const o=db.placeOrder({ship:{name:fd.name,phone:fd.phone,email:fd.email,city:fd.city,addr:fd.addr,floor:+fd.floor,lift:fd.lift,haul:!!fd.haul,note:fd.note},pay:fd.pay});
  if(db.me()&&!(db.me().addresses||[]).length)db.updateMe({addresses:[fd.addr],phone:db.me().phone||fd.phone});
  go('#/thanks/'+o.id)}};
pages.thanks=(q,id)=>{const o=db.orders().find(o=>o.id===id);return`<section class="page-top"><div class="wrap done"><svg viewBox="0 0 100 100" fill="none" stroke="#1E84C4" stroke-width="3"><circle cx="50" cy="50" r="40" opacity=".25"/><path class="ck" d="M32 51l12 12 24-26"/></svg>
 <span class="eyebrow mt">Thank you</span><h1 class="h1 split" style="margin-top:14px">謝謝，訂單成立了。</h1>
 <p class="lead rv" style="margin:20px auto 0;max-width:560px">訂單編號 <b>${esc(id)}</b>${o?`・合計 ${nt(o.total)}`:''}。客服會在一個工作天內致電與您確認細節與配送時間。</p>
 <p class="mt rv">${db.me()?`<a class="btn btn-dark" href="#/account/orders">查看訂單進度</a>`:`<a class="btn btn-dark" href="#" id="regAfter">加入會員，追蹤訂單</a>`}　<a class="btn btn-line" href="#/">回首頁</a></p></div></section>${footer()}`};
pages.thanks.after=()=>{const r=$('#regAfter');if(r)r.onclick=e=>{e.preventDefault();authModal('register',()=>go('#/account'))}};

/* ── 會員：登入／註冊彈窗 ── */
function authModal(mode='login',done){const box=$('#modalBox');
 const draw=()=>{box.innerHTML=`<button class="x" id="mx">×</button><span class="eyebrow">Member</span><h2 class="h3" style="margin-top:12px">${mode==='login'?'歡迎回來':'加入鷗鷗睏會員'}</h2>
  <div class="tabs"><button class="${mode==='login'?'on':''}" data-m="login">登入</button><button class="${mode==='register'?'on':''}" data-m="register">註冊</button></div>
  <form class="form" id="af">${mode==='register'?`<label>姓名<input class="field" name="name" required autocomplete="name"></label><label>手機<input class="field" name="phone" autocomplete="tel"></label>`:''}
  <label>Email<input class="field" type="email" name="email" required autocomplete="email"></label><label>密碼<input class="field" type="password" name="password" required minlength="8" autocomplete="${mode==='login'?'current-password':'new-password'}" placeholder="至少 8 碼"></label>
  ${mode==='register'?`<label class="chk"><input type="checkbox" name="news" checked> 收到活動與新品消息</label><label class="chk"><input type="checkbox" required> 我同意會員條款與隱私權政策</label>`:''}
  <div class="err" id="aerr"></div><button class="btn btn-dark">${mode==='login'?'登入':'建立帳號'}</button></form>
  <p class="small center mt">會員可以：追蹤訂單進度・線上保固登錄・預約試躺試睡・收藏床墊</p>`;
  $('#mx').onclick=closeAll;$$('.tabs button',box).forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  $('#af').onsubmit=async e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(e.target));try{if(mode==='login')await db.login(fd.email,fd.password);else await db.register({...fd,news:!!fd.news});
   closeAll();toast(mode==='login'?`${db.me().name}，歡迎回來`:'註冊完成，歡迎加入');done&&done()}catch(er){$('#aerr').textContent=er.message}}};
 draw();$('#modal').classList.add('on');$('#scrim').classList.add('on');document.body.classList.add('lock')}

/* ── 會員中心 ── */
pages.account=(q,tab='overview')=>{const u=db.me();
 if(!u)return`<section class="page-top"><div class="wrap split2"><div><span class="eyebrow">Member</span><h1 class="h1 split">會員中心。</h1><p class="lead rv">登入後可以追蹤訂單進度、線上登錄保固、預約試躺與試睡，也能收藏喜歡的床墊。</p>
  <p class="mt rv"><button class="btn btn-dark" id="li">登入</button>　<button class="btn btn-line" id="rg">註冊新會員</button></p></div><div class="mask"><img src="${D.img.couple2}" alt="" loading="lazy"></div></div></section>${footer()}`;
 const T=[['overview','總覽'],['orders','我的訂單',db.myOrders().length],['warranty','保固登錄',db.myWarranties().length],['booking','預約試躺',db.myBookings().length],['wish','我的收藏',db.wish().length],['profile','個人資料']];
 return`<section class="page-top" style="padding-bottom:40px"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 會員中心</div><h1 class="h1">會員中心</h1></div></section>
 <section class="wrap acct"><nav>${T.map(([k,n,c])=>`<button class="${k===tab?'on':''}" data-t="${k}">${n}${c?`<small>${c}</small>`:''}</button>`).join('')}<button data-t="logout">登出</button></nav><div id="acctBody">${acctTab(tab,u)}</div></section>${footer()}`};
function acctTab(tab,u){const O=db.myOrders(),Wr=db.myWarranties(),B=db.myBookings();
 const stIdx=s=>['new','confirm','ship','done'].indexOf(s);
 if(tab==='overview')return`<div class="member"><div class="av"><img src="img/mark.png" alt="" style="width:54px"></div><div><span class="small" style="color:rgba(255,247,234,.6)">會員編號 ${esc(u.id)}</span><h3>${esc(u.name)}，晚安。</h3><span class="small" style="color:rgba(255,247,234,.6)">加入於 ${u.created.slice(0,10)}</span></div><svg class="wave" viewBox="0 0 300 100"><path d="M0 60c40-30 80 30 120 0s80-30 120 0 60 20 60 20v40H0z" fill="#fff"/></svg></div>
  <div class="kpis"><div class="kpi"><b>${O.length}</b><span>訂單</span></div><div class="kpi"><b>${Wr.length}</b><span>保固卡</span></div><div class="kpi"><b>${B.length}</b><span>預約</span></div><div class="kpi"><b>${db.wish().length}</b><span>收藏</span></div></div>
  <div class="box"><h3>快速開始</h3><div class="perks" style="margin:0"><a href="#/account/warranty">${I.shield}<span><b>登錄保固</b><br><span class="small">買了床墊？登錄後隨時查保固期限</span></span></a><a href="#/book">${I.bed}<span><b>預約試躺・試睡</b><br><span class="small">選門市與時段，我們幫你留位</span></span></a></div></div>
  ${O[0]?`<div class="box"><h3>最新訂單</h3>${orderBlock(O[0])}</div>`:''}`;
 if(tab==='orders')return O.length?O.map(o=>`<div class="box">${orderBlock(o)}</div>`).join(''):`<div class="box empty">還沒有訂單。<p class="mt"><a class="btn btn-dark btn-sm" href="#/shop">去選床墊</a></p></div>`;
 if(tab==='warranty')return`<div class="box"><h3>登錄保固</h3><p class="small" style="margin-bottom:16px">在門市或網路購買的鷗鷗睏床墊，都可以在這裡登錄。我們確認購買紀錄後，保固卡會變成「已確認」。</p>
  <form class="form" id="wf"><div class="two"><label>床款<select class="field" name="pid">${db.products(true).map(p=>`<option value="${p.id}">${esc(p.name)}（${p.warranty} 年）</option>`).join('')}</select></label><label>購買日期<input class="field" type="date" name="date" required max="${new Date().toISOString().slice(0,10)}"></label></div>
  <div class="two"><label>購買門市／通路<select class="field" name="where">${D.stores.map(s=>`<option>${esc(s.name)}</option>`).join('')}<option>官網</option></select></label><label>床墊標籤序號（選填）<input class="field" name="serial" placeholder="床墊側邊標籤上的編號"></label></div>
  <button class="btn btn-dark">登錄保固</button></form></div>
  <div class="wcards mt">${Wr.map(w=>{const p=db.product(w.pid);return`<div class="wcard"><span class="small" style="color:rgba(255,255,255,.7)">${w.status==='ok'?'已確認':'審核中'}・${esc(w.where)}</span><br><b>${esc(p?p.name:w.pid)}</b><p class="small" style="color:rgba(255,255,255,.75);margin-top:8px">購買 ${w.date}<br>保固至 ${w.end}</p><span class="yrs">${p?p.warranty:''}<small style="font-size:14px">yrs</small></span></div>`}).join('')}</div>
  <p class="small mt">* 保固實際範圍依各床款保固條款。</p>`;
 if(tab==='booking')return(B.length?B.map(b=>`<div class="box"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3 style="margin:0">${esc(b.type)}・${esc(b.storeName)}</h3><span class="pill ${b.status==='ok'?'g':b.status==='cancel'?'r':'y'}">${b.status==='ok'?'已確認':b.status==='cancel'?'已取消':'等待確認'}</span></div><p class="mt" style="margin-top:10px">${esc(b.date)}　${esc(b.time)}・${esc(b.people)} 位</p>${b.note?`<p class="small">${esc(b.note)}</p>`:''}</div>`).join(''):`<div class="box empty">還沒有預約。</div>`)+`<p class="mt"><a class="btn btn-dark" href="#/book">新增預約</a></p>`;
 if(tab==='wish'){const L=db.products().filter(p=>db.wish().includes(p.id));return L.length?`<div class="grid">${L.map(card).join('')}</div>`:`<div class="box empty">還沒有收藏。逛床墊時點右上角的愛心就會出現在這裡。</div>`}
 if(tab==='profile')return`<div class="box"><h3>個人資料</h3><form class="form" id="pf"><div class="two"><label>姓名<input class="field" name="name" value="${esc(u.name)}" required></label><label>手機<input class="field" name="phone" value="${esc(u.phone)}"></label></div><label>Email<input class="field" value="${esc(u.email)}" disabled></label><label>常用地址<input class="field" name="addr" value="${esc((u.addresses||[])[0]||'')}"></label><label class="chk"><input type="checkbox" name="news" ${u.news?'checked':''}> 收到活動與新品消息</label><button class="btn btn-dark">儲存</button></form></div>
  <div class="box"><h3>變更密碼</h3><form class="form" id="pwf"><div class="two"><label>目前密碼<input class="field" type="password" name="o" required></label><label>新密碼<input class="field" type="password" name="n" required minlength="8"></label></div><div class="err" id="pwe"></div><button class="btn btn-line">更新密碼</button></form></div>`;
 return''}
function orderBlock(o){const i=['new','confirm','ship','done'].indexOf(o.status);return`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b>訂單 ${esc(o.id)}</b><div class="small">${o.created.slice(0,16).replace('T',' ')}・${nt(o.total)}</div></div><span class="pill ${o.status==='cancel'?'r':o.status==='done'?'g':'b'}">${db.STATUS[o.status]}</span></div>
 ${o.status==='cancel'?'':`<div class="timeline">${['訂單成立','確認・製作中','安排配送','送達安置'].map((s,k)=>`<div class="${k<=i?'on':''}">${s}</div>`).join('')}</div>`}
 <div class="small mt" style="margin-top:12px">${o.items.map(x=>`${esc(x.name)}・${esc(x.sizeName)}${x.firm?'・'+esc(x.firm):''} × ${x.qty}`).join('<br>')}</div>`}
pages.account.after=(q,tab='overview')=>{const li=$('#li'),rg=$('#rg');if(li){li.onclick=()=>authModal('login',()=>route());rg.onclick=()=>authModal('register',()=>route());return}
 $$('.acct nav button').forEach(b=>b.onclick=()=>{if(b.dataset.t==='logout'){db.logout();toast('已登出');go('#/');return}go('#/account/'+b.dataset.t)});
 const wf=$('#wf');if(wf)wf.onsubmit=e=>{e.preventDefault();db.registerWarranty(Object.fromEntries(new FormData(wf)));toast('保固登錄完成，我們確認後會更新狀態');route()};
 const pf=$('#pf');if(pf)pf.onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(pf));db.updateMe({name:f.name,phone:f.phone,addresses:f.addr?[f.addr]:[],news:!!f.news});toast('已儲存')};
 const pw=$('#pwf');if(pw)pw.onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(pw));try{await db.changePw(f.o,f.n);pw.reset();toast('密碼已更新')}catch(er){$('#pwe').textContent=er.message}}};

/* ── 預約試躺／試睡 ── */
pages.book=(q)=>{const st=q.get('store')||'sanchong';const u=db.me()||{};const min=new Date(Date.now()+864e5).toISOString().slice(0,10);
 return`<section class="page-top"><div class="wrap split2" style="align-items:start"><div><div class="crumb"><a href="#/">首頁</a> / 預約</div><span class="eyebrow">Book a visit</span><h1 class="h1 split">來躺躺看。</h1>
 <p class="lead rv">非常歡迎您親臨鷗鷗睏門市試躺，來躺躺坐坐，感受真正的舒適與支撐。如果試躺還不足以感受，我們也提供試睡服務，請事先預約，以便安排最適合的試睡環境。</p>
 <div class="mask mt2"><img src="${D.img.couple}" alt="" style="aspect-ratio:5/4" loading="lazy"></div></div>
 <form class="box form rv" id="bf"><h3>預約資料</h3><div class="radio" style="grid-template-columns:1fr 1fr"><label><input type="radio" name="type" value="到店試躺" checked><span>到店試躺<small>約 30–60 分鐘</small></span></label><label><input type="radio" name="type" value="預約試睡"><span>預約試睡<small>需事先安排</small></span></label></div>
  <label>門市<select class="field" name="store">${D.stores.map(s=>`<option value="${s.id}" ${s.id===st?'selected':''}>${esc(s.name)}・${esc(s.address)}</option>`).join('')}</select></label>
  <div class="two"><label>日期<input class="field" type="date" name="date" required min="${min}"></label><label>時段<select class="field" name="time">${['11:00','13:00','14:30','16:00','17:30','19:00'].map(t=>`<option>${t}</option>`).join('')}</select></label></div>
  <div class="two"><label>姓名<input class="field" name="name" required value="${esc(u.name||'')}"></label><label>手機<input class="field" name="phone" required value="${esc(u.phone||'')}"></label></div>
  <label>人數<select class="field" name="people"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label>
  <label>想試的床款・備註<textarea class="field" name="note" placeholder="例如：想比較海洋之星和鷗硬、兩個人喜歡的軟硬不同"></textarea></label>
  <p class="small">三重旗艦店週一公休；萬家福、新月廣場門市依賣場營業時間為準。送出後門市會再與您確認。</p>
  <button class="btn btn-dark">送出預約 ${I.arrow}</button></form></div></section>${footer()}`};
pages.book.after=()=>{const f=$('#bf');f.onsubmit=e=>{e.preventDefault();if(!f.checkValidity())return f.reportValidity();const d=Object.fromEntries(new FormData(f));const s=D.stores.find(s=>s.id===d.store);
 const date=new Date(d.date);if(d.store==='sanchong'&&date.getDay()===1){toast('三重旗艦店週一公休，請換一天');return}
 db.book({...d,storeName:s.name});toast('預約已送出，門市會再與您聯繫確認');go(db.me()?'#/account/booking':'#/')}};

/* ── 品牌故事 ── */
pages.about=()=>`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 品牌故事</div><span class="eyebrow">About Sleepy Gulls</span><h1 class="h1 split">40 年的堅持。</h1><p class="lead rv">打造舒適無毒的居家環境。</p></div></section>
 <section class="wrap"><div class="mask clip" style="border-radius:var(--r)"><img src="${D.img.family}" alt="鷗鷗睏家族" style="width:100%;aspect-ratio:21/9;object-fit:cover"></div></section>
 <section class="sec"><div class="wrap split2"><div><span class="eyebrow rv">Made in Taiwan</span><h2 class="h2 split">正港台灣製造，<br>安心無毒好睡眠。</h2></div>
  <div><p class="lead rv">台灣有超過九成的過敏患者對塵蟎過敏，其中寢具、枕頭、床墊就佔了 40%。鷗鷗睏床墊誕生於四十年經驗的在地工廠，嚴選通過 MIT 認證的高品質材料，全無毒、抗菌防蟎。</p>
  <p class="lead rv mt">我們更創新設計一張床墊、兩種躺感，讓伴侶之間不再需要妥協，各自找到最適合的舒適睡眠。選擇鷗鷗睏，讓我們陪您一起入睡、安心到天亮。</p></div></div></section>
 <section class="sec sand"><div class="wrap split2"><div class="mask"><img src="${D.img.craft}" alt="MIT 匠心工藝" loading="lazy"></div><div><span class="eyebrow rv">Craft</span><h2 class="h2 split">MIT 匠心工藝，<br>四十年卓越見證。</h2>
  <p class="lead rv">以床墊為起點，擁有四十年的歷史，年輕的鷗老闆接手後打造全新品牌「鷗鷗睏家居」，專注於打造全無毒防蟎床墊。力求通過精湛工藝與精選原料，賦予床墊無可取代的質感，每一處細節皆為極致睡眠而生。</p></div></div></section>
 <section class="sec"><div class="wrap split2"><div><span class="eyebrow rv">Home</span><h2 class="h2 split">不只床墊，<br>一站完成你的家。</h2><p class="lead rv">鷗鷗睏不僅提供床墊、沙發，還提供各式家具。從柔軟舒適的床墊到實用的衣櫃、桌椅，透過多色搭配，輕鬆打造不同風格，享受無毒、環保、安全、美觀、理想中的居家空間。</p><p class="mt rv"><a class="btn btn-line" href="#/homes">看真實開箱 ${I.arrow}</a></p></div>
  <div class="wall sm">${[...D.homes.sofa.slice(0,8),...D.homes.cabinet.slice(0,8)].map((s,i)=>`<i class="rv rv-d${i%4}"><img src="${s}" alt="" loading="lazy" draggable="false"></i>`).join('')}</div></div></section>
 <section class="sec dark"><div class="wrap split2"><div class="mask"><img src="${D.img.sign}" alt="鷗鷗睏家居招牌" loading="lazy"></div><div><span class="eyebrow rv">Family</span><h2 class="h2 split">溫暖您的家。</h2><p class="lead rv">鷗老闆全家投入鷗鷗睏家居，共同建立發展品牌，家庭成員相互支持、鼓勵，共同面對挑戰並分享喜悅。家庭團結與合作精神融入到鷗鷗睏的經營，成為溫暖而充滿關愛的品牌文化。</p></div></div></section>
 <section class="sec dark" style="padding-top:0"><div class="wrap"><div class="film" id="film" data-cur="播放"><video src="media/brandfilm.mp4" poster="img/brandfilm-poster.webp" playsinline preload="none"></video><div class="play"><span>PLAY</span></div><div class="cap">鷗鷗睏・品牌形象</div></div></div></section>${footer()}`;
pages.about.after=()=>film($('#film'));

/* ── 認證 ── */
pages.certs=()=>`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 無毒認證</div><span class="eyebrow">Certifications</span><h1 class="h1 split">為什麼要選<br>無毒材質的床墊？</h1>
 <p class="lead rv">我們的床墊獲得歐盟 REACH、法國 GREENFIRST® 等多項國際認證，Tencel 中空天絲棉有效排放熱氣、不悶熱。生產過程符合綠色製程標準，讓您在享受舒適睡眠的同時，也為地球盡一份心力。</p></div></section>
 <section class="wrap"><div class="certs">${CERTS.map((c,i)=>`<div class="cert rv rv-d${i%4}"><div class="in"><div class="f"><img src="${c.img}" alt="${c.n}"><b>${c.n}</b><span>${c.s}</span></div><div class="b"><b>${c.n}</b>${c.d}</div></div></div>`).join('')}</div></section>
 ${[['REACH 法規','REACH 是歐盟針對化學物質安全的高標準法規，涵蓋泡棉、布料、膠水、金屬零件等所有寢具會使用到的材料。如果說國際認證是睡眠世界的「飛航標準」，那 REACH 就像是鷗鷗睏海鷗們每天遵守的航圖。',['泡棉（PU、HR、記憶膠）：避免塑化劑、甲醛、DMF、有機錫化合物等可能揮發的風險物質。','天然乳膠：遠離亞硝胺、重金屬與有害揮發物。','表布、車縫線與染整工序：不使用歐盟禁止的偶氮染料，並嚴控重金屬、甲醛與全氟化合物（PFAS）。','膠水與輔料：保持低氣味、低揮發，並提供完整 SDS 與 REACH 符合聲明。','金屬零件（獨立筒彈簧、五金）：鍍層不含六價鉻與有害重金屬。'],D.img['c-reach']],
  ['法國 GREENFIRST® 防螨認證','專門針對天然防螨處理的環保認證，確保織物、床墊等產品具備防螨效果，同時不含對人體有害的化學成分。',['天然植萃配方：使用檸檬、薰衣草、尤加利等植物萃取物驅趕塵蟎，無化學藥劑殘留。','防螨持久：對塵蟎的防護效果長達至少 30 次洗滌（適用於織品）。','無毒安全：不含殺蟲劑與有害化學物質，經歐盟 REACH 法規測試。','環保友善：通過 OEKO-TEX Standard 100 國際環保紡織品認證。'],D.img['c-greenfirst']],
  ['TENCEL™ 中空天絲棉','TENCEL™ 是一種嫘縈（再生纖維素纖維），主要來自永續管理的木材，透過環保封閉式製程將木漿轉化為纖維。',['極致親膚，細緻柔軟：觸感絲滑柔順，不易刺激肌膚。','吸濕排汗，透氣涼爽：吸濕力比棉高 50%，特別適合台灣潮濕氣候。','天然抗菌抑異味：濕度調節能力降低細菌孳生機率。','環保永續：生產溶劑可回收超過 99%，獲得歐盟 EU Ecolabel 環保認證。','耐用不易起毛球：多次清洗仍保持柔軟與光澤。'],D.img['c-tencel']]].map(([h,p,l,im],i)=>`
 <section class="sec ${i%2?'sand':''}"><div class="wrap split2"><div class="${i%2?'':''}"><span class="eyebrow rv">0${i+1}</span><h2 class="h2 split" style="margin:16px 0 20px">${h}</h2><p class="lead rv">${p}</p></div>
  <div class="rv"><img src="${im}" alt="${h}" style="width:120px;aspect-ratio:1;object-fit:contain;margin-bottom:24px;border-radius:0"><ul style="list-style:none">${l.map(x=>`<li style="padding:14px 0;border-bottom:1px solid var(--line);display:flex;gap:12px"><span style="color:var(--blue)">✓</span><span>${x}</span></li>`).join('')}</ul></div></div></section>`).join('')}${footer()}`;

/* ── 睡眠新知 ── */
pages.journal=()=>`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 睡眠新知</div><span class="eyebrow">Sleep journal</span><h1 class="h1 split">從鷗鷗睏開始，<br>解決睡眠大小事。</h1></div></section>
 <section class="wrap" style="padding-bottom:120px"><div class="posts">${D.articles.map(postCard).join('')}</div></section>${footer()}`;
pages.article=(q,slug)=>{const a=D.articles.find(a=>a.slug===slug);if(!a)return pages.notfound();
 const body=a.body.filter((t,i)=>!(i<2&&(t.includes(a.title.replace(/[？?【】]/g,'').slice(0,5)))));
 const html=body.map(t=>{const s=t.trim();if(s.length<=22&&!/[，。、；：！？,.]$/.test(s)&&!/[，。]/.test(s))return`<h3>${esc(s)}</h3>`;return`<p>${esc(s)}</p>`}).join('').replace(/(<h3>[^<]*<\/h3>)(?=<h3>)/g,m=>m.replace('h3>','h4>').replace('</h3>','</h4>'));
 const i=D.articles.indexOf(a),nx=D.articles[(i+1)%D.articles.length];
 return`<section class="page-top" style="padding-bottom:40px"><div class="wrap" style="max-width:860px"><div class="crumb"><a href="#/">首頁</a> / <a href="#/journal">睡眠新知</a></div><h1 class="h1 split" style="font-size:clamp(34px,5vw,64px)">${esc(a.title)}</h1><p class="lead rv">${esc(a.sub)}</p></div></section>
 <section class="wrap"><article class="article"><div class="cover mask"><img src="${a.cover}" alt=""></div>${html}<p class="src">原文：<a class="link" href="${a.src}" target="_blank" rel="noopener">鷗鷗睏官網</a></p>
 <div class="box mt2" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap"><div><span class="small">下一篇</span><h3 class="h3" style="margin-top:4px">${esc(nx.title)}</h3></div><a class="btn btn-dark" href="#/journal/${nx.slug}">繼續閱讀 ${I.arrow}</a></div></article></section>${footer()}`};

/* ── 真實開箱── */
pages.homes=(q)=>{const t=q.get('t')||'bed';const N={bed:'床墊、床架',sofa:'沙發、茶几',cabinet:'餐桌、衣櫃'};
 return`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 真實開箱</div><span class="eyebrow">Real deliveries, real homes</span><h1 class="h1 split">這麼多人，<br>把鷗鷗睏帶回家。</h1><p class="lead" style="margin-top:18px">每一張，都是真實送到客人家裡的照片。</p></div></section>
 <section class="wrap" style="padding-bottom:120px"><div class="bar"><div class="chips">${Object.entries(N).map(([k,v])=>`<a class="chip ${k===t?'on':''}" href="#/homes?t=${k}" style="display:inline-flex;align-items:center">${v}</a>`).join('')}</div><span class="small">鷗鷗睏客戶實際配送安置照片</span></div>
 <div class="wall" id="hg">${D.homes[t].map((s,i)=>`<i class="rv rv-d${i%4}"><img src="${s}" alt="" loading="lazy" draggable="false"></i>`).join('')}</div></section>${footer()}`};


/* ── 門市 ── */
pages.stores=()=>`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 門市</div><span class="eyebrow">Where to find us</span><h1 class="h1 split">鷗鷗睏在哪裡。</h1><p class="lead rv">全台門市資訊。官方 LINE：@469xzquv・IG：sleepy__gulls・FB：鷗鷗睏家居</p></div></section>
 <section class="wrap" style="padding-bottom:60px">${storesHTML()}</section>
 <section class="sec sand"><div class="wrap split2"><div><span class="eyebrow rv">Delivery</span><h2 class="h2 split">專人配送，<br>安置到位。</h2><p class="lead rv">製作完成後，我們安排專人配送並協助將商品安置至您指定的位置。有電梯不另收費；無電梯 3 樓以下免樓層費，4 樓（含）以上由物流司機現場代收樓層費。</p></div><div class="mask"><img src="${D.img.deliver}" alt="" loading="lazy"></div></div></section>${footer()}`;

/* ── 常見問題 ── */
pages.faq=()=>`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 常見問題</div><span class="eyebrow">FAQ</span><h1 class="h1 split">常見問題。</h1></div></section><section class="wrap" style="padding-bottom:120px">${faqHTML()}</section>${footer()}`;

/* ── 活動 ── */
pages.events=()=>`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 活動訊息</div><span class="eyebrow">Events</span><h1 class="h1 split">活動訊息。</h1></div></section>
 <section class="wrap"><div class="event" id="eventBox"></div></section>
 <section class="sec"><div class="wrap"><h2 class="h3" style="margin-bottom:24px">過去的活動</h2><div class="posts">
 ${[['ev-father','爸氣升級，睡眠升級','2026/8/1–9/15・指定床墊滿 10,000 折 1,000，加購指定床架、床頭再享 88 折'],['ev-mother','母親節活動','床墊滿 NT$10,000 折 NT$1,000，送法國天絲無毒枕與 3M 天絲床包組']].map(([k,h,p])=>`<div class="post rv"><div class="ph"><img src="${D.img[k]}" alt="" loading="lazy" style="object-fit:contain;background:var(--paper)"></div><h3>${h}<span class="pill" style="margin-left:10px;vertical-align:middle">活動結束</span></h3><p>${p}</p></div>`).join('')}</div></div></section>${footer()}`;
pages.events.after=()=>eventBox($('#eventBox'));

/* ── 尺寸指南（互動）── */
pages.size=()=>`<section class="page-top"><div class="wrap"><div class="crumb"><a href="#/">首頁</a> / 尺寸指南</div><span class="eyebrow">Size guide</span><h1 class="h1 split">床墊尺寸指南。</h1><p class="lead rv">台灣床墊通常使用「台尺」或「公分」。選一個尺寸，看看放進 4 × 4 公尺房間的樣子。</p></div></section>
 <section class="wrap" style="padding-bottom:120px"><div class="sizer"><div><div class="opts" id="sz">${D.sizes.map((s,i)=>`<button class="optb ${i===2?'on':''}" data-w="${s.dim.split(' × ')[0]}" data-l="${parseInt(s.dim.split(' × ')[1])}"><b>${s.name}</b><span>${s.dim}</span></button>`).join('')}</div>
  <div class="note mt">1 台尺 ≈ 30.3 公分。買床墊前，請先量床架內框的寬與長；鷗鷗睏可依任意尺寸訂製，約 1–2 週完成。</div><p class="mt"><a class="btn btn-dark" href="#/shop">去選床墊 ${I.arrow}</a></p></div>
  <div class="room" id="room"><div class="mat" id="mt"><span class="w" id="mw"></span><span class="l" id="ml"></span></div></div></div></section>${footer()}`;
pages.size.after=()=>{const set=b=>{$$('#sz .optb').forEach(x=>x.classList.toggle('on',x===b));const w=+b.dataset.w,l=+b.dataset.l,R=$('#room').clientWidth/400;$('#mt').style.width=w*R+'px';$('#mt').style.height=l*R+'px';$('#mw').textContent=w+' cm';$('#ml').textContent=l+' cm'};
 $$('#sz .optb').forEach(b=>b.onclick=()=>set(b));set($('#sz .optb.on'))};

/* ── 聯絡 ── */
pages.contact=()=>`<section class="page-top"><div class="wrap split2" style="align-items:start"><div><div class="crumb"><a href="#/">首頁</a> / 聯繫我們</div><span class="eyebrow">Contact</span><h1 class="h1 split">聯繫鷗鷗睏。</h1><p class="lead rv">請寄送訊息給我們，我們會盡快回覆您。急件請直接撥打三重旗艦店 02-2971-6660，或加 LINE @469xzquv。</p></div>
 <form class="box form rv" id="cf"><div class="two"><label>姓氏<input class="field" name="last" required></label><label>名字<input class="field" name="first" required></label></div><label>電子信箱<input class="field" type="email" name="email" required></label><label>主旨<input class="field" name="subject" required></label><label>您的訊息<textarea class="field" name="body" required></textarea></label><button class="btn btn-dark">送出 ${I.arrow}</button></form></div></section>${footer()}`;
pages.contact.after=()=>{const f=$('#cf');f.onsubmit=e=>{e.preventDefault();db.message(Object.fromEntries(new FormData(f)));f.reset();toast('感謝您提交以上資訊！')}};
pages.notfound=()=>`<section class="page-top"><div class="wrap center"><h1 class="h1">找不到這一頁</h1><p class="lead mt">小鷗可能把它帶去睡覺了。</p><p class="mt"><a class="btn btn-dark" href="#/">回首頁</a></p></div></section>${footer()}`;

/* ═════════ 路由＋轉場 ═════════ */
function go(h){if(location.hash===h)route();else location.hash=h}
let first=true,busy=false;
function parse(){const h=location.hash.slice(1)||'/';const[path,qs]=h.split('?');const seg=path.split('/').filter(Boolean);return{name:seg[0]||'home',arg:seg[1],q:new URLSearchParams(qs||'')}}
const NAME={'':'home',product:'product',journal:'journal'};
let again=false;
async function route(){if(busy){again=true;return}const r=parse();let key=r.name;if(key==='journal'&&r.arg)key='article';const page=pages[key]||pages.notfound;
 if(!first){busy=true;await curtain(true)}
 destroyScenes();closeAll();$('#view').innerHTML=page(r.q,r.arg);scrollTo(0,0);
 $$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+r.name));
 document.title=({home:'鷗鷗睏家居 Sleepy Gulls｜全無毒床墊・四十年製床工廠',shop:'床墊選購｜鷗鷗睏',about:'品牌故事｜鷗鷗睏',certs:'無毒認證｜鷗鷗睏',journal:'睡眠新知｜鷗鷗睏',article:'睡眠新知｜鷗鷗睏',stores:'門市｜鷗鷗睏',faq:'常見問題｜鷗鷗睏',account:'會員中心｜鷗鷗睏',checkout:'結帳｜鷗鷗睏',book:'預約試躺｜鷗鷗睏',homes:'真實開箱｜鷗鷗睏',product:(db.product(r.arg)||{}).name+'｜鷗鷗睏'})[key]||'鷗鷗睏家居';
 page.after&&page.after(r.q,r.arg);bindFooter();animate($('#view'));dispatchEvent(new Event('scroll'));
 if(!first){await curtain(false);busy=false}first=false;if(again){again=false;route()}}
function curtain(cover){return new Promise(res=>{const p=$('#cpath'),c=$('#curtain');const t0=performance.now(),D=cover?650:700;c.classList.toggle('on',cover);
 (function f(t){const k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  if(cover){const y=130-130*e,q=y-30*Math.sin(e*Math.PI);p.setAttribute('d',`M0 130 L100 130 L100 ${y} Q50 ${q} 0 ${y}Z`)}
  else{const y=130*e,q=y+30*Math.sin(e*Math.PI);p.setAttribute('d',`M0 0 L100 0 L100 ${130-y} Q50 ${130-q} 0 ${130-y}Z`)}
  if(k<1)requestAnimationFrame(f);else{if(!cover)p.setAttribute('d','M0 130 L100 130 L100 130 Q50 130 0 130Z');res()}})(t0)})}
addEventListener('hashchange',route);
addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(a&&a.getAttribute('href')===location.hash){e.preventDefault();scrollTo({top:0,behavior:'smooth'})}});

/* 啟動 */
document.addEventListener('click',e=>{const c=e.target.closest('.cert');if(c)c.classList.toggle('flip')});
shell();
route();
let ld=0;const done=()=>{if(ld++)return;setTimeout(()=>$('#loader').classList.add('done'),350)};
if(document.readyState==='complete')setTimeout(done,900);else{addEventListener('load',()=>setTimeout(done,600));setTimeout(done,2600)}
window.SG_KB={FAQ,CERTS,STORE_INFO,priceOf:(p,s)=>db.priceOf(p,s)};
})();
