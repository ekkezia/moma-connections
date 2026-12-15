// Onboarding for phones (3 Dec, after the notes of 9 pm): a cover, your name, a hello, then five short lessons, each on one screen.
// You do the gesture, you get a small reward, and next appears. The lesson's line never leaves the screen, except in the lesson about passing.
// Self-contained: it needs the page's Start button (#start); for sound, window.SND; for the game's own shapes, window.stamp.
(()=>{
const qs=new URLSearchParams(location.search);if(qs.has('screen')||qs.has('classic')||qs.has('retired'))return;
const QUICK=qs.has('quick'); // ?quick (short link /q): the welcome screen, then straight into the waiting circle (no tutorial)
const sheet=document.getElementById('sheet'),startBtn=document.getElementById('start');if(!sheet||!startBtn)return;
const css=document.createElement('style');css.textContent=`
#ob{position:fixed;inset:0;bottom:var(--vvb,0px);z-index:12;background:#f1eee6;touch-action:none}
#ob canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#obSkip{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 18px);border:0;background:transparent;font:600 15px "Fira Sans Condensed",system-ui,sans-serif;color:#141210;opacity:.6;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 16px;cursor:pointer}
#obName{position:absolute;left:50%;transform:translateX(-50%);width:min(240px,62vw);min-height:54px;border:2px solid #141210;border-radius:999px;background:#f7f1e4;font:700 24px "Fira Sans Condensed",system-ui,sans-serif;color:#141210;text-align:center;padding:0 18px;outline:none;display:none;touch-action:manipulation}
#obName::placeholder{color:rgba(20,18,16,.35)}
#obLive{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;document.head.appendChild(css);
const ob=document.createElement('div');ob.id='ob';ob.innerHTML='<canvas aria-hidden="true"></canvas><div id="obLive" aria-live="polite"></div><input id="obName" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="next" placeholder="your name" aria-label="Your name"><button id="obSkip" type="button">Skip tutorial</button><button id="obNext" type="button" style="display:none"></button>';
try{if(sessionStorage.getItem('line-again')==='1'&&(localStorage.getItem('line-name')||'').trim())ob.style.visibility='hidden'}catch(e){} /* Draw again: never show the welcome screen */document.body.appendChild(ob);document.documentElement.classList.remove('obpre'); /* the welcome overlay is in: show the page (index.html hides it until now, so the old start sheet never flashes) */const cv=ob.querySelector('canvas'),g=cv.getContext('2d'),live=ob.querySelector('#obLive'),nameIn=ob.querySelector('#obName'),skip=ob.querySelector('#obSkip');
const INK='#141210',PAPER='#f7f1e4',RED='#d0281c',YEL='#f3c21f',BLUE='#1d4aa6',GREEN='#2e9e5b',KINDS=['circle','triangle','eye','star'];
const hap=p=>{try{(window.__haptic||(()=>{}))(p)}catch(e){}},snd=(f,...a)=>{try{window.SND&&window.SND[f]&&window.SND[f](...a)}catch(e){}};
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
function txtParts(parts,x,y,size){g.save();g.font=`700 ${size}px "Fira Sans Condensed",system-ui,sans-serif`;const w=parts.reduce((a,[t])=>a+g.measureText(t).width,0);let X=x-w/2;g.textAlign='left';g.textBaseline='middle';parts.forEach(([t,c])=>{g.globalAlpha=c===INK?.75:1;g.fillStyle=c;g.fillText(t,X,y);X+=g.measureText(t).width});g.restore()} // one line, some words in colour
function txt(str,x,y,size,o={}){const{weight=800,align='center',alpha=1,col=INK}=o;g.save();g.globalAlpha=alpha;g.font=`${weight} ${size}px "Fira Sans Condensed",system-ui,sans-serif`;g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y);g.restore()}
function gshape(c,kind,col,x,y,r,rot){if(!(r>1))return;if(window.stamp){window.stamp(c,{shape:kind,color:col,x,y,r,rot:rot||0,lw:3});return}c.save();c.fillStyle=col;c.beginPath();c.arc(x,y,r*.85,0,7);c.fill();c.restore()} // the game's own shapes
function outline(c,kind,r){c.beginPath();if(kind==='triangle'){c.moveTo(0,-r);c.lineTo(r*.95,r*.75);c.lineTo(-r*.95,r*.75);c.closePath()}else if(kind==='eye'){c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.95,r,0);c.quadraticCurveTo(0,r*.95,-r,0)}else if(kind==='star'){for(let i=0;i<4;i++){const a=i*Math.PI/4;c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(-Math.cos(a)*r,-Math.sin(a)*r)}}else c.arc(0,0,r*.85,0,7)} // the star outline: its four strokes, as in the game
// ---------- the handwritten words ("well done", "nice"), written with one ink line like the title ----------
const WORDS={"title":[[[0,36],[6,39],[12,45],[21,58],[27,67],[33,79],[36,88],[36,97],[33,100],[30,100],[27,97],[24,91],[24,85],[27,79],[33,73],[42,67],[48,61],[52,55],[52,48],[48,42],[45,39],[36,36],[24,36],[15,39],[9,45],[6,52],[6,58]],[[61,52],[67,61],[76,76],[79,82],[82,91],[82,97],[79,100],[73,97],[70,91],[67,79],[64,61],[61,36]],[[61,36],[64,45],[67,52],[73,61],[79,64],[85,64],[88,61],[88,55],[85,45],[85,39],[88,36],[91,36],[97,39],[100,42],[106,52]],[[133,55],[130,61],[124,64],[118,64],[112,61],[109,58],[106,52],[106,45],[109,39],[115,36],[121,36],[127,39],[130,45],[136,64],[133,48],[133,39],[136,36],[139,36],[145,39],[148,42],[155,52]],[[155,52],[161,61],[164,67],[164,61],[173,61],[176,58],[176,52],[173,42],[173,39],[176,36],[179,36],[185,39],[188,42],[194,52]],[[197,42],[203,45],[206,48],[209,55],[209,61],[206,64],[203,64],[197,61],[194,55],[194,45],[197,39],[203,36],[209,36],[215,39],[218,42],[224,52]],[[273,52],[279,61],[285,73]],[[294,100],[276,45],[276,39],[279,36],[285,36],[291,39],[294,42],[300,52]],[[276,76],[297,76]],[[300,52],[306,61],[315,76],[318,82],[321,91],[321,97],[318,100],[312,97],[309,91],[306,79],[303,61],[300,36]],[[300,36],[303,45],[306,52],[312,61],[318,64],[324,64],[327,61],[327,55],[324,45],[324,39],[327,36],[330,36],[336,39],[339,42],[345,52]],[[348,42],[355,45],[358,48],[361,55],[361,61],[358,64],[355,64],[348,61],[345,55],[345,45],[348,39],[355,36],[361,36],[367,39],[370,42],[376,52]],[[436,64],[442,64],[455,67],[464,73],[470,79],[473,85],[473,94],[470,100],[464,100],[461,97],[458,91],[455,76],[452,61],[448,52],[445,45],[439,39],[433,36],[427,36],[424,39],[424,45],[427,48],[433,48],[439,45],[448,39],[458,36],[464,36],[473,39],[479,45]],[[491,79],[491,76],[494,76],[494,79],[491,79]],[[482,52],[488,64],[482,45],[482,39],[485,36],[488,36],[494,39],[497,42],[503,52]],[[503,52],[509,61],[515,64],[518,61],[518,58],[515,45],[512,36]],[[515,45],[518,52],[524,61],[530,64],[536,64],[539,61],[539,55],[536,45],[536,39],[539,36],[542,36],[548,39],[552,42],[558,52]],[[561,42],[567,45],[570,48],[573,55],[573,61],[570,64],[567,64],[561,61],[558,55],[558,45],[561,39],[567,36],[573,36],[579,39],[582,42],[588,52]]],"welldone":[[[9,64],[3,58],[0,48],[0,42],[3,36],[9,36],[15,39],[21,45]],[[27,64],[21,45],[21,39],[24,36],[30,36],[36,39],[42,45],[45,55],[45,64]],[[45,64],[48,52],[52,48],[58,48],[64,52]],[[67,42],[73,45],[76,48],[79,55],[79,61],[76,64],[73,64],[67,61],[64,55],[64,45],[67,39],[73,36],[79,36],[85,39],[88,42],[94,52]],[[94,52],[100,61],[109,76],[112,82],[115,91],[115,97],[112,100],[106,97],[103,91],[100,79],[97,58],[97,39],[100,36],[103,36],[109,39],[112,42],[118,52]],[[118,52],[124,61],[133,76],[136,82],[139,91],[139,97],[136,100],[130,97],[127,91],[124,79],[121,58],[121,39],[124,36],[127,36],[133,39],[136,42],[142,52]],[[218,55],[215,61],[209,64],[203,64],[197,61],[194,58],[191,52],[191,45],[194,39],[200,36],[206,36],[212,39],[215,45],[233,100]],[[221,64],[218,48],[218,39],[221,36],[224,36],[230,39],[233,42],[239,52]],[[258,64],[252,64],[245,61],[242,58],[239,52],[239,45],[242,39],[248,36],[255,36],[261,39],[264,42],[267,48],[267,55],[264,61],[258,64],[255,61],[255,55],[258,48],[264,45],[273,45],[279,48],[282,52]],[[282,52],[288,61],[294,64],[297,61],[297,58],[294,45],[291,36]],[[294,45],[297,52],[303,61],[309,64],[315,64],[318,61],[318,55],[315,45],[315,39],[318,36],[321,36],[327,39],[330,42],[336,52]],[[339,42],[345,45],[348,48],[352,55],[352,61],[348,64],[345,64],[339,61],[336,55],[336,45],[339,39],[345,36],[352,36],[358,39],[361,42],[367,52]]],"nice":[[[0,52],[6,61],[12,64],[15,61],[15,58],[12,45],[9,36]],[[12,45],[15,52],[21,61],[27,64],[33,64],[36,61],[36,55],[33,45],[33,39],[36,36],[39,36],[45,39],[48,42],[55,52]],[[64,79],[64,76],[67,76],[67,79],[64,79]],[[55,52],[61,64],[55,45],[55,39],[58,36],[61,36],[67,39],[70,42],[76,52]],[[97,58],[97,61],[94,64],[88,64],[82,61],[79,58],[76,52],[76,45],[79,39],[85,36],[94,36],[103,42],[109,52]],[[112,42],[118,45],[121,48],[124,55],[124,61],[121,64],[118,64],[112,61],[109,55],[109,45],[112,39],[118,36],[124,36],[130,39],[133,42],[139,52]]]};
function word(w,x,y,width,p){const S=WORDS[w];if(!S)return;const all=S.flat(),x0=Math.min(...all.map(q=>q[0])),x1=Math.max(...all.map(q=>q[0])),y0=Math.min(...all.map(q=>q[1])),y1=Math.max(...all.map(q=>q[1])),k=width/(x1-x0);
 const tot=S.reduce((a,s)=>a+s.length,0);let left=Math.floor(tot*Math.min(1,p));g.save();g.translate(x,y);g.rotate(w==='title'?0:-.06);g.strokeStyle=INK;g.lineWidth=2.6;g.lineCap=g.lineJoin='round';
 for(const s of S){if(left<=1)break;g.beginPath();s.slice(0,left).forEach(([px,py],i)=>{const X=(px-(x0+x1)/2)*k,Y=-(py-(y0+y1)/2)*k;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke();left-=s.length}
 if(p>=1){g.strokeStyle=RED;g.lineWidth=2.2;g.beginPath();g.arc((x1-x0)/2*k+12,0,5,0,7);g.stroke()}g.restore()}
// ---------- the pictures at the top of each lesson ----------
function rrPts(w,h,r,n=6){const p=[];[[w/2-r,-h/2+r,-Math.PI/2],[w/2-r,h/2-r,0],[-w/2+r,h/2-r,Math.PI/2],[-w/2+r,-h/2+r,Math.PI]].forEach(([x,y,a0])=>{for(let i=0;i<=n;i++){const a=a0+i/n*Math.PI/2;p.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}});return p}
function flatPhone(cx,cy,S,roll){ // the phone lying flat, in perspective, rocking left and right
 const P=(x,y,z=0)=>{const X=x*Math.cos(roll)-z*Math.sin(roll),Z=x*Math.sin(roll)+z*Math.cos(roll),pt=.9,y2=y*Math.cos(pt)-Z*Math.sin(pt),z2=-y*Math.sin(pt)-Z*Math.cos(pt),k=300/(300+z2);return[cx+X*k*S,cy+y2*k*S]};
 const poly=(pts,z)=>{g.beginPath();pts.forEach(([x,y],i)=>{const[a,b]=P(x,y,z);i?g.lineTo(a,b):g.moveTo(a,b)});g.closePath()},L=pts=>{g.beginPath();pts.forEach(([x,y],i)=>{const[a,b]=P(x,y);i?g.lineTo(a,b):g.moveTo(a,b)})};
 g.save();g.fillStyle='rgba(20,18,16,.12)';g.beginPath();g.ellipse(cx-roll*30*S,cy+40*S,40*S,7*S,0,0,7);g.fill();g.restore();
 const R=rrPts(60,110,12);g.save();g.lineJoin=g.lineCap='round';poly(R,-8);g.fillStyle=INK;g.fill();g.lineWidth=2.6;g.strokeStyle=INK;g.stroke();poly(R,0);g.fillStyle=PAPER;g.fill();g.lineWidth=2.8;g.stroke();
 L([[-9,-45],[9,-45]]);g.stroke();const cu=[];for(let t=0;t<=1;t+=.05)cu.push([(1-t)*(1-t)*-20+2*(1-t)*t*12+t*t*13,(1-t)*(1-t)*-36+2*(1-t)*t*-10+t*t*30]);L(cu);g.lineWidth=2.4;g.stroke();
 const ring=[];for(let a=0;a<=6.3;a+=.3)ring.push([14+Math.cos(a)*6,37+Math.sin(a)*6]);L(ring);g.strokeStyle=RED;g.stroke();g.restore();
 txt('⟨',cx-78*S,cy,26*S,{weight:500,alpha:roll<0?.85:.4});txt('⟩',cx+78*S,cy,26*S,{weight:500,alpha:roll>0?.85:.4})}
function phoneUp(cx,cy,w,h,rot,fill){g.save();g.translate(cx,cy);g.rotate(rot);g.fillStyle=fill||PAPER;g.strokeStyle=INK;g.lineWidth=2.6;g.lineJoin='round';g.beginPath();g.roundRect(-w/2,-h/2,w,h,w*.18);g.fill();g.stroke();g.lineWidth=2.2;g.strokeStyle=fill===INK?PAPER:INK;g.beginPath();g.moveTo(-w*.14,-h/2+9);g.lineTo(w*.14,-h/2+9);g.stroke();g.restore()}
function shakePic(cx,cy,s,t){const ph=(t%2.4)/2.4,sh=ph<.5?Math.sin(ph*44)*6*s:0;phoneUp(cx-22*s+sh,cy,40*s,72*s,ph<.5?Math.sin(ph*44)*.14:-.1);
 if(ph<.5){g.save();g.strokeStyle=INK;g.lineWidth=2*s;g.globalAlpha=.6;[-1,1].forEach(d=>{const x=cx-22*s+sh;g.beginPath();g.moveTo(x+d*30*s,cy-14*s);g.lineTo(x+d*38*s,cy-20*s);g.stroke();g.beginPath();g.moveTo(x+d*30*s,cy+4*s);g.lineTo(x+d*38*s,cy+4*s);g.stroke()});g.restore()}
 if(ph>.42){const q=cur();gshape(g,q.kind,q.col,cx+42*s,cy+14*s,11*s*ease((ph-.42)/.18))}}
function changePic(cx,cy,s){const q=cur();gshape(g,q.kind,q.col,cx,cy,22*s);g.save();g.strokeStyle='rgba(20,18,16,.18)';g.lineWidth=5*s;g.beginPath();g.arc(cx,cy,34*s,0,7);g.stroke();g.strokeStyle=q.left<.3?RED:INK;g.beginPath();g.arc(cx,cy,34*s,-Math.PI/2,-Math.PI/2+q.left*Math.PI*2);g.stroke();g.restore()}
function passPic(cx,cy,s,t){const ph=(t%2.6)/2.6,lab=(x,str)=>txt(str,x,cy+60*s,12*s,{weight:700,alpha:.65});
 phoneUp(cx-100*s,cy,46*s,84*s,0);phoneUp(cx,cy,46*s,84*s,-.16*Math.sin(Math.min(1,ph*2)*Math.PI),INK);phoneUp(cx+100*s,cy,46*s,84*s,0);lab(cx-100*s,'player');lab(cx,'you');lab(cx+100*s,'player');
 const k=ease(ph/.85),x0=cx-6*s,x1=cx+92*s,hx=x0+(x1-x0)*k,hy=cy+6*s-Math.sin(k*Math.PI)*14*s;g.save();g.strokeStyle=INK;g.lineWidth=2.2*s;g.setLineDash([3*s,5*s]);g.beginPath();g.moveTo(x0,cy+6*s);g.quadraticCurveTo((x0+hx)/2,hy-10*s,hx,hy);g.stroke();g.restore();g.fillStyle=RED;g.beginPath();g.arc(hx,hy,5*s,0,7);g.fill()}
// own ink, lesson 7: the line goes round three phones; each one's ink runs down while it draws, and never comes back
function inkLife(cx,pad,s,t){t=(performance.now()-stepT)/1000;const L=7.5,ph=(t%L)/L,py=pad+215*s,X=[-100,0,100].map(d=>cx+d*s),cur=Math.min(2,Math.floor(ph*3.3)),kin=ph*3.3-cur;
 X.forEach((x,i)=>{const lv=i<cur?.28:i===cur&&ph<.91?1-.72*ease(kin):i>cur?1:.28;phoneUp(x,py,52*s,96*s,0,i===cur&&ph<.91?'#fbf7ee':PAPER);bottle(x,py-84*s,.95*s,Math.max(0,lv));
  txt(i===1?'you':'player',x,py+66*s,12*s,{weight:700,alpha:.65})});
 g.save();g.strokeStyle=INK;g.lineWidth=2.2*s;g.lineCap='round';g.beginPath();const N=90,end=Math.min(1,ph/.91);for(let k=0;k<=N*end;k++){const u=k/N,x=cx-124*s+248*s*u,y=py+Math.sin(u*19)*22*s*Math.sin(u*Math.PI*3+1)+Math.cos(u*7)*8*s;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore();
 txt('Your ink does not',cx,pad+330*s,23*s);txt('last forever.',cx,pad+358*s,23*s);txt('No one’s does.',cx,pad+392*s,23*s,{col:RED});
 txt('It runs down while you draw,',cx,pad+436*s,15*s,{weight:600,alpha:.75});txt('so pass the line before it’s empty.',cx,pad+456*s,15*s,{weight:600,alpha:.75})}
// own ink, lesson 8: the one waiting taps, a drop of ink flies to whoever is drawing: they get more than you lose
// lesson 8: your own bottle at the bottom; shake and a drop of ink leaves it and flies off the screen (to whoever draws), and the bottle goes down a little
let tLvl=.9,tDrops=[],tLast=0,tGives=0;
function tryGive(){const now=performance.now();if(now-tLast<450)return;if(tLvl<.15){hap(30);return}tLast=now;tLvl-=.1;tDrops.push({t:now,d:Math.random()<.5?-1:1});hap([20,30,20]);snd('shape',30,'circle','yellow');if(++tGives===2){ok[8]=true;autoNext(8)}} /* two gifts: you've got it, on to your name */
function tryBottle(cx,s){const now=performance.now(),by=H-Math.max(170*s,H*.2);if(now-tLast>2500&&tLvl<.9)tLvl=Math.min(.9,tLvl+.004); /* it fills back slowly, so you can try again */
 bottle(cx,by,1.7*s,tLvl);txt('shake to try it',cx,by+56*s,14*s,{weight:700,col:GREEN,alpha:.75+.25*Math.sin(now/260)});
 tDrops=tDrops.filter(d=>now-d.t<1100);tDrops.forEach(d=>{const e=(now-d.t)/1100,u=e*e,x=cx+d.d*u*W*.62,y=by-28*s-Math.sin(Math.PI*Math.min(1,e*1.3))*34*s+u*30*s,R=10*s;g.save();g.globalAlpha=1-e*.3;g.fillStyle=INK;g.beginPath();g.moveTo(x,y-R*1.5);g.quadraticCurveTo(x+R,y,x,y+R*.9);g.quadraticCurveTo(x-R,y,x,y-R*1.5);g.fill();g.restore()})}
function inkGive(cx,pad,s,t){t=(performance.now()-stepT)/1000;const L=3.2,ph=(t%L)/L,py=pad+225*s,xa=cx-80*s,xb=cx+80*s,fly=ease((ph-.3)/.45),got=ph>.75;
 const sh=ph>.05&&ph<.32?Math.sin(ph*120)*(1-Math.abs(ph-.18)/.14):0;phoneUp(xa+sh*7*s,py,58*s,104*s,sh*.12);phoneUp(xb,py,58*s,104*s,0,'#fbf7ee');if(sh){g.save();g.strokeStyle=INK;g.lineWidth=2*s;g.globalAlpha=.5;[-1,1].forEach(d=>{g.beginPath();g.arc(xa+d*40*s,py,10*s,d<0?Math.PI*.7:-Math.PI*.3,d<0?Math.PI*1.3:Math.PI*.3);g.stroke()});g.restore()}
 const la=.7-(ph>.32?.06:0),lb=.32+(got?.3*ease((ph-.75)/.15):0);bottle(xa,py-90*s,.95*s,la);bottle(xb,py-90*s,.95*s,lb);
 /* the waiting phone shakes */
 if(ph>.3&&ph<.78){const x=xa+(xb-xa)*fly,y=py-96*s-Math.sin(fly*Math.PI)*26*s;g.fillStyle=INK;g.beginPath();g.moveTo(x,y-9*s);g.quadraticCurveTo(x+7*s,y+2*s,x,y+6*s);g.quadraticCurveTo(x-7*s,y+2*s,x,y-9*s);g.fill()}
 if(got){g.save();g.globalAlpha=1-ease((ph-.75)/.25);txt('+35%',xb+34*s,py-104*s,15*s,{col:'#c99a00'});txt('−5%',xa-34*s,py-104*s,15*s,{col:'#d0281c'});g.restore()}
 g.save();g.strokeStyle=INK;g.lineWidth=2*s;g.beginPath();for(let k=0;k<=40;k++){const u=k/40,x=xb-20*s+40*s*u,y=py+Math.sin(u*9+t*3)*12*s;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore();
 txt('you, waiting',xa,py+72*s,12*s,{weight:700,alpha:.65});txt('drawing',xb,py+72*s,12*s,{weight:700,alpha:.65});
 txt('Waiting? Shake your phone',cx,pad+336*s,23*s);txt('to give ink to',cx,pad+364*s,23*s);txt('whoever is drawing.',cx,pad+392*s,23*s);
 txtParts([['They get ',INK],['35%','#c99a00'],[', you lose only ',INK],['5%','#d0281c'],['.',INK]],cx,pad+436*s,15*s);txt('When anyone runs dry,',cx,pad+456*s,15*s,{weight:600,alpha:.75});txt('the drawing is complete.',cx,pad+476*s,15*s,{weight:600,alpha:.75})}
function bottle(cx,cy,s,level,o={}){g.save();g.translate(cx,cy);g.scale(s,s);const body=()=>{g.beginPath();g.roundRect(-15,-12,30,36,8)};g.save();body();g.clip();const top=24-36*level;g.fillStyle=INK;g.fillRect(-20,top,40,40);g.restore();
 g.lineWidth=2;g.strokeStyle=INK;body();g.stroke();if(o.drop!=null){const d=o.drop;g.globalAlpha=1-d;g.fillStyle=INK;g.beginPath();const y=31+d*26;g.moveTo(0,y);g.quadraticCurveTo(5,y+8,0,y+11);g.quadraticCurveTo(-5,y+8,0,y);g.fill()}g.restore()}
// ---------- the cover ----------
const TITLE=new Image();TITLE.src='title.png';const tcan=document.createElement('canvas'),tg=tcan.getContext('2d');
let COVER=null; // the cover never stops drawing: a new messy line every few seconds, with shapes popping on it; when it gets full, the oldest line fades away
const CK=[['circle','red'],['triangle','blue'],['eye','yellow'],['star','black'],['circle','blue'],['triangle','red'],['circle','yellow']];
function newLine(at){const R=Math.random,pts=[],n=6+(R()*4|0),y0=580+R()*140;for(let k=0;k<n;k++){const u=k/(n-1);pts.push([-20+u*430+(R()-.5)*50,Math.max(470,Math.min(770,y0+(R()-.5)*(R()<.4?240:150)))])}if(R()<.5)pts.reverse();
 const L={pts,at,dur:4.5+R()*2.5,shapes:[],out:null};const ns=1+(R()*3|0);for(let k=0;k<ns;k++){const q=.08+R()*.84,idx=Math.min(n-1,Math.floor(q*n)),pt=pts[idx],kk=CK[R()*CK.length|0];L.shapes.push({x:Math.max(34,Math.min(356,pt[0]+(R()-.5)*30)),y:Math.max(500,Math.min(760,pt[1]+(R()-.5)*30)),k:kk[0],c:kk[1],r:9+R()*9,rot:(R()-.5)*1.4,at:at+L.dur*q+.2})}return L}
function coverDrawing(s){const now=performance.now(),t0=cover.t0||now,e=(now-t0)/1000,T=now/1000,y=H*.9;s*=.8;
 if(!COVER)COVER={lines:[newLine(0),newLine(1.2),newLine(2.6)],next:5};
 if(e>COVER.next){COVER.lines.push(newLine(e));COVER.next=e+2.6+Math.random()*2.2;const live=COVER.lines.filter(L=>!L.out);if(live.length>5)live[0].out=e} // too full: the oldest starts to fade
 COVER.lines=COVER.lines.filter(L=>!L.out||e-L.out<2.5);
 const sm=p=>{const o=[];for(let i=0;i<p.length-1;i++){for(let t=0;t<1;t+=.08){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],t2=t*t,t3=t2*t;o.push([.5*(2*b[0]+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),.5*(2*b[1]+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)])}}return o};
 const TH=window.thickVal?window.thickVal():2.8;
 COVER.lines.forEach((L,li)=>{if(!L.sm)L.sm=sm(L.pts);const fade=L.out?Math.max(0,1-(e-L.out)/2.5):1,u=(e-L.at)/L.dur,n=Math.floor(L.sm.length*Math.min(1,Math.max(0,u)));if(n<2||fade<=0)return;g.save();g.globalAlpha=fade;g.strokeStyle='rgba(20,18,16,.92)';g.lineCap=g.lineJoin='round'; // the game's own pen
  const P=k=>{const[x,yy]=L.sm[k];return[x*W/390+Math.sin(T*.9+k*.21+li)*1.2,y+(yy-700)*s+Math.sin(T*1.1+k*.17+li*2)*1.4]};let w=TH*.6,p0=P(0);
  for(let k=1;k<n;k++){const p1=P(k),sp=.5+.5*Math.sin(k*.11+L.at*1.7)+.35*Math.sin(k*.37+L.at),kk=Math.max(0,Math.min(1,1-sp*.75)),tw=(.2+1.4*kk*kk)*TH;w+=(tw-w)*.2;g.lineWidth=w;g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();p0=p1}g.restore()});
 COVER.lines.forEach(L=>{const fade=L.out?Math.max(0,1-(e-L.out)/2.5):1;if(fade<=0)return;L.shapes.forEach((S,i)=>{const u=(e-S.at)/.7;if(u<=0)return;const sc=u>=1?1:Math.max(0,(1-Math.pow(1-u,3))*(1+.3*Math.sin(u*Math.PI))),bob=Math.sin(T*1.2+i*1.3+S.at)*1.8;g.save();g.globalAlpha=fade;gshape(g,S.k,S.c,S.x*W/390,y+(S.y-700)*s+bob,S.r*s*sc,S.rot+Math.sin(T*.7+i)*.15);g.restore()})})}
function cover(s,t){coverDrawing(s);const cx=W/2,cy=H*.42,tw=Math.min(W-70*s,270*s),p=(performance.now()-(cover.t0||(cover.t0=performance.now())))/1800; // the title writes itself, with one ink line, like "well done" and "nice"
 word('title',cx,cy,tw,p);if(QUICK){txt('tap to play',cx,cy+96*s,17*s,{weight:600,alpha:p<1?0:.45+.25*Math.sin(t*3)});return}const al=p<1?0:1,dx=Math.min(W*.24,96*s); /* two choices: left the tutorial, right straight into the circle */
 txt('tutorial',cx-dx,cy+100*s,20*s,{weight:700,alpha:al*.55});txt('play now',cx+dx,cy+100*s,20*s,{weight:800,col:'#2a9d5c',alpha:al*(.75+.25*Math.sin(t*3))})}
// ---------- the practice paper ----------
const paper=document.createElement('canvas'),pg=paper.getContext('2d');let W=0,H=0,D=1;
function size(){D=Math.min(2,devicePixelRatio||1);W=ob.clientWidth;H=ob.clientHeight;if(window.visualViewport)H=Math.min(H,Math.round(visualViewport.height));cv.width=W*D;cv.height=H*D;paper.width=W*D;paper.height=H*D;if(!brush.x){brush.x=W*.2;brush.y=H*.55}}
function clearPaper(){pg.save();pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,paper.width,paper.height);pg.restore()}
const brush={x:0,y:0,vx:0,vy:0},tilt={x:0,y:0},keys={};let drawn=0,mv={};
// ---------- the lobby: phones see each other as soon as the page opens (before the game starts) ----------
// Everyone computes the same wandering lines from the shared clock, so a line that leaves one phone enters the next at the same height.
let LN=4,LME=1,liveRow=false,lch=null;const meInfo=window.__me||{id:Math.random().toString(36).slice(2,8),t:Date.now()};
(async()=>{try{if(!window.supabase)await window.sbReady;if(!window.supabase||!window.__sb)return;const room=(qs.get('room')||(document.getElementById('room')||{}).value||'miro');
 lch=window.supabase.createClient(window.__sb.url,window.__sb.key).channel('lobby2-'+room,{config:{presence:{key:meInfo.id}}});
 lch.on('presence',{event:'sync'},()=>{const st=lch.presenceState(),ids=Object.keys(st).sort((a,b)=>(st[a][0].t-st[b][0].t)||(a<b?-1:1)),i=ids.indexOf(meInfo.id);window.__lobby=ids;try{window.__onLobby&&window.__onLobby()}catch(_){}if(i>=0){LN=ids.length;LME=i;liveRow=true}});
 lch.on('broadcast',{event:'mus'},({payload:p})=>{try{if(p&&p.v&&window.__setMus&&p.v!==(window.__mus&&window.__mus()))window.__setMus(p.v);if(p&&p.d&&window.__setDif)window.__setDif(p.d);if(p&&p.s&&window.__setInkS)window.__setInkS(p.s);if(p&&p.tl!=null&&window.__setTlim)window.__setTlim(p.tl)}catch(_){}}); // the leader's music and difficulty reach phones still on the welcome screen or in the tutorial
 window.__lobbySend=(ev,p)=>{try{lch.send({type:'broadcast',event:ev,payload:p})}catch(_){}};
 lch.subscribe(st=>{if(st==='SUBSCRIBED')lch.track({t:meInfo.t})})}catch(e){}})();
window.__leaveLobby=()=>{try{lch&&lch.untrack&&lch.untrack()}catch(e){}leaveLobby()};
document.addEventListener('visibilitychange',()=>{if(!lch||qs.has('multitab'))return;try{if(document.hidden)lch.untrack();else lch.track({t:meInfo.t})}catch(e){}}); // hidden tabs don't count in the lobby
addEventListener('pagehide',()=>{try{lch&&lch.untrack()}catch(e){}});
function leaveLobby(){try{lch&&lch.unsubscribe&&lch.unsubscribe()}catch(e){}lch=null}
// ---------- the steps ----------
// 0 cover · 1 your name · 2 hello · 3 tilt · 4 shake · 5 the right shape · 6 passing · 7 the shared ink
const OWNI=qs.has('own'),DOTSI=qs.has('dots') /* /dots: the stamp lessons come back, with points */,LESSON=3,LAST=OWNI?9:7, /* own ink: a last page, 'Remember to share the line!', passed on by rolling the line off the edge */SAY=['Share the Line. Tap to play','How should the other players call you?','Hello','Tilt to draw',DOTSI?'Shake to stamp on the dotted shape. Right on it: 10 points':'Shake to stamp the shape','Wait for the right shape and stamp it','Pass the line off the edge',OWNI?'Your ink does not last forever. No one’s does':'You share one ink with everyone in the circle','Waiting? Shake your phone to give ink to whoever is drawing','Remember to share the line! Roll it off the right edge'];
let step=0,stepT=performance.now(),done=false,flash=0,fx=null,ok={},tutPts=0,tutPtsT=0; // dots: the points you make in the stamp lessons
const myName=()=>{try{return(localStorage.getItem('line-name')||'').trim()}catch(e){return''}};
function announce(){live.textContent=SAY[step]}
const SEQ5=['triangle','eye','star'],SPOTS5=[[.5,.68],[.3,.6],[.7,.76]];let n5=0; // dots, lesson 5: three different shapes, one after another, each on its own outline
const SPOT=()=>DOTSI&&step===5?[W*SPOTS5[n5%3][0],H*SPOTS5[n5%3][1]]:[W/2,H*.68],RAD=40; // the outline of lessons 4 and 5 stays in this spot
function go(n){if(done)return;n=Math.max(0,n);if(playNow&&step===1&&n>=2){begin();return}if(playNow&&step===1&&n<1&&fromTut){playNow=false;fromTut=false;tutFirst=true;n=LAST} /* back from the name to the last lesson */
 if(tutFirst&&n>LAST){tutFirst=false;playNow=true;fromTut=true;n=1} /* the lessons are done: now your name */if(tutFirst&&n<LESSON)n=0;if(n===0){tutFirst=false;playNow=false;fromTut=false}if(OWNI&&!DOTSI&&n===5)n=step<5?6:4;if(OWNI&&n===6)n=step<6?7:(DOTSI?5:4); /* own ink: no separate 'pass the line' page: the last page ('Remember to share the line!') teaches it */ /* own ink (/o): no outlines, so no 'right shape' lesson */if(QUICK&&n>0&&step===0){begin();return}try{window.SND&&window.SND.step&&window.SND.step(n,step)}catch(e){} /* the step's chord: sound.js */if(n>LAST){begin();return}
 const from=step;step=n;stepT=performance.now();fx=null;if(n===3){drawn=0;clearPaper();brush.x=W*.2;brush.y=H*.6;brush.vx=brush.vy=0}
 if(n===5&&from===4){clearPaper()} /* the same spot, the same line tip: only the shape will change */
 if(n===8)tGives=0;if(n===7)ink7=1;if(n===6||(OWNI&&(n===7||n===9))||n===4&&from<4){clearPaper();brush.x=W*.2;brush.y=H*.6;brush.vx=brush.vy=0}
 if(n===5)n5=0;if(n>=3&&n<=5){ok[n]=false;if(n===4&&from>4)clearPaper()} /* coming back to a lesson: do it again (the outline is back, and you can stamp) */
 if(n>=7)clearPaper();if(n===6)ok[6]=false; /* the passing lesson: no next; you have to roll the line off the right edge */if(n>=7)ok[n]=n!==9; /* page 9: no next, you pass the line */if(n===2)ok[n]=true;if(n===1)ok[1]=!!nameIn.value.trim(); /* the name: join shows once something is written */
 nameIn.style.display=n===1?'block':'none';if(n===1){nameIn.value=myName();ok[1]=!!nameIn.value.trim();nameIn.style.top=Math.round(H*.5-27)+'px';setTimeout(()=>{try{nameIn.focus()}catch(e){}},250)}else nameIn.blur();
 document.body.classList.toggle('tut',n>0&&!done);announce()}
window.__obTutorial=()=>{if(done){try{sessionStorage.setItem('line-tut','1')}catch(e){}location.reload();return}if(step===0){wake(null,'tut');return}tutFirst=true;go(LESSON)}; // How to play -> Go to tutorial (from the circle: back to the welcome screen, whose first tap opens the tutorial)
function autoNext(st){setTimeout(()=>{if(!done&&step===st&&ok[st])nav(1)},1600)} // a lesson done: on to the next one by itself, after the 'well done'
nameIn.addEventListener('input',()=>{if(step===1)ok[1]=!!nameIn.value.trim()});
function saveName(){const v=nameIn.value.trim().slice(0,14);try{localStorage.setItem('line-name',v)}catch(e){}try{window.__setName&&window.__setName(v)}catch(e){}}
async function wake(ev,force){if(step!==0)return;snd('unlock');let wantTut=force==='tut';try{if(sessionStorage.getItem('line-tut')==='1'){wantTut=true;sessionStorage.removeItem('line-tut')}}catch(e){}let back=false;try{back=sessionStorage.getItem('line-back')==='1';sessionStorage.removeItem('line-back')}catch(e){}if(back){playNow=true;go(1);return} /* back from the circle: to your name */const RC=document.documentElement.classList,lx=ev?(RC.contains('fp90')?innerHeight-ev.clientY:RC.contains('fp270')?ev.clientY:ev.clientX):0,now=!wantTut&&!QUICK&&ev&&lx>W/2; /* 'play now' (right half): no tutorial */
 try{const de=document.documentElement,rf=window.parent===window&&(de.requestFullscreen||de.webkitRequestFullscreen);if(rf&&matchMedia('(pointer:coarse)').matches)Promise.resolve(rf.call(de,{navigationUI:'hide'})).then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('portrait').catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}
 try{const a=[];if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission)a.push(DeviceMotionEvent.requestPermission());if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)a.push(DeviceOrientationEvent.requestPermission());await Promise.all(a.map(p=>p.catch(()=>{})))}catch(e){}
 let ag=false;try{ag=sessionStorage.getItem('line-again')==='1';sessionStorage.removeItem('line-again')}catch(e){}if(ag&&myName()){begin();return} /* Play again: straight to the waiting room */
 if(now){playNow=true;go(1);return}tutFirst=true;go(LESSON)} /* play now: your name, then the circle. tutorial: the lessons first, your name at the end */
let playNow=false,tutFirst=false,fromTut=false; // 'play now' without a name yet: ask the name, then straight into the circle
function begin(){if(done)return;if(step===1)saveName();if(window.__needRoom&&window.__needRoom()&&window.__roomScreen){window.__roomScreen('own',null);return} /* no room in the link: choose one first (room.js), which reloads into it */done=true;document.body.classList.remove('cover','tut');cancelAnimationFrame(raf);removeEventListener('devicemotion',onMotion);removeEventListener('deviceorientation',onOri);removeEventListener('keydown',onKey,true);removeEventListener('keyup',onKeyUp,true);
 hap([40,40,80]);ob.remove();startBtn.click()}
function nav(d){if(d>0&&!ok[step])return false;if(d<0&&step<1)return false;if(step===1&&d>0)saveName();tapFx={side:d,t:performance.now()};go(step+d);return true}
// what the line carries: a circle, and in lesson 5 a shape that changes every few seconds (circle first, as in lesson 4)
const CT=3200,KSEQ=['circle','triangle','eye','triangle','star','triangle'],CCOL=['red','blue','yellow','blue','black','blue'],curK=()=>step===5?Math.floor((performance.now()-stepT)/CT):0,
 cur=()=>{const k=curK();return step===5?{kind:KSEQ[k%6],col:CCOL[k%6],left:1-((performance.now()-stepT)%CT)/CT}:{kind:'circle',col:'red',left:1}};
const want=()=>step===4?'circle':step===5?(DOTSI?SEQ5[Math.min(2,n5)]:'triangle'):null,near=()=>{const[x,y]=SPOT();return Math.hypot(brush.x-x,brush.y-y)<RAD+20};
if(/[?&]debug/.test(location.search))window.__obPut=(x,y)=>{brush.x=x;brush.y=y;brush.vx=brush.vy=0},window.__obGo=n=>go(n),window.__obDbg=()=>({step,ok:!!ok[step],bx:brush.x,by:brush.y,tg:want()?{x:SPOT()[0],y:SPOT()[1],kind:want()}:null,kind:cur().kind,done,near:near()});
function shook(){if(step<3||done)return;if(OWNI&&step===8){tryGive();return}const q=cur();
 if(step===4||step===5){if(ok[step])return;if(near()&&q.kind===want()){const[x,y]=SPOT();pg.save();pg.setTransform(D,0,0,D,0,0);gshape(pg,q.kind,q.col,x,y,RAD,(Math.random()-.5)*.5);pg.restore();
   fx={k:'right',t:performance.now(),x,y,kind:q.kind,col:q.col};if(DOTSI){tutPts+=10;tutPtsT=performance.now()}if(DOTSI&&step===5&&++n5<3){hap([40,40,120]);snd('shape',RAD*2,q.kind,q.col);snd('right');return} /* not yet: the next outline asks for another shape */ok[step]=true;autoNext(step);hap([40,40,120]);snd('shape',RAD*2,q.kind,q.col);snd('right');return}
  fx={k:'wrong',t:performance.now()};hap(160);snd('wrong');return}
 if(step===3||step===6||(step===7&&!OWNI)){const r=14+Math.random()*10;pg.save();pg.setTransform(D,0,0,D,0,0);gshape(pg,q.kind,q.col,brush.x,brush.y,r,(Math.random()-.5)*.9);pg.restore();hap(40);snd('shape',r*2,q.kind,q.col)}}
// ---------- sensors (and keys, for a laptop: arrows tilt, space shakes) ----------
let lastShake=0;
function onMotion(e){const now=performance.now(),a=e.acceleration,gg=e.accelerationIncludingGravity||{};const m=a&&a.x!=null?Math.hypot(a.x,a.y,a.z):Math.abs(Math.hypot(gg.x||0,gg.y||0,gg.z||0)-9.81);if(m>11&&now-lastShake>700){lastShake=now;shook()}}
function onOri(e){if(e.gamma==null)return;tilt.x=Math.max(-1,Math.min(1,e.gamma/30));tilt.y=Math.max(-1,Math.min(1,e.beta/30))}
window.__obTilt=(x,y)=>{tilt.x=x;tilt.y=y};
function onKey(e){if(done)return;if(e.target===nameIn){if(e.key==='Enter'){e.preventDefault();nav(1)}return}if(e.target&&e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;keys[e.key]=1;if(e.key===' '){e.preventDefault();e.stopPropagation();step===0?wake():shook()}}
function onKeyUp(e){keys[e.key]=0}
addEventListener('devicemotion',onMotion);addEventListener('deviceorientation',onOri);addEventListener('keydown',onKey,true);addEventListener('keyup',onKeyUp,true);
let tapFx=null;
cv.addEventListener('click',e=>{if(step===0){wake(e);return}if(performance.now()-stepT<300)return;const RC=document.documentElement.classList,lx=RC.contains('fp90')?innerHeight-e.clientY:RC.contains('fp270')?e.clientY:e.clientX;
 if(lx<W*.3)nav(-1);else if(lx>W*.7){if(!nav(1))tapFx={side:1,t:performance.now(),no:1}}});
try{if(sessionStorage.getItem('line-again')==='1'&&myName()){sessionStorage.removeItem('line-again');setTimeout(()=>{try{begin()}catch(e){}},0)}}catch(e){} // Draw again: straight into the waiting room, no tap
skip.onclick=()=>{snd('unlock');if(tutFirst){tutFirst=false;playNow=true;fromTut=true;go(1);return}begin()}; // skipping the lessons still asks your name
// ---------- the line of the lessons ----------
let ink7=1; // own ink, lesson 7: your ink, running down while you draw
function move(){if(step<3||step>=(OWNI?8:7)&&!(OWNI&&step===9))return;let tx=keys.ArrowLeft?-.6:keys.ArrowRight?.6:tilt.x,ty=keys.ArrowUp?-.6:keys.ArrowDown?.6:tilt.y;if(Math.abs(tx)<.08)tx=0;if(Math.abs(ty)<.08)ty=0;
 const SPD=Math.min(1.5,window.lineSpeed?window.lineSpeed():1.5);brush.vx=(brush.vx+tx*.26*SPD)*.9;brush.vy=(brush.vy+ty*.26*SPD)*.9;const sp=Math.hypot(brush.vx,brush.vy);
 const top=OWNI&&step===7?H*.68:H*.47, /* lesson 7: the line stays below the words */bot=H-90,open=step===6||(OWNI&&(step===7||step===9)); /* only the passing lesson lets the line leave, by the right edge */
 let nx=brush.x+brush.vx,ny=Math.max(top,Math.min(bot,brush.y+brush.vy));nx=open?Math.max(16,nx):Math.max(16,Math.min(W-16,nx))
 if(sp>.35){const len=Math.hypot(nx-brush.x,ny-brush.y),TH=window.thickVal?window.thickVal():2.8,pen=window.penName?window.penName():'pen',kk=Math.max(0,1-len/4.6),tw=(.2+1.4*kk*kk)*TH;mv.w=(mv.w??TH*.4)+(tw-(mv.w??TH*.4))*.16;
  pg.save();pg.setTransform(D,0,0,D,0,0);pg.globalCompositeOperation='destination-over';pg.strokeStyle='rgba(20,18,16,.92)';pg.lineWidth=pen==='pen'?mv.w:pen==='fine'?1.6:TH;pg.lineCap=pg.lineJoin='round';pg.beginPath();pg.moveTo(brush.x,brush.y);pg.lineTo(nx,ny);pg.stroke();pg.restore();drawn+=len}
 if(OWNI&&step===7&&sp>.35)ink7=Math.max(.04,ink7-.0035);
 if(open&&nx>W+6){brush.x=W-16;ok[step]=true;nav(1);return}
 if(nx===16||nx===W-16)brush.vx*=-.3;if(ny===top||ny===bot)brush.vy*=-.3;brush.x=nx;brush.y=ny;
 if(step===3&&!ok[3]&&drawn>Math.min(W,H)*1.2){ok[3]=true;autoNext(3);fx={k:'well',t:performance.now()};hap([30,40,60]);snd('right')}}
// ---------- each frame ----------
let raf=0;
function frame(){if(done)return;raf=requestAnimationFrame(frame);const t=performance.now()/1000,now=performance.now();if(cv.width!==Math.round(ob.clientWidth*Math.min(2,devicePixelRatio||1)))size();
 move();g.setTransform(D,0,0,D,0,0);g.fillStyle='#f1eee6';g.fillRect(0,0,W,H);const s=Math.min(W/390,H/760),pad=parseFloat(getComputedStyle(ob).paddingTop)||0;
 document.body.classList.toggle('cover',step===0&&!done);skip.style.display=step>=LESSON?'':'none';
 if(step===0){cover(s,t);return}
 g.drawImage(paper,0,0,W,H);
 // the progress dots of the five lessons
 if(step>=LESSON){const n=DOTSI?6:5,c=step-LESSON-(OWNI?((!DOTSI&&step>5?1:0)+(step>6?1:0)):0),y=pad+56*s,gap=30*s,x0=W/2-(n-1)/2*gap;txt('tutorial',W/2,pad+30*s,12*s,{weight:600,alpha:.55});g.save();g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();g.moveTo(x0,y);g.lineTo(x0+(n-1)*gap,y);g.stroke();
  for(let i=0;i<n;i++){const x=x0+i*gap;g.beginPath();g.arc(x,y,(i===c?7:4.5)*s,0,7);g.fillStyle=i<c?INK:'#f1eee6';g.fill();g.lineWidth=1.6;g.strokeStyle=INK;g.stroke();if(i===c){g.strokeStyle=RED;g.lineWidth=1.4;g.beginPath();g.arc(x,y,10*s+Math.sin(t*4)*1.2,0,7);g.stroke()}}g.restore()}
 const cx=W/2,py=pad+170*s,ty=pad+300*s;
 if(step===1){txt('How should the other',cx,H*.5-96*s,26*s);txt('players call you?',cx,H*.5-64*s,26*s)}
 else if(step===2){const nm=myName();txt(nm?`Hi ${nm}!`:'Hi!',cx,H*.42,44*s);txt("Let's learn how to play",cx,H*.42+52*s,19*s,{weight:600,alpha:.75});gshape(g,'circle','red',cx-45*s,H*.42+130*s,12*s);gshape(g,'triangle','blue',cx,H*.42+132*s,12*s);gshape(g,'eye','yellow',cx+47*s,H*.42+130*s,13*s)}
 else if(step===3){flatPhone(cx,py,1.05*s,.32*Math.sin(t*2.4));txt('Tilt to draw',cx,ty,28*s);txt('Hold your phone flat,',cx,ty+30*s,16*s,{weight:600,alpha:.8});txt('upright (portrait), in one hand',cx,ty+52*s,16*s,{weight:600,alpha:.8})}
 if(DOTSI&&(step===4||step===5)){const k=Math.max(0,1-(performance.now()-tutPtsT)/600);txt(tutPts+' pts',cx,pad+98*s,(22+12*k)*s,{col:k>0?'#2e9e5b':INK})} /* your points: they grow when you stamp right on the outline */
 if(step===4&&DOTSI){shakePic(cx,py,s,t);txt('Shake to stamp',cx,ty-12*s,25*s);txt('on the dotted shape',cx,ty+18*s,25*s);
  if(ok[4])txt('+10 perfect!',cx,ty+56*s,22*s,{col:'#2e9e5b'});else{txt('right on it +10',cx-0*s,ty+52*s,15*s,{weight:700,col:'#2e9e5b'});txt('close +5',cx-34*s,ty+72*s,15*s,{weight:700,col:'#2f6fd6'});txt('near +2',cx+34*s,ty+72*s,15*s,{weight:700,col:'#c99a00'})}}
 else if(step===4){shakePic(cx,py,s,t);txt('Shake to stamp the shape',cx,ty,25*s)}
 else if(step===5){changePic(cx,py,s);txt('Wait for the right shape',cx,ty-10*s,25*s);txt(DOTSI?'and stamp it on its outline':'and stamp it',cx,ty+20*s,25*s);if(DOTSI&&ok[5])txt('+10 perfect!',cx,ty+56*s,22*s,{col:'#2e9e5b'})}
 else if(step===6){passPic(cx,py,s,t);txt('Pass the line off the edge',cx,ty+10*s,26*s);txt('There will be other players next to you.',cx,ty+46*s,16*s,{weight:600,alpha:.8});txt('The line goes to the one on that side.',cx,ty+68*s,16*s,{weight:600,alpha:.8})}
 else if(OWNI&&step===7){inkLife(cx,pad,s,t);{const lw=ink7<.3,pu=.5+.5*Math.sin(now/150),by=H-118*s;bottle(42*s,by-8*s,1.1*s,ink7); /* your own ink, here: it runs down while you draw */
  if(lw){g.save();g.strokeStyle=RED;g.globalAlpha=.25+.5*pu;g.lineWidth=10*s;g.strokeRect(0,0,W,H);g.restore();txt(ink7<.12?'Almost empty: pass it now!':'Running out of ink: pass the line!',cx,H-104*s,17*s,{col:RED,alpha:.7+.3*pu})}
  else txt('Draw with the line: watch your ink',cx,H-104*s,14*s,{weight:700,alpha:.6})}}
 else if(OWNI&&step===8){inkGive(cx,pad,s,t);tryBottle(cx,s)}
 else if(OWNI&&step===9){txt('Remember to',cx,pad+170*s,30*s);txt('share the line!',cx,pad+212*s,40*s,{col:GREEN});txt('Pass it on: roll it off the right edge.',cx,pad+262*s,16*s,{weight:600,alpha:.8})} /* the last page: you pass the line to go on */
 else if(step===7){const ph=(t%2)/2,lv=.85-((t%24)/24)*.5;bottle(cx,pad+180*s,1.6*s,lv,{drop:ph});if(OWNI){txt('Your phone has its own ink.',cx,pad+300*s,26*s);txt('It runs out while you draw.',cx,pad+332*s,26*s);txt('Pass the line before it’s empty.',cx,pad+390*s,18*s,{weight:600,alpha:.75});txt('Waiting? Tap to give some of your ink.',cx,pad+414*s,18*s,{weight:600,alpha:.75});txt('When someone runs dry, the drawing is complete.',cx,pad+438*s,18*s,{weight:600,alpha:.75})}else{txt('You share one ink',cx,pad+300*s,26*s);txt('with everyone in the circle.',cx,pad+332*s,26*s);
  txt('It runs out over time.',cx,pad+380*s,17*s,{weight:600,alpha:.75});txt('A right stamp refills it,',cx,pad+404*s,17*s,{weight:600,alpha:.75});txt('then pass the line fast!',cx,pad+426*s,17*s,{weight:600,alpha:.75});txt('Use it wisely!',cx,pad+464*s,20*s)}}
 // the outline of lessons 4 and 5: green and glowing when the right shape is close, red and shaking after a wrong stamp
 if((step===4||step===5)&&!(ok[step]&&fx&&fx.k==='right'&&now-fx.t>1600&&false)){const[x,y]=SPOT(),kind=want();if(!ok[step]){const wr=fx&&fx.k==='wrong'&&now-fx.t<700,rd=near()&&cur().kind===kind,col=wr?RED:rd?GREEN:'rgba(20,18,16,.6)',sx=wr?Math.sin(now/22)*6:0;
  g.save();g.translate(x+sx,y);g.setLineDash([9,8]);g.lineDashOffset=-t*14;g.strokeStyle=col;g.lineWidth=wr||rd?3.2:2.6;g.lineCap='round';outline(g,kind,RAD);g.stroke();g.restore()}}
 // rewards
 if(fx&&fx.k==='right'){const e=(now-fx.t)/1500;if(e<1){let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,far=Math.hypot(W,H),go=1-Math.pow(1-e,2.2);
   for(let i=0;i<34;i++){const a=i/34*Math.PI*2+r()*.25,d=far*(.75+r()*.6)*go;gshape(g,fx.kind,fx.col||'red',fx.x+Math.cos(a)*d,fx.y+Math.sin(a)*d,5+r()*6,r()*6+e*(r()-.5)*6)}}
  word('nice',cx,SPOT()[1]+RAD+70*s,110*s,(now-fx.t)/700)}
 if(fx&&fx.k==='well')word('welldone',cx,H*.72,190*s,(now-fx.t)/1000);
 // the line's tip, wearing its shape (shaking when it is ready to stamp)
 if(step>=3&&(step<7||(OWNI&&(step===7||step===9)))){const q=cur(),rd=(step===4||step===5)&&!ok[step]&&near()&&q.kind===want(),jx=rd?Math.sin(now/35)*2.5:0;g.save();g.translate(brush.x+jx,brush.y);g.rotate(rd?Math.sin(now/45)*.2:0);gshape(g,q.kind,q.col,0,0,15+(now-flash<400?4:0));g.restore();
  g.save();g.strokeStyle='rgba(20,18,16,.18)';g.lineWidth=4;g.beginPath();g.arc(brush.x,brush.y,23,0,7);g.stroke();if(step===5){g.strokeStyle=q.left<.3?RED:'rgba(20,18,16,.7)';g.beginPath();g.arc(brush.x,brush.y,23,-Math.PI/2,-Math.PI/2+q.left*Math.PI*2);g.stroke()}g.restore()}
 // back and next, at the sides, halfway down (tap the side, or roll the line off the right edge in the passing lesson)
 {const f=tapFx?Math.max(0,1-(now-tapFx.t)/450):0;if(f>0){g.save();const Lf=tapFx.side<0,gr=g.createLinearGradient(Lf?0:W,0,Lf?W*.3:W*.7,0),tc=tapFx.no?'20,18,16':Lf?'127,196,234':'31,158,74';gr.addColorStop(0,`rgba(${tc},${(tapFx.no?.1:.42)*f})`);gr.addColorStop(1,`rgba(${tc},0)`);g.fillStyle=gr;g.fillRect(Lf?0:W*.7,0,W*.3,H);g.restore()}
  const side=(d,label,on,join)=>{if(!on)return;const pul=join?1+.08*Math.sin(now/260):1,X=d<0?30*s:W-(join?36:30)*s, /* room for 'join' at the right edge */col=join?GREEN:INK;const al=join?1:.6;const SY=step===1?H/2+12*s:Math.min(H-150*s,Math.max(H/2,pad+400*s)); /* never below the bottom of the visible screen */ /* on the name screen, the arrow sits level with the middle of the name box */txt(d<0?'‹':'›',X,SY-12*s,(join?44:32)*s*pul,{weight:join?800:600,col,alpha:al});txt(label,X,SY+20*s,(join?20:14)*s*pul,{weight:join?800:600,col,alpha:al})};
  side(-1,'back',step>=1);if(step===6||(OWNI&&(step===7&&ink7<.3||step===9))){const k=(now/700)%1,ax=W-46*s+k*24*s,ay=Math.max(H/2,pad+400*s);g.save();for(let j=0;j<3;j++){const a=Math.max(0,Math.sin(Math.PI*((k+j/3)%1)));g.globalAlpha=.25+.75*a;txt('›',W-58*s+j*16*s,Math.min(H-150*s,ay)-6*s,40*s,{weight:800,col:GREEN})}g.restore();txt('this way',W-40*s,Math.min(H-150*s,ay)+26*s,13*s,{weight:700,col:GREEN})} /* the passing lesson: arrows that run to the right edge */side(1,step===LAST||(step===1&&playNow)?'join':'next',!!ok[step],step===LAST||step===1)} /* the name: a green arrow, like join */
}
size();announce();addEventListener('resize',size);if(window.visualViewport)visualViewport.addEventListener('resize',size);frame();
})();
