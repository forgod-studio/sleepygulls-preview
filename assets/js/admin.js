(function(){
'use strict';
const db=SG.db,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nt=n=>'NT$ '+Number(n||0).toLocaleString('en-US');const dt=s=>s?s.slice(0,16).replace('T',' '):'';
const toast=m=>{const t=$('#toast');t.querySelector('span').textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
const PAY={card:'信用卡',atm:'ATM 轉帳',store:'門市付款'};const SC={new:'y',confirm:'b',ship:'b',done:'g',cancel:'r'};
let tab=location.hash.slice(1)||'dash';

function gate(){const first=!db.adminSet();$('#app').innerHTML=`<div class="gate"><form class="bx form" id="g"><img src="img/logo.png" alt="鷗鷗睏" style="width:90px;margin:0 auto 10px"><span class="eyebrow">Admin</span><h2 class="h3" style="margin:10px 0 6px">鷗鷗睏管理後台</h2>
 <p class="small">${first?'第一次使用：請設定後台密碼（至少 8 碼）。':'請輸入後台密碼。'}</p><input class="field" type="password" name="pw" required minlength="${first?8:1}" placeholder="後台密碼" autofocus>
 <div class="err" id="ge"></div><button class="btn btn-dark">${first?'設定並進入':'登入'}</button><a class="small center" href="./">← 回到官網</a></form></div>`;
 $('#g').onsubmit=async e=>{e.preventDefault();const pw=e.target.pw.value;if(first){await db.adminInit(pw);await db.adminLogin(pw);draw()}else if(await db.adminLogin(pw))draw();else $('#ge').textContent='密碼不正確'}}

const TABS=[['dash','儀表板'],['orders','訂單'],['products','商品與價格'],['bookings','預約試躺'],['warranty','保固登錄'],['members','會員'],['messages','聯絡訊息'],['settings','公告與資料']];
function draw(){if(!db.adminOk())return gate();
 const badge={orders:db.orders().filter(o=>o.status==='new').length,bookings:db.bookings().filter(b=>b.status==='pending').length,warranty:db.warranties().filter(w=>w.status==='pending').length,messages:db.messages().filter(m=>!m.read).length};
 $('#app').innerHTML=`<div class="adm"><aside><a class="logo" href="./" style="color:var(--cream)"><img src="img/mark-white.png" alt="" style="width:44px"><span>鷗鷗睏<small style="color:rgba(255,247,234,.6)">ADMIN</small></span></a>
 ${TABS.map(([k,n])=>`<button class="${k===tab?'on':''}" data-t="${k}">${n}${badge[k]?`<small>${badge[k]}</small>`:''}</button>`).join('')}<div class="sp" style="flex:1"></div><button data-t="logout">登出</button></aside>
 <main>${(V[tab]||V.dash)()}</main></div>`;
 $$('aside button').forEach(b=>b.onclick=()=>{if(b.dataset.t==='logout'){db.adminLogout();return gate()}tab=b.dataset.t;location.hash=tab;draw();scrollTo(0,0)});
 (A[tab]||(()=>{}))()}

const V={},A={};
V.dash=()=>{const O=db.orders().filter(o=>o.status!=='cancel'),rev=O.reduce((a,o)=>a+o.total,0);
 const days=[...Array(14)].map((_,i)=>{const d=new Date(Date.now()-(13-i)*864e5).toISOString().slice(0,10);return{d,v:O.filter(o=>o.created.slice(0,10)===d).reduce((a,o)=>a+o.total,0)}});const mx=Math.max(1,...days.map(x=>x.v));
 const top={};O.forEach(o=>o.items.forEach(x=>top[x.name]=(top[x.name]||0)+x.qty));
 return`<h1>儀表板<span class="small">預覽版：資料存在這台裝置的瀏覽器</span></h1>
 <div class="kpis"><div class="kpi"><b>${O.length}</b><span>有效訂單</span></div><div class="kpi"><b style="font-size:26px">${nt(rev)}</b><span>訂單金額</span></div><div class="kpi"><b>${db.users().length}</b><span>會員</span></div><div class="kpi"><b>${db.bookings().filter(b=>b.status==='pending').length}</b><span>待確認預約</span></div></div>
 <div class="box"><h3>近 14 天訂單金額</h3><div class="chart">${days.map(x=>`<div style="height:${x.v/mx*100}%"><b>${x.v?Math.round(x.v/1000)+'k':''}</b><span>${x.d.slice(5)}</span></div>`).join('')}</div><div style="height:24px"></div></div>
 <div class="box"><h3>熱銷床款</h3>${Object.keys(top).length?`<table class="tbl">${Object.entries(top).sort((a,b)=>b[1]-a[1]).map(([n,q])=>`<tr><td>${esc(n)}</td><td>${q} 張</td></tr>`).join('')}</table>`:'<p class="small">還沒有訂單。</p>'}</div>`};

V.orders=()=>{const O=db.orders();return`<h1>訂單<button class="btn btn-line btn-sm" id="csv">匯出 CSV</button></h1><div class="box">${O.length?`<table class="tbl"><tr><th>訂單</th><th>客戶</th><th>內容</th><th>配送</th><th>金額</th><th>狀態</th></tr>
 ${O.map(o=>`<tr><td><b>${o.id}</b><div class="small">${dt(o.created)}</div><div class="small">${PAY[o.pay]||''}</div></td><td>${esc(o.ship.name)}<div class="small">${esc(o.ship.phone)}<br>${esc(o.ship.email)}</div></td>
 <td class="small">${o.items.map(x=>`${esc(x.name)}・${esc(x.sizeName)}${x.firm?'・'+esc(x.firm):''} ×${x.qty}`).join('<br>')}</td>
 <td class="small">${esc(o.ship.city)}${esc(o.ship.addr)}<br>${o.ship.floor}樓・${o.ship.lift==='yes'?'有電梯':'無電梯'}${o.ship.haul?'・搬舊床':''}${o.ship.note?'<br>備註：'+esc(o.ship.note):''}</td>
 <td>${nt(o.total)}</td><td><select data-o="${o.id}">${Object.entries(db.STATUS).map(([k,v])=>`<option value="${k}" ${k===o.status?'selected':''}>${v}</option>`).join('')}</select><div style="margin-top:6px"><span class="pill ${SC[o.status]}">${db.STATUS[o.status]}</span></div></td></tr>`).join('')}</table>`:'<p class="small">還沒有訂單。到前台加購物車、結帳後，訂單會出現在這裡。</p>'}</div>`};
A.orders=()=>{$$('[data-o]').forEach(s=>s.onchange=()=>{db.setOrderStatus(s.dataset.o,s.value);toast('狀態已更新，會員中心會同步顯示');draw()});
 const c=$('#csv');if(c)c.onclick=()=>{const rows=[['訂單','時間','姓名','電話','Email','地址','樓層','電梯','商品','金額','付款','狀態']];
  db.orders().forEach(o=>rows.push([o.id,dt(o.created),o.ship.name,o.ship.phone,o.ship.email,o.ship.city+o.ship.addr,o.ship.floor,o.ship.lift,o.items.map(x=>`${x.name} ${x.sizeName} x${x.qty}`).join(' / '),o.total,PAY[o.pay],db.STATUS[o.status]]));
  const csv='﻿'+rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='鷗鷗睏訂單.csv';a.click()}};

V.products=()=>`<h1>商品與價格</h1><div class="note" style="margin-bottom:14px">「基準價」是雙人 5 尺的價格，其他尺寸依比例換算（單人 ×0.62、單人加大 ×0.72、雙人加大 ×1.18、特大 ×1.32；薄墊以單人為基準）。官網目前沒有公開價格，這裡的數字都是示意，請改成正式售價。</div>
 <div class="box"><table class="tbl"><tr><th>床款</th><th>系列</th><th>保固</th><th>基準價</th><th>上架</th></tr>${db.products(true).map(p=>`<tr><td><div style="display:flex;gap:12px;align-items:center"><img src="${p.img}" style="width:54px;height:54px;object-fit:cover;border-radius:8px"><div><b>${esc(p.name)}</b><div class="small">${esc(p.line)}</div></div></div></td><td>${p.tier}</td><td>${p.warranty} 年</td>
 <td><input class="inline" type="number" step="100" data-p="${p.id}" value="${p.price}"></td><td><input type="checkbox" data-a="${p.id}" ${p.active?'checked':''} style="width:20px;height:20px;accent-color:var(--blue)"></td></tr>`).join('')}</table></div>`;
A.products=()=>{$$('[data-p]').forEach(i=>i.onchange=()=>{db.setCatalog(i.dataset.p,{price:+i.value});toast('價格已更新')});$$('[data-a]').forEach(i=>i.onchange=()=>{db.setCatalog(i.dataset.a,{active:i.checked});toast(i.checked?'已上架':'已下架')})};

V.bookings=()=>{const B=db.bookings();return`<h1>預約試躺・試睡</h1><div class="box">${B.length?`<table class="tbl"><tr><th>日期時段</th><th>類型・門市</th><th>聯絡人</th><th>備註</th><th>狀態</th></tr>${B.map(b=>`<tr><td><b>${esc(b.date)}</b> ${esc(b.time)}<div class="small">送出 ${dt(b.created)}</div></td><td>${esc(b.type)}<div class="small">${esc(b.storeName)}</div></td><td>${esc(b.name)}<div class="small">${esc(b.phone)}・${esc(b.people)} 位</div></td><td class="small">${esc(b.note)}</td>
 <td><select data-b="${b.id}">${[['pending','等待確認'],['ok','已確認'],['cancel','已取消']].map(([k,v])=>`<option value="${k}" ${k===b.status?'selected':''}>${v}</option>`).join('')}</select></td></tr>`).join('')}</table>`:'<p class="small">還沒有預約。</p>'}</div>`};
A.bookings=()=>$$('[data-b]').forEach(s=>s.onchange=()=>{db.setBooking(s.dataset.b,s.value);toast('已更新');draw()});

V.warranty=()=>{const W=db.warranties();return`<h1>保固登錄</h1><div class="box">${W.length?`<table class="tbl"><tr><th>會員</th><th>床款</th><th>購買</th><th>保固至</th><th>序號</th><th>狀態</th></tr>${W.map(w=>{const u=db.users().find(u=>u.id===w.user)||{};const p=db.product(w.pid)||{};return`<tr><td>${esc(u.name)}<div class="small">${esc(u.email)}</div></td><td>${esc(p.name)}</td><td>${esc(w.date)}<div class="small">${esc(w.where)}</div></td><td>${w.end}</td><td>${esc(w.serial||'—')}</td>
 <td><select data-w="${w.id}">${[['pending','審核中'],['ok','已確認'],['reject','查無紀錄']].map(([k,v])=>`<option value="${k}" ${k===w.status?'selected':''}>${v}</option>`).join('')}</select></td></tr>`}).join('')}</table>`:'<p class="small">還沒有保固登錄。</p>'}</div>`};
A.warranty=()=>$$('[data-w]').forEach(s=>s.onchange=()=>{db.setWarranty(s.dataset.w,s.value);toast('已更新');draw()});

V.members=()=>{const U=db.users();return`<h1>會員<span class="small">${U.length} 位・電子報 ${db.subscribers().length} 位</span></h1><div class="box">${U.length?`<table class="tbl"><tr><th>會員</th><th>聯絡</th><th>加入</th><th>訂單</th><th>電子報</th></tr>${U.map(u=>{const O=db.orders().filter(o=>o.user===u.id);return`<tr><td><b>${esc(u.name)}</b><div class="small">${u.id}</div></td><td>${esc(u.email)}<div class="small">${esc(u.phone)}</div></td><td>${u.created.slice(0,10)}</td><td>${O.length} 筆・${nt(O.reduce((a,o)=>a+o.total,0))}</td><td>${u.news?'✓':''}</td></tr>`}).join('')}</table>`:'<p class="small">還沒有會員。</p>'}</div>`};

V.messages=()=>{const M=db.messages();return`<h1>聯絡訊息</h1>${M.length?M.map(m=>`<div class="box" style="${m.read?'opacity:.6':''}"><div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(m.subject)}</b><span class="small">${dt(m.created)}</span></div><p class="small">${esc(m.last)}${esc(m.first)}・${esc(m.email)}</p><p style="margin-top:10px;white-space:pre-wrap">${esc(m.body)}</p>${m.read?'':`<button class="btn btn-line btn-sm mt" data-m="${m.id}">標示已讀</button>`}</div>`).join(''):'<div class="box"><p class="small">還沒有訊息。</p></div>'}`};
A.messages=()=>$$('[data-m]').forEach(b=>b.onclick=()=>{db.raw().messages.find(m=>m.id===b.dataset.m).read=true;db.setNotice(db.notice());draw()});

V.settings=()=>{const n=db.notice()||{};return`<h1>公告與資料</h1>
 <div class="box"><h3>首頁活動區補充公告</h3><p class="small" style="margin-bottom:10px">會顯示在首頁「年末床墊舊換新」倒數下方。留空就不顯示。</p><form class="form" id="nf"><input class="field" name="text" value="${esc(n.text||'')}" placeholder="例如：1/1 元旦正常營業"><button class="btn btn-dark btn-sm">儲存</button></form></div>
 <div class="box"><h3>資料備份</h3><p class="small" style="margin-bottom:12px">預覽版的資料只存在這台裝置。可以匯出 JSON 備份，或在另一台電腦匯入。</p><button class="btn btn-line btn-sm" id="ex">匯出 JSON</button>　<label class="btn btn-line btn-sm">匯入 JSON<input type="file" id="im" accept=".json" hidden></label></div>
 <div class="box"><h3>清除</h3><p class="small" style="margin-bottom:12px">清除這台裝置上所有會員、訂單、預約與價格設定（後台密碼保留）。無法復原。</p><button class="btn btn-sm" style="background:#9A3B2F;color:#fff" id="wipe">清除全部資料</button></div>`};
A.settings=()=>{$('#nf').onsubmit=e=>{e.preventDefault();db.setNotice({text:e.target.text.value.trim()});toast('已儲存')};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([db.exportAll()],{type:'application/json'}));a.download='sleepygulls-backup.json';a.click()};
 $('#im').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{db.importAll(await f.text());toast('已匯入');draw()}catch(er){toast('檔案格式不正確')}};
 $('#wipe').onclick=()=>{if(confirm('確定清除這台裝置上的全部資料？此動作無法復原。')){db.wipe(true);toast('已清除');draw()}}};

db.on(()=>{if(db.adminOk()&&!document.activeElement.matches('input,select,textarea'))draw()});
draw();
})();
