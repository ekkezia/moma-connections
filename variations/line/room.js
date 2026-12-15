/* Room codes (Kezia, 8 Dec): every circle has its own 4-digit room, so people playing in different places never end up in the same circle.
   - A link without a room (plain /o, the production address): after your name, a "Your room" screen shows a new code; "next" goes in,
     under it, four empty boxes: type a friend's code and the fourth digit takes you into their room (15 Dec, Sofi: one screen, no extra tap).
   - A link with a room (?room=4827, e.g. from a QR code): straight to that waiting room, no room screen.
   - In the waiting room: the code under WAITING ROOM, a QR button (a popup with a QR for this room) and "join another room" at the bottom.
   Going into a room reloads the page with ?room=CODE and skips the welcome (like Draw again).
   Hooks: onboard.js begin() calls window.__needRoom()/__roomScreen(); index.html sets window.__wrY (where WAITING ROOM is drawn).
   ?noroom turns all of this off. */
(function(){
 const qs=new URLSearchParams(location.search);
 if(qs.has('screen')||qs.has('embed')||qs.has('auto')||qs.has('noroom'))return;
 const ROOM=qs.get('room')||'',IS_CODE=/^\d{4}$/.test(ROOM),FONT='"Fira Sans Condensed",system-ui,sans-serif',BTN='1.5px solid rgba(20,18,16,.55)';
 const newCode=()=>String(1000+Math.floor(Math.random()*9000));
 let own=null;try{own=sessionStorage.getItem('line-room-own')}catch(_){}if(!own){own=IS_CODE?ROOM:newCode();try{sessionStorage.setItem('line-room-own',own)}catch(_){}}
 function enter(code){try{sessionStorage.setItem('line-again','1')}catch(_){}const u=new URL(location.href);u.searchParams.set('room',code);u.searchParams.set('v',Date.now());location.replace(u.href)}
 const css=document.createElement('style');css.textContent=`
#rmS{position:fixed;inset:0;z-index:85;background:#f1eee6;display:none;font-family:${FONT};color:#141210;touch-action:manipulation}
#rmS.on{display:block}
#rmS .lab{position:absolute;top:18%;width:100%;text-align:center;font:700 13px ${FONT};letter-spacing:.08em;opacity:.45}
#rmS .h{position:absolute;top:36%;width:100%;text-align:center;font:800 clamp(22px,6.4vw,28px)/1.2 ${FONT};padding:0 34px;box-sizing:border-box}
#rmS .row{position:absolute;top:calc(36% + 86px);left:0;right:0;display:flex;align-items:center;justify-content:center;gap:9px}
#rmS .d{width:min(13vw,54px);height:min(17.5vw,72px);border:2.5px solid #141210;border-radius:16px;background:#f7f1e4;display:grid;place-items:center;font:800 min(9.5vw,38px) ${FONT};box-sizing:border-box}
#rmS .d.e{color:rgba(20,18,16,.25)}#rmS .d.c{border-color:#2e9e5b;box-shadow:0 0 0 4px rgba(46,158,91,.2)}#rmS .d.c::after{content:'';width:3px;height:52%;background:#2e9e5b;border-radius:2px;animation:rmBl 1s steps(1) infinite}@keyframes rmBl{50%{opacity:0}}
#rmS .nv{width:52px;display:flex;flex-direction:column;align-items:center;background:none;border:0;padding:6px 0;font:500 14px ${FONT};color:rgba(20,18,16,.6);cursor:pointer}
#rmS .nv b{font:300 34px/1 system-ui;color:#141210}#rmS .nv[disabled]{opacity:.3;cursor:default}
#rmS .lk,#rmJ{white-space:nowrap;background:none;border:0;font:600 16px ${FONT};color:rgba(20,18,16,.6);text-decoration:underline;text-underline-offset:4px;cursor:pointer;padding:8px}
#rmS .lk{position:absolute;top:calc(36% + 200px);left:50%;transform:translateX(-50%)}
#rmS .or{position:absolute;top:calc(36% + 196px);width:100%;text-align:center;font:600 16px ${FONT};color:rgba(20,18,16,.6)}
#rmS .row2{position:absolute;top:calc(36% + 228px);left:0;right:0;display:flex;justify-content:center;gap:9px;cursor:text}
#rmS .row2 .d{width:min(11vw,46px);height:min(15vw,62px);font-size:min(8vw,32px);border-style:dashed;border-color:rgba(20,18,16,.45);background:transparent}
#rmS .row2 .d.c{border-style:solid;border-color:#2e9e5b}#rmS .row2 .d.f{border-style:solid;border-color:#141210;background:#f7f1e4}
#rmS .row2.go .d{border-color:#2e9e5b;background:#e3f2e8}
#rmS input{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
#rmW{position:fixed;left:0;right:0;z-index:5;display:none;justify-content:center;align-items:center;gap:8px;pointer-events:none}
body.naming:not(.playing):not(.ended):not(.afterEnd):not(.cover) #rmW.ok{display:flex}
#rmW .mc{display:flex;gap:4px}#rmW .mc i{font:800 15px ${FONT};font-style:normal;width:22px;height:30px;border:${BTN};border-radius:8px;background:#e3ded3;color:rgba(20,18,16,.75);display:grid;place-items:center;box-sizing:border-box}
#rmW .qb{pointer-events:auto;width:34px;height:34px;border-radius:50%;border:${BTN};background:rgba(247,241,228,.85);display:grid;place-items:center;padding:0;cursor:pointer}
#rmJ{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 22px);z-index:5;display:none}
body.naming:not(.playing):not(.ended):not(.afterEnd):not(.cover) #rmJ{display:block}
#rmP{position:fixed;inset:0;z-index:90;background:rgba(30,26,22,.38);display:none;align-items:center;justify-content:center;font-family:${FONT}}
#rmP.on{display:flex}
#rmP .card{position:relative;width:min(84vw,340px);background:#f1eee6;border:${BTN};border-radius:28px;padding:50px 0 26px;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.25)}
#rmP .x{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:${BTN};background:transparent;font:500 20px system-ui;cursor:pointer;color:#141210}
#rmP .mc{display:inline-flex;gap:4px}#rmP .mc i{font:800 15px ${FONT};font-style:normal;width:22px;height:30px;border:${BTN};border-radius:8px;background:#e3ded3;color:rgba(20,18,16,.75);display:grid;place-items:center;box-sizing:border-box}
#rmP .q{margin:16px auto 0;width:min(64vw,250px);aspect-ratio:1;border:${BTN};border-radius:24px;background:#fff;padding:16px;box-sizing:border-box}
#rmP canvas{width:100%;height:100%;image-rendering:pixelated;display:block}
#rmP .t{margin-top:16px;font:500 17px ${FONT};color:rgba(20,18,16,.8)}#rmP .t b{color:#d9a400;font-weight:800}`;
 document.head.appendChild(css);
 const QI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#141210" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v7M14 20h3"/></svg>';
 const mini=c=>'<span class="mc">'+[...c].map(d=>'<i>'+d+'</i>').join('')+'</span>';
 function build(){
  // the room screen
  // one screen: your own code (next goes in), and under it four empty boxes for a friend's code (the fourth digit goes straight in). 15 Dec, Sofi.
  const S=document.createElement('div');S.id='rmS';S.innerHTML='<div class="lab">YOUR ROOM</div><div class="h">Your room code is</div><div class="row"><button class="nv" id="rmBack"><b>‹</b>back</button><div class="ds" style="display:flex;gap:9px"></div><button class="nv" id="rmNext"><b>›</b>next</button></div><div class="or">or join a friend: type their code</div><div class="row2" role="button" aria-label="Type a friend\'s room code"></div><input id="rmIn" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Friend\'s room code">';
  document.body.appendChild(S);
  const ds=S.querySelector('.ds'),d2=S.querySelector('.row2'),inp=S.querySelector('#rmIn'),nx=S.querySelector('#rmNext');let cancel=null,going=false,focused=false;
  ds.innerHTML=[...own].map(ch=>'<div class="d">'+ch+'</div>').join('');
  const draw=()=>{const v=inp.value;d2.innerHTML=[0,1,2,3].map(i=>{const ch=v[i],cur=focused&&i===v.length;return '<div class="d'+(ch?' f':(cur?' c':''))+'">'+(ch||'')+'</div>'}).join('')};
  const focus=()=>{try{inp.focus()}catch(_){}};
  inp.addEventListener('focus',()=>{focused=true;draw()});inp.addEventListener('blur',()=>{focused=false;draw()});
  inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,4);draw();if(/^\d{4}$/.test(inp.value)&&!going){going=true;d2.classList.add('go');inp.blur();setTimeout(()=>enter(inp.value),350)}});
  d2.addEventListener('click',focus);
  nx.onclick=()=>{if(!going){going=true;enter(own)}};
  S.querySelector('#rmBack').onclick=()=>{S.classList.remove('on');inp.blur();if(cancel)cancel()};
  window.__roomScreen=(m,onCancel)=>{cancel=onCancel||null;inp.value='';going=false;d2.classList.remove('go');draw();S.classList.add('on');if(m==='join')setTimeout(focus,60)};
  // the waiting room: code, QR button, join another room
  if(IS_CODE){const W=document.createElement('div');W.id='rmW';W.innerHTML=mini(ROOM)+'<button class="qb" aria-label="Show this room\'s QR code">'+QI+'</button>';document.body.appendChild(W);
   (function place(){requestAnimationFrame(place);const y=window.__wrY;if(typeof y==='number'){W.style.top=Math.round(y+14)+'px';W.classList.add('ok')}})();
   const P=document.createElement('div');P.id='rmP';P.innerHTML='<div class="card"><button class="x" aria-label="Close">×</button>'+mini(ROOM)+'<div class="q"><canvas></canvas></div><div class="t">Scan to join <b></b></div></div>';document.body.appendChild(P);
   const close=()=>P.classList.remove('on');P.addEventListener('click',e=>{if(e.target===P||e.target.classList.contains('x'))close()});
   W.querySelector('.qb').onclick=e=>{e.stopPropagation();let nm='';try{const L=window.__lobby||[],nmOf=window.__nameOf;nm=(nmOf&&L[0]&&nmOf(L[0]))||localStorage.getItem('line-name')||''}catch(_){}P.querySelector('.t b').textContent=nm||'this room';P.classList.add('on');qr(P.querySelector('canvas'),new URL('../../?room='+ROOM,location.href).href)};
  }
  const J=document.createElement('button');J.id='rmJ';J.className='lk';J.textContent='join another room';J.onclick=e=>{e.stopPropagation();window.__roomScreen('join',null)};
  document.body.appendChild(J);
 }
 function qr(cv,text){const go=()=>{try{const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),s=8;cv.width=cv.height=n*s;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n*s,n*s);g.fillStyle='#141210';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))g.fillRect(c*s,r*s,s,s)}catch(_){}};
  if(window.qrcode)return go();const sc=document.createElement('script');sc.src='../../present/vendor/qrcode.js';sc.onload=go;document.head.appendChild(sc)}
 window.__needRoom=()=>!ROOM;
 if(document.body)build();else addEventListener('DOMContentLoaded',build);
})();
