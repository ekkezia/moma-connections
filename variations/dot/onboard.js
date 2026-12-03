// Onboarding for phones: you learn each gesture by doing it, on a practice paper, then shake to begin on a fresh canvas.
// Self-contained: it only needs the page's Start button (#start) and, for sound, window.SND.unlock().
(()=>{
const qs=new URLSearchParams(location.search);if(qs.has('screen')||qs.has('classic')||qs.has('retired'))return;
const sheet=document.getElementById('sheet'),startBtn=document.getElementById('start');if(!sheet||!startBtn)return;
// ---------- elements ----------
const css=document.createElement('style');css.textContent=`
#ob{position:fixed;inset:0;z-index:12;background:#f1eee6;touch-action:none}
#ob canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#ob button{position:absolute;font:600 16px "Fira Sans Condensed",system-ui,sans-serif;color:#141210;background:rgba(255,252,244,.5);border:1.5px solid rgba(20,18,16,.55);min-height:44px;min-width:64px;padding:0 16px;cursor:pointer;border-radius:255px 18px 225px 18px/18px 225px 18px 255px}
#ob button:focus-visible{outline:3px solid #1d4aa6;outline-offset:2px}
#obNext,#obMore{opacity:0!important;pointer-events:none!important}
#obSkip{left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 18px);border:0!important;background:transparent!important;font-weight:600!important;font-size:15px!important;opacity:.6;text-decoration:underline;text-underline-offset:3px}
#obNext{right:calc(env(safe-area-inset-right) + 14px);bottom:calc(env(safe-area-inset-bottom) + 14px)}
#obMore{right:calc(env(safe-area-inset-right) + 10px);top:calc(env(safe-area-inset-top) + 8px);border:0!important;background:transparent!important;font-weight:400!important;font-size:14px!important;opacity:.6;min-width:44px!important}
#obReload{left:calc(env(safe-area-inset-left) + 8px);top:calc(env(safe-area-inset-top) + 6px);border:0!important;background:transparent!important;min-width:44px!important;padding:0!important;opacity:.55}
#obReload svg{width:22px;height:22px;fill:none;stroke:#141210;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#obLive{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;document.head.appendChild(css);
const ob=document.createElement('div');ob.id='ob';ob.innerHTML='<canvas aria-hidden="true"></canvas><div id="obLive" aria-live="polite"></div><button id="obReload" type="button" aria-label="Reload the latest version" title="Reload the latest version"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5"/></svg></button><button id="obMore" type="button" aria-label="Settings and credits">settings</button><button id="obSkip" type="button" style="display:none">Skip tutorial</button><button id="obNext" type="button">Next</button>';
document.body.appendChild(ob);const cv=ob.querySelector('canvas'),g=cv.getContext('2d'),live=ob.querySelector('#obLive');
// ---------- a boiling, hand-drawn line ----------
const N=x=>{const i=Math.floor(x),f=x-i,h=k=>{const s=Math.sin(k*127.1+311.7)*43758.5453;return s-Math.floor(s)},u=f*f*(3-2*f);return h(i)*(1-u)+h(i+1)*u};
let BO=0;const jit=(seed,amp)=>(N(seed+BO*17.3)-.5)*2*amp,INK='#141210',PAL=['#d0281c','#f3c21f','#1d4aa6','#2e8b4a','#141210'],KINDS=['circle','triangle','eye','star'];
function wline(pts,o={}){const{amp=1.4,seed=1,w=3,col=INK,close=false}=o;g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();let k=0;const P=close?[...pts,pts[0]]:pts;
 for(let i=0;i<P.length-1;i++){const[x0,y0]=P[i],[x1,y1]=P[i+1],L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/8));for(let j=i?1:0;j<=n;j++){const u=j/n,x=x0+(x1-x0)*u+jit(seed+k*.37,amp),y=y0+(y1-y0)*u+jit(seed+50+k*.37,amp);k++;k>1?g.lineTo(x,y):g.moveTo(x,y)}}g.stroke()}
function rrect(w,h,r){const p=[];[[w/2-r,-h/2+r,-90],[w/2-r,h/2-r,0],[-w/2+r,h/2-r,90],[-w/2+r,-h/2+r,180]].forEach(([cx,cy,a0])=>{for(let a=0;a<=90;a+=30){const t=(a0+a)*Math.PI/180;p.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}});return p}
function phone(cx,cy,s,rot,seed,col){g.save();g.translate(cx,cy);g.rotate(rot);const w=34*s,h=62*s,r=7*s; // a clean phone, the same drawing as the phones in the waiting circle
 g.fillStyle='rgba(255,252,244,.85)';g.strokeStyle=col||INK;g.lineWidth=2.4*s;g.lineJoin='round';g.lineCap='round';g.beginPath();g.roundRect?g.roundRect(-w/2,-h/2,w,h,r):g.rect(-w/2,-h/2,w,h);g.fill();g.stroke();
 g.beginPath();g.moveTo(-5*s,-25*s);g.lineTo(5*s,-25*s);g.stroke();g.restore()}
function marks(cx,cy,s,seed){[-1,1].forEach(d=>{for(let k=0;k<2;k++){const x=cx+d*(28+k*9)*s;wline([[x,cy-(12-k*4)*s],[x+d*3*s,cy],[x,cy+(12-k*4)*s]],{seed:seed+k+d*3,w:2*s,amp:.9*s})}})}
function shape(kind,x,y,r,col,seed,still){if(!(r>1.5))return;const j=still?()=>0:jit;g.save();g.translate(x+j(seed,.8),y+j(seed+1,.8));g.fillStyle=col;
 if(kind==='star'){g.strokeStyle=col;g.lineWidth=Math.max(2,r*.14);g.lineCap='round';for(let k=0;k<4;k++){const a=k*Math.PI/4+.3;g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(-Math.cos(a)*r,-Math.sin(a)*r);g.stroke()}}
 else if(kind==='crescent'){g.beginPath();g.arc(0,0,r,0,7);g.arc(r*.42,-r*.12,r*.85,0,7,true);g.fill('evenodd')}
 else if(kind==='triangle'){g.beginPath();g.moveTo(0,-r);g.lineTo(r*.95,r*.75);g.lineTo(-r*.95,r*.75);g.closePath();g.fill()}
 else if(kind==='eye'){g.fillStyle='#f7f1e4';g.strokeStyle=INK;g.lineWidth=Math.max(1.5,r*.12);g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*.95,r,0);g.quadraticCurveTo(0,r*.95,-r,0);g.fill();g.stroke();g.fillStyle=col;g.beginPath();g.arc(0,0,r*.36,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(0,0,r*.14,0,7);g.fill()}
 else{g.beginPath();g.arc(0,0,r*.8,0,7);g.fill()}g.restore()}
function arrow(x0,y,x1,s,seed){const P=[];for(let u=0;u<=1;u+=.1)P.push([x0+(x1-x0-10*s)*u,y+Math.sin(u*Math.PI*2)*7*s*(1-u)]);wline(P,{w:5*s,amp:.9*s,seed});
 g.fillStyle=INK;g.beginPath();g.moveTo(x1+4*s,y);g.lineTo(x1-14*s,y-11*s);g.lineTo(x1-10*s,y);g.lineTo(x1-14*s,y+11*s);g.closePath();g.fill();g.fillStyle=PAL[0];g.beginPath();g.arc(x0,y,6*s,0,7);g.fill()}
function txt(str,x,y,size,o={}){const{weight=800,seed=3,align='center',alpha=1}=o;g.save();g.globalAlpha=alpha;g.translate(x+jit(seed,.7),y+jit(seed+9,.7));g.rotate(jit(seed+3,.012));g.font=`${weight} ${size}px "Fira Sans Condensed",system-ui,sans-serif`;g.textAlign=align;g.textBaseline='middle';g.fillStyle=INK;g.fillText(str,0,0);g.restore()}
const TITLE=new Image();TITLE.src='title.png'; // the title, written with the game's own line
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
// ---------- the practice paper: what you draw while learning stays until you begin ----------
const paper=document.createElement('canvas'),pg=paper.getContext('2d');let W=0,H=0,D=1;
function size(){D=Math.min(2,devicePixelRatio||1);W=ob.clientWidth;H=ob.clientHeight;cv.width=W*D;cv.height=H*D;const old=paper.width?paper:null,keep=old&&document.createElement('canvas');if(keep){keep.width=old.width;keep.height=old.height;keep.getContext('2d').drawImage(old,0,0)}
 paper.width=W*D;paper.height=H*D;if(keep)pg.drawImage(keep,0,0,paper.width,paper.height);if(!brush.x){brush.x=W/2;brush.y=H*.5}}
const brush={x:0,y:0,vx:0,vy:0},tilt={x:0,y:0},keys={};let mat=0,drawn=0,lastP=null;
// ---------- the lobby: phones see each other as soon as the page opens (before the game starts) ----------
// Everyone computes the same wandering lines from the shared clock, so a line that leaves one phone enters the next at the same height.
let LN=4,LME=1,liveRow=false,lch=null;const meInfo=window.__me||{id:Math.random().toString(36).slice(2,8),t:Date.now()};
(async()=>{try{if(!window.supabase)await window.sbReady;if(!window.supabase||!window.__sb)return;const room=(qs.get('room')||(document.getElementById('room')||{}).value||'miro');
 lch=window.supabase.createClient(window.__sb.url,window.__sb.key).channel('lobby2-'+room,{config:{presence:{key:meInfo.id}}});
 lch.on('presence',{event:'sync'},()=>{const st=lch.presenceState(),ids=Object.keys(st).sort((a,b)=>(st[a][0].t-st[b][0].t)||(a<b?-1:1)),i=ids.indexOf(meInfo.id);window.__lobby=ids;try{window.__onLobby&&window.__onLobby()}catch(_){}if(i>=0){LN=ids.length;LME=i;liveRow=true}});
 lch.subscribe(st=>{if(st==='SUBSCRIBED')lch.track({t:meInfo.t})})}catch(e){}})();
window.__leaveLobby=()=>{try{lch&&lch.untrack&&lch.untrack()}catch(e){}leaveLobby()};
document.addEventListener('visibilitychange',()=>{if(!lch||qs.has('multitab'))return;try{if(document.hidden)lch.untrack();else lch.track({t:meInfo.t})}catch(e){}}); // hidden tabs don't count in the lobby
addEventListener('pagehide',()=>{try{lch&&lch.untrack()}catch(e){}});
function leaveLobby(){try{lch&&lch.unsubscribe&&lch.unsubscribe()}catch(e){}lch=null}
// ---------- steps: each one is passed by doing the gesture (or with Next) ----------
const STEPS=[{k:'wake',say:'One line travels from phone to phone. Tap once to try it'},{k:'tilt',say:'Hold your phone flat, upright, in one hand. Tilt it to draw'},{k:'shake',say:'Shake to stamp'},{k:'shape',say:'The shape changes every few seconds. Wait for the correct shape and stamp it'},{k:'begin',say:'Tap to join the circle'}];
let step=0,stepT=performance.now(),done=false,flash=0;const introT0=performance.now()/1000;
const next=ob.querySelector('#obNext'),skip=ob.querySelector('#obSkip');
function announce(){live.textContent=`Step ${Math.max(1,step)} of 4. ${STEPS[step].say}.`;next.textContent=step===0?'Try it':step===4?'Begin':'Next'}
function go(n){if(done)return;try{window.SND&&window.SND.step&&window.SND.step(n,step)}catch(e){} /* the step's chord: sound.js */if(n>4){begin();return}step=n;stepT=performance.now();flash=performance.now();if(step===1){drawn=0}announce();if(n>1)(window.__haptic||(()=>{}))(25)}
async function wake(){if(step!==0)return;try{window.SND&&window.SND.unlock()}catch(e){}
 try{const de=document.documentElement,rf=window.parent===window&&(de.requestFullscreen||de.webkitRequestFullscreen); /* never from inside a frame (the full-interface simulation) */if(rf&&matchMedia('(pointer:coarse)').matches)Promise.resolve(rf.call(de,{navigationUI:'hide'})).catch(()=>{})}catch(e){}
 try{const a=[];if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission)a.push(DeviceMotionEvent.requestPermission());if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)a.push(DeviceOrientationEvent.requestPermission());await Promise.all(a.map(p=>p.catch(()=>0)))}catch(e){}
 go(1)}
function begin(){if(done)return;done=true;document.body.classList.remove('cover'); /* stay in the lobby so the people still on the intro keep their numbers */cancelAnimationFrame(raf);removeEventListener('devicemotion',onMotion);removeEventListener('deviceorientation',onOri);removeEventListener('keydown',onKey,true);removeEventListener('keyup',onKeyUp,true);
 (window.__haptic||(()=>{}))([40,40,80]);ob.remove();startBtn.click()} // the game starts on a fresh canvas; the practice paper is thrown away
function nav(d){const st0=step;go(step+d);if(done||step===st0)return;pg.save();pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,paper.width,paper.height);pg.restore();brush.x=d>0?16:W-16;brush.vx=d*2.5;brush.vy=0;move.w=undefined} /* a new slide is a new screen: empty paper, and the line comes in from the side it left by, as if from the next phone */
// each slide is a small challenge; "next" opens only when it is done (Skip tutorial is always there)
const FREE=!!window.__free,ok={},KSEQ=['circle','triangle','eye','triangle','star','triangle'];let note=null;
const target=()=>step===1?{x:W*.72,y:H*.68,r:26,kind:'ring',say:'Bring the line here'}:FREE&&(step===2||step===3)?{x:W/2,y:H*.66,r:0,kind:'free',say:step===2?'Shake to stamp it anywhere':'Stamp the new shape too'}:step===2?{x:W*.3,y:H*.66,r:30,kind:'circle',say:'Bring the line here, then shake'}:step===3?{x:W*.68,y:H*.64,r:32,kind:'triangle',say:'Wait for the triangle, then stamp it here'}:null;
if(/[?&]debug/.test(location.search))window.__obDbg=()=>({step,ok:!!ok[step],bx:brush.x,by:brush.y,tg:target(),kind:cur().kind,done});
function passed(){ok[step]=true;flash=performance.now();(window.__haptic||(()=>{}))([30,40,60])}
function shook(){if(step===0)return;const tg=target();
 if(tg&&!ok[step]&&step>1&&tg.kind==='free'){if(step===3&&curK()<1){note={t:performance.now(),s:'Wait for the shape to change'};return}const r=18+Math.random()*16;stamp(brush.x,brush.y,r);passed();try{window.SND&&window.SND.shape(r*2,cur().kind,cur().col)}catch(e){}return}
 if(tg&&!ok[step]&&step>1){const q=cur(),near=Math.hypot(brush.x-tg.x,brush.y-tg.y)<tg.r+22;
  if(!near){note={t:performance.now(),s:'Move the line onto the outline first'};(window.__haptic||(()=>{}))(120);return}
  if(q.kind!==tg.kind){note={t:performance.now(),s:'Wrong shape: wait for the '+tg.kind};(window.__haptic||(()=>{}))(120);return}
  stamp(tg.x,tg.y,tg.r);passed();try{window.SND&&window.SND.shape(tg.r*2,q.kind,q.col)}catch(e){}return}
 const r=(18+Math.random()*16);stamp(brush.x,brush.y,r);(window.__haptic||(()=>{}))(40);try{window.SND&&window.SND.shape(r*2,cur().kind,cur().col)}catch(e){}
}
const CT=3200,CCOL=['red','yellow','blue'],curK=()=>step===3?Math.floor((performance.now()-stepT)/CT):0,cur=()=>{const k=curK();return{kind:step===3?KSEQ[k%6]:KINDS[0],col:CCOL[k%3],left:step===3?1-((performance.now()-stepT)%CT)/CT:1}};
function gshape(c,kind,col,x,y,r,rot){if(window.stamp){window.stamp(c,{shape:kind,color:col,x,y,r,rot:rot||0,lw:3});return true}return false} /* the game's own shapes: flat circle, thin-edged triangle, black star, eye */
function stamp(x,y,r){{const c0=pg,q=cur();c0.save();c0.setTransform(D,0,0,D,0,0);const ok=gshape(c0,q.kind,q.col,x,y,r,(Math.random()-.5)*.9);c0.restore();if(ok)return}const c=pg;c.save();c.setTransform(D,0,0,D,0,0);const kind=KINDS[mat%4],col=PAL[mat%3];c.translate(x,y);c.rotate((Math.random()-.5)*.8);c.fillStyle=col;c.strokeStyle=col;
 if(kind==='star'){c.lineWidth=Math.max(2,r*.14);c.lineCap='round';for(let k=0;k<4;k++){const a=k*Math.PI/4+.3;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(-Math.cos(a)*r,-Math.sin(a)*r);c.stroke()}}
 else if(kind==='crescent'){c.beginPath();c.arc(0,0,r,0,7);c.arc(r*.42,-r*.12,r*.85,0,7,true);c.fill('evenodd')}
 else if(kind==='triangle'){c.beginPath();c.moveTo(0,-r);c.lineTo(r*.95,r*.75);c.lineTo(-r*.95,r*.75);c.closePath();c.fill()}
 else if(kind==='eye'){c.fillStyle='#f7f1e4';c.strokeStyle=INK;c.lineWidth=Math.max(1.5,r*.12);c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.95,r,0);c.quadraticCurveTo(0,r*.95,-r,0);c.fill();c.stroke();c.fillStyle=col;c.beginPath();c.arc(0,0,r*.36,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.arc(0,0,r*.14,0,7);c.fill()}
 else{c.beginPath();c.arc(0,0,r*.8,0,7);c.fill()}c.restore()}

// ---------- sensors (and keys, for a laptop: arrows tilt, space shakes, S spins) ----------
let lastShake=0,spinCount=0,lastSpin=0;
function onMotion(e){const now=performance.now(),a=e.acceleration,gg=e.accelerationIncludingGravity||{};const m=a&&a.x!=null?Math.hypot(a.x,a.y,a.z):Math.abs(Math.hypot(gg.x||0,gg.y||0,gg.z||0)-9.81);
 if(m>11&&now-lastShake>700){lastShake=now;shook()}}
function onOri(e){if(e.gamma==null)return;tilt.x=Math.max(-1,Math.min(1,e.gamma/30));tilt.y=Math.max(-1,Math.min(1,e.beta/30))}
window.__obTilt=(x,y)=>{tilt.x=x;tilt.y=y};
function onKey(e){if(done)return;if(e.target&&e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;keys[e.key]=1;if(e.key===' '){e.preventDefault();e.stopPropagation();step===0?wake():shook()}}
function onKeyUp(e){keys[e.key]=0}
addEventListener('devicemotion',onMotion);addEventListener('deviceorientation',onOri);addEventListener('keydown',onKey,true);addEventListener('keyup',onKeyUp,true);
let tapFx=null;
// a tap (click, so iPhones accept it for the motion permission): the right third goes on, the left third goes back, the middle does nothing
cv.addEventListener('click',e=>{if(step===0){wake();return}if(performance.now()-stepT<300)return;const RC=document.documentElement.classList,lx=RC.contains('fp90')?innerHeight-e.clientY:RC.contains('fp270')?e.clientY:e.clientX;
 if(lx<W*.3){if(step>1){tapFx={side:-1,t:performance.now()};nav(-1)}else tapFx={side:-1,t:performance.now(),no:1}}else if(lx>W*.7){if(ok[step]||step===4){tapFx={side:1,t:performance.now()};nav(1)}else{tapFx={side:1,t:performance.now(),no:1};note={t:performance.now(),s:'Try it first'}}}});
next.onclick=()=>{if(step===0)wake();else go(step+1)};
skip.onclick=()=>{try{window.SND&&window.SND.unlock()}catch(e){}begin()};
ob.querySelector('#obReload').onclick=()=>{const r=document.getElementById('reload');if(r)r.click();else location.reload()};
ob.querySelector('#obMore').onclick=()=>{done=true;cancelAnimationFrame(raf);ob.remove()}; // falls back to the full start sheet (room, sensitivity, credits)
// ---------- drawing ----------
function move(){if(step===0)return;let tx=keys.ArrowLeft?-.6:keys.ArrowRight?.6:tilt.x,ty=keys.ArrowUp?-.6:keys.ArrowDown?.6:tilt.y;if(Math.abs(tx)<.08)tx=0;if(Math.abs(ty)<.08)ty=0;
 const SPD=(window.lineSpeed?window.lineSpeed():1.5);brush.vx=(brush.vx+tx*.26*Math.min(SPD,1.5))*.9;brush.vy=(brush.vy+ty*.26*Math.min(SPD,1.5))*.9; /* slower than the game: this is where people learn the gesture */const sp=Math.hypot(brush.vx,brush.vy);
 const nx=Math.max(14,Math.min(W-14,brush.x+brush.vx)),ny=Math.max(110,Math.min(H-150,brush.y+brush.vy));
 if(sp>.35){const len=Math.hypot(nx-brush.x,ny-brush.y),TH=window.thickVal?window.thickVal():2.8,pen=window.penName?window.penName():'pen',kk=Math.max(0,1-len/4.6),tw=(.2+1.4*kk*kk)*TH;move.w=(move.w??TH*.4)+(tw-(move.w??TH*.4))*.16;
  pg.save();pg.setTransform(D,0,0,D,0,0);pg.globalCompositeOperation='destination-over'; /* always under the shapes, as in the game */pg.strokeStyle='rgba(20,18,16,.92)';pg.lineWidth=pen==='pen'?move.w:pen==='fine'?1.6:TH;pg.lineCap='round';pg.lineJoin='round';pg.beginPath();pg.moveTo(brush.x,brush.y);pg.lineTo(nx,ny);pg.stroke();pg.restore();drawn+=Math.hypot(nx-brush.x,ny-brush.y)}
 {const e=nx>W-30&&tx>.1?1:nx<30&&tx<-.1?-1:0,now=performance.now(); /* near the side and still leaning that way: the little bounce off the edge must not reset the count */ /* roll the line off a side, like in the game: right = next (or join), left = back */
  if(e&&e===move.e){if(now-move.t>200&&now-stepT>900&&(e>0?(ok[step]||step===4):step>1)){tapFx={side:e,t:now};move.e=0;nav(e);if(done||step!==0)return}}else{move.e=e;move.t=now}}
 if(nx===14||nx===W-14)brush.vx*=-.3;if(ny===110||ny===H-150)brush.vy*=-.3;brush.x=nx;brush.y=ny;
 if(step===1&&!ok[1]){const tg=target();if(Math.hypot(brush.x-tg.x,brush.y-tg.y)<tg.r)passed()}}
function indicator(s,t){const n=4,cur=Math.max(1,step),cx=W/2,y=(parseFloat(getComputedStyle(ob).paddingTop)||0)+58*s,gap=34*s;
 wline([[cx-gap*1.5,y],[cx+gap*1.5,y]],{seed:400,w:1.6*s,amp:.8*s,col:'rgba(20,18,16,.35)'});
 for(let i=1;i<=n;i++){const x=cx+(i-2.5)*gap,r=(i===cur?8:5.5)*s;g.beginPath();g.arc(x+jit(410+i,.5),y+jit(420+i,.5),r,0,7);g.fillStyle=i<cur?INK:'#f1e8d6';g.fill();g.lineWidth=2*s;g.strokeStyle=INK;g.stroke();
  if(i===cur&&step>0){g.beginPath();g.arc(x,y,r+4*s+Math.sin(t*4)*1.5*s,0,7);g.lineWidth=1.4*s;g.strokeStyle=PAL[0];g.stroke()}}}
function guide(s,t){const cx=W/2,gy=H*.27,ph=(t%2.4)/2.4,since=(performance.now()-stepT)/1000,a=Math.min(1,since*3);g.save();g.globalAlpha=a;
 // a soft paper card under each lesson, so the practice line underneath doesn't cross the words
 // (no paper card behind the lessons: the drawings sit straight on the page)
 if(step===0){// overview: ONE line goes round the row of phones, phone to phone, and leaves shapes on the way
  const NP=Math.max(1,LN),ME=LME,T=16,tt=(Date.now()/1000)%T,top=130*s,bot=H-330*s,SPD=.3,KC={circle:'#d0281c',triangle:'#1d4aa6',eye:'#f3c21f'};
  const gx=q=>(q*SPD)%NP,gy=q=>.5+.4*(N(q*.55)-.5)*1.8;
  const fade=tt>T-1.2?(T-tt)/1.2:1,gap=8*s,mw=Math.min(46*s,(W-36*s)/NP-gap),mh=mw*84/46,mx0=cx-(NP*mw+(NP-1)*gap)/2,my=H-170*s-mh;g.globalAlpha=a*fade;
  // on my screen: only the stretches that pass through my phone
  {let seg=[],k=0,pX=-1;for(let q=0;q<=tt;q+=.05){const X=gx(q);if(X>=ME&&X<=ME+1&&!(pX>X)){seg.push([(X-ME)*W,top+(bot-top)*gy(q)])}else{if(seg.length>1)wline(seg,{seed:500+k++,w:3.4*s,amp:.8*s});seg=X>=ME&&X<=ME+1?[[(X-ME)*W,top+(bot-top)*gy(q)]]:[]}pX=X}
   if(seg.length>1)wline(seg,{seed:500+k,w:3.4*s,amp:.8*s})}
  for(let q=.6,k=0;q<=tt;q+=2.1,k++){const X=gx(q);if(X<ME+.06||X>ME+.94)continue;const kd=KINDS[k%3],px=(X-ME)*W,py=top+(bot-top)*gy(q)-24*s;shape(kd,px,py,15*s*ease((tt-q)*5),KC[kd],540+k)}
  {const X=gx(tt);if(X>=ME&&X<=ME+1){const hx=(X-ME)*W,hy=top+(bot-top)*gy(tt);g.strokeStyle=PAL[0];g.lineWidth=2;g.beginPath();g.arc(hx,hy,9+Math.sin(t*5)*2,0,7);g.stroke()}}
  // the row of phones, small: the same single line seen from above, going round
  for(let i=0;i<NP;i++){const x=mx0+i*(mw+gap)+mw/2;phone(x,my+mh/2,mw/34,0,600+i*7,i===ME?INK:'rgba(20,18,16,.4)');if(i===ME)txt('you',x,my+mh+14*s,13*s,{weight:600,seed:620})}
  {let Q=[],pX=-1,k=0;for(let q=0;q<=tt;q+=.08){const X=gx(q);if(pX>X){if(Q.length>1)wline(Q,{seed:640+k++,w:1.6*s,amp:.3*s});Q=[]}const c=Math.min(NP-1,Math.floor(X)),f=X-c;Q.push([mx0+c*(mw+gap)+f*mw,my+8*s+(mh-16*s)*gy(q)]);pX=X}if(Q.length>1)wline(Q,{seed:640+k,w:1.6*s,amp:.3*s})}
  g.globalAlpha=a;if(TITLE.complete&&TITLE.naturalWidth){const tw=Math.min(W-40*s,330*s),th=tw*TITLE.naturalHeight/TITLE.naturalWidth;g.drawImage(TITLE,cx-tw/2,84*s-th/2,tw,th)}else txt('Take the Line',cx,84*s,34*s,{seed:5});txt('It brings us closer.',cx,H-118*s,22*s,{weight:700,seed:660});txt('tap once to try it',cx,H-68*s,17*s,{weight:600,alpha:.45+.35*Math.sin(t*3),seed:70})}
 else if(step===1){// the real movement: the phone stays where it is, flat in the hand, and rocks; the line rolls toward the low side
  const A=Math.sin(t*1.3)*.5,Bt=Math.sin(t*.9)*.35,PS=s*1.7,px=cx,py=gy-14*s,sc=1-Math.abs(A)*.45,sv=1-Math.abs(Bt)*.3;
  const P=q=>[px-Math.cos(q*1.3)*15*PS*sc,py-Math.cos(q*.9)*26*PS*sv]; // where the line is: the integral of the tilt
  g.save();g.globalAlpha=.12;g.fillStyle=INK;g.beginPath();g.ellipse(px+A*14*s,py+58*PS*.55+8*s,30*PS*.55*sc,6*s,0,0,7);g.fill();g.restore(); // shadow on the table
  g.save();g.translate(px,py);g.scale(sc,sv);phone(0,0,PS,0,30);g.restore();
  g.save();g.beginPath();g.rect(px-15*PS*sc,py-28*PS*sv,30*PS*sc,56*PS*sv);g.clip();const tr=[];for(let q=t-2.4;q<=t;q+=.04)tr.push(P(q));wline(tr,{seed:10,w:3*s,amp:.4*s});
  const[hx,hy]=P(t);g.strokeStyle=PAL[0];g.lineWidth=2;g.beginPath();g.arc(hx,hy,6*s,0,7);g.stroke();g.restore();
  // little rocking arrows at the sides: lift one side, the line goes the other way
  [-1,1].forEach(d=>{const up=d*A>0;g.globalAlpha=up?.9:.3;wline([[px+d*44*s,py+10*s],[px+d*48*s,py-4*s],[px+d*44*s,py-18*s]],{seed:20+d,w:2.4*s,amp:.4*s});g.globalAlpha=1});
  txt('Tilt to draw',cx,gy+76*s,24*s,{seed:31});txt('Hold your phone flat,',cx,gy+102*s,16*s,{weight:700,seed:32,alpha:.8});txt('upright (portrait), in one hand',cx,gy+123*s,16*s,{weight:700,seed:36,alpha:.8})}
 else if(step===2){const sh=ph<.5?Math.sin(ph*44)*7*s:0;phone(cx-16*s+sh,gy,s*1.05,ph<.5?Math.sin(ph*44)*.16:0,30);if(ph<.5)marks(cx-16*s+sh,gy,s*1.05,40);if(ph>.42){const k=ease((ph-.42)/.18);{const q=cur();if(!(17*s*k>1.5)||!gshape(g,q.kind,q.col,cx+48*s,gy+26*s,17*s*k))shape(q.kind,cx+48*s,gy+26*s,17*s*k,PAL[0],50)}}txt('Shake to stamp the shape',cx,gy+76*s,24*s,{seed:32})}
 else if(step===3){const q=cur(),sx=cx,sy=gy-6*s;
  if(!gshape(g,q.kind,q.col,sx,sy,22*s))shape(q.kind,sx,sy,22*s,PAL[0],62,true);g.strokeStyle='rgba(20,18,16,.18)';g.lineWidth=4*s;g.beginPath();g.arc(sx,sy,34*s,0,7);g.stroke();
  g.strokeStyle=q.left<.3?PAL[0]:'rgba(20,18,16,.7)';g.beginPath();g.arc(sx,sy,34*s,-Math.PI/2,-Math.PI/2+q.left*Math.PI*2);g.stroke();
  if(FREE){txt('The shape changes',cx,gy+70*s,21*s,{seed:33});txt('every few seconds',cx,gy+95*s,21*s,{seed:35})}else{txt('Wait for the correct shape',cx,gy+70*s,21*s,{seed:33});txt('and stamp it',cx,gy+95*s,21*s,{seed:35});txt('The shape changes every few seconds',cx,gy+120*s,14*s,{weight:600,seed:37,alpha:.7})}}
 else{const k=ease(ph/.8);phone(cx+62*s,gy,s*.95,-.12,80,'rgba(20,18,16,.38)');phone(cx-62*s+36*s*k,gy,s*.95,.3*k,30);wline([[cx-110*s,gy+44*s],[cx-62*s+36*s*k,gy+44*s]],{seed:81,w:3*s,amp:.9*s});if(k>.3)arrow(cx-14*s+36*s*k,gy+44*s,cx+44*s+26*s*ease((ph-.3)/.6),s*.75,82);
  txt('Later: roll the line off the edge to pass it',cx,gy+82*s,17*s,{weight:600,seed:34,alpha:.75});}
 g.restore()}
let raf=0;const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(){raf=requestAnimationFrame(frame);const t=performance.now()/1000;BO=reduce?0:Math.floor(t*9);if(cv.width!==Math.round(ob.clientWidth*Math.min(2,devicePixelRatio||1)))size();
 move();g.setTransform(D,0,0,D,0,0);const G=g.createLinearGradient(0,0,W,H);G.addColorStop(0,'#f3f0e8');G.addColorStop(.5,'#f0ede5');G.addColorStop(1,'#ebe9e2');g.fillStyle=G;g.fillRect(0,0,W,H);
 g.drawImage(paper,0,0,W,H);const s=Math.min(W/390,H/760);
 {const tg=step>0&&target();if(tg){const lab=(str,y,col,wt)=>{g.save();g.font=`${wt||600} ${Math.round(15*s)}px "Fira Sans Condensed",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col||INK;g.globalAlpha=.85;const tw=g.measureText(str).width,lx=Math.max(tw/2+10,Math.min(W-tw/2-10,tg.x));g.fillText(str,lx,y);g.restore()};
   if(!ok[step]){g.save();g.translate(tg.x,tg.y);g.strokeStyle=INK;g.globalAlpha=.55+.2*Math.sin(t*4);g.lineWidth=2.2;g.setLineDash([6,6]);g.beginPath();if(tg.kind==='free'){}else if(tg.kind==='triangle'){const r=tg.r;g.moveTo(0,-r);g.lineTo(r*.95,r*.75);g.lineTo(-r*.95,r*.75);g.closePath()}else g.arc(0,0,tg.kind==='circle'?tg.r*.85:tg.r,0,7);g.stroke();g.restore();
    const nt=note&&performance.now()-note.t<2600?note.s:null;lab(nt||tg.say,tg.y+tg.r+22*s,nt?'#c8372d':INK,nt?700:600)}
   else{if(step===1){g.save();g.strokeStyle='#2e8b4a';g.lineWidth=3;g.beginPath();g.arc(tg.x,tg.y,tg.r,0,7);g.stroke();g.restore()}lab('Done! Now roll the line off the right side \u203a',tg.y+tg.r+22*s,'#2e8b4a',700)}}}
 if(step>0){// the brush, wearing your shape
  {const q=cur(),r=15+Math.sin(performance.now()/200)*1.5+(performance.now()-flash<400?4:0);if(!gshape(g,q.kind,q.col,brush.x,brush.y,r))shape(q.kind,brush.x,brush.y,r,PAL[0],300,true);
   g.strokeStyle='rgba(20,18,16,.18)';g.lineWidth=4;g.beginPath();g.arc(brush.x,brush.y,r+8,0,7);g.stroke();if(step===3){g.strokeStyle=q.left<.3?PAL[0]:'rgba(20,18,16,.7)';g.beginPath();g.arc(brush.x,brush.y,r+8,-Math.PI/2,-Math.PI/2+q.left*Math.PI*2);g.stroke()}}}
 if(liveRow&&LN>1){g.save();g.globalAlpha=.08;g.font=`800 ${Math.round(300*s)}px "Fira Sans Condensed",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText(String(LME+1),W/2,H*.44);g.restore()}

 document.body.classList.toggle('cover',step===0&&!done);skip.style.display=step>0?'':'none'; // the + (New room) shows only on the cover
 if(step>0)indicator(s,t);guide(s,t);
 if(step>0){const ty=(parseFloat(getComputedStyle(ob).paddingTop)||0)+30*s;g.save();g.globalAlpha=.55;g.font=`600 ${Math.round(12*s)}px "Fira Sans Condensed",system-ui,sans-serif`;g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText('tutorial',W/2,ty);g.restore()} // so nobody thinks the lessons are the game
 if(step>0){const my=H/2,f=tapFx?Math.max(0,1-(performance.now()-tapFx.t)/450):0;
  if(f>0){g.save();const L=tapFx.side<0,gr=g.createLinearGradient(L?0:W,0,L?W*.3:W*.7,0);const tc=L?'127,196,234':'31,158,74';gr.addColorStop(0,`rgba(${tc},${.42*f})`);gr.addColorStop(1,`rgba(${tc},0)`); /* back: sky blue, next: green (not red, which reads as 'wrong') */g.fillStyle=gr;g.fillRect(L?0:W*.7,0,W*.3,H);g.restore()}
  const side=(d,label,on)=>{if(!on)return;const join=d>0&&(step===4||!!ok[step]),pul=join?1+.08*Math.sin(performance.now()/260):1,big=(f>0&&tapFx.side===d&&!tapFx.no?1+.25*f:1)*pul,X=d<0?14*s:W-14*s;g.save();g.globalAlpha=join?1:.5+(big-1)*2;g.fillStyle=join?'#2e8b4a':INK;g.textBaseline='middle';g.textAlign=d<0?'left':'right';g.font=`700 ${Math.round((join?44:30)*s*big)}px "Fira Sans Condensed",system-ui,sans-serif`;g.fillText(d<0?'‹':'›',X,my-(join?20:16)*s);g.font=`${join?800:600} ${Math.round((join?20:13)*s)}px "Fira Sans Condensed",system-ui,sans-serif`;g.fillText(label,X,my+(join?16:12)*s);g.restore()};
  side(-1,'back',step>1);side(1,step===4?'join':'next',step===4||!!ok[step])}
}
size();announce();addEventListener('resize',size);frame();
})();
