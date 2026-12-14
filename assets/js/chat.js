/* 小鷗客服：網站右下角的聊天室。
   目前在瀏覽器裡用網站自己的資料回答（床款、價格、保固、門市、常見問題、認證），不會亂編。
   之後若要接上真正的 AI：在伺服器端（例如 Cloudflare Worker）放 API 金鑰，
   再把 window.SG_CHAT_ENDPOINT 設成那個網址；這裡會把對話送過去，拿回答案顯示。金鑰絕不放在前端。 */
(function(){
'use strict';
const KEY='sg_chat_v1',LINE='https://line.me/R/ti/p/@469xzquv',TEL='02-2971-6660';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=()=>window.SG_DATA||{products:[],stores:[],sizes:[]};
const KB=()=>window.SG_KB||{FAQ:[],CERTS:[],STORE_INFO:{}};
const nt=n=>'NT$ '+Math.round(n).toLocaleString('en-US');
const prods=()=>{const db=window.SG&&SG.db;return db&&db.products?db.products().filter(p=>p.active!==false):D().products};
const priceFrom=p=>{try{return KB().priceOf?KB().priceOf(p,p.sizes[0].id):p.price*(p.sizes[0].k||1)}catch(e){return p.price}};
const firmW=f=>f>=5?'偏硬':f<=2?'偏軟':'軟硬適中';
const link=(h,t)=>`<a href="${h}" data-go>${t}</a>`;
const pLink=p=>link('#/product/'+p.id,esc(p.name));
const has=(q,...w)=>w.some(x=>q.includes(x));
const NAMES=[['oceanstar',['海洋之星','海洋之心','ocean']],['modules',['模組']],['double',['雙層']],['ouying',['鷗硬']],['classic',['經典']],
 ['memory',['記憶膠']],['latex',['乳膠']],['honeycomb',['鷗買尬','蜂巢']],['wave',['海寶寶・浪','海寶寶浪','冷膠','浪']],['surge',['海寶寶・湧','海寶寶湧','湧']]];
const faq=k=>{const f=KB().FAQ.find(x=>x[0].includes(k));return f?f[1].map(esc).join('<br>'):''};
const DEMO='<small>（預覽版價格為示意，實際以門市報價為準）</small>';
const HUMAN=`想找真人的話：LINE ${link(LINE,'@469xzquv')}、電話 ${TEL}（三重旗艦店），或到 ${link('#/contact','留言給我們')}。`;

function product(p){
 const LI=(window.SG3D&&SG3D.LAYER_INFO)||{};
 const lay=(p.layers||[]).map(id=>LI[id]&&LI[id].n).filter(Boolean);
 return `<b>${esc(p.name)}</b>｜${esc(p.line)}<br>${esc(p.tagline)}。<br>`+
  (lay.length?`結構：${lay.map(esc).join('、')}。<br>`:'')+
  `躺感：${firmW(p.firm)}${p.twofeel?'，雙人尺寸可左右選不同軟硬':''}。保固 ${p.warranty} 年。<br>價格 ${nt(priceFrom(p))} 起${DEMO}<br>${link('#/product/'+p.id,'看'+esc(p.name)+' →')}`}

function answer(raw){
 const q=raw.toLowerCase().replace(/\s+/g,'');const P=prods();
 if(!q)return'';
 if(has(q,'腰痛','背痛','脊椎','痠痛','酸痛','過敏','氣喘','失眠','醫','病','孕'))
  return `小鷗不是醫療人員，沒辦法判斷身體狀況，也不能說哪張床能改善症狀喔。最準的方式是到門市實際躺躺看，跟店員說說你的睡姿和習慣，再一起挑。<br>${link('#/book','預約試躺 →')}`;
 if(has(q,'真人','客服人員','打電話','電話','line','聯絡','聯繫'))return HUMAN;
 const hit=NAMES.find(([,w])=>has(q,...w));const hp=hit&&P.find(p=>p.id===hit[0]);
 if(hp&&!has(q,'比較','差在','差別','哪個好'))return product(hp);
 if(has(q,'比較','差在','差別','不同','哪個好')){const ps=NAMES.filter(([,w])=>has(q,...w)).map(([id])=>P.find(p=>p.id===id)).filter(Boolean);
  if(ps.length>=2)return ps.map(p=>`<b>${esc(p.name)}</b>：${esc(p.line)}，${firmW(p.firm)}，${nt(priceFrom(p))} 起`).join('<br>')+`${DEMO}<br>躺感差異用說的很難比，建議到門市兩張都躺躺看。${link('#/book','預約試躺 →')}`}
 if(has(q,'價格','多少錢','價錢','預算','便宜','貴','幾錢','報價')){
  const L=[...P].sort((a,b)=>priceFrom(a)-priceFrom(b));
  return `各床款的起價（最小尺寸）：<br>${L.map(p=>`${pLink(p)} ${nt(priceFrom(p))} 起`).join('<br>')}${DEMO}`}
 if(has(q,'付款','分期','刷卡','信用卡','匯款','現金','折扣','優惠','特價','活動'))
  return `付款方式、分期和目前的優惠，小鷗這邊沒有確定的資料，怕講錯，請直接問門市：LINE ${link(LINE,'@469xzquv')}、電話 ${TEL}（三重旗艦店）。`;
 if(has(q,'保固'))return `大部分床墊享 <b>全床 10 年保固</b>，薄墊為 3 年。<small>*實際範圍依各床款保固條款。</small><br>買了之後可以在 ${link('#/account/warranty','會員中心登錄保固')}。`;
 if(has(q,'多久','到貨','配送','運送','出貨','送貨','幾天'))return faq('多久可以收到')||'從下單到製作完成約 7～15 個工作天。';
 if(has(q,'上樓','電梯','樓層','搬運'))return faq('搬運上樓');
 if(has(q,'回收','舊床','舊家具'))return faq('回收');
 if(has(q,'訂製','客製','特殊尺寸','訂做'))return faq('訂製尺寸');
 if(has(q,'尺寸','幾尺','大小','單人','雙人','加大'))return `標準尺寸：<br>${D().sizes.map(s=>`${esc(s.name)}（${esc(s.dim)}）`).join('<br>')}<br>也可以依你提供的尺寸訂製，約 1～2 週。`;
 if(has(q,'保養','翻面','對調'))return faq('保養');
 if(has(q,'清潔','髒','污漬','洗'))return faq('清潔');
 if(has(q,'適應','不習慣','新床'))return faq('適應');
 if(has(q,'床單','保潔墊'))return faq('床單');
 if(has(q,'門市','地址','在哪','哪裡','營業','幾點','試躺','試睡','預約','店')){
  const S=D().stores,SI=KB().STORE_INFO;
  return S.map(s=>`<b>${esc(s.name)}</b>：${esc(s.address)}${SI[s.id]&&SI[s.id].hours?'<br><small>'+esc(SI[s.id].hours)+'</small>':''}`).join('<br>')+`<br>${link('#/book','預約試躺・試睡 →')}`}
 if(has(q,'無毒','認證','甲醛','化學','reach','greenfirst','天絲','tencel','防蟎','塵蟎'))
  return KB().CERTS.map(c=>`<b>${esc(c.n)}</b>（${esc(c.s)}）：${esc(c.d)}`).join('<br>')+`<br>${link('#/certs','完整認證說明 →')}`;
 if(has(q,'軟硬','偏硬','偏軟','硬一點','軟一點','太硬','太軟','怎麼選','推薦','適合','哪一張','哪張','選哪')){
  let L=P.filter(p=>p.tier!=='薄墊'),why='';
  if(has(q,'硬')&&!has(q,'軟硬')){L=L.filter(p=>p.firm>=4);why='喜歡偏硬支撐的話，可以先看'}
  else if(has(q,'軟')&&!has(q,'軟硬')){L=L.filter(p=>p.firm<=2);why='喜歡軟一點、被包覆的感覺，可以先看'}
  else if(has(q,'兩個人','2個人','另一半','老公','老婆','伴侶','夫妻')){L=L.filter(p=>p.twofeel);why='兩個人喜好的軟硬不同，可以看左右能選不同軟硬的'}
  else if(has(q,'小孩','兒童','租屋','收納','薄','客房','學生')){L=P.filter(p=>p.tier==='薄墊');why='輕巧好收納的，可以看三折薄墊'}
  else if(has(q,'預算','便宜','平價')){L=[...L].sort((a,b)=>priceFrom(a)-priceFrom(b)).slice(0,3);why='預算有限的話，可以先看'}
  else{L=L.filter(p=>p.tier==='旗艦').concat(L.filter(p=>p.id==='classic'));why='不知道從哪開始的話，可以先看這幾張'}
  if(!L.length)L=P.filter(p=>p.tier!=='薄墊').slice(0,3);
  return `${why}：<br>${L.map(p=>`${pLink(p)}：${esc(p.tagline)}（${firmW(p.firm)}）`).join('<br>')}<br>躺感很個人，最準的還是到門市躺躺看。也可以告訴小鷗：你喜歡偏軟還是偏硬？一個人睡還是兩個人？`}
 if(has(q,'你好','哈囉','嗨','hi','hello','安安','在嗎'))return '嗨！我是小鷗 🐦 床墊、價格、保固、運送、門市，都可以問我。';
 if(has(q,'謝謝','感謝','thx','thanks'))return '不客氣！祝你今晚好好睡，侯哩侯侯啊睏 🌙';
 return `這題小鷗還不太確定，怕講錯 🙏<br>${HUMAN}`}

/* ── 介面 ── */
function mount(){
 if(document.getElementById('sgChat'))return;
 const w=document.createElement('div');w.id='sgChat';w.className='sgc';
 w.innerHTML=`<button class="sgc-fab" id="sgcFab" aria-label="打開小鷗客服"><img src="img/gully-avatar.webp" alt=""><span>問小鷗</span></button>
 <section class="sgc-box" id="sgcBox" role="dialog" aria-label="小鷗客服" aria-hidden="true">
  <header><img src="img/gully-avatar.webp" alt=""><div><b>小鷗客服</b><small>床墊、價格、保固、門市都可以問</small></div><button class="sgc-x" id="sgcX" aria-label="關閉">×</button></header>
  <div class="sgc-log" id="sgcLog" aria-live="polite"></div>
  <div class="sgc-chips" id="sgcChips">${['幫我推薦床墊','軟硬怎麼選','價格多少','保固幾年','多久到貨','門市在哪','無毒認證'].map(t=>`<button>${t}</button>`).join('')}</div>
  <form class="sgc-in" id="sgcF"><input id="sgcI" maxlength="300" placeholder="輸入問題…" autocomplete="off" aria-label="輸入問題"><button aria-label="送出">➤</button></form>
  <p class="sgc-ft">小鷗會用網站上的資料回答，可能不完整；重要事項請以門市為準。</p>
 </section>`;
 document.body.appendChild(w);
 const box=w.querySelector('#sgcBox'),log=w.querySelector('#sgcLog'),inp=w.querySelector('#sgcI');
 let hist=[];try{hist=JSON.parse(sessionStorage.getItem(KEY)||'[]')}catch(e){}
 const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(hist.slice(-40)))}catch(e){}};
 const add=(who,html,keep=true)=>{const m=document.createElement('div');m.className='sgc-m '+who;m.innerHTML=who==='bot'?`<img src="img/gully-avatar.webp" alt=""><p>${html}</p>`:`<p>${html}</p>`;log.appendChild(m);log.scrollTop=log.scrollHeight;if(keep){hist.push([who,html]);save()}return m};
 const greet=()=>add('bot','嗨，我是小鷗！想找什麼樣的床墊？也可以問價格、保固、運送或門市 🌙');
 if(hist.length)hist.forEach(([a,b])=>add(a,b,false));else greet();
 const ask=async t=>{t=t.trim();if(!t)return;add('me',esc(t));inp.value='';
  const ty=add('bot','<i class="sgc-dots"><span></span><span></span><span></span></i>',false);
  let out='';const ep=window.SG_CHAT_ENDPOINT;
  if(ep){try{const r=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist.slice(-12).map(([a,b])=>({role:a==='me'?'user':'assistant',content:b.replace(/<[^>]+>/g,' ')}))})});
   const j=await r.json();if(j&&j.reply)out=esc(j.reply).replace(/\n/g,'<br>')}catch(e){}}
  if(!out){await new Promise(r=>setTimeout(r,420+Math.random()*380));out=answer(t)}
  ty.remove();add('bot',out)};
 const open=v=>{w.classList.toggle('on',v);box.setAttribute('aria-hidden',v?'false':'true');if(v){setTimeout(()=>inp.focus({preventScroll:true}),250);log.scrollTop=log.scrollHeight}};
 w.querySelector('#sgcFab').onclick=()=>open(!w.classList.contains('on'));
 w.querySelector('#sgcX').onclick=()=>open(false);
 w.querySelector('#sgcF').onsubmit=e=>{e.preventDefault();ask(inp.value)};
 w.querySelector('#sgcChips').onclick=e=>{const b=e.target.closest('button');if(b)ask(b.textContent)};
 log.addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(a&&a.getAttribute('href').startsWith('#')&&innerWidth<700)open(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&w.classList.contains('on'))open(false)});
 window.SGChat={open,ask,answer};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
