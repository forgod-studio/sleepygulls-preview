/* 預覽密碼門：只讓拿到密碼的人進來試用（靜態網站的簡易保護） */
(function(){
 var K='sg-gate-ok',H='5efa36219db3b163884cfd3b77cf74803650d8ebe849e4f1ca70441b4291ad1e',S='sg-preview-v1';
 var me=document.currentScript,load=(me&&me.dataset.load||'').split(',').filter(Boolean);
 function go(){load.forEach(function(src){var s=document.createElement('script');s.src=src;s.async=false;document.body.appendChild(s)})}
 try{if(localStorage.getItem(K)===H){go();return}}catch(e){}
 var st=document.createElement('style');st.textContent='#sgGate{position:fixed;inset:0;z-index:99999;background:#121C30;color:#FFF6E6;display:grid;place-items:center;font-family:"Noto Sans TC",system-ui,sans-serif}#sgGate .b{width:min(320px,84vw);text-align:center}#sgGate img{width:120px;margin:0 auto 26px;display:block}#sgGate p{font-size:14px;letter-spacing:.08em;opacity:.8;margin:0 0 18px}#sgGate input{width:100%;box-sizing:border-box;padding:14px 16px;border-radius:12px;border:1px solid rgba(255,246,230,.25);background:rgba(255,255,255,.06);color:#FFF6E6;font-size:16px;text-align:center;letter-spacing:.2em;outline:none}#sgGate input:focus{border-color:#C9A45C}#sgGate button{margin-top:12px;width:100%;padding:13px;border:0;border-radius:12px;background:#FFF6E6;color:#121C30;font-size:15px;font-weight:700;letter-spacing:.15em;cursor:pointer}#sgGate .er{color:#ff9b8a;font-size:13px;min-height:20px;margin-top:10px}';
 document.head.appendChild(st);
 var g=document.createElement('div');g.id='sgGate';g.innerHTML='<form class="b"><img src="img/logo-white.png" alt="鷗鷗睏"><p>預覽版・請輸入密碼</p><input type="password" autocomplete="current-password" inputmode="text" aria-label="密碼" autofocus><button type="submit">進入</button><div class="er"></div></form>';
 document.body.appendChild(g);
 var f=g.querySelector('form'),i=g.querySelector('input'),er=g.querySelector('.er');
 f.addEventListener('submit',function(e){e.preventDefault();var v=i.value.trim();
  crypto.subtle.digest('SHA-256',new TextEncoder().encode(S+':'+v)).then(function(b){
   var h=Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('');
   if(h===H){try{localStorage.setItem(K,H)}catch(e){}g.remove();go()}else{er.textContent='密碼不對，再試一次';i.select()}
  })});
})();
