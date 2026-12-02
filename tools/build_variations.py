import os,re
import pathlib
ROOT=str(pathlib.Path(__file__).resolve().parent.parent)
DEV=open(f'{ROOT}/develop/index.html').read()
INK=open(f'{ROOT}/ink/index.html').read()
DEV2=DEV;INK2=INK

def rep(s,a,b,c=1):
    n=s.count(a)
    assert n==c,(a[:80],n)
    return s.replace(a,b)

NEW_FETCH='''async function fetchWork(){const cat=qs.get('cat')||DEFAULT_CAT;
  for(let k=0;k<3;k++){try{status(`Asking MoMA for a work${cat!=='any'?' ('+cat+')':''}… (try ${k+1})`);const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15000);
   const r=await fetch(`${PROXY}?random=1&cat=${encodeURIComponent(cat)}`,{headers:AUTH,signal:ac.signal});clearTimeout(to);const o=await r.json();
   if(r.ok&&o.image){return{urls:[o.image,o.thumb].filter((u,i,a)=>u&&a.indexOf(u)===i).map(u=>PROXY+'?img='+encodeURIComponent(u)),title:o.title,artist:o.artist,date:o.date,medium:o.medium}}
   status('MoMA: '+(o.error||r.status))}catch(e){status('Proxy unreachable ('+(e.name||'error')+')')}}
  return{urls:[placeholder()],title:'Placeholder picture',artist:'MoMA could not be reached',date:'',medium:'',ph:true}}
 '''
def proxify(s,cat):
    i=s.index('async function fetchWork(){');j=s.index('async function newRound(){')
    s=s[:i]+NEW_FETCH+s[j:]
    if "const DEFAULT_CAT=" in s: s=re.sub(r"const DEFAULT_CAT='[^']*';",f"const DEFAULT_CAT='{cat}';",s)
    else: s=rep(s,"const MOMA_TOKEN=",f"const DEFAULT_CAT='{cat}';\nconst MOMA_TOKEN=")
    # always open the screen in demo mode (fixed order) for these variations
    s=rep(s,"try{$('demo').checked=qs.has('demo')||localStorage.getItem('dev-demo')==='1'}catch(e){}","$('demo').checked=true;")
    s=s.replace("const routes=w.urls.length>1?['MoMA (large)','MoMA (medium)','MoMA (thumbnail)']:['Wikimedia Commons'];","const routes=['MoMA (large)','MoMA (medium)','MoMA (thumbnail)'];")
    return s

def back_link(s,name):
    # small link back to the variations index on the screen view
    return rep(s,'<div class="sub" id="scrSub">',f'<div class="sub" style="font-size:13px"><a href="../" style="color:inherit">← all variations</a> · {name}</div><div class="sub" id="scrSub">')

# ---------------------------------------------------------------- 1. EXQUISITE CORPSE
s=proxify(DEV2,'feminist')
s=rep(s,'<title>Develop</title>','<title>Exquisite Corpse</title>')
s=rep(s,'<h1>Develop</h1><div class="sub" id="scrSub">','<h1>Exquisite Corpse</h1><div class="sub" id="scrSub">')
s=back_link(s,'each person holds a strip of a different work')
s=rep(s,"let ch=null,room='darkroom';","let ch=null,room='corpse';")
s=rep(s,'value="darkroom"','value="corpse"')
s=rep(s,"<p>Everyone's phone holds a piece of one hidden picture, still undeveloped. There is only one drop of developer in the room.</p>",
        "<p>Everyone's phone hides a strip of a <b>different</b> artwork. There is only one drop of developer in the room.</p>")
# screen: fetch one work per phone
s=rep(s,"async function newRound(){if(busy)return;",
'''let imgs={};
 async function fetchWorks(n){const cat=qs.get('cat')||DEFAULT_CAT;try{status(`Asking MoMA for ${n} works${cat!=='any'?' ('+cat+')':''}…`);const ac=new AbortController(),to=setTimeout(()=>ac.abort(),30000);
   const r=await fetch(`${PROXY}?random=1&n=${n}&cat=${encodeURIComponent(cat)}`,{headers:AUTH,signal:ac.signal});clearTimeout(to);const o=await r.json();if(r.ok&&o.works&&o.works.length)return o.works;status('MoMA: '+(o.error||r.status))}catch(e){status('Proxy unreachable ('+(e.name||'error')+')')}return null}
 async function newRound(){if(busy)return;''')
s=rep(s,"busy=true;$('newRound').disabled=true;try{const w=await fetchWork();status('Loading the image…');",
'''busy=true;$('newRound').disabled=true;try{const n0=phones.length;const ws=await fetchWorks(n0);const works={},T0=0.5*n0;imgs={};
  if(ws){for(let k=0;k<n0;k++){const o=ws[k%ws.length];status(`Loading work ${k+1} of ${n0}…`);
    const got=await loadFirst([o.image,o.thumb].filter((u,i,a)=>u&&a.indexOf(u)===i).map(u=>PROXY+'?img='+encodeURIComponent(u)));if(!got)continue;const im=got.img,ia=im.width/im.height;let cr;if(ia>T0){const cw=im.height*T0;cr={sx:(im.width-cw)/2,sy:0,sw:cw,sh:im.height}}else{const chh=im.width/T0;cr={sx:0,sy:(im.height-chh)/2,sw:im.width,sh:chh}}
    works[phones[k]]={url:got.url,title:o.title,artist:o.artist,date:o.date,crop:cr};imgs[phones[k]]=im}}
  const w=await (Object.keys(works).length?Promise.resolve({urls:[works[Object.keys(works)[0]].url],title:'Exquisite corpse',artist:'',date:'',medium:''}):fetchWork());status('Loading…');''')
s=rep(s,"rd={...w,cols:g.c,rows:g.r,tiles,holder,vol:1,round:Date.now(),demo,order:demo?phones.slice():null,crop};",
        "rd={...w,cols:g.c,rows:g.r,tiles,holder,vol:1,round:Date.now(),demo,order:demo?phones.slice():null,crop,works};")
# screen draws each tile from its own work
s=rep(s,"tx.drawImage(img,C.sx+c*sw,C.sy+r*sh,sw,sh,0,0,tc.width,tc.height);",
        "{const I=imgs[id]||img,CC=(rd.works&&rd.works[id]&&rd.works[id].crop)||C,swc=CC.sw/rd.cols;tx.drawImage(I,CC.sx+c*swc,CC.sy,swc,CC.sh,0,0,tc.width,tc.height)}")
# caption lists all the works it was built from
s=rep(s,"  $('cap').innerHTML=`${esc(rd.title)}${rd.date?', '+esc(rd.date):''}<small>${esc(rd.artist)}${rd.medium?' · '+esc(rd.medium):''}${rd.ph?'':' · The Museum of Modern Art'}</small>`}",
        "  const L=rd.works&&Object.keys(rd.works).length?(rd.order||Object.keys(rd.works)).filter(id=>rd.works[id]).map(id=>{const w=rd.works[id];return `${esc(w.artist||'Unknown')}, <i>${esc(w.title)}</i>${w.date?', '+esc(w.date):''}`}).join(' · '):esc(rd.title);\n  const nW=rd.works?Object.keys(rd.works).length:0;$('cap').innerHTML=nW?`One body, made of ${nW} works<small>${L} · The Museum of Modern Art</small>`:`${esc(rd.title)}<small>${esc(rd.artist)}</small>`}")
# phone: load your own work and its crop
s=rep(s,"function onRound(p){whole=false;","function onRound(p){if(p.works&&p.works[me.id]){p=Object.assign({},p,{url:p.works[me.id].url,crop:p.works[me.id].crop})}whole=false;")
s=rep(s,"reveal:p=>{SFX.reveal();HAP([60,60,60,60,120]);revealed=true;","reveal:p=>{SFX.reveal();HAP([60,60,60,60,120]);if(rd&&rd.works&&rd.works[me.id]){const w=rd.works[me.id];p=Object.assign({},p,{title:w.title,artist:w.artist,date:w.date})}revealed=true;")
os.makedirs(f'{ROOT}/variations/corpse',exist_ok=True);open(f'{ROOT}/variations/corpse/index.html','w').write(s)

# ---------------------------------------------------------------- 2. CYANOTYPE (sun print)
s=proxify(INK2,'photography')
for a,b in [('<title>Ink</title>','<title>Sun print</title>'),('<b>Ink</b><small id="who">','<b>Sun print</b><small id="who">'),('<h1>Ink</h1><div class="sub" id="scrSub">','<h1>Sun print</h1><div class="sub" id="scrSub">'),
            ("let ch=null,room='inkroom';","let ch=null,room='sunroom';"),('value="inkroom"','value="sunroom"'),
            ("You have the ink.","You hold the sun."),("The ink reached you.","The sun reached you."),("The ink has run dry.","The light is spent."),
            ("This is what our ink revealed together.","This is what our light exposed together."),('aria-label="Ink left"','aria-label="Light left"')]:
    s=s.replace(a,b)
s=s.replace("ink left","light left").replace("% revealed","% exposed")
s=back_link(s,'cyanotype: the room is the camera, the drop is the sun')
s=s.replace("const FLAV='ink';","const FLAV='sun';")
s=rep(s,"<h1>Ink</h1>\n <p>Everyone's phone holds a blank sheet hiding a piece of one picture. There is only one drop of ink in the room.</p>\n <p>When it reaches you, tilt your phone to move the ink across your sheet: the picture blooms wherever the ink soaks in. Then pass it on. The drop runs dry as it spreads, so share it well.</p>",
        "<h1>Sun print</h1>\n <p>Everyone's phone is a sheet of light-sensitive paper hiding part of one photograph. There is only one sun in the room.</p>\n <p>When it reaches you, tilt to let it travel across your sheet: wherever its light falls, the image is exposed in Prussian blue. Then pass it on. The light fades as it works, so share it well.</p>")
s=rep(s,":root{--bg:#ece5d8;--panel:rgba(244,239,229,.9);--ink:#1d1a17;--mute:#6f665c;--line:rgba(40,30,20,.22);--amber:#1f2a6b;--safe:#1f2a6b}",
        ":root{--bg:#e8e4b8;--panel:rgba(240,237,205,.92);--ink:#0b1e4f;--mute:#4f5a6e;--line:rgba(11,30,79,.22);--amber:#0b2a7a;--safe:#0b2a7a}")
s=s.replace("rgba(236,229,216,","rgba(232,228,184,")
# sensitised paper (yellow-green) instead of white paper
s=rep(s,"const v=226+Math.random()*16;im.data[i*4]=v+8;im.data[i*4+1]=v+3;im.data[i*4+2]=v-8;","const v=214+Math.random()*16;im.data[i*4]=v+4;im.data[i*4+1]=v+4;im.data[i*4+2]=v-62;")
s=rep(s,"x.fillStyle='#ece5d8';x.fillRect(0,0,W,H);","x.fillStyle='#e3dfa4';x.fillRect(0,0,W,H);")
s=rep(s,"x.fillStyle='#f1ebdf';x.fillRect(dx,dy,tw,th);","x.fillStyle='#e3dfa4';x.fillRect(dx,dy,tw,th);")
s=rep(s,"x.fillStyle='#e6dfd2';x.fillRect(ox+c*tw,oy,tw,th);","x.fillStyle='#d6d293';x.fillRect(ox+c*tw,oy,tw,th);")
# Prussian-blue toning: grey image, multiplied pale blue, screened deep blue
TONE="t.globalCompositeOperation='multiply';t.fillStyle='#cfe0ff';t.fillRect(0,0,t.canvas.width,t.canvas.height);t.globalCompositeOperation='screen';t.fillStyle='#0a2a78';t.fillRect(0,0,t.canvas.width,t.canvas.height);t.globalCompositeOperation='source-over';"
s=rep(s,"tctx.filter='saturate(.85) contrast(1.05)';","tctx.filter='grayscale(1) contrast(1.3)';")
s=rep(s,"tctx.drawImage(img,r.sx,r.sy,r.sw,r.sh,0,0,tcan.width,tcan.height);tctx.filter='none';","tctx.drawImage(img,r.sx,r.sy,r.sw,r.sh,0,0,tcan.width,tcan.height);tctx.filter='none';{const t=tctx;"+TONE+"}")
s=rep(s,"tx.globalCompositeOperation='source-over';tx.drawImage(img,C.sx+c*sw,C.sy+r*sh,sw,sh,0,0,tc.width,tc.height);",
        "tx.globalCompositeOperation='source-over';tx.filter='grayscale(1) contrast(1.3)';tx.drawImage(img,C.sx+c*sw,C.sy+r*sh,sw,sh,0,0,tc.width,tc.height);tx.filter='none';{const t=tx;"+TONE+"}")
s=rep(s,"a.fillStyle='#16183a';","a.fillStyle='#061a52';")
# the drop becomes a small sun
i=s.index("  if(drop){const sp=Math.hypot(d.vx,d.vy),ang=Math.atan2(d.vy,d.vx),st=Math.min(.55");j=s.index("x.fill();x.restore()}}}",i)+len("x.fill();x.restore()}}}")
s=s[:i]+"""  if(drop){x.save();x.translate(d.x,d.y);const pulse=1+Math.sin(now/300)*.04;
   const halo=x.createRadialGradient(0,0,R*.3,0,0,R*3.2);halo.addColorStop(0,'rgba(255,250,215,.9)');halo.addColorStop(.35,'rgba(255,214,120,.35)');halo.addColorStop(1,'rgba(255,200,90,0)');x.fillStyle=halo;x.beginPath();x.arc(0,0,R*3.2,0,7);x.fill();
   x.strokeStyle='rgba(255,226,140,.55)';x.lineWidth=Math.max(1,R*.06);for(let k=0;k<12;k++){const a=k/12*6.283+now/2400;x.beginPath();x.moveTo(Math.cos(a)*R*1.25,Math.sin(a)*R*1.25);x.lineTo(Math.cos(a)*R*(1.7+.2*Math.sin(now/200+k)),Math.sin(a)*R*(1.7+.2*Math.sin(now/200+k)));x.stroke()}
   const core=x.createRadialGradient(-R*.2,-R*.2,R*.05,0,0,R*pulse);core.addColorStop(0,'#ffffff');core.addColorStop(.6,'#fff1b8');core.addColorStop(1,'#ffc65a');x.fillStyle=core;x.beginPath();x.arc(0,0,R*pulse,0,7);x.fill();x.restore()}}}"""+s[j:]
os.makedirs(f'{ROOT}/variations/cyanotype',exist_ok=True);open(f'{ROOT}/variations/cyanotype/index.html','w').write(s)

# ---------------------------------------------------------------- 3. MACHINE WITNESS
s=proxify(INK2,'feminist')
for a,b in [('<title>Ink</title>','<title>Machine Witness</title>'),('<h1>Ink</h1><div class="sub" id="scrSub">','<h1>Machine Witness</h1><div class="sub" id="scrSub">'),
            ("let ch=null,room='inkroom';","let ch=null,room='witness';"),('value="inkroom"','value="witness"')]:
    s=rep(s,a,b)
s=back_link(s,'Claude sees only what you revealed, and guesses')
s=rep(s,"function reveal(){if(!rd)return;revealed=true;","""let witnessing=false;
 async function reveal(){if(!rd||revealed||witnessing)return;witnessing=true;status('Claude is looking at what you revealed, and only that…');$('cap').innerHTML='<small>Claude is looking…</small>';
  let res=null;try{const c=document.createElement('canvas'),k=Math.min(1,900/cv.width);c.width=cv.width*k;c.height=cv.height*k;const cx2=c.getContext('2d');cx2.fillStyle='#ece5d8';cx2.fillRect(0,0,c.width,c.height);cx2.drawImage(cv,0,0,c.width,c.height);
   const data=c.toDataURL('image/jpeg',.82);const ac=new AbortController(),to=setTimeout(()=>ac.abort(),30000);const r=await fetch(PROXY+'?witness=1',{method:'POST',headers:{...AUTH,'Content-Type':'application/json'},body:JSON.stringify({image:data,n:Object.keys(rd.tiles).length}),signal:ac.signal});clearTimeout(to);res=await r.json()}catch(e){res={error:String(e.name||e)}}
  if(res&&res.guess){send('witness',{guess:res.guess,title:res.title||''});$('cap').innerHTML=`“${esc(res.guess)}”<small>Claude's guess, from only what you revealed${res.title?' · its title for what you made: <i>'+esc(res.title)+'</i>':''}</small>`;status('Then the real work…');await new Promise(r=>setTimeout(r,6500))}
  else{status(res&&res.error==='no-key'?'Claude is not connected yet: add an ANTHROPIC_API_KEY secret to the Supabase project.':'Claude could not look this time ('+((res&&(res.message||res.error))||'unknown')+').');await new Promise(r=>setTimeout(r,2500))}
  witnessing=false;realReveal(res)}
 function realReveal(res){if(!rd)return;revealed=true;""")
s=rep(s,"  $('cap').innerHTML=`${esc(rd.title)}${rd.date?', '+esc(rd.date):''}<small>${esc(rd.artist)}${rd.medium?' · '+esc(rd.medium):''}${rd.ph?'':' · The Museum of Modern Art'}</small>`}",
        "  $('cap').innerHTML=`${res&&res.guess?'<small>Claude guessed: “'+esc(res.guess)+'”</small>':''}It was: ${esc(rd.title)}${rd.date?', '+esc(rd.date):''}<small>${esc(rd.artist)}${rd.medium?' · '+esc(rd.medium):''}${rd.ph?'':' · The Museum of Modern Art'}</small>`}")
# phones show Claude's guess before the real title
s=rep(s,"reveal:p=>{SFX.reveal();HAP([60,60,60,60,120]);revealed=true;","witness:p=>{SFX.arrive();$('rvT').textContent='“'+p.guess+'”';$('rvA').textContent='Claude\\'s guess, from only what you revealed';$('rv').style.display='block'},\n  reveal:p=>{SFX.reveal();HAP([60,60,60,60,120]);revealed=true;")
os.makedirs(f'{ROOT}/variations/witness',exist_ok=True);open(f'{ROOT}/variations/witness/index.html','w').write(s)
print('built')
