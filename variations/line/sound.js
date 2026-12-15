// Take the Line · sound
// Everything you hear lives in this file, so the sound can be edited on its own without touching the game.
// The game only talks to window.SND (unlock, line, shape, arrive, pass, end and so on); the tutorial in onboard.js does the same.
// ?sound=tape or ?sound=chunghwa in the address picks another engine; the default is the first one below (SND_OLD2).
(()=>{
const qs=new URLSearchParams(location.search);
const SAMPLES=new URL('../brush/samples/',(document.currentScript&&document.currentScript.src)||location.href).href; // the recorded instruments, found from where this file lives (so other pages, like the simulation, can use it)
// the two volume sliders in Settings: music (the band) and effects (stamps, passes, the line…), 0 to 1, remembered on this phone
const VOL=(()=>{const rd=(k,d)=>{try{const v=parseFloat(localStorage.getItem(k));return v>=0&&v<=1?v:d}catch(_){return d}};const v={music:rd('line-vol-music',1),fx:rd('line-vol-fx',1)},subs=[];
 let mf=1,mT=0;const mWant=()=>{const b=document.body;if(!b||qs.has('gamemusic')||window.__gamemusic||(window.__prelisten&&performance.now()<window.__prelisten))return 1; /* a style picked in Settings plays for a few seconds, on any screen */return b.classList.contains('playing')||b.classList.contains('tut')?0:1};
 return{get music(){const now=performance.now(),dt=mT?(now-mT)/1000:0;mT=now;mf+=(mWant()-mf)*Math.min(1,dt/1.6);return v.music*mf}, /* (Sofi, 4 Dec) the music fades out in the tutorial and in the game itself (the effects stay), and fades back in in the waiting room and after the end; ?gamemusic keeps it */get fx(){return v.fx},set(k,x){v[k]=Math.max(0,Math.min(1,+x||0));try{localStorage.setItem('line-vol-'+k,String(v[k]))}catch(_){}subs.forEach(f=>{try{f()}catch(_){}})},on(f){subs.push(f)}}})();
window.__vol=VOL;
const TH=1300; // the panel height, in the same units as the game's (index.html: TH)
// ---------- sound: a quiet jazz combo made of real recorded notes (MusyngKite samples, CC BY-SA 3.0), worn in like old tape ----------
// Inspired by Train Jazz: sparse, soft, never the same twice. The line you draw is the melody (vibraphone, its pitch is
// your height on the panel); shapes are marimba; spirals are a piano chord breathing in backwards; passing is the bass walking.
// Every turn moves one chord along ii–V–I–vi in F, so everything is in tune with everything else.
const SND_TAPE=(()=>{let A=null,M=null,turn=0,brushG=null,brushF=null,travel=0,lastLine=null,lastNote=0,E=0,active=false,nextT=0,stepN=0,drawing=false,lineY=.5,lastDraw=0,ticker=null,NB=null;
 // ONE progression for every instrument on every device: a ii–V–I turnaround in F, one chord per bar. The chord index travels with the brush
 // (it is sent with every pass and every shape), so the phones and the big screen always agree on where the band is.
 // pc = the chord's scale (pitch classes), used for ornaments that stay in the key.
 const CH=[{n:'Gm9',root:43,minor:1,v:[70,74,77,81],pc:[7,9,10,0,2,4,5]},{n:'C13',root:48,minor:0,v:[70,76,81,86],pc:[0,2,4,5,7,9,10]},{n:'Fmaj9',root:41,minor:0,v:[69,72,76,79],pc:[5,7,9,10,0,2,4]},{n:'D7b9',root:50,minor:0,v:[66,69,72,75],pc:[2,3,6,7,9,10,0]}];
 const chord=k=>CH[((k%4)+4)%4],J=(v,k)=>v*(1-k+Math.random()*2*k),rnd=(a,b)=>a+Math.random()*(b-a);
 const INST={marimba:[3,6],vibraphone:[4,7],acoustic_grand_piano:[4,7],acoustic_bass:[1,3],electric_guitar_jazz:[2,5],tenor_sax:[3,5]};
 const NAMES=['C','Eb','Gb','A'],BUF={},REV={};
 function ctx(){if(!A){try{A=new(window.AudioContext||window.webkitAudioContext)();const c=A.createDynamicsCompressor();c.threshold.value=-20;c.knee.value=18;c.ratio.value=2.5;M=A.createGain();M.gain.value=2.4;
   const len=A.sampleRate*3,ir=A.createBuffer(2,len,A.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)*(i<A.sampleRate*.02?i/(A.sampleRate*.02):1)}
   const rv=A.createConvolver();rv.buffer=ir;const pre=A.createBiquadFilter();pre.type='lowpass';pre.frequency.value=3500;const wet=A.createGain();wet.gain.value=.42;
   const sat=A.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*1.6)/Math.tanh(1.6)}sat.curve=cv;sat.oversample='2x';
   const hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=90;const tone=A.createBiquadFilter();tone.type='lowpass';tone.frequency.value=5200;tone.Q.value=.4;
   M.connect(sat);sat.connect(hp);hp.connect(tone);tone.connect(c);M.connect(pre);pre.connect(rv);rv.connect(wet);wet.connect(c);c.connect(A.destination);load()}catch(e){}}
  if(A&&A.state==='suspended')A.resume();return A}
 // drums: real recorded hits (Versilian Community Sample Library, CC0), on their own quiet, darkened bus
 const DR={};let DB=null;
 function loadDrums(){DB=A.createGain();DB.gain.value=1;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6000;lp.Q.value=.3;const sh=A.createBiquadFilter();sh.type='highshelf';sh.frequency.value=3500;sh.gain.value=-6;DB.connect(lp);lp.connect(sh);sh.connect(M);
  ['ride-pp','ride-mp','ride2-pp','bell','chick-1','chick-2','snare-1','snare-2','kick-1','kick-2'].forEach(n=>fetch(`${SAMPLES}drums/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(buf=>DR[n]=buf).catch(()=>{}))}
 const DRUMS_ON=new URLSearchParams(location.search).has('drums'); // drums are off; add ?drums to the link to hear them
 function drum(n,t,vol,o={}){if(!DRUMS_ON)return;const buf=DR[n];if(!buf||!DB)return;const s=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null;s.buffer=buf;s.playbackRate.value=J(o.rate||1,.015);
  const dur=Math.min(buf.duration,o.dur||buf.duration);g.gain.setValueAtTime(vol*J(1,.12),t);g.gain.setTargetAtTime(0,t+dur*.7,dur*.15);s.connect(g);if(p){p.pan.value=o.pan||0;g.connect(p);p.connect(DB)}else g.connect(DB);s.start(t);s.stop(t+dur+.2)}
 function load(){loadDrums();Object.entries(INST).forEach(([inst,[o0,o1]])=>{for(let o=o0;o<=o1;o++)NAMES.forEach((n,k)=>{const midi=12*(o+1)+k*3;
   fetch(`samples/${inst}/${n}${o}.mp3`).then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(buf=>{(BUF[inst]=BUF[inst]||{})[midi]=buf}).catch(()=>{})})})}
 function nearest(inst,m){const B=BUF[inst];if(!B)return null;let best=null,bd=99;for(const k in B){const d=Math.abs(k-m);if(d<bd){bd=d;best=+k}}return best==null?null:{base:best,buf:B[best]}}
 function reversed(inst,base,buf){const key=inst+base;if(!REV[key]){const r=A.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);for(let c=0;c<buf.numberOfChannels;c++){const s=buf.getChannelData(c),d=r.getChannelData(c);for(let i=0;i<s.length;i++)d[i]=s[s.length-1-i]}REV[key]=r}return REV[key]}
 // play one recorded note: nearest sample, re-pitched, softened, a few cents off, a little late or early, somewhere in the stereo field
 function note(inst,m,t,vol,o={}){const a=A;if(!a)return 0;const n=nearest(inst,m);if(!n)return 0;let buf=o.rev?reversed(inst,n.base,n.buf):n.buf;
  const s=a.createBufferSource(),lp=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;
  const rate=Math.pow(2,(m-n.base)/12)*Math.pow(2,rnd(-6,6)/1200);s.buffer=buf;s.playbackRate.value=rate;lp.type='lowpass';lp.frequency.value=(o.lp||3200)*.8;lp.Q.value=.3;
  const wow=a.createOscillator(),wg=a.createGain();wow.frequency.value=rnd(.4,.9);wg.gain.value=rate*rnd(.0025,.0045);wow.connect(wg);wg.connect(s.playbackRate);
  const t0=t+(o.exact?0:rnd(0,.025)),dur=o.dur||buf.duration/s.playbackRate.value,start=o.rev?Math.max(0,buf.duration-(o.dur||1.2)):0;
  const atk=o.atk??.018;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+(o.rev?dur*.95:atk));g.gain.setTargetAtTime(0,t0+dur*(o.rev?.97:1),o.rel||.12);
  s.connect(lp);lp.connect(g);if(p){p.pan.value=o.pan??rnd(-.35,.35);g.connect(p);p.connect(M)}else g.connect(M);s.start(t0,start);s.stop(t0+dur+1.5);wow.start(t0);wow.stop(t0+dur+1.5);return dur}
 // the next scale step above/below m in chord c's scale
 const step=(m,c,dir)=>{for(let k=1;k<=3;k++){const n=m+dir*k;if(c.pc.includes(((n%12)+12)%12))return n}return m+dir*2};
 // a jazz ornament leading into m at time t: chromatic grace from below, an enclosure (scale step above, half step below), or a mordent
 function ornament(inst,m,t,vol,c,o={}){const r=Math.random(),g=.055;
  if(r<.38){note(inst,m-1,t-g,vol*.55,{...o,dur:g*1.4,exact:1})}
  else if(r<.58){note(inst,step(m,c,1),t-g*2,vol*.5,{...o,dur:g*1.3,exact:1});note(inst,m-1,t-g,vol*.5,{...o,dur:g*1.3,exact:1})}
  else if(r<.7){note(inst,m,t,vol*.8,{...o,dur:g*1.2,exact:1});note(inst,step(m,c,1),t+g,vol*.5,{...o,dur:g*1.2,exact:1});t+=g*2}
  note(inst,m,t,vol,{...o,exact:1})}
 // brushes on a snare, kept very quiet: one sweep per beat (rising then falling), a feather tap on 2 and 4
 function sweep(t,dur,vol){if(!NB){NB=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=A.createBufferSource(),bp=A.createBiquadFilter(),lp=A.createBiquadFilter(),g=A.createGain();s.buffer=NB;bp.type='bandpass';bp.Q.value=.7;bp.frequency.setValueAtTime(1800,t);bp.frequency.linearRampToValueAtTime(2600,t+dur*.6);bp.frequency.linearRampToValueAtTime(2000,t+dur);
  lp.type='lowpass';lp.frequency.value=3800;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.55);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(bp);bp.connect(lp);lp.connect(g);g.connect(M);s.start(t,Math.random());s.stop(t+dur+.05)}
 function tap(t,vol){const s=A.createBufferSource(),bp=A.createBiquadFilter(),g=A.createGain();s.buffer=NB;bp.type='bandpass';bp.frequency.value=J(3000,.1);bp.Q.value=1.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.07);s.connect(bp);bp.connect(g);g.connect(M);s.start(t,Math.random());s.stop(t+.1);
  const o=A.createOscillator(),og=A.createGain();o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(140,t+.06);og.gain.setValueAtTime(vol*.5,t);og.gain.exponentialRampToValueAtTime(.0001,t+.08);o.connect(og);og.connect(M);o.start(t);o.stop(t+.1)}
 // the band's clock: tempo follows the brush (72 → 144 bpm, swung); the chord moves one bar at a time while someone paints
 function tick(){if(!A||!active)return;const ahead=A.currentTime+.15;if(nextT<A.currentTime)nextT=A.currentTime+.03;if(!NB)sweep(A.currentTime,.01,0);
  while(nextT<ahead){const bpm=72+E*72,beat=60/bpm,sw=.64-E*.06,off=stepN%2,b=(stepN>>1)%4,t=nextT,e=E,len=beat*2*(off?1-sw:sw);
   if(!off&&b===0&&stepN>0)turn++; // next bar, next chord
   const c=chord(turn);
   // jazz time, very quiet: ride "ding, ding-a, ding, ding-a" (the skip note joins in as you speed up), hi-hat pedal on 2 and 4,
   // a feathered bass drum, and now and then a ghost note on the snare
   const ride=e>.55?'ride-mp':(stepN>>4)%2?'ride2-pp':'ride-pp',rv=.05+e*.05,rdur=beat*2.2;
   if(!off)drum(ride,t,rv*(b===1||b===3?1:.75),{dur:rdur,pan:.3});
   if(off&&(b===1||b===3)&&e>.2&&Math.random()<.4+e*.6)drum(ride,t,rv*.5,{dur:rdur*.6,pan:.3});
   if(!off&&(b===1||b===3))drum(Math.random()<.5?'chick-1':'chick-2',t,.05+e*.03,{pan:-.25,dur:.4});
   if(!off&&e>.4)drum(Math.random()<.5?'kick-1':'kick-2',t,.035+e*.03,{dur:.8});
   if(off&&e>.3&&Math.random()<e*.22)drum(Math.random()<.5?'snare-1':'snare-2',t,.025+e*.04,{pan:-.1,dur:.5});
   if(!off&&b===0&&e>.8&&((turn%4)+4)%4===0&&Math.random()<.5)drum('bell',t,.035,{dur:beat*3,pan:.3});
   if(e>.3&&!off&&(b===0||b===2||e>.65)){const walk=[c.root,c.root+(c.minor?3:4),c.root+7,chord(turn+1).root+(Math.random()<.5?1:-1)];note('acoustic_bass',walk[b],t,.2+e*.25,{dur:beat*.9,rel:.06,lp:1300,exact:1})}
   const live=drawing&&performance.now()-lastDraw<400;
   if(live&&Math.random()<(off?(e>.5?e*.45:0):.22+e*.45)){const pool=[...c.v.map(m=>m-12),...c.v,...c.v.map(m=>m+12)],k=Math.max(0,Math.min(pool.length-1,Math.round((1-lineY)*(pool.length-1)))),m=pool[k];
    if(Math.random()<.45)ornament('vibraphone',m,t,.11+e*.08,c,{lp:3200,dur:beat*1.6,rel:.6});else note('vibraphone',m,t,.11+e*.08,{lp:3000,dur:beat*1.8,rel:.7,exact:1})}
   // turnaround: at the end of the 4-bar loop, a quick chromatic run down into the next chord's third
   if(live&&e>.35&&b===3&&off&&((turn%4)+4)%4===3){const tgt=chord(turn+1).v[1],q=len/3;[tgt+3,tgt+2,tgt+1].forEach((m,i)=>note('vibraphone',m,t+i*q,.08+e*.05,{dur:q*1.1,lp:3200,exact:1}))}
   nextT+=len;stepN++}}
 function unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}const a=ctx();if(!a)return;try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0)}catch(e){}if(!ticker)ticker=setInterval(tick,30)}
 const now=()=>ctx()?A.currentTime:0;
 return{unlock,
  // an outline filled: vibraphone runs up the chord, the bass lands, the sax answers
  right(){const t=now();if(!A)return;const c=chord(turn);c.v.forEach((m,i)=>note('vibraphone',m+12,t+i*.08,.32,{lp:5200}));note('acoustic_bass',c.root-12,t,.5,{dur:.7});note('acoustic_grand_piano',c.v[0],t+.33,.2);note('tenor_sax',c.v[3],t+.34,.3,{dur:.8});for(let i=0;i<10;i++)note('marimba',c.v[(i*3)%4]+24,t+.55+i*.11+Math.random()*.06,.13-i*.009,{lp:4800})}, // ...and marimba drops, like rain shaken from a tree
  // the wrong shape: a sour piano cluster and a sax falling a half step
  wrong(){const t=now();if(!A)return;const c=chord(turn);note('acoustic_grand_piano',c.root+12,t,.28,{exact:1});note('acoustic_grand_piano',c.root+13,t,.28,{exact:1});note('tenor_sax',c.root+11,t+.02,.36,{dur:.2,exact:1});note('tenor_sax',c.root+10,t+.24,.36,{dur:.5,exact:1});note('acoustic_bass',c.root-12,t+.24,.45,{dur:.45})},
  setTurn(n){turn=n||0},setChord(k){if(k!=null)turn=k},chordIdx:()=>turn,energy:()=>E,_tick:()=>tick(),
  // only the phone holding the brush keeps time; the others (and the big screen) just answer
  setActive(on){active=!!on;if(!on){drawing=false}},
  // shake → a shape: a marimba figure with a jazz ornament (a grace note from below, an enclosure, or a little roll); stars and constellations are vibraphone
  // every shape is its own voice, so each person is one instrument in the band. The colour picks which note of the chord, the size picks the octave.
  shape(r,shape,color){const t=now();if(!A)return;const c=chord(turn),low=(r||40)>60,ci=Math.max(0,['red','black','yellow','blue','green'].indexOf(color)),m=c.v[ci%4],o=low?-12:0;E=Math.min(1,E+.1);
   switch(shape){
    case 'circle':ornament('marimba',m+o,t+.07,.4,c,{lp:2600});if(Math.random()<.35)for(let i=1;i<=3;i++)note('marimba',m+o,t+.07+i*.07,.16-i*.03,{lp:2400,exact:1});break; // marimba, sometimes a soft roll
    case 'triangle':note('electric_guitar_jazz',m-12+o,t,.3,{lp:2200,dur:1.6,rel:.4});note('electric_guitar_jazz',c.v[(ci+2)%4]-12+o,t+.11,.2,{lp:2200,dur:1.4,rel:.4});break; // two plucked guitar notes
    case 'star':ornament('vibraphone',m+12,t+.06,.3,c,{lp:4200});note('vibraphone',m+24,t+.9,.1,{lp:4200});break; // a high vibraphone note and its echo
    case 'crescent':note('tenor_sax',m-12,t,.2,{dur:.7,atk:.06,rel:.25,lp:2400,exact:1});break; // one soft breath of tenor sax
    case 'eye':[m-12,c.v[(ci+1)%4],c.v[(ci+3)%4]].forEach((n,i)=>note('acoustic_grand_piano',n+o,t+i*.02,.26,{lp:2600,rel:.7}));break; // a small piano chord
    case 'spiral':c.v.forEach(n=>note('acoustic_grand_piano',n+12,t,.26,{rev:1,dur:1.0,lp:2600,exact:1}));note('acoustic_grand_piano',m+12,t+1.0,.24,{lp:2400,rel:.6});break; // the piano breathing in backwards
    case 'dots':[0,2,1,3].forEach((k,i)=>note('vibraphone',c.v[(k+ci)%4]+12,t+i*J(.16,.4),.2,{lp:4000,pan:rnd(-.6,.6)}));break; // a scatter of vibraphone
    case 'comet':{const top=m+12;[0,1,2,3,4].forEach(i=>note('marimba',step(top-i*2,c,-1),t+i*.065,.3-i*.045,{lp:2600,exact:1}));note('acoustic_bass',c.root,t+.36,.4,{dur:.6,rel:.15,lp:1400});break} // a falling marimba run that lands on the bass
    default:note('marimba',m+o,t,.4,{lp:2600})}},
  // spin → a spiral: the chord breathes in backwards, then lands softly forward
  spiral(){const t=now();if(!A)return;const c=chord(turn);c.v.forEach((m,i)=>note('acoustic_grand_piano',m+12,t,.12,{rev:1,dur:1.1,lp:2600,exact:1}));
   c.v.forEach((m,i)=>note('acoustic_grand_piano',m+12,t+1.1+i*.06,.1,{lp:2400,rel:.6}))},
  // the brush crosses into the next phone: the upright bass walks to the next chord
  cross(){const t=now();if(!A)return;const c=chord(turn),nx=chord(turn+1),r=c.root,beat=60/(72+E*72);
   [r,r+(c.minor?3:4),r+7,nx.root+(nx.root>r+7?-1:1)].forEach((m,i)=>note('acoustic_bass',m,t+i*beat,i?.5:.6,{dur:beat*.95,rel:.08,lp:1500,exact:1}))},
  // the brush arrives: one soft jazz-guitar chord, brushed with the thumb
  arrive(){const t=now();if(!A)return;const c=chord(turn);[c.root+12,...c.v.slice(0,3).map(m=>m-12)].forEach((m,i)=>note('electric_guitar_jazz',m,t+i*.035,.22,{lp:2000,dur:2.2,rel:.5,exact:1}))},
  // drawing: the line is the melody, played on the band's grid (see tick); higher on the panel is higher in pitch
  line(x,y){drawing=true;lastDraw=performance.now();lineY=Math.max(0,Math.min(1,y/TH))},
  lift(){drawing=false},
  // finished: a short, lazy tenor line, the bass lands, the piano holds the last chord
  end(){const t=now()+.15;if(!A)return;let tt=t;[[72,.3],[75,.18],[76,.45],[79,.3],[81,.7],[77,1.3]].forEach(([m,d],i)=>{note('tenor_sax',m-12,tt,.32,{dur:d+.05,rel:i===5?.5:.06,lp:2600,exact:1});tt+=d*J(1,.06)});
   note('acoustic_bass',41,tt-1.3,.6,{dur:2,rel:.4,lp:1400});[69,72,76,79].forEach((m,i)=>note('acoustic_grand_piano',m,tt-1.3+i*.05,.12,{lp:2400,rel:1}));note('vibraphone',88,tt-.6,.05,{lp:4000})},
  // tilting the brush: energy builds with movement (quick to rise, slow to fall) and drives the tempo; a soft rub follows the brush
  brush(speed){const v0=Math.min(1,speed/5);E+=(v0-E)*(v0>E?.03:.006);if(E<.001)E=0;const a=A;if(!a)return;if(!brushG){try{const len=a.sampleRate*3,nb=a.createBuffer(1,len,a.sampleRate),d=nb.getChannelData(0);let b1=0,b2=0;
     for(let i=0;i<len;i++){const w=Math.random()*2-1;b1=.99*b1+.01*w;b2=.6*b2+.4*w;d[i]=b1*6+b2*.5} // mostly dark, a little air
    const s=a.createBufferSource();s.buffer=nb;s.loop=true;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.5;brushF=a.createBiquadFilter();brushF.type='lowpass';brushF.frequency.value=1800;brushF.Q.value=.2;
    const am=a.createGain();am.gain.value=.55;const gr=a.createBufferSource(),gl=a.createBiquadFilter(),gk=a.createGain();gr.buffer=nb;gr.loop=true;gl.type='lowpass';gl.frequency.value=5;gk.gain.value=.5;gr.connect(gl);gl.connect(gk);gk.connect(am.gain);
    brushG=a.createGain();brushG.gain.value=0;s.connect(bp);bp.connect(brushF);brushF.connect(am);am.connect(brushG);brushG.connect(M);s.start();gr.start(0,1.3)}catch(e){return}}
   const v=Math.min(1,speed/5);brushG.gain.setTargetAtTime(v*v*.09,a.currentTime,.2);brushF.frequency.setTargetAtTime(1400+v*1200,a.currentTime,.25)}}})();
// ---------- sound: the "chunghwa" recording, taken apart into its instruments, with a quiet acoustic layer underneath ----------
// From the recording: its bass, its plucked notes, its high whistle-like tone, its organ-like chords, its knocks and claps, a few voices, its room.
// Underneath, softly: real recorded marimba, vibraphone, piano and upright bass (MusyngKite, CC BY-SA 3.0), worn like old tape.
// The brush has momentum: the faster and longer you move, the more the band speeds up (66 → 150 bpm, swung) and fills in. Harmony: ii–V–I–vi in D.
const SND_CHUNGHWA=(()=>{let A=null,M=null,turn=0,E=0,KIT=null,bedG=null,bedS=null,rubG=null,rubF=null,nextT=0,stepN=0,drawing=false,lineY=.5,lastDraw=0,ticker=null,lastVoice=0;
 const B={},REV={},FAM={};
 const CH=[{n:'Em9',root:40,minor:1,v:[67,71,74,78]},{n:'A13',root:45,minor:0,v:[67,73,78,83]},{n:'Dmaj9',root:38,minor:0,v:[66,69,73,76]},{n:'Bm9',root:47,minor:1,v:[62,66,69,73]}];
 const chord=k=>CH[((k%4)+4)%4],J=(v,k)=>v*(1-k+Math.random()*2*k),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
 const MK={marimba:[3,5],vibraphone:[4,6],acoustic_grand_piano:[4,6],acoustic_bass:[1,2]},NAMES=['C','Eb','Gb','A'];
 function ctx(){if(!A){try{A=new(window.AudioContext||window.webkitAudioContext)();const c=A.createDynamicsCompressor();c.threshold.value=-18;c.knee.value=16;c.ratio.value=3;M=A.createGain();M.gain.value=1.7;
   const len=A.sampleRate*2.6,ir=A.createBuffer(2,len,A.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)*(i<A.sampleRate*.015?i/(A.sampleRate*.015):1)}
   const rv=A.createConvolver();rv.buffer=ir;const pre=A.createBiquadFilter();pre.type='lowpass';pre.frequency.value=3200;const wet=A.createGain();wet.gain.value=.3;
   const sat=A.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*1.5)/Math.tanh(1.5)}sat.curve=cv;
   const hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=60;M.connect(sat);sat.connect(hp);hp.connect(c);M.connect(pre);pre.connect(rv);rv.connect(wet);wet.connect(c);c.connect(A.destination);load()}catch(e){}}
  if(A&&A.state==='suspended')A.resume();return A}
 const dec=(url,key,fam,midi)=>fetch(url).then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(buf=>{B[key]=buf;if(fam)(FAM[fam]=FAM[fam]||[]).push({key,midi});if(key==='bed-0')startBed()}).catch(()=>{});
 function load(){fetch(SAMPLES+'chunghwa/kit.json').then(r=>r.json()).then(k=>{KIT=k;for(const fam in k)k[fam].forEach(it=>dec(`${SAMPLES}chunghwa/${it.name}.mp3`,it.name,it.midi!=null?'rec-'+fam:null,it.midi))}).catch(()=>{});
  Object.entries(MK).forEach(([inst,[o0,o1]])=>{for(let o=o0;o<=o1;o++)NAMES.forEach((n,k)=>dec(`${SAMPLES}${inst}/${n}${o}.mp3`,inst+n+o,inst,12*(o+1)+k*3))})}
 function rev(key){if(!REV[key]&&B[key]){const b=B[key],r=A.createBuffer(b.numberOfChannels,b.length,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++){const s=b.getChannelData(c),d=r.getChannelData(c);for(let i=0;i<s.length;i++)d[i]=s[s.length-1-i]}REV[key]=r}return REV[key]}
 function play(key,t,vol,o={}){const buf=o.rev?rev(key):B[key];if(!buf||!A)return;const s=A.createBufferSource(),lp=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null;
  const rate=(o.rate||1)*Math.pow(2,rnd(-5,5)/1200);s.buffer=buf;s.playbackRate.value=rate;lp.type='lowpass';lp.frequency.value=o.lp||5000;lp.Q.value=.3;
  if(o.tape){const w=A.createOscillator(),wg=A.createGain();w.frequency.value=rnd(.4,.9);wg.gain.value=rate*.0035;w.connect(wg);wg.connect(s.playbackRate);w.start(t);w.stop(t+6)}
  const t0=t+(o.exact?0:rnd(0,.012)),len=buf.duration/rate,dur=Math.min(len,o.dur||len),atk=o.rev?dur*.9:(o.atk??.004);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+atk);g.gain.setTargetAtTime(0,t0+Math.max(atk,dur-.05),o.rel||.08);
  s.connect(lp);lp.connect(g);if(p){p.pan.value=o.pan??rnd(-.3,.3);g.connect(p);p.connect(M)}else g.connect(M);s.start(t0,o.rev?Math.max(0,buf.duration-dur*rate):0);s.stop(t0+dur+1)}
 // a pitched note from a family (the recording's or the acoustic layer), re-pitched from the nearest sample, octave folded so the shift stays small
 function note(fam,m,t,vol,o={}){const L=FAM[fam];if(!L||!L.length)return;let best=null,bd=99,bt=m;for(const it of L)for(let oc=-24;oc<=24;oc+=12){const d=Math.abs(m+oc-it.midi)+Math.abs(oc)*.05;if(d<bd){bd=d;best=it;bt=m+oc}}
  play(best.key,t,vol,{...o,rate:Math.pow(2,(bt-best.midi)/12)})}
 const mk=(inst,m,t,vol,o={})=>note(inst,m,t,vol,{tape:1,atk:.018,lp:2600,...o});
 function perc(kind,t,vol,o={}){if(!KIT)return;const hs=KIT.perc.filter(h=>h.kind===kind&&B[h.name]);if(!hs.length)return;play(pick(hs).name,t,vol,{rate:J(1,.05),...o})}
 function pad(t,vol,o={}){if(!KIT)return;const os=KIT.organ.filter(h=>B[h.name]);if(!os.length)return;play(pick(os).name,t,vol,{atk:.25,rel:.5,lp:2400,...o})}
 function startBed(){if(bedS||!B['bed-0'])return;bedS=A.createBufferSource();bedS.buffer=B['bed-0'];bedS.loop=true;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;bedG=A.createGain();bedG.gain.value=0;bedS.connect(lp);lp.connect(bedG);bedG.connect(M);bedS.start()}
 function tick(){if(!A)return;const ahead=A.currentTime+.15;if(nextT<A.currentTime)nextT=A.currentTime+.02;
  while(nextT<ahead){const bpm=66+E*84,beat=60/bpm,sw=.64-E*.08,off=stepN%2,b=(stepN>>1)%4,c=chord(turn),t=nextT,e=E;
   if(e>.12&&!off&&(b===1||b===3)&&Math.random()<e*1.1)perc('mid',t,.12+e*.26,{lp:3800});
   if(e>.22&&(off?Math.random()<e*.9:Math.random()<e*.3))perc('high',t,.06+e*.18,{lp:5500,pan:rnd(.1,.5)});
   if(e>.45&&!off&&b===0&&Math.random()<.85)perc('low',t,.22+e*.28);
   if(e>.3&&!off){const walk=[c.root,c.root+(c.minor?3:4),c.root+7,chord(turn+1).root+(Math.random()<.5?1:-1)];note('rec-bass',walk[b],t,.3+e*.3,{dur:beat*.92,rel:.05,lp:1300,exact:1});mk('acoustic_bass',walk[b],t,.18+e*.12,{dur:beat*.9,lp:1200,exact:1})}
   if(drawing&&performance.now()-lastDraw<400&&Math.random()<(off?(e>.5?e*.5:0):.18+e*.5)){const pool=[...c.v.map(m=>m-12),...c.v],k=Math.max(0,Math.min(pool.length-1,Math.round((1-lineY)*(pool.length-1)))),m=pool[k];
    if(e>.6&&!off&&Math.random()<.35)note('rec-whistle',m+12,t,.1+e*.1,{dur:beat*1.8,atk:.04,rel:.25,lp:4000});
    else if(Math.random()<.55)note('rec-pluck',m,t,.16+e*.16,{lp:3600});else mk('vibraphone',m,t,.1+e*.08,{dur:beat*2,rel:.4,lp:3200})}
   if(e>.85&&!off&&b===2&&performance.now()-lastVoice>9000&&Math.random()<.3&&KIT){lastVoice=performance.now();play(pick(KIT.voice).name,t,.08,{lp:2500,rate:J(.92,.04)})} // a murmur from the room, rarely
   nextT+=beat*2*(off?1-sw:sw);stepN++}
  if(bedG){bedG.gain.setTargetAtTime(.04+E*.18,A.currentTime,.4);if(bedS)bedS.playbackRate.setTargetAtTime(.92+E*.16,A.currentTime,.6)}}
 function unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}const a=ctx();if(!a)return;try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0)}catch(e){}
  if(!ticker)ticker=setInterval(tick,30)}
 const now=()=>ctx()?A.currentTime:0;
 return{unlock,_tick:()=>tick(),energy:()=>E,
  right(){const t=now();if(!A)return;const c=chord(turn);c.v.forEach((m,i)=>mk('vibraphone',m+12,t+i*.08,.26,{lp:5000}));perc('high',t+.3,.12);for(let i=0;i<10;i++)mk('marimba',c.v[(i*3)%4]+24,t+.55+i*.11,.12-i*.008)},
  wrong(){const t=now();if(!A)return;const c=chord(turn);mk('marimba',c.root+23,t,.34);mk('marimba',c.root+24,t,.34);perc('low',t,.3)},
  setTurn(n){turn=n||0},setChord(k){if(k!=null)turn=k},chordIdx:()=>turn,setActive(){},
  // shake → a shape: marimba with the recording's pluck on top; stars and constellations are the high tone and vibraphone
  shape(r,shape){const t=now();if(!A)return;const c=chord(turn),big=(r||40)>60;E=Math.min(1,E+.12);
   if(shape==='dots')[0,2,1,3].forEach((k,i)=>{const tt=t+i*J(.14,.3);mk('vibraphone',c.v[k],tt,.1,{lp:4000});perc('high',tt,.05)});
   else if(shape==='star'){note('rec-whistle',c.v[2]+12,t,.14,{dur:.5,atk:.02,rel:.2});perc('high',t,.1)}
   else{const m=pick(c.v)-(big?24:12);mk('marimba',m,t,.32);note('rec-pluck',m+12,t+.012,.2,{lp:3400});perc(big?'low':'mid',t,.16)}},
  // spin → a spiral: the piano breathes in backwards under the recording's organ chord
  spiral(){const t=now();if(!A)return;const c=chord(turn);c.v.forEach(m=>mk('acoustic_grand_piano',m,t,.1,{rev:1,dur:1.1,exact:1}));pad(t+.6,.22,{dur:1.6});c.v.forEach((m,i)=>mk('acoustic_grand_piano',m,t+1.1+i*.05,.08,{rel:.5}))},
  // the brush crosses to the next phone: the recording's bass walks, the upright doubles it softly
  cross(){const t=now();if(!A)return;const c=chord(turn),nx=chord(turn+1),r=c.root,beat=60/(66+E*84);
   [r,r+(c.minor?3:4),r+7,nx.root+(nx.root>r+7?-1:1)].forEach((m,i)=>{note('rec-bass',m,t+i*beat,.45,{dur:beat*.9,rel:.05,lp:1400,exact:1});mk('acoustic_bass',m,t+i*beat,.22,{dur:beat*.9,lp:1200,exact:1})});perc('high',t,.1)},
  // the brush arrives: the organ chord swells in, a soft piano voicing on top
  arrive(){const t=now();if(!A)return;const c=chord(turn);pad(t,.26,{dur:1.4});c.v.slice(0,3).forEach((m,i)=>mk('acoustic_grand_piano',m,t+.15+i*.05,.08,{rel:.6}))},
  line(x,y){drawing=true;lastDraw=performance.now();lineY=Math.max(0,Math.min(1,y/TH))},
  lift(){drawing=false},
  // finished: the band slows to nothing; the organ, the piano, the bass, and the room's voices close it
  end(){const t=now();if(!A)return;E=0;const c=chord(2);perc('low',t+.3,.35);pad(t+.3,.3,{dur:1.4});c.v.forEach((m,i)=>mk('acoustic_grand_piano',m,t+.4+i*.07,.1,{rel:1}));note('rec-bass',c.root,t+.3,.45,{rel:.6,lp:1200});mk('acoustic_bass',c.root,t+.3,.25,{rel:.6});
   if(KIT&&KIT.voice.length)play(KIT.voice[0].name,t+1.6,.1,{lp:2600})},
  // tilting: energy builds with movement (fast to rise, slow to fall); a soft rub follows the brush
  brush(speed){const v=Math.min(1,speed/5);E+=(v-E)*(v>E?.03:.006);if(E<.001)E=0;const a=A;if(!a)return;
   if(!rubG){try{const len=a.sampleRate*3,nb=a.createBuffer(1,len,a.sampleRate),d=nb.getChannelData(0);let b1=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;b1=.99*b1+.01*w;d[i]=b1*6+w*.08}
     const s=a.createBufferSource();s.buffer=nb;s.loop=true;rubF=a.createBiquadFilter();rubF.type='bandpass';rubF.frequency.value=900;rubF.Q.value=.5;rubG=a.createGain();rubG.gain.value=0;s.connect(rubF);rubF.connect(rubG);rubG.connect(M);s.start()}catch(e){return}}
   rubG.gain.setTargetAtTime(v*v*.06,a.currentTime,.2);rubF.frequency.setTargetAtTime(700+v*900,a.currentTime,.25)}}})();
// which sound: the tape-treated acoustic combo (default), or ?sound=chunghwa for the field-recording version
const SND_OLD=(()=>{const FXLOUD=2.2; /* the effects' output level at full slider, into a limiter */VOL.on(()=>{try{if(MO&&A)MO.gain.setTargetAtTime(FXLOUD*VOL.fx,A.currentTime,.05)}catch(_){}});let MO=null,A=null,M=null,turn=0,brushG=null,brushF=null,travel=0,lastLine=null,lastNote=0;
 const CH=[{n:'Gm9',root:43,v:[70,74,77,81]},{n:'C13',root:48,v:[70,76,81,86]},{n:'Fmaj9',root:41,v:[69,72,76,79]},{n:'Dm9',root:50,v:[65,69,72,76]}];
 // the chord for every effect (the line's notes, right, wrong, the spiral): the one the band's song is on right now, so effects and band agree;
 // the old four chords only if the band isn't there
 const chord0=k=>CH[((k%4)+4)%4],chord=k=>{try{const c=window.SND&&window.SND.band&&window.SND.band.chordNow&&window.SND.band.chordNow();if(c&&c.v&&c.v.length>=4&&isFinite(c.root))return c}catch(e){}return chord0(k)},J=(v,k)=>v*(1-k+Math.random()*2*k),rnd=(a,b)=>a+Math.random()*(b-a);
 const INST={marimba:[3,6],vibraphone:[4,7],acoustic_grand_piano:[4,7],acoustic_bass:[1,3],electric_guitar_jazz:[2,5],tenor_sax:[3,5]};
 const NAMES=['C','Eb','Gb','A'],BUF={},REV={};
 function ctx(){if(!A){try{A=new(window.AudioContext||window.webkitAudioContext)();const c=A.createDynamicsCompressor();c.threshold.value=-20;c.knee.value=18;c.ratio.value=2.5;M=A.createGain();M.gain.value=window.__muted?0:2.4;
   const len=A.sampleRate*3,ir=A.createBuffer(2,len,A.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)*(i<A.sampleRate*.02?i/(A.sampleRate*.02):1)}
   const rv=A.createConvolver();rv.buffer=ir;const pre=A.createBiquadFilter();pre.type='lowpass';pre.frequency.value=3500;const wet=A.createGain();wet.gain.value=.42;
   const sat=A.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*1.6)/Math.tanh(1.6)}sat.curve=cv;sat.oversample='2x';
   const hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=90;const tone=A.createBiquadFilter();tone.type='lowpass';tone.frequency.value=5200;tone.Q.value=.4;
   M.connect(sat);sat.connect(hp);hp.connect(tone);tone.connect(c);M.connect(pre);pre.connect(rv);rv.connect(wet);wet.connect(c);MO=A.createGain();MO.gain.value=FXLOUD*VOL.fx;const lim=A.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;c.connect(MO);MO.connect(lim);lim.connect(A.destination);load()}catch(e){}}
  if(A&&A.state==='suspended')A.resume();return A}
 window.__setMute=v=>{window.__muted=!!v;try{if(M&&A)M.gain.setTargetAtTime(v?0:2.4,A.currentTime,.05)}catch(_){}}; // Sound on/off (Settings), any time
 function load(){Object.entries(INST).forEach(([inst,[o0,o1]])=>{for(let o=o0;o<=o1;o++)NAMES.forEach((n,k)=>{const midi=12*(o+1)+k*3;
   fetch(`${SAMPLES}${inst}/${n}${o}.mp3`).then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(buf=>{(BUF[inst]=BUF[inst]||{})[midi]=buf}).catch(()=>{})})})}
 function nearest(inst,m){const B=BUF[inst];if(!B)return null;let best=null,bd=99;for(const k in B){const d=Math.abs(k-m);if(d<bd){bd=d;best=+k}}return best==null?null:{base:best,buf:B[best]}}
 function reversed(inst,base,buf){const key=inst+base;if(!REV[key]){const r=A.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);for(let c=0;c<buf.numberOfChannels;c++){const s=buf.getChannelData(c),d=r.getChannelData(c);for(let i=0;i<s.length;i++)d[i]=s[s.length-1-i]}REV[key]=r}return REV[key]}
 // play one recorded note: nearest sample, re-pitched, softened, a few cents off, a little late or early, somewhere in the stereo field
 function note(inst,m,t,vol,o={}){const a=A;if(!a)return 0;const n=nearest(inst,m);if(!n)return 0;let buf=o.rev?reversed(inst,n.base,n.buf):n.buf;
  const s=a.createBufferSource(),lp=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;
  const rate=Math.pow(2,(m-n.base)/12)*Math.pow(2,rnd(-6,6)/1200);s.buffer=buf;s.playbackRate.value=rate;lp.type='lowpass';lp.frequency.value=(o.lp||3200)*.8;lp.Q.value=.3;
  const wow=a.createOscillator(),wg=a.createGain();wow.frequency.value=rnd(.4,.9);wg.gain.value=rate*rnd(.0025,.0045);wow.connect(wg);wg.connect(s.playbackRate);
  const t0=t+(o.exact?0:rnd(0,.025)),dur=o.dur||buf.duration/s.playbackRate.value,start=o.rev?Math.max(0,buf.duration-(o.dur||1.2)):0;
  const atk=o.atk??.018;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+(o.rev?dur*.95:atk));g.gain.setTargetAtTime(0,t0+dur*(o.rev?.97:1),o.rel||.12);
  s.connect(lp);lp.connect(g);if(p){p.pan.value=o.pan??rnd(-.35,.35);g.connect(p);p.connect(M)}else g.connect(M);s.start(t0,start);s.stop(t0+dur+1.5);wow.start(t0);wow.stop(t0+dur+1.5);return dur}
 function unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}const a=ctx();if(!a)return;try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0)}catch(e){}}
 const now=()=>ctx()?A.currentTime:0;
 // every shape has its own voice in the band: circle = marimba, triangle = jazz guitar, eye = tenor sax, spiral = piano, star = vibraphone
 function sig(shape,t,c,v){v=v||1;
  switch(shape){
   case 'circle':[0,1,2,1,0].forEach((k,i)=>note('marimba',c.v[k],t+i*.075,(.4-i*.03)*v,{lp:2600,exact:1}));note('acoustic_bass',c.root-12,t,.45*v,{dur:.5,lp:1300,exact:1});return true; // round: a marimba figure that goes up and comes back
   case 'triangle':[0,2,3].forEach((k,i)=>note('electric_guitar_jazz',c.v[k]-12,t+i*.13,(.34-i*.03)*v,{lp:2400,dur:1.4,rel:.4,exact:1}));note('electric_guitar_jazz',c.v[0],t+.42,.22*v,{lp:2600,dur:1.6,rel:.6,exact:1});return true; // three corners: three plucked guitar notes, then one on top
   case 'eye':note('tenor_sax',c.v[0]-12,t,.36*v,{dur:.3,atk:.03,rel:.12,lp:2600,exact:1});note('tenor_sax',c.v[2]-12,t+.3,.4*v,{dur:.95,atk:.05,rel:.35,lp:2600,exact:1});return true; // a look and a wink: two breaths of tenor sax
   case 'spiral':c.v.forEach(n=>note('acoustic_grand_piano',n,t,.16*v,{rev:1,dur:.7,lp:2600,exact:1}));[...c.v.map(n=>n-12),...c.v,c.v[0]+12].forEach((n,i)=>note('acoustic_grand_piano',n,t+.7+i*.065,(.3-i*.02)*v,{lp:3000,rel:.6,exact:1}));return true; // the piano winds in, then spirals up
   case 'star':for(let i=0;i<6;i++)note('vibraphone',c.v[(i*3)%4]+12+(i%2?12:0),t+i*.06+Math.random()*.03,(.26-i*.025)*v,{lp:5200,pan:rnd(-.6,.6),exact:1});return true; // a sparkle of high vibraphone
  }return false}
 return{unlock,
  right(shape){const t=now();if(!A)return;const c=chord(turn);if(sig(shape,t,c,1.35)){note('acoustic_bass',c.root-12,t,.5,{dur:.7,lp:1500});for(let i=0;i<8;i++)note('marimba',c.v[(i*3)%4]+12,t+.95+i*.11+Math.random()*.06,.11-i*.01,{lp:4800});return}c.v.forEach((m,i)=>note('vibraphone',m+12,t+i*.08,.3,{lp:5200}));note('acoustic_bass',c.root-12,t,.55,{dur:.7,lp:1500});note('tenor_sax',c.v[3]-12,t+.34,.3,{dur:.8,lp:2600,exact:1});for(let i=0;i<10;i++)note('marimba',c.v[(i*3)%4]+12,t+.55+i*.11+Math.random()*.06,.13-i*.009,{lp:4800})},
  wrong(){const t=now();if(!A)return;const c=chord(turn);note('acoustic_grand_piano',c.root+12,t,.26,{exact:1});note('acoustic_grand_piano',c.root+13,t,.26,{exact:1});note('tenor_sax',c.root+11,t+.02,.34,{dur:.2,exact:1,lp:2600});note('tenor_sax',c.root+10,t+.24,.34,{dur:.5,exact:1,lp:2600});note('acoustic_bass',c.root-12,t+.24,.5,{dur:.45,lp:1400})},
  _turn:()=>turn,
  setTurn(n){turn=n||0},
  // shake → a shape: one marimba note (two, sometimes), bigger shapes lower; stars and constellations are vibraphone, high and far away
  shape(r,shape){const t=now();if(!A)return;const c=chord(turn),low=(r||40)>60;if(sig(shape,t,c,1))return;
   if(shape==='dots')[0,2,1,3].forEach((k,i)=>note('vibraphone',c.v[k]+12,t+i*J(.16,.4),.12,{lp:4000,pan:rnd(-.6,.6)}));
   else if(shape==='star'){note('vibraphone',c.v[3]+12,t,.16,{lp:4200});note('vibraphone',c.v[3]+24,t+.9,.05,{lp:4200})}
   else{const k=Math.random()*4|0;note('marimba',c.v[k]-(low?12:0),t,.42,{lp:2600});if(Math.random()<.5)note('marimba',c.v[(k+2)%4]-(low?12:0),t+J(.19,.25),.22,{lp:2400})}},
  // spin → a spiral: the chord breathes in backwards, then lands softly forward
  spiral(){const t=now();if(!A)return;const c=chord(turn);c.v.forEach((m,i)=>note('acoustic_grand_piano',m+12,t,.12,{rev:1,dur:1.1,lp:2600,exact:1}));
   c.v.forEach((m,i)=>note('acoustic_grand_piano',m+12,t+1.1+i*.06,.1,{lp:2400,rel:.6}))},
  // the brush crosses into the next phone: the upright bass walks to the next chord
  cross(){const t=now();if(!A)return;const c=chord(turn),nx=chord(turn+1),r=c.root,minor=c.n[1]==='m'&&c.n[2]!=='a';
   [r,r+(minor?3:4),r+7,nx.root+(nx.root>r+7?-1:1)].forEach((m,i)=>note('acoustic_bass',m,t+i*J(.42,.04),[.6,.48,.34,.22][i],{dur:i<3?.45:.6,rel:i<3?.35:1.1,lp:1500-i*200}))}, // walking away: each step softer, the last one fading out
  // the brush arrives: one soft jazz-guitar chord, brushed with the thumb
  arrive(){const t=now();if(!A)return;const c=chord(turn);[c.root+12,...c.v.slice(0,3).map(m=>m-12)].forEach((m,i)=>note('electric_guitar_jazz',m,t+i*.06,.22,{lp:2000,dur:2.6,atk:.45,rel:1.2,exact:1}))}, // arriving: the chord swells in and dies away slowly
  // drawing: every so often along the line, one vibraphone note; higher on the panel is higher in pitch
  line(x,y){if(!A)return;if(lastLine){travel+=Math.hypot(x-lastLine[0],y-lastLine[1])}lastLine=[x,y];const t=A.currentTime;
   if(travel>150&&t-lastNote>.28){travel=0;lastNote=t;const c=chord(turn),pool=[...c.v.map(m=>m-12),...c.v,...c.v.map(m=>m+12)],k=Math.max(0,Math.min(pool.length-1,Math.round((1-y/TH)*(pool.length-1))));
    note('vibraphone',pool[k],t,J(.13,.3),{lp:3000,dur:2.5,rel:.8})}},
  lift(){lastLine=null},
  // finished: a short, lazy tenor line, the bass lands, the piano holds the last chord
  end(){const t=now()+.15;if(!A)return;let tt=t;[[72,.3],[75,.18],[76,.45],[79,.3],[81,.7],[77,1.3]].forEach(([m,d],i)=>{note('tenor_sax',m-12,tt,.32,{dur:d+.05,rel:i===5?.5:.06,lp:2600,exact:1});tt+=d*J(1,.06)});
   note('acoustic_bass',41,tt-1.3,.6,{dur:2,rel:.4,lp:1400});[69,72,76,79].forEach((m,i)=>note('acoustic_grand_piano',m,tt-1.3+i*.05,.12,{lp:2400,rel:1}));note('vibraphone',88,tt-.6,.05,{lp:4000})},
  // tilting the brush: a soft rub, like a dry brush on paper (dark noise, gently shaped, grain that comes and goes)
  brush(speed){const a=A;if(!a)return;if(!brushG){try{const len=a.sampleRate*3,nb=a.createBuffer(1,len,a.sampleRate),d=nb.getChannelData(0);let b1=0,b2=0;
     for(let i=0;i<len;i++){const w=Math.random()*2-1;b1=.99*b1+.01*w;b2=.6*b2+.4*w;d[i]=b1*6+b2*.5} // mostly dark, a little air
    const s=a.createBufferSource();s.buffer=nb;s.loop=true;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.5;brushF=a.createBiquadFilter();brushF.type='lowpass';brushF.frequency.value=1800;brushF.Q.value=.2;
    const am=a.createGain();am.gain.value=.55;const gr=a.createBufferSource(),gl=a.createBiquadFilter(),gk=a.createGain();gr.buffer=nb;gr.loop=true;gl.type='lowpass';gl.frequency.value=5;gk.gain.value=.5;gr.connect(gl);gl.connect(gk);gk.connect(am.gain);
    brushG=a.createGain();brushG.gain.value=0;s.connect(bp);bp.connect(brushF);brushF.connect(am);am.connect(brushG);brushG.connect(M);s.start();gr.start(0,1.3)}catch(e){return}}
   const v=Math.min(1,speed/5);brushG.gain.setTargetAtTime(v*v*.09,a.currentTime,.2);brushF.frequency.setTargetAtTime(1400+v*1200,a.currentTime,.25)}}})();
// the sound from just before the field recording (MusyngKite instruments, tape wow): the default here. ?sound=tape or ?sound=chunghwa for the later ones.
// The later code asks a few things the old sound didn't have; they are added here. The brush's paper rub (the swish) is silenced.
const SND_OLD2=Object.assign(SND_OLD,{setChord(k){if(k!=null)SND_OLD.setTurn(k)},chordIdx(){return SND_OLD._turn()},setActive(){},energy(){return 0},_tick(){},brush(){}});

// ======================================================================================================
// THE WAITING BAND (cover, tutorial and the circle, before the game starts)
// Every phone plays one instrument; together, the phones in the room are the band.
// The order people arrive in decides who plays what: 1 drums, 2 bass, 3 piano (a trio), 4 tenor sax, 5 jazz guitar,
// 6 vibraphone, 7 marimba; an 8th phone doubles the drums, softer, and so on.
// All phones count the same beat from the clock, and play the same ii–V–I–vi in F as the game, so they stay together.
// When the game starts (body.playing) the band stops, except the drums: the leader (the first phone, the drummer) keeps playing,
// alone, faster as the game heats up (passes and stamps push the pace; it slows again when things calm down). Off after the end (body.ended).
// Not on the big screen. ?nodrums turns the in-game drums off.
// Also here: the tutorial's step chords (SND.step) and the sound of a shake in the circle (SND.lobbyShake).
// ======================================================================================================
const BAND=(()=>{
 // ---- one clock for the whole room ----
 // Phones' own clocks can be a fraction of a second apart, which is enough to put the band out of time with the leader's drums.
 // Every phone asks the clock's keeper for the time now and then (a ping, a pong; the quickest reply wins), and plays by the keeper's clock.
 // The keeper also tells everyone exactly when the game's first bar starts. Its own small channel, so the game's messages are untouched.
 let off=0,bestRtt=9;const nowS=()=>Date.now()/1000+off;
 // WHO KEEPS THE CLOCK: one phone, and it stays that phone. The first phone in the room takes it; whoever joins later hears it
 // (a short message every second) and follows, whatever number they are given in the circle. Only if the keeper goes quiet
 // (it left, or its screen is off) does the next phone take over, and it carries on from the same time, so the beat doesn't jump.
 let syncUp=false,syncTries=0,keeper=null,kSince=0,kHeard=0;
 function clockSync(){try{if(qs.has('screen'))return;
  if(!window.supabase||!window.__sb||!window.__me){if(syncTries++<240)setTimeout(clockSync,500);return} // the connection library loads on its own time: keep trying (two minutes), don't give up after one look
  syncUp=true;
  const room=(qs.get('room')||'miro')+(qs.get('r')?'.'+qs.get('r'):''),me=window.__me.id,born=Date.now();let n=0;
  const cl=window.supabase.createClient(window.__sb.url,window.__sb.key),ch=cl.channel('take-clock-'+room,{config:{broadcast:{self:false}}});
  const age=()=>(Date.now()-kSince)/1000,follow=id=>{if(keeper!==id){keeper=id;bestRtt=9;n=0}kHeard=Date.now()};
  ch.on('broadcast',{event:'ping'},({payload:p})=>{if(p.to===me&&keeper===me)ch.send({type:'broadcast',event:'pong',payload:{to:p.from,t0:p.t0,tl:nowS()}})})
    .on('broadcast',{event:'pong'},({payload:p})=>{if(p.to!==me)return;const t1=Date.now()/1000,rtt=t1-p.t0;if(rtt>1.5)return;
      if(rtt<=bestRtt*1.25){const o=p.tl+rtt/2-t1;off=bestRtt>8?o:off+(o-off)*.5;bestRtt=Math.min(bestRtt,rtt)}bestRtt*=1.02}) // keep the quickest answers; let old ones age out
    .on('broadcast',{event:'keeper'},({payload:p})=>{if(!p||!p.from||p.from===me)return;
      if(keeper===me){const d=p.age-age();if(d>1.5||(Math.abs(d)<=1.5&&p.from<me))follow(p.from);else return} // two keepers: the one who has kept it longer stays (a tie: the smaller id)
      else follow(p.from);
      if(p.c0&&Math.abs((clock0||p.c0)-p.c0)>.001){clock0=p.c0;ckW=clock0;ckB=0;gameT=0}}) // the keeper's first bar of the game, for everyone
    .subscribe(()=>{});
  const ping=()=>{if(keeper&&keeper!==me)ch.send({type:'broadcast',event:'ping',payload:{to:keeper,from:me,t0:Date.now()/1000}});n++;setTimeout(ping,n<12?700:n<30?2500:8000)};setTimeout(ping,600);
  setInterval(()=>{const L=window.__lobby||[],i=Math.max(0,L.indexOf(me)),quiet=(Date.now()-(kHeard||born))/1000;
   if(keeper!==me&&quiet>4+2*i){keeper=me;kSince=Date.now();kHeard=Date.now()} // nobody is keeping the clock: the first in the circle takes it after 4 s, the second after 6 s… (my own time carries on as it was)
   if(keeper===me){const b=document.body;ch.send({type:'broadcast',event:'keeper',payload:{from:me,age:age(),c0:clock0!=null&&b&&b.classList.contains('playing')?clock0:null}})}},1000)}catch(e){}}
 setTimeout(clockSync,800);
 // ---- from the room's clock to this phone's loudspeaker ----
 // A beat is a moment on the room's clock. To be heard at that moment, a note must be handed to the phone's audio a little early:
 // every phone takes its own time to get sound out (a few ms on some, over 100 ms on others). audioK is "audio time minus this
 // phone's wall time, as heard": measured from the audio output's own timestamp where the browser gives one, otherwise from
 // the audio clock less the latency the browser reports. Smoothed, because single readings jitter by a few ms.
 const LOOK=.45,TRIM=(+qs.get('trim')||0)/1000; // LOOK: how far ahead notes are handed over. ?trim=30 plays this phone 30 ms later (-30: earlier), to fine-tune by ear
 let aK=null,aLat=0,aHow='';
 function audioK(){if(!A)return 0;let k=null,lat=0;
  try{const ts=A.getOutputTimestamp&&A.getOutputTimestamp();if(ts&&ts.contextTime>0&&ts.performanceTime>0){k=ts.contextTime-(Date.now()-(performance.now()-ts.performanceTime))/1000;lat=A.currentTime-Date.now()/1000-k;aHow='stamp';const r=A.outputLatency||0;if(r>lat+.01&&r<.6){k-=r-lat;lat=r;aHow='stamp+reported'}}}catch(e){} // some browsers' timestamp leaves the output delay out: then take the delay they report
  if(k==null||!(lat>-.02&&lat<.6)){lat=Math.min(.25,Math.max(0,A.outputLatency||A.baseLatency||0));k=A.currentTime-lat-Date.now()/1000;aHow=A.outputLatency?'reported':'none'}
  if(lat>.25){k+=lat-.25;lat=.25} // never reach further ahead than a quarter second (a Bluetooth speaker can't be made up for)
  if(aK==null||Math.abs(k-aK)>.06)aK=k;else aK+=(k-aK)*.08;aLat=lat;return aK}
 const toA=w=>w-off+(aK==null?audioK():aK)+TRIM; // the audio time at which to play something meant for room-clock time w
 let BPM=112,SW=.64;const DRUMS=.5,GAMEV=.9,STAGEV=[.3,.55,.8],ROOM=.34,ECHOW=.26,LOUD=Math.max(.2,Math.min(5,+qs.get('loud')||3.6)); // LOUD: the band's overall level into a limiter (?loud=3 to try another); GAMEV: the band during the game (it was .5) // ROOM: how much hall; ECHOW: how loud the echo (drums stay dry)
 let ECHOD=null;
 const TRY=!qs.has('old'); // the current sound (song changes, chord per move, hall and echo, chimes, random band). ?old brings back the earlier one // DRUMS: the drums' overall level (1 = as loud as the rest of the band)
let BEAT=60/BPM; // BEAT changes only in the game, on the leader's phone // swing: the off-beat lands at 64% of the beat
 const ROLES=['drums','bass','piano','sax','guitar','vibes','marimba'];
 // MUSIC STYLES (Settings, set by the leader, the same on every phone; ?style=house to force one). Since 4 Dec 01:00.
 const STYLES={raw:{bpm:152,sw:.66,pure:0},modal:{bpm:112,sw:.64,pure:0},free:{bpm:168,sw:.6,pure:0},ballad:{bpm:72,sw:.62,pure:1},kezia:{bpm:112,sw:.64,pure:1},house:{bpm:122,sw:.5,pure:0,el:1},electro:{bpm:96,sw:.5,pure:0,el:1},chord:{bpm:66,sw:.5,pure:1,ch:1}}; // chord: 'One chord', each phone holds one note (see ONE CHORD below)
 const STYLE=()=>{let k=qs.get('style')||window.__style||(qs.has('formal')?'kezia':'modal');return STYLES[k]?k:'modal'};
 let styleNow=null;function styleTick(){const k=STYLE();if(k===styleNow)return;styleNow=k;BPM=STYLES[k].bpm;SW=STYLES[k].sw;BEAT=60/BPM;clock0=null;next=-1;gameT=0}
 const PUREF=()=>!!STYLES[STYLE()].pure;
 const PURE=false; /* since 4 Dec 00:45 the loose band improvises by default (Sofi: the quartet felt too formal); ?formal brings back the arranged quartet */ // the band's arrangement: a fixed quartet (drums, bass, piano, vibraphone) at a steady tempo (?fullband: the earlier random seven-piece band, tempo building)
 const SFX=!qs.has('nosfx'); // the sound effects (stamps, passes, the line, tutorial steps, shakes) are back on, over the quartet; ?nosfx: the band alone
 const QUARTET=['drums','bass','piano','vibes'],OVER=['piano','vibes','sax','guitar','marimba'];
 const CH=[{root:43,v:[70,74,77,81]},{root:48,v:[70,76,81,86]},{root:41,v:[69,72,76,79]},{root:50,v:[65,69,72,76]}]; // Gm9 C13 Fmaj9 Dm9, as in the game
 const INST={acoustic_bass:[1,3],acoustic_grand_piano:[3,6],tenor_sax:[2,5],electric_guitar_jazz:[2,5],vibraphone:[4,7],marimba:[3,6]},NAMES=['C','Eb','Gb','A'];
 const KIT=['ride-pp','ride2-pp','ride-mp','chick-1','chick-2','kick-1','snare-1','snare-2'];
 let clock0=null,ckW=0,ckB=0; // the song clock: when the game's first bar starts (wall seconds), and a cursor for walking it
 const INTIME=()=>TRY&&!qs.has('nointime'); // the song follows the clock: everyone shares one tempo and one place in the song (?nointime: one chord per move instead)
 const bpmAt=dt=>PUREF()||STYLES[STYLE()].el?BPM:BPM+36*(1-Math.exp(-Math.max(0,dt)/150)); // the tempo builds over the game: 112 → about 140 in four minutes
 function clockStart(){if(clock0==null){const bar=4*60/BPM;clock0=Math.ceil((nowS()+.05)/bar)*bar;ckW=clock0;ckB=0}return clock0}
 function beatAt(w){clockStart();if(w<ckW){ckW=clock0;ckB=0}while(true){const L=60/bpmAt(ckW-clock0);if(ckW+L>w)return{b:ckB,t0:ckW,len:L};ckW+=L;ckB++}} // the beat that wall time w falls in
 function nextEighth(w){const B=beatAt(w);for(const f of [0,SW,1]){const tw=B.t0+f*B.len;if(tw>=w+.015)return{w:tw,beat:B.b+f,len:B.len}}return{w:B.t0+B.len,beat:B.b+1,len:B.len}} // a stamp or pass lands on the next swung eighth
 let endStart=null,endNext=0;const ENDBPM=126; // the ending's tempo (the same on every phone)
 let stage=0,gW=0,heat=0, // stage: 0 the cover, 1 the tutorial, 2 the circle
 energy=0,curBpm=BPM,gameT=0,gk=0,gameStart=0,lastTick=0,lastCh=null;
 let A=null,OUT=null,FX=null,DRY=null,FXDRY=null,bus=null,BUF={},DR={},timer=null,next=-1,on=false,lastShake=0,preview=+(qs.get('band')||0); // ?band=5 (or SND.band.preview(5)): this one phone plays the first five parts, to hear the whole band
 const rnd=(a,b)=>a+Math.random()*(b-a),chord=k=>CH[((k%4)+4)%4];
 // ---- the band's own little mixer: quiet, a touch of room ----
 function ctx(){if(A)return A;try{A=new(window.AudioContext||window.webkitAudioContext)();OUT=A.createGain();OUT.gain.value=0;
   const comp=A.createDynamicsCompressor();comp.threshold.value=-24;comp.ratio.value=3;comp.knee.value=20;
   const len=A.sampleRate*1.6,ir=A.createBuffer(2,len,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.5)}
   const rv=A.createConvolver();rv.buffer=ir;const wet=A.createGain();wet.gain.value=.18;const warm=A.createBiquadFilter();warm.type='lowpass';warm.frequency.value=6000;
   FX=A.createGain();FX.gain.value=window.__muted?0:VOL.fx;FX.connect(warm);
   // the room for everything but the drums: a longer hall, and a soft echo in time with the band (a dotted eighth), darker on every repeat
   if(TRY)/* still being tried in /sim */{const L2=A.sampleRate*2.8,ir2=A.createBuffer(2,L2,A.sampleRate);for(let c=0;c<2;c++){const d=ir2.getChannelData(c);for(let i=0;i<L2;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L2,2.6)*(i<A.sampleRate*.015?i/(A.sampleRate*.015):1)}
    const hall=A.createConvolver();hall.buffer=ir2;const hw=A.createGain();hw.gain.value=ROOM;FX.connect(hall);OUT.connect(hall);hall.connect(hw);hw.connect(comp);
    ECHOD=A.createDelay(2);ECHOD.delayTime.value=.75*60/BPM;const fb=A.createGain();fb.gain.value=.32;const elp=A.createBiquadFilter();elp.type='lowpass';elp.frequency.value=2200;const ew=A.createGain();ew.gain.value=ECHOW;
    FX.connect(ECHOD);OUT.connect(ECHOD);ECHOD.connect(elp);elp.connect(fb);fb.connect(ECHOD);elp.connect(ew);ew.connect(comp);ew.connect(hall)}
   DRY=A.createGain();DRY.gain.value=0;DRY.connect(comp);FXDRY=A.createGain();FXDRY.gain.value=window.__muted?0:VOL.fx;FXDRY.connect(comp); // the drums stay dry: no room, no echo
  OUT.connect(warm);warm.connect(comp);OUT.connect(rv);rv.connect(wet);wet.connect(comp);const up=A.createGain();up.gain.value=LOUD;const lim=A.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;comp.connect(up);up.connect(lim);lim.connect(A.destination);load()}catch(e){A=null}return A}
 function load(){Object.entries(INST).forEach(([inst,[o0,o1]])=>{for(let o=o0;o<=o1;o++)NAMES.forEach((n,k)=>{const midi=12*(o+1)+k*3;
   fetch(`${SAMPLES}${inst}/${n}${o}.mp3`).then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(buf=>{(BUF[inst]=BUF[inst]||{})[midi]=buf}).catch(()=>{})})});
  KIT.forEach(k=>fetch(`${SAMPLES}drums/${k}.mp3`).then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(buf=>{DR[k]=buf}).catch(()=>{}))}
 function nearest(inst,m){const B=BUF[inst];if(!B)return null;let best=null,bd=99;for(const k in B){const d=Math.abs(k-m);if(d<bd){bd=d;best=+k}}return best==null?null:{base:best,buf:B[best]}}
 // one recorded note, re-pitched from the nearest sample
 // chimes: a small tuned bell with a shimmer (two copies a few cents apart beat against each other); the drummer's melodic voice
 function chime(m,t,vol,o={}){const f0=440*Math.pow(2,(m-69)/12),D=bus||OUT,p=A.createStereoPanner?A.createStereoPanner():null;if(p){p.pan.value=o.pan??rnd(-.5,.5);p.connect(D)}
  [[1,1,2.6],[1.0035,.6,2.4],[2,.32,1.5],[3,.18,1],[4.16,.12,.7],[5.43,.07,.45]].forEach(([r,a,dec])=>{if(f0*r>15000)return;const os=A.createOscillator(),g=A.createGain();os.type='sine';os.frequency.value=f0*r;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.003);g.gain.exponentialRampToValueAtTime(.0002,t+dec*(o.short?.5:1));os.connect(g);g.connect(p||D);os.start(t);os.stop(t+dec+.05)})}
 const shimmer=(tones,t,vol)=>[...tones,...tones.map(m=>m+12)].sort((a,b)=>b-a).forEach((m,i)=>chime(m,t+i*.045+rnd(0,.012),vol*(1-i*.08),{short:1})); // a bell-tree run downward
 function note(inst,m,t,vol,o={}){if(!A)return;if(inst==='chimes'){chime(m,t,vol,o);return}const n=nearest(inst,m);if(!n)return;const s=A.createBufferSource(),g=A.createGain(),lp=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():null;
  s.buffer=n.buf;const rate=Math.pow(2,(m-n.base)/12);lp.type='lowpass';lp.frequency.value=o.lp||2600;const dur=o.dur||.5,atk=o.atk||.012;
  if(o.scoop){s.playbackRate.setValueAtTime(rate*Math.pow(2,-o.scoop/12),t);s.playbackRate.exponentialRampToValueAtTime(rate,t+.075)}else s.playbackRate.value=rate; // a scoop up into the note
  if(o.vib&&dur>.35){const lf=A.createOscillator(),lg=A.createGain();lf.frequency.value=4.8+Math.random()*.8;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(rate*o.vib,t+Math.min(.5,dur*.7));lf.connect(lg);lg.connect(s.playbackRate);lf.start(t);lf.stop(t+dur+.5)} // vibrato that blooms on a held note
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+atk);g.gain.setTargetAtTime(0,t+dur,o.rel||.12);
  s.connect(lp);lp.connect(g);if(p){p.pan.value=o.pan??0;g.connect(p);p.connect(bus||OUT)}else g.connect(bus||OUT);s.start(t);s.stop(t+dur+1.2)}
 // one drum sample (ride, closed hi-hat, kick, snare)
 function hit(k,t,vol,o={}){const b=DR[k];if(!A||!b)return;const s=A.createBufferSource(),g=A.createGain(),f=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():null;
  s.buffer=b;s.playbackRate.value=o.rate||1;f.type=o.hp?'highpass':'lowpass';f.frequency.value=o.f||(o.hp?3000:9000);g.gain.value=vol;
  s.connect(f);f.connect(g);const D=bus?FXDRY:DRY;if(p){p.pan.value=o.pan||0;g.connect(p);p.connect(D)}else g.connect(D);s.start(t);if(o.cut){g.gain.setTargetAtTime(0,t+o.cut,.03)}s.stop(t+(o.cut?o.cut+.3:b.duration+.1))}
 // a tom: a soft, round drum that falls in pitch, with a little felt on the stick
 function tom(f,t,vol,pan){if(!A)return;const o=A.createOscillator(),g=A.createGain(),lp=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():null;
  o.type='sine';o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.03);o.frequency.exponentialRampToValueAtTime(f*.82,t+.4);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+.28);lp.type='lowpass';lp.frequency.value=1100;
  o.connect(lp);lp.connect(g);const D=bus?FXDRY:DRY;if(p){p.pan.value=pan||0;g.connect(p);p.connect(D)}else g.connect(D);o.start(t);o.stop(t+.5);
  const nb=A.createBuffer(1,A.sampleRate*.04|0,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const ns=A.createBufferSource(),ng=A.createGain(),bp=A.createBiquadFilter();ns.buffer=nb;bp.type='bandpass';bp.frequency.value=f*6;bp.Q.value=1.2;ng.gain.value=vol*.25;ns.connect(bp);bp.connect(ng);ng.connect(p||D);ns.start(t)}
 // a brush on the snare: a short, crisp burst of wires (bright noise, quick to die) with a whisper of drum under it
 let BN=null;
 function brushTap(t,vol,o={}){if(!A)return;if(!BN){BN=A.createBuffer(1,A.sampleRate*.25|0,A.sampleRate);const d=BN.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const D=bus?FXDRY:DRY,s=A.createBufferSource(),hp=A.createBiquadFilter(),bp=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null;
  s.buffer=BN;s.playbackRate.value=rnd(.9,1.1);hp.type='highpass';hp.frequency.value=1800;bp.type='peaking';bp.frequency.value=o.f||4800;bp.gain.value=6;bp.Q.value=.8;
  const dec=o.dec||.07;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.0025);g.gain.exponentialRampToValueAtTime(vol*.25,t+dec*.35);g.gain.exponentialRampToValueAtTime(.0005,t+dec);
  s.connect(hp);hp.connect(bp);bp.connect(g);if(p){p.pan.value=o.pan??-.1;g.connect(p);p.connect(D)}else g.connect(D);s.start(t,Math.random()*.1);s.stop(t+dec+.05);
  if(o.body){const b=A.createOscillator(),bg=A.createGain();b.frequency.value=185;bg.gain.setValueAtTime(vol*o.body,t);bg.gain.exponentialRampToValueAtTime(.0005,t+.05);b.connect(bg);bg.connect(D);b.start(t);b.stop(t+.06)}}
 const tomFill=(t,v)=>[[190,0],[150,BEAT/3],[118,2*BEAT/3],[95,BEAT]].forEach(([f,d],i)=>tom(f,t+d,v*(1-i*.08),.25-i*.17));
 // ---- who am I in the band ----
 // who plays what: the leader (the first phone) is always the drums; everyone else gets an instrument at random for this game.
 // Every phone works out the same shuffle (it is seeded by the leader's id, or by window.__bandSeed in the simulation), so no two phones double up.
 function roleOf(i){if(STYLE()==='chord')return CT_NAME[i%5]+(i>=5?' (high)':'');if(PUREF())return QUARTET[i%4];if(i===0)return 'drums';if(!qs.has('shuffle')){ /* Kezia 5 Dec: the leader plays drums only; everyone else gets a random instrument, never drums, bass included, the same on every phone (seeded by the leader's id); no doubling until all six are taken */const L=window.__lobby||[],key=String(window.__bandSeed??L[0]??'x');let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;const r=seeded(h||1),pool=['bass',...OVER];for(let k=pool.length-1;k>0;k--){const j=r()*(k+1)|0;[pool[k],pool[j]]=[pool[j],pool[k]]}return pool[(i-1)%pool.length]} /* Sofi 4 Dec 12:10: the leader is the rhythm (drums and the bass line), the others join in a fixed order over it; ?shuffle: the old random seats */if(!TRY)return ROLES[i%ROLES.length];const L=window.__lobby||[],key=String(window.__bandSeed??L[0]??'x');let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  const r=seeded(h||1),rest=ROLES.slice(1);for(let k=rest.length-1;k>0;k--){const j=r()*(k+1)|0;[rest[k],rest[j]]=[rest[j],rest[k]]}return rest[(i-1)%rest.length]}
 function seat(){const L=window.__lobby||[],me=window.__me&&window.__me.id;let i=L.indexOf(me);if(i<0)i=0;return{i,n:Math.max(1,L.length,i+1),role:roleOf(i),soft:i>=ROLES.length?.65:1}}
 // ---- the parts: what each instrument plays on one beat (k counts beats since 1970, so every phone agrees) ----
 // ---- THE QUARTET (pure mode): an arrangement, not improvisation ----
 // drums: ride, hi-hat on 2 and 4, a feathered bass drum, soft brushes, a tom fill every eight bars, always the same.
 // bass: a walking line built the same way every bar (root, third, fifth, a half step into the next root), in one register.
 // piano: three-note rootless voicings (3rd, 7th, 9th), each one moving as little as possible from the last, on the Charleston rhythm.
 // vibraphone: a guide-tone line, the 3rd or 7th of each chord, one held note a bar, moving by the smallest step.
 const ivs=c=>new Set(c.v.map(m=>((m-c.v[0])%12+12)%12)),pcOf=c=>((c.v[0]%12)+12)%12;
 function guide(c){const I=ivs(c),r=pcOf(c),third=I.has(3)?3:4,sev=I.has(10)?10:I.has(11)?11:I.has(9)?9:10,col=I.has(6)?6:2;return{r,third:(r+third)%12,sev:(r+sev)%12,col:(r+col)%12}}
 const QV={piano:null,vib:null,bass:null};
 function closest(pcs,lo,hi,prev){const opts=[];for(let m=lo;m<=hi;m++)if(pcs.includes(((m%12)+12)%12))opts.push(m);let b=opts[0];for(const m of opts)if(Math.abs(m-prev)<Math.abs(b-prev))b=m;return b}
 function pianoVoicing(c){const G=guide(c),pcs=[G.third,G.sev,G.col],cands=[];
  for(let base=50;base<=62;base++){if(!pcs.includes(((base%12)+12)%12))continue;const v=[base];let x=base;for(let k=0;k<2;k++){do{x++}while(!pcs.includes(((x%12)+12)%12)||v.some(y=>((y-x)%12+12)%12===0));v.push(x)}if(v[2]-v[0]<=12)cands.push(v)}
  const prev=QV.piano;let best=cands[0],bd=1e9;for(const v of cands){const d=prev?v.reduce((a,m,i)=>a+Math.abs(m-prev[i]),0):Math.abs(v[0]-55);if(d<bd){bd=d;best=v}}return QV.piano=best}
 const PURE_PART={
  drums(k,t,c,nx,pos,bar,v){v*=.8;
   hit(pos%2?'ride2-pp':'ride-pp',t,(pos%2?.05:.06)*v,{f:7000,pan:.25,cut:.32});if(pos%2)hit('ride-pp',t+BEAT*SW,.035*v,{f:6500,pan:.25,cut:.2});
   if(pos%2){hit(pos===1?'chick-1':'chick-2',t,.11*v,{cut:.09,pan:-.2});brushTap(t,.09*v,{body:.4,dec:.08})}
   if(pos===0)hit('kick-1',t,.03*v,{f:500});
   if(bar%8===7&&pos===3)tomFill(t,.13*v)},
  bass(k,t,c,nx,pos,bar,v){const G=guide(c),prev=QV.bass??43;let m;
   if(pos===0)m=closest([G.r],36,50,prev);else if(pos===1)m=closest([G.third],36,52,prev);else if(pos===2)m=closest([(G.r+7)%12],36,52,prev);
   else{const nr=closest([pcOf(nx)],36,50,prev);m=nr+(prev>nr?1:-1)}
   QV.bass=m;note('acoustic_bass',m,t,.3*v*(pos===0?1.05:.92),{dur:BEAT*.9,lp:1300,pan:-.05});
   note('acoustic_bass',m+12,t,.2*v,{dur:BEAT*.8,lp:2400,pan:-.05})}, // a phone's speaker can't sound a double bass's low notes: the same note an octave up, softer, so the bass phone is heard
  piano(k,t,c,nx,pos,bar,v){if(pos===0){const vo=pianoVoicing(c);vo.forEach((m,i)=>note('acoustic_grand_piano',m,t+i*.006,.34*v,{dur:BEAT*.55,rel:.12,lp:2600,pan:.15}))}
   if(pos===1){const vo=QV.piano;if(vo)vo.forEach((m,i)=>note('acoustic_grand_piano',m,t+BEAT*SW+i*.006,.24*v,{dur:BEAT*.28,rel:.08,lp:2400,pan:.15}))}}, // Charleston: on one, and the "and" of two
  vibes(k,t,c,nx,pos,bar,v){if(pos!==0)return;const G=guide(c),m=closest([G.third,G.sev],66,79,QV.vib??72);QV.vib=m;
   note('vibraphone',m,t,.17*v,{dur:BEAT*3.6,rel:.8,lp:5000,pan:-.35})}, // one guide tone a bar: the note that says which chord it is
 };
 const PART_ARR={
  drums(k,t,c,nx,pos,bar,v){v*=.8;
   hit(pos%2?'ride2-pp':'ride-pp',t,(pos%2?.05:.06)*v,{f:7000,pan:.25,cut:.32});                // the ride, cut short so it stays dry: ding…
   if(pos%2)hit('ride-pp',t+BEAT*SW,.035*v,{f:6500,pan:.25,cut:.2});                           // …ding-a ding
   brushTap(t,(pos%2?.16:.07)*(1+.35*heat)*v,{body:pos%2?.5:0,dec:pos%2?.09:.05});                           // the brush on the snare: a crisp tap on 2 and 4, a lighter one on 1 and 3
   if(Math.random()<.55+.4*heat)brushTap(t+BEAT*SW,.06*(1+.4*heat)*v,{dec:.045,f:5600,pan:-.2});                    // and the swung "shh" in between
   if(pos%2)hit(pos===1?'chick-1':'chick-2',t,.12*v,{cut:.09,pan:-.2});                        // the closed hi-hat, on 2 and 4
   if(pos===0||(heat>.55&&pos===2&&Math.random()<.6))hit('kick-1',t,.035*(1+.5*heat)*v,{f:500});                                                   // a feathered bass drum on 1
   if((bar%4===3||(heat>.6&&bar%2===1))&&pos===3)tomFill(t,.16*(1+.3*heat)*v)},                                                    // every four bars, a soft tom fill into the next
  bass(k,t,c,nx,pos,bar,v){const B=PL.bass||(PL.bass={last:43});const fit=m=>{while(m-B.last>7)m-=12;while(B.last-m>7)m+=12;while(m<33)m+=12;while(m>55)m-=12;return m}; // walking: never far from the last note
   const S=scaleOf(c),r=fit(c.root),nr=fit(nx.root);let m;
   if(pos===0)m=r;else if(pos===3)m=nr+(B.last>nr?1:-1);                                       // one: the root; four: a half step into the next root
   else{const dir=nr>=B.last?1:-1;let x=B.last+dir;for(let i=0;i<3&&!S.pcs.has(((x%12)+12)%12);i++)x+=dir;if(pos===2&&Math.random()<.35)x=fit(c.root+7);m=x} // two and three: steps on the way there
   B.last=m;note('acoustic_bass',m,t+rnd(-.006,.008),.3*v*(pos===0?1.08:pos===2?1:.9)*rnd(.92,1.06),{dur:BEAT*.92,lp:1300,pan:-.05})},                           // walking, one note a beat, leaning into the next chord
  piano(k,t,c,nx,pos,bar,v){if(pos===0&&Math.random()<.85)c.v.forEach((m,i)=>note('acoustic_grand_piano',m-12+(i===3?0:0),t+i*.008,.5*v,{dur:BEAT*.45,lp:2600,pan:.15}));
   if(pos===1&&Math.random()<.7)c.v.slice(1).forEach((m,i)=>note('acoustic_grand_piano',m-12,t+BEAT*SW+i*.008,.36*v,{dur:BEAT*.3,lp:2400,pan:.15}))}, // Charleston comping
  sax(k,t,c,nx,pos,bar,v){if(pos!==0)return;const P=player('sax');if(bar%2===0)P.phrase(t,c,nx,'call',v,bar);else if(P.r(bar)<.45)P.phrase(t,c,nx,'answer',v*.85,bar)}, // a horn player: phrases over two bars, a question, sometimes a short answer
  _oldsax(k,t,c,nx,pos,bar,v){if(!(bar%2===0&&pos===1)||Math.random()<.2)return;
   const pool=[...c.v.map(m=>m-12),c.v[0]],len=3+(Math.random()*3|0);let tt=t+BEAT*SW,j=Math.random()*pool.length|0;
   for(let q=0;q<len;q++){const d=q%2?BEAT*(1-SW):BEAT*SW;note('tenor_sax',pool[j]-(pool[j]>78?12:0),tt,(.28-q*.02)*v,{dur:d*.95+(q===len-1?.35:0),atk:.04,rel:.1,lp:2400,pan:-.3});tt+=d;j=Math.max(0,Math.min(pool.length-1,j+(Math.random()<.5?1:-1)))}},
  guitar(k,t,c,nx,pos,bar,v){if(pos%2===1)[c.root+12,c.v[0]-12,c.v[2]-12].forEach((m,i)=>note('electric_guitar_jazz',m,t+i*.012,.14*v,{dur:BEAT*.4,lp:2000,pan:.35}))}, // soft chords on 2 and 4
  vibes(k,t,c,nx,pos,bar,v){if(pos!==0)return;const P=player('vibes');if(bar%2===1)P.phrase(t,c,nx,'answer',v,bar);else if(bar%4===0)P.phrase(t,c,nx,'call',v*.8,bar)}, // answers in the gaps, a longer line every four bars
  marimba(k,t,c,nx,pos,bar,v){const P=player('marimba');P.ostinato(t,c,nx,pos,v)}};
 const PART_Q=Object.assign({},PART_ARR,PURE_PART);
 // ---- synths for house and experimental electronic ----
 const mtof=m=>440*Math.pow(2,(m-69)/12);let NZ=null;const noiseBuf=()=>{if(!NZ){NZ=A.createBuffer(1,A.sampleRate|0,A.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NZ};
 function sy(m,t,vol,o={}){if(!A)return;const D=o.dry?(bus?FXDRY:DRY):(bus||OUT),g=A.createGain(),f=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():null,dur=o.dur||.2,atk=o.atk||.005,rel=o.rel||.08;
  f.type='lowpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f0||o.f||2000,t);if(o.f1)f.frequency.exponentialRampToValueAtTime(o.f1,t+(o.fd||dur));
  const os=[];(o.det?[-o.det,o.det]:[0]).forEach(d=>{const x=A.createOscillator();x.type=o.w||'sawtooth';x.frequency.setValueAtTime(mtof(m)*(o.bend||1),t);if(o.bend)x.frequency.exponentialRampToValueAtTime(mtof(m),t+.06);x.detune.value=d;x.connect(f);os.push(x)});
  if(o.fm){const mo=A.createOscillator(),mg=A.createGain();mo.frequency.value=mtof(m)*o.fm;mg.gain.setValueAtTime(mtof(m)*(o.fmi||2),t);mg.gain.exponentialRampToValueAtTime(1,t+dur+rel);mo.connect(mg);os.forEach(x=>mg.connect(x.frequency));mo.start(t);mo.stop(t+dur+rel+.1)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+atk);g.gain.setTargetAtTime(0,t+dur,rel/3);f.connect(g);if(p){p.pan.value=o.pan||0;g.connect(p);p.connect(D)}else g.connect(D);os.forEach(x=>{x.start(t);x.stop(t+dur+rel*2+.05)})}
 function kick(t,v,o={}){if(!A)return;const D=bus?FXDRY:DRY,x=A.createOscillator(),g=A.createGain();x.type='sine';x.frequency.setValueAtTime(o.f0||150,t);x.frequency.exponentialRampToValueAtTime(o.f1||44,t+(o.d||.12));g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+(o.len||.42));x.connect(g);g.connect(D);x.start(t);x.stop(t+(o.len||.42)+.05)}
 function nz(t,v,o={}){if(!A)return;const D=bus?FXDRY:DRY,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null;s.buffer=noiseBuf();f.type=o.type||'highpass';f.frequency.value=o.f||7000;f.Q.value=o.q||.7;
  const dec=o.dec||.05;g.gain.setValueAtTime(o.rise?0:v,t);if(o.rise)g.gain.linearRampToValueAtTime(v,t+dec);g.gain.exponentialRampToValueAtTime(.0005,t+dec+(o.rise?.02:0));if(o.sweep)f.frequency.exponentialRampToValueAtTime(o.sweep,t+dec);
  s.connect(f);f.connect(g);if(p){p.pan.value=o.pan||0;g.connect(p);p.connect(D)}else g.connect(D);s.start(t,Math.random()*.5);s.stop(t+dec+.1)}
 const fo2=(m,lo,hi)=>{while(m<lo)m+=12;while(m>hi)m-=12;return m},eu=(k,n,i,rot)=>((((i+rot)%n)+n)%n*k)%n<k; // a euclidean rhythm: k hits spread over n steps
 const PART_HOUSE={
  drums(k,t,c,nx,pos,bar,v){const q=BEAT/4;kick(t,.9*v);if(pos%2)nz(t,.32*v,{type:'bandpass',f:1500,q:.9,dec:.14,pan:.05}); // four on the floor, a clap on 2 and 4
   nz(t+2*q,.16*v,{f:8000,dec:.18,pan:.2});[1,3].forEach(i=>nz(t+i*q,.05*v*(1+heat),{f:10000,dec:.03,pan:-.25})); // the open hat on the off-beat, ticks between
   if(bar%8===7&&pos===3)[0,1,2,3].forEach(i=>nz(t+i*q,.12*v*(1+i*.3),{type:'bandpass',f:1500,q:.9,dec:.1}))},
  bass(k,t,c,nx,pos,bar,v){const r=fo2(c.root,36,47);sy(r,t+BEAT/2,.3*v,{w:'sawtooth',dur:BEAT*.3,f0:900+500*heat,f1:180,q:7,pan:0});if(pos===3)sy(r+12,t+BEAT*.75,.18*v,{dur:BEAT*.15,f0:1200,f1:200,q:6})},
  piano(k,t,c,nx,pos,bar,v){if(pos===1||pos===3||(pos===2&&bar%2)){c.v.forEach((m,i)=>sy(fo2(m,58,77),t+BEAT*(pos===2?.75:.5),.07*v,{w:i%2?'square':'sawtooth',dur:BEAT*.18,f0:2600,f1:500,q:3,pan:.2}))}}, // chord stabs
  vibes(k,t,c,nx,pos,bar,v){const q=BEAT/4,ar=c.v.map(m=>fo2(m,67,86));for(let i=0;i<4;i++)sy(ar[(k*4+i)%ar.length],t+i*q,.05*v,{w:'square',dur:q*.6,f0:3000+2000*heat,f1:900,q:4,pan:-.3})}, // a sixteenth-note arp
  marimba(k,t,c,nx,pos,bar,v){if(pos===0)c.v.forEach(m=>sy(fo2(m,55,74),t,.05*v,{w:'sawtooth',det:12,dur:BEAT*3.6,atk:.6,rel:1,f:1400,pan:-.1}))}, // a soft pad
  sax(k,t,c,nx,pos,bar,v){if(pos===0&&bar%2===0){const m=fo2(c.v[1],64,79);sy(m,t,.08*v,{w:'triangle',dur:BEAT*1.5,atk:.02,f:3000,pan:.3});sy(fo2(c.v[3],64,82),t+BEAT*2.5,.07*v,{w:'triangle',dur:BEAT,f:3000,pan:.3})}}, // a little hook
  guitar(k,t,c,nx,pos,bar,v){if(pos%2===0){const m=fo2(c.v[Math.floor(k/2)%4],60,76);sy(m,t+BEAT*.75,.07*v,{w:'square',dur:.08,f0:4000,f1:700,q:2,pan:.4})}}};
 const PART_ELEC={
  drums(k,t,c,nx,pos,bar,v){const q=BEAT/4,rot=bar%3;for(let i=0;i<4;i++){const s=pos*4+i,tt=t+i*q;
   if(eu(5,16,s,rot))kick(tt,.75*v,{f0:120+40*Math.random(),f1:38,len:.3});
   if(eu(7,16,s,rot+2))nz(tt,.07*v*(1+heat),{f:9000+3000*Math.random(),dec:.012,pan:Math.random()-.5});
   if(Math.random()<.12+.2*heat)nz(tt,.2*v,{type:'bandpass',f:400+Math.random()*3000,q:6,dec:.06,pan:Math.random()-.5})} // a glitchy snare, never in the same place
   if(Math.random()<.08+.15*heat)for(let j=0;j<6;j++)nz(t+BEAT*.5+j*q/2,.08*v*(1-j*.12),{f:6000,dec:.015})}, // a stutter
  bass(k,t,c,nx,pos,bar,v){const r=fo2(c.root,31,43);if(pos===0)sy(r,t,.42*v,{w:'sine',dur:BEAT*2.8,atk:.01,rel:.6,f:400});if(eu(3,8,pos*2+1,bar%4))sy(r+12,t+BEAT/2,.16*v,{w:'sawtooth',fm:.5,fmi:3,dur:BEAT*.35,f0:1600,f1:120,q:10})},
  piano(k,t,c,nx,pos,bar,v){const q=BEAT/4;for(let i=0;i<4;i++)if(Math.random()<.22)sy(fo2(c.v[Math.random()*4|0],62,90),t+i*q,.06*v,{w:'sine',fm:3.5,fmi:4,dur:.05,rel:.9,f:7000,pan:Math.random()*1.4-.7})}, // FM bells, here and there
  vibes(k,t,c,nx,pos,bar,v){if(Math.random()<.35){const m=fo2(c.v[Math.random()*4|0]+12,74,98);for(let j=0;j<5;j++)sy(m+(j%2?7:0),t+j*BEAT/8,.035*v*(1-j*.15),{w:'sine',dur:.02,rel:.08,f:9000,pan:Math.random()*2-1})}}, // tiny grains
  sax(k,t,c,nx,pos,bar,v){if(pos===0&&bar%2===0)[c.root+12,c.v[1],c.v[3]].forEach(m=>sy(fo2(m,48,72),t,.05*v,{w:'sawtooth',det:18,dur:BEAT*7,atk:1.5,rel:2,f0:300,f1:2400,fd:BEAT*6,q:5}))}, // a drone that opens slowly
  guitar(k,t,c,nx,pos,bar,v){if(bar%4===3&&pos===0)nz(t,.12*v,{type:'bandpass',f:300,q:4,sweep:6000,dec:BEAT*4,rise:1})}, // a riser into the next phrase
  marimba(k,t,c,nx,pos,bar,v){if(Math.random()<.4){const m=fo2(c.v[Math.random()*4|0],60,84);sy(m,t+BEAT*(Math.random()<.5?0:.75),.08*v,{w:'triangle',bend:2,dur:.04,rel:.3,f:5000,pan:Math.random()-.5})}}};
 const PART=new Proxy({},{get:(_,role)=>{const k=STYLE(),P=k==='house'?PART_HOUSE:k==='electro'?PART_ELEC:STYLES[k].pure?PART_Q:PART_ARR;if(role==='drums'&&!PUREF()&&qs.has('drumbass')){const d=P.drums,b=P.bass;return(...a)=>{try{d(...a)}catch(e){}try{b(...a)}catch(e){}}}return P[role]||P.vibes}}); /* the leader's phone plays the drums and the bass line together */
 // ---- a player: remembers where its last note was, so each phrase starts where the last one left off (no jumps), and plays like a person:
 // motifs that come back (and move with the chords), lines that rise and fall stepwise, strong beats on chord notes, a half-step slide into
 // the last note, a breath between phrases, louder towards the top of a line, a little loose in time, scoops and vibrato on the horn.
 const SCALE={maj:[0,2,4,5,7,9,11],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],loc:[0,1,3,5,6,8,10],lyd7:[0,2,4,6,7,9,10],mm:[0,2,3,5,7,9,11]};
 function scaleOf(c){const r=c.v[0],iv=new Set(c.v.map(m=>((m-r)%12+12)%12)),pc=((r%12)+12)%12;let q='maj';
  if(iv.has(3)){q=iv.has(6)?'loc':iv.has(11)?'mm':'dor'}else if(iv.has(10)){q=iv.has(6)?'lyd7':'mix'}
  return{pcs:new Set(SCALE[q].map(x=>(x+pc)%12)),ct:new Set([...iv].map(x=>(x+pc)%12))}}
 const PL={},MOTIFS={call:[[1,2,3,4,6],[0,1,2,3,4,5,6],[2,3,4,6,7],[0,2,3,5,6],[1,2,3,5,7,8]],answer:[[1,2,4],[2,3,5],[0,1,3],[3,4,6]]};
 const RANGE={sax:[55,74,.3,2400],vibes:[72,91,.2,5200],marimba:[64,84,.16,2800]};
 function player(role){if(PL[role])return PL[role];const [lo,hi,vol,lp]=RANGE[role],inst={sax:'tenor_sax',vibes:'vibraphone',marimba:'marimba'}[role];
  const P={last:Math.round((lo+hi)/2),motif:null,motifUses:0,dir:1,
   notesIn(c){const S=scaleOf(c),r=((c.v[0]%12)+12)%12,iv=[...S.ct].map(x=>((x-r)%12+12)%12),safe=new Set(S.ct);
    if(!(iv.includes(3)&&iv.includes(6))&&!iv.includes(6))safe.add((r+2)%12); // chord notes and the 9th: nothing that rubs
    const out=[];for(let m=lo;m<=hi;m++)if(safe.has(((m%12)+12)%12))out.push(m);return{out,S}},
   r(bar,salt=0){const L=song().ch.length*2||16,key=songKey()+role+((bar%L)+L)%L+':'+salt;let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return(h%10007)/10007}, // the same choice every time the song comes round
   near(list,m){let b=list[0];for(const x of list)if(Math.abs(x-m)<Math.abs(b-m))b=x;return b},
   phrase(t0,c,nx,kind,v,bar=0){const rr=seeded(Math.floor(P.r(bar,7)*1e9)+1);
    {const M=MOTIFS[kind],mi=Math.floor(P.r(bar-(bar%4),kind==='call'?1:2)*M.length);P.motif=M[mi].slice()} // one motif per four bars: heard twice, then a new one (the same ones every chorus)
    const slots=P.motif,bl=BEAT,at=sl=>t0+(Math.floor(sl/2)+(sl%2?SW:0))*bl+rnd(-.008,.012); // swung eighths, a little loose
    const A1=P.notesIn(c),A2=P.notesIn(nx);let cur=P.near(A1.out,P.last+(rr()*4-2)),dir=P.last>(lo+hi)/2?-1:1;const peak=Math.floor(slots.length*(.4+rr()*.3));
    slots.forEach((sl,i)=>{const C=sl>=8?A2:A1,list=C.out,last=i===slots.length-1;
     if(i>0){let idx=list.indexOf(P.near(list,cur));const stepN=rr()<.15?2:1;if(i===peak)dir=-dir;idx=Math.max(0,Math.min(list.length-1,idx+dir*stepN));cur=list[idx];if(cur>=hi-1||cur<=lo+1)dir=-dir}
     if(sl%2===0&&!C.S.ct.has(((cur%12)+12)%12)){const up=list.find(x=>x>cur&&C.S.ct.has(((x%12)+12)%12)),dn=[...list].reverse().find(x=>x<cur&&C.S.ct.has(((x%12)+12)%12));cur=(up&&dn)?(up-cur<cur-dn?up:dn):(up||dn||cur)} // strong beats land on chord notes
     let m=cur;if(last){const tgt=[...list].filter(x=>C.S.ct.has(((x%12)+12)%12));m=P.near(tgt.length?tgt:list,cur);cur=m}
     const next=slots[i+1],gap=next==null?(kind==='call'?bl*1.4:bl*1.1):((Math.floor(next/2)+(next%2?SW:0))-(Math.floor(sl/2)+(sl%2?SW:0)))*bl;
     const arch=1+.25*Math.sin(Math.PI*i/Math.max(1,slots.length-1)),acc=sl%2?.82:1,vel=vol*v*arch*acc*rnd(.9,1.08);
     if(last&&role!=='marimba'&&rr()<.4)note(inst,m-1,at(sl)-bl*.12,vel*.6,{dur:bl*.1,atk:.02,rel:.03,lp}); // a half-step slide into the last note
     note(inst,m,at(sl),vel,{dur:last?gap:gap*(role==='sax'?.92:.8),atk:role==='sax'?.03:.006,rel:last?.35:.06,lp,pan:role==='sax'?-.3:role==='vibes'?-.4:.45,scoop:role==='sax'&&(i===0||last)&&rr()<.6?1:0,vib:role==='sax'&&last?.012:0})});
    P.last=cur},
   ostinato(t,c,nx,pos,v){ // the marimba: a soft broken chord on the off-beats, walking smoothly from chord to chord
    if(pos%2===0||Math.random()<.35)return;const {out,S}=P.notesIn(pos===3?nx:c),ct=out.filter(x=>S.ct.has(((x%12)+12)%12));let m=P.near(ct,P.last+P.dir*3);if(m===P.last)m=P.near(ct.filter(x=>x!==P.last),P.last+P.dir*3)||m;
    if(m>=hi-2||m<=lo+2)P.dir=-P.dir;P.last=m;note(inst,m,t+BEAT*SW+rnd(-.006,.01),vol*v*(pos%2?.8:1)*rnd(.85,1.1),{dur:BEAT*.4,lp,pan:.45})}};
  return PL[role]=P}
 // ---- ONE CHORD (style 'chord', since 4 Dec): each phone holds ONE note of a chord, so the chord is only whole when everyone is there ----
 // Phone #1 holds the root (an octave up: phones can't play low), #2 the 3rd, #3 the 7th, #4 the 9th, #5 the 5th, then the same again an
 // octave higher. A soft sustained tone (sine with a little overtone, slow tremolo), re-struck gently on the room's clock every two bars
 // (half the phones on one bar, half on the next, each a few ms apart, so small sync differences sound like shimmer). No beat, no drums, no bass.
 // The chord moves ONLY when the line is passed (the chord number travels with the pass: SND.setChord), never on the clock.
 // A stamp adds one high bell note; the end swells the home chord once and fades.
 const CHORD=()=>STYLE()==='chord',CT_K=[0,1,3,4,2],CT_NAME=['root','3rd','7th','9th','5th'],CT_W=[[58,69],[62,74],[64,77],[66,79],[61,73]];
 function ctWin(i){const g=Math.min(1,Math.floor(i/5));let [lo,hi]=CT_W[i%5];lo+=12*g;hi=Math.min(88,hi+12*g);if(hi-lo<11)lo=hi-11;return[lo,hi]}
 function ctPc(c,i){const k=CT_K[i%5],m=c.v[k]!=null?c.v[k]:c.v[0]+(k===4?14:7);return((m%12)+12)%12}
 function ctTone(c,i,prev){const [lo,hi]=ctWin(i),pc=ctPc(c,i),ref=prev!=null?prev:(lo+hi)/2;let b=null;for(let m=lo;m<=hi;m++)if(((m%12)+12)%12===pc&&(b==null||Math.abs(m-ref)<Math.abs(b-ref)))b=m;return b} // the nearest note: voice-leading
 const ctPan=i=>(((i*.618)%1)-.5)*.8;
 // one held tone: attack and release on separate gains (so a crossfade never has to cancel a ramp), a third gain for re-striking
 function hold(m,t,vol,o={}){const f=mtof(m),a=A.createGain(),r=A.createGain(),env=A.createGain(),tr=A.createGain(),lp=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():null,atk=o.atk||.15;
  lp.type='lowpass';lp.frequency.value=3200;tr.gain.value=.85;const lf=A.createOscillator(),ld=A.createGain();lf.frequency.value=4.2+((m*7)%10)/18;ld.gain.value=.14;lf.connect(ld);ld.connect(tr.gain);
  const os=[[1,.62],[1.003,.25],[2.002,.1],[3,.03]].map(([k,g0])=>{const x=A.createOscillator(),g=A.createGain();x.type='sine';x.frequency.value=f*k;g.gain.value=g0;x.connect(g);g.connect(env);x.start(t);return x});
  env.connect(tr);tr.connect(lp);lp.connect(a);a.connect(r);if(p){p.pan.value=o.pan||0;r.connect(p);p.connect(o.bus||OUT)}else r.connect(o.bus||OUT);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+atk);lf.start(t);
  const V={m,t,stopped:0,
   strike(t2,v2){env.gain.setTargetAtTime(.55,t2,.02);env.gain.setTargetAtTime(1,t2+.06,.35);note('vibraphone',m,t2,v2,{dur:1.6,atk:.01,rel:1.4,lp:4200,pan:o.pan||0})}, // a soft mallet on the held tone
   swell(t2,peak,len){a.gain.linearRampToValueAtTime(peak,t2+len*.45);a.gain.setTargetAtTime(0,t2+len*.45,len*.22)},
   stop(t2,rel){if(V.stopped)return;V.stopped=1;r.gain.setValueAtTime(1,Math.max(t2,A.currentTime));r.gain.setTargetAtTime(0,Math.max(t2,A.currentTime),rel/3);const end=Math.max(t2,A.currentTime)+rel*2+.2;os.forEach(x=>x.stop(end));lf.stop(end)}};
  return V}
 const CV=new Map();let cNext=null,cEnd=null;const CBAR=()=>4*60/BPM;
 function cRelease(rel=.8){const t=A.currentTime+.02;CV.forEach(v=>v.stop(t,rel));CV.clear();cNext=null}
 function cVol(n){return .075*Math.min(1,1.6/Math.sqrt(Math.max(1,n)))} // with several simulated phones on one speaker, each a little softer
 function chordTick(S,game,ended,paused){
  const seats=preview?[...Array(preview).keys()]:[S.i],n=seats.length,vol=cVol(n);DRY.gain.setTargetAtTime(0,A.currentTime,.2);
  if(paused||!on||window.__muted){OUT.gain.setTargetAtTime(0,A.currentTime,.2);if(CV.size)cRelease(.5);cEnd=null;return}
  if(ended){OUT.gain.setTargetAtTime(VOL.music,A.currentTime,.3);
   if(!cEnd){const half=CBAR()/2,endW=Math.ceil((nowS()+.3)/half)*half,tE=Math.max(A.currentTime+.05,toA(endW)),c=hchord(0);cEnd={t:tE}; // THE END: every phone together, on the same half-bar, swells the home chord once and lets it go
    seats.forEach(i=>{const old=CV.get(i),m=ctTone(c,i,old?old.m:null);if(old)old.stop(tE-.25,.5);const v=hold(m,tE-.05,vol*.6,{atk:.25,pan:ctPan(i)});v.swell(tE+.2,vol*1.7,4);v.strike(tE,.07*Math.min(1,1.6/Math.sqrt(n)));v.stop(tE+7,.8);CV.set(i,v)})}
   return}
  if(cEnd){cEnd=null;cRelease(.3)}
  const want=!game,stg=preview?2:!document.getElementById('ob')&&document.body&&!document.body.classList.contains('ob')?Math.max(stage,2):stage;
  OUT.gain.setTargetAtTime(VOL.music*(game?GAMEV:STAGEV[stg]),A.currentTime,want?.8:.4);
  const c=hchord(hk),now=A.currentTime;
  CV.forEach((v,i)=>{if(!seats.includes(i)){v.stop(now+.02,1);CV.delete(i)}});
  seats.forEach(i=>{const v=CV.get(i);
   if(!v){const m=ctTone(c,i,null),nv=hold(m,now+.05,vol,{atk:1.2,pan:ctPan(i)});nv.ci=hk;CV.set(i,nv);return} // a phone joins: its note fades in, and the chord grows
   if(v.ci!==hk){const m=ctTone(c,i,v.m);if(m===v.m){v.ci=hk;return} // a common tone: it just stays
    v.stop(now+.05,.9);const nv=hold(m,now+.05,vol,{atk:.45,pan:ctPan(i)});nv.ci=hk;CV.set(i,nv)}}); // the pass: crossfade to the new chord, to the nearest note
  const bar=CBAR(),nowW=nowS();if(cNext==null)cNext=Math.floor(nowW/bar)+1;
  while(cNext*bar<nowW+LOOK){seats.forEach(i=>{if(cNext%2!==i%2)return;const t=toA(cNext*bar+(i%5)*.06+Math.floor(i/5)*.03),v=CV.get(i);if(v&&t>A.currentTime+.01){v.strike(t,.05*Math.min(1,1.6/Math.sqrt(n)))}});cNext++}}
 // the effects in this style: gentle, and always on this phone's own chord tone
 function cFx(name,a){if(!ctx())return;if(A.state==='suspended')A.resume();const S=seat(),t=A.currentTime+.03;bus=FX;try{
  if(name==='call'){const i=a.si!=null?a.si:S.i,m=fold(ctTone(hchord(hk+1),i,null)+12,76,91);chime(m,t,.04,{pan:ctPan(i)});feel(t,25)} // the passer: one soft bell, on its note of the chord the line carries on to
  else if(name==='answer'){const i=a.si!=null?a.si:S.i,m=ctTone(hchord(hk),i,null);note('vibraphone',m,t+.12,.08,{dur:1.4,rel:1,lp:4200,pan:ctPan(i)});feel(t,[30,60,30])}
  else if(name==='stamp'){const i=a.si!=null?a.si:S.i,c=hchord(hk),m=fold(ctTone(c,i,null)+24,79,96);note('vibraphone',m,t,.07,{dur:.35,atk:.005,rel:.45,lp:6000,pan:ctPan(i)});feel(t,12);
   if(a.big)chime(fold(ctTone(c,(i+2)%5,null)+24,79,98),t+.16,.025,{short:1,pan:ctPan(i)})} // one bright note on top, two octaves up
  else if(name==='right'){const c=hchord(hk);[0,1,4,3].forEach((k,j)=>note('vibraphone',fold(ctTone(c,k,null)+12,72,91),t+j*.11,.06,{dur:1.2,rel:1,lp:4800}))}
  else if(name==='spiral'){const c=hchord(hk);[3,4,2,1,0].forEach((k,j)=>note('vibraphone',fold(ctTone(c,k,null)+12,70,91),t+j*.09,.045,{dur:1.6,rel:1.2,lp:4200}))}
  else if(name==='wrong'){const m=ctTone(hchord(hk),S.i,null);note('vibraphone',m+1,t,.05,{dur:.25,rel:.2,lp:3000});note('vibraphone',m,t+.2,.05,{dur:.6,rel:.4,lp:3000})}
  else if(name==='shake'){const c=hchord(hk);if(a.starts)[0,1,4,2,3].forEach((i,j)=>note('vibraphone',ctTone(c,i,null),t+j*.08,.07,{dur:2.4,rel:1.4,lp:4200,pan:ctPan(i)}));else{const m=ctTone(c,S.i,null);note('vibraphone',m,t,.09,{dur:1.2,rel:1,lp:4200});chime(fold(m+12,72,91),t+.05,.025,{short:1})}}
  // 'line' (the hum while drawing) is silent in this style: the held chord is the bed
 }finally{bus=null}}
 // ---- the scheduler: looks a little ahead, plays whatever falls in the window ----
  function tick(){if(!A)return;styleTick();audioK();FX.gain.setTargetAtTime(window.__muted?0:VOL.fx,A.currentTime,.05);
  const b=document.body,ended=!!b&&b.classList.contains('ended'),game=!!b&&b.classList.contains('playing'),paused=!!b&&b.classList.contains('paused'),S=seat(),lead=S.i===0;
  if(CHORD()){next=-1;gameT=0;endStart=null;return chordTick(S,game,ended,paused)}if(CV.size)cRelease(.6); // One chord has its own little engine
  if(paused){OUT.gain.setTargetAtTime(VOL.music*(0),A.currentTime,.2);DRY.gain.setTargetAtTime(VOL.music*(0),A.currentTime,.2);next=-1;return}
  // THE ENDING: the game is over, so everyone plays: one chorus of the song, every phone on its own instrument, all in time from the clock
  // (they start together on the next two-bar line), then the last chord rings and the band stops.
  if(ended&&on&&!window.__muted&&TRY&&!qs.has('noend')){
   const EB=60/ENDBPM,bar=EB*4,nowW=nowS();if(endStart==null){endStart=Math.ceil((nowW+.4)/(bar*2))*bar*2;endNext=Math.round(endStart/EB)}
   const len=song().ch.length,total=(len+2)*4;OUT.gain.setTargetAtTime(VOL.music*(1),A.currentTime,.3);DRY.gain.setTargetAtTime(VOL.music*(DRUMS),A.currentTime,.3);
   while(endNext*EB<nowW+LOOK){const t=toA(endNext*EB),k=endNext-Math.round(endStart/EB);
    if(k>=0&&k<total&&t>A.currentTime){const barI=Math.floor(k/4),pos=k%4,c=hchord(Math.min(barI,len-1)),nx=hchord(Math.min(barI+1,len-1));BEAT=EB;
     const roles=preview?[...Array(preview).keys()]:[S.i];
     roles.forEach(ri=>{const role=roleOf(ri),v=ri>=ROLES.length?.65:1;
      if(barI<len){try{PART[role](endNext,t,c,nx,pos,barI,v)}catch(e){}}
      else if(barI===len&&pos===0){const L=hchord(0);bus=OUT;try{ // the last chord: the song's first chord, held
       if(role==='drums'){tomFill(t-EB,.2);hit('kick-1',t,.07,{f:500});hit('ride-mp',t,.08,{f:7000})}
       else if(role==='bass')note('acoustic_bass',fold(L.root,36,48),t,.4,{dur:EB*6,rel:1,lp:1300});
       else{const [inst,lo,hi,vol,lp]=REG[role]||REG.piano;L.v.map(m=>fold(m,lo,hi)).forEach((m,i)=>note(inst,m,t+i*(role==='sax'?EB*.25:.015),vol*.6,{dur:EB*6,rel:1.2,lp}))}}finally{bus=null}}})
     BEAT=60/BPM}endNext++}return}
  if(!ended)endStart=null;
  if(game&&INTIME()){clockStart();const nowW=nowS();
   if(!on||window.__muted){OUT.gain.setTargetAtTime(VOL.music*(0),A.currentTime,.3);DRY.gain.setTargetAtTime(VOL.music*(0),A.currentTime,.3);next=-1;return}
   // THE GAME: every phone keeps playing its own part, softly (the piano comps, the bass walks, the leader keeps time on the drums…),
   // all on the song's clock; what people do (stamps, passes) is the melody and the accents on top.
   OUT.gain.setTargetAtTime(VOL.music*(GAMEV),A.currentTime,.4);DRY.gain.setTargetAtTime(VOL.music*(qs.has('nodrums')?0:DRUMS),A.currentTime,.4);next=-1;
   if(!gameT){const B=beatAt(nowW);gameT=1;gk=B.b+1;gW=B.t0+B.len}
   const roles=preview?[...Array(preview).keys()]:[S.i];
   while(gW<nowW+LOOK){const L=60/bpmAt(gW-clock0),t=toA(gW);curBpm=60/L;heat=Math.max(0,Math.min(1,(curBpm-BPM)/40));BEAT=L;
    if(t>A.currentTime){const pos=gk%4,bar=Math.floor(gk/4);roles.forEach(ri=>{const role=roleOf(ri);try{PART[role](gk,t,hchord(bar),hchord(bar+1),pos,bar,(ri>=ROLES.length?.65:1)*(role==='drums'?1:.8))}catch(e){window.__sndErr=String(e)+(e.stack||"").split("\n").slice(1,3).join("|")}})}gW+=L;gk++}
   if(ECHOD)ECHOD.delayTime.setTargetAtTime(.75*60/curBpm,A.currentTime,.5);BEAT=60/BPM;return}
  if(!game&&!ended)clock0=null;
  if(game&&on&&!ended&&!window.__muted&&lead&&!qs.has('nodrums')){ // the game: the leader is the drummer and keeps playing, alone
   OUT.gain.setTargetAtTime(VOL.music*(0),A.currentTime,.3);DRY.gain.setTargetAtTime(VOL.music*(DRUMS),A.currentTime,.3);next=-1;const now=A.currentTime,dt=lastTick?Math.min(.5,now-lastTick):0;lastTick=now;
   if(!gameT){gameT=now+.08;gk=0;gameStart=now;energy=0;curBpm=BPM}
   energy*=Math.exp(-dt/9);const mins=(now-gameStart)/60,target=Math.min(168,BPM+7*Math.min(4,mins)+13*Math.min(2.5,energy));curBpm+=(target-curBpm)*Math.min(1,dt/2.5); // passes and stamps push the pace; it settles back when things calm down
   heat=Math.max(0,Math.min(1,(curBpm-BPM)/45));if(ECHOD)ECHOD.delayTime.setTargetAtTime(.75*60/curBpm,now,.5);
   while(gameT<now+.3){BEAT=60/curBpm;const pos=gk%4,bar=Math.floor(gk/4);try{PART.drums(gk,gameT,chord(bar),chord(bar+1),pos,bar,1)}catch(e){}gameT+=BEAT;gk++}
   BEAT=60/BPM;return}
  gameT=0;lastTick=0;heat=0;
  const want=on&&!game&&!ended&&!window.__muted,stg=preview?2:!document.getElementById('ob')&&document.body&&!document.body.classList.contains('ob')?Math.max(stage,2):stage,lv=STAGEV[stg];OUT.gain.setTargetAtTime(VOL.music*(want?lv:0),A.currentTime,want?.8:.25);DRY.gain.setTargetAtTime(VOL.music*(want?DRUMS*lv:0),A.currentTime,want?.8:.25);FXDRY.gain.setTargetAtTime(window.__muted?0:DRUMS*1.2*VOL.fx,A.currentTime,.05);if(!want){next=-1;return}
  const nowW=nowS(),k0=Math.floor(nowW/BEAT);if(next<k0)next=k0+1;
  while(next*BEAT<nowW+LOOK){const t=toA(next*BEAT);if(t>A.currentTime){const bar=Math.floor(next/4),pos=next%4,c=hchord(bar),nx=hchord(bar+1),S=seat();if(preview){for(let r=0;r<preview;r++)try{PART[roleOf(r)](next,t,c,nx,pos,bar,r>=ROLES.length?.65:1)}catch(e){window.__sndErr=String(e)+(e.stack||"").split("\n").slice(1,3).join("|")}}else try{PART[S.role](next,t,c,nx,pos,bar,S.soft)}catch(e){}}next++}}
 function bump(x){energy=Math.min(3,energy+x)}
 // ?sync: a small readout (who I am in the band, how far my clock is from the leader's, how good the measurement is, my audio delay),
 // and the screen flashes on every bar's first beat: hold the phones side by side and the flashes should fall together.
 if(qs.has('sync'))setInterval(()=>{try{let d=document.getElementById('syncDbg');if(!d){d=document.createElement('div');d.id='syncDbg';d.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99999;font:12px/1.35 monospace;background:rgba(20,18,16,.82);color:#fff;padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre';document.body.appendChild(d)}
   const S=seat(),bar=4*60/BPM,ph=((nowS()%bar)+bar)%bar;d.style.outline=ph<.12?'6px solid #f2c230':'none';
   const me=window.__me&&window.__me.id;d.textContent=`#${S.i+1} ${S.role}\nclock ${!syncUp?'NOT CONNECTED YET':keeper===me?'KEPT BY THIS PHONE':keeper?(off*1000).toFixed(0)+' ms from keeper '+keeper:'looking for the keeper…'}\nping ${bestRtt>8?'–':(bestRtt*1000).toFixed(0)+' ms'}\naudio delay ${(aLat*1000).toFixed(0)} ms (${aHow||'–'})${TRIM?' trim '+(TRIM*1000)+' ms':''}\n${A?A.state:'no audio yet'}`}catch(e){}},50);
 function start(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} // iPhone: play even when the silent switch is on
  if(qs.has('screen')||qs.has('noband'))return;if(!ctx())return;if(A.state==='suspended')A.resume();on=true;if(!timer)timer=setInterval(tick,60)}
 // ---- the tutorial: a quick jazz turnaround (I–VI–ii–V–I) for every step; going on, the key rises (C, D, E, then F, the band's key);
 //      going back, the same turnaround falls, from high to low ----
 const KEYS=[60,62,64,65],Q={maj:[4,7,11,14],dom:[4,7,10,14],min:[3,7,10,14]};
 function voicing(r,q,floor){return Q[q].map(x=>{let m=r+x;while(m<floor)m+=12;while(m>=floor+12)m-=12;return m}).sort((a,b)=>a-b)}
 function step(n,prev){if(!ctx())return;bus=FX;try{stepIn(n,prev)}finally{bus=null}}
 // the step sound: a triangle (the little metal one), tuned to whatever chord the band is on right now, so it always fits.
 // Going on, it rings two notes upward, and each step starts higher up the chord; going back, the same two notes fall.
 // (The earlier jazz turnaround in C, D, E, F is kept: ?steps=turnaround.)
 function ting(m,t,vol){if(!A)return;const f0=440*Math.pow(2,(m-69)/12),D=bus||OUT,p=A.createStereoPanner?A.createStereoPanner():null;if(p){p.pan.value=rnd(-.2,.3);p.connect(D)}
  [[1,1,2.2],[2.76,.45,1.4],[5.4,.28,.9],[8.93,.16,.6],[13.3,.08,.35]].forEach(([r,a,dec])=>{if(f0*r>16000)return;const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.value=f0*r*rnd(.998,1.002);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.002);g.gain.exponentialRampToValueAtTime(.0002,t+dec);o.connect(g);g.connect(p||D);o.start(t);o.stop(t+dec+.05)});
  const nb=A.createBuffer(1,A.sampleRate*.02|0,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length); // the beater's tick
  const ns=A.createBufferSource(),hp=A.createBiquadFilter(),ng=A.createGain();ns.buffer=nb;hp.type='highpass';hp.frequency.value=6000;ng.gain.value=vol*.35;ns.connect(hp);hp.connect(ng);ng.connect(p||D);ns.start(t)}
 function stepIn(n,prev){if(A.state==='suspended')A.resume();stage=n>=5?2:n>=1?1:0;if(n===prev||prev<1||n<1)return;
  if(qs.get('steps')==='turnaround')return turnaround(n,prev);
  const fwd=n>prev,bar=Math.floor(nowS()/BEAT/4),c=CHORD()?hchord(hk):hchord(bar),tones=[...c.v,...c.v.map(m=>m+12)].sort((a,b)=>a-b),t=A.currentTime+.02;
  const k=Math.max(0,Math.min(tones.length-2,(fwd?prev:n)-1+1)),pair=fwd?[tones[k],tones[k+1]]:[tones[k+1],tones[k]]; // step 1→2 starts on the chord's 2nd note, 2→3 on the 3rd…
  pair.forEach((m,i)=>ting(m+12>96?m:m+12,t+i*.13,(i?.06:.045)*(CHORD()?.5:1)))} // softer in One chord
 function turnaround(n,prev){const fwd=n>prev,R=KEYS[Math.min(3,(fwd?prev:n)-1)],t=A.currentTime+.02;
  let seq=[[0,'maj'],[9,'dom'],[2,'min'],[7,'dom'],[12,'maj']];if(!fwd)seq=[[7,'dom'],[2,'min'],[9,'dom'],[0,'maj']];
  seq.forEach(([deg,q],i)=>{const last=i===seq.length-1,tt=t+i*.15+(last?.08:0),floor=fwd?R-2+i*3:R+10-i*3,vo=voicing(R+deg,q,floor);
   vo.forEach((m,j)=>note('acoustic_grand_piano',m,tt+j*.006,(last?.13:.1),{dur:last?1.1:.16,rel:last?.6:.08,lp:2800,pan:.1}));
   note('acoustic_bass',R+deg-(R+deg>=60?24:12)-(fwd?0:0),tt,last?.32:.24,{dur:last?.9:.16,lp:1300});
   if(last)note('vibraphone',vo[vo.length-1]+12,tt+.04,.07,{dur:1.4,lp:5200})});
}
 // ---- a shake in the circle: your instrument answers with a little fill; the leader's shake that starts the game is a count-off ----
 function lobbyShake(starts){if(CHORD()){const nowP=performance.now();if(nowP-lastShake<700&&!starts)return;lastShake=nowP;return cFx('shake',{starts})}if(!ctx())return;bus=FX;try{shakeIn(starts)}finally{bus=null}}
 function shakeIn(starts){const nowP=performance.now();if(nowP-lastShake<700&&!starts)return;lastShake=nowP;if(A.state==='suspended')A.resume();
  const t=A.currentTime+.02,bar=Math.floor(nowS()/BEAT/4),c=hchord(bar),S=seat(); // the chord the band is on
  if(starts){tomFill(t,.3);hit('kick-1',t+BEAT*4/3,.2,{f:700});hit('ride-pp',t+BEAT*4/3,.16,{f:7000});const F=hchord(0);note('acoustic_bass',F.root,t+BEAT*4/3,.45,{dur:1.6,lp:1300});F.v.forEach((m,i)=>note('acoustic_grand_piano',m,t+BEAT*4/3+i*.01,.13,{dur:1.6,rel:.5,lp:2800}));note('vibraphone',F.v[3]+12,t+BEAT*4/3+.05,.08,{dur:1.6,lp:5000});return}
  switch(S.role){
   case'drums':tomFill(t,.24);break;
   case'bass':[0,4,7,10].forEach((d,i)=>note('acoustic_bass',c.root+d,t+i*.09,.38-i*.04,{dur:.2,lp:1400}));break;
   case'piano':c.v.forEach((m,i)=>note('acoustic_grand_piano',m-12+i*0,t+i*.05,.12,{dur:.5,lp:2800}));break;
   case'sax':note('tenor_sax',c.v[1]-12,t,.2,{dur:.18,atk:.03,lp:2400});note('tenor_sax',c.v[3]-12,t+.2,.22,{dur:.45,atk:.04,rel:.2,lp:2400});break;
   case'guitar':[c.root+12,...c.v.slice(0,3).map(m=>m-12)].forEach((m,i)=>note('electric_guitar_jazz',m,t+i*.03,.14,{dur:.9,lp:2200}));break;
   case'vibes':for(let i=0;i<5;i++)note('vibraphone',c.v[i%4]+12+(i>3?12:0),t+i*.05,.09,{dur:1,lp:5200});break;
   default:[0,1,2,1].forEach((k,i)=>note('marimba',c.v[k],t+i*.07,.14,{dur:.4,lp:2600}))}}
 // ---- the line passes: a two-bar duet between the two players' instruments ----
 // The one who passes plays a short swung question on their instrument; the one who receives answers on theirs, landing on the
 // next chord. Each phone plays only its own half, so the duet really happens between the two phones. Different from the stamps
 // (those are one voice per shape); this is the players themselves.
 const DUET=1.8; // how loud the pass duet is, against everything else
 const REG={bass:['acoustic_bass',38,57,.36*DUET,1300],piano:['acoustic_grand_piano',62,84,.3*DUET,2800],sax:['tenor_sax',53,74,.3*DUET,2500],guitar:['electric_guitar_jazz',52,72,.24*DUET,2200],vibes:['vibraphone',70,91,.2*DUET,5000],marimba:['marimba',62,84,.24*DUET,2800],chimes:['chimes',81,100,.05*DUET,9000]}; // high bells read louder than they measure: kept soft
 // the game's progression comes from a jazz standard. EVERY musical move takes the next chord: a stamp plays one chord, a pass plays
 // the next (both phones on it), and so on round the song. The waiting band before the game plays the same changes, one per bar.
 // Pick with window.__song or ?song=… (the simulation has a menu). Chords are written as symbols and voiced root-first, so each one is clear.
 const SONGS={
  atrain:{name:'Take the A Train',ch:['C6','C6','D7#11','D7#11','Dm7','G7','C6','G7']},
  twofive:{name:'ii–V–IV–I in F',ch:['Gm7','C7','Bbmaj7','Fmaj7']},
  autumn:{name:'Autumn Leaves',ch:['Cm7','F7','Bbmaj7','Ebmaj7','Am7b5','D7','Gm6','Gm6']},
  fly:{name:'Fly Me to the Moon',ch:['Am7','Dm7','G7','Cmaj7','Fmaj7','Bm7b5','E7','Am7']},
  bossa:{name:'Blue Bossa',ch:['Cm7','Cm7','Fm7','Fm7','Dm7b5','G7','Cm7','Cm7']},
  rhythm:{name:'I Got Rhythm',ch:['Bb6','G7','Cm7','F7','Dm7','G7','Cm7','F7']},
  allthings:{name:'All the Things You Are',ch:['Fm7','Bbm7','Eb7','Abmaj7','Dbmaj7','G7','Cmaj7','Cmaj7']},
  blues:{name:'Blues in F',ch:['F7','Bb7','F7','F7','Bb7','Bb7','F7','D7','Gm7','C7','F7','C7']},
  tea:{name:'Tea for Two',ch:['Bbm7','Eb7','Abmaj7','Abmaj7','Dm7','G7','Cmaj7','Cmaj7']},
  another:{name:'There Will Never Be Another You',ch:['Ebmaj7','Ebmaj7','Dm7b5','G7','Cm7','Cm7','Bbm7','Eb7','Abmaj7','Db7','Ebmaj7','C7','F7','F7','Fm7','Bb7']},
  four:{name:'Four',ch:['Ebmaj7','Ebmaj7','Ebm7','Ab7','Fm7','Bb7','Ebmaj7','Db7']},
  sowhat:{name:'So What (modal)',ch:['Dm7','Dm7','Dm7','Dm7','Ebm7','Ebm7','Dm7','Dm7'],x:1},
  footprints:{name:'Footprints',ch:['Cmmaj7','Cmmaj7','Fm7','Cm7','D7#11','Db7#11','Cm7','Cm7'],x:1},
  giant:{name:'Giant Steps',ch:['Bmaj7','D7','Gmaj7','Bb7','Ebmaj7','Ebmaj7','Am7','D7','Gmaj7','Bb7','Ebmaj7','F#7','Bmaj7','Bmaj7','Fm7','Bb7'],x:1},
  maiden:{name:'Maiden Voyage',ch:['D7sus','D7sus','F7sus','F7sus','D7sus','D7sus','Eb7sus','Db7sus'],x:1},
  float:{name:'Floating (lydian)',ch:['Ebmaj7#11','Dmaj7#11','Gmaj7#11','E7alt','Amaj7#11','Abmaj7#11','Dbmaj7#11','C7alt'],x:1},
  freeA:{name:'Free (clusters)',ch:['Db7alt','Gmaj7#11','E7alt','Bbm7','Amaj7#11','C7alt','F#m7','Ebmaj7#11','D7sus','Abmmaj7'],f:1},
  freeB:{name:'Free (falling)',ch:['Bmaj7#11','Bb7alt','Am7','Ab7#11','Gmmaj7','F#7alt','Fmaj7#11','E7sus'],f:1},
  houseA:{name:'House in A minor',ch:['Am7','Am7','Fmaj7','G7sus'],h:1},
  houseB:{name:'Deep house',ch:['Dm7','Gm7','Cm7','Fmaj7'],h:1},
  elecA:{name:'Drift',ch:['Cm7','Cm7','Abmaj7#11','Abmaj7#11','Fm7','Db7#11'],h:1},
  chordF:{name:'One chord in F',ch:['Fmaj9','Dm9','Bbmaj9','C9sus'],c:1}, // the 'chord' style's songs: slow, consonant, resolving (only that style picks them)
  chordEb:{name:'One chord in Eb',ch:['Ebmaj9','Cm9','Abmaj9','Bb9sus'],c:1},
  chordD:{name:'One chord in D',ch:['Dmaj9','Bm9','Gmaj9','A9sus'],c:1},
  chordAb:{name:'One chord in Ab',ch:['Abmaj9','Fm9','Dbmaj9','Bbm9','Gbmaj9','Eb9sus'],c:1},
  solar:{name:'Solar',ch:['Cmmaj7','Cmmaj7','Gm7','C7','Fmaj7','Fmaj7','Fm7','Bb7','Ebmaj7','Ab7','Dbmaj7','G7']}};
 const QUAL={'6':[0,4,7,9],'maj7':[0,4,7,11],'7':[0,4,7,10],'m7':[0,3,7,10],'m6':[0,3,7,9],'m7b5':[0,3,6,10],'7#11':[0,4,10,18],'mmaj7':[0,3,7,11],'maj7#11':[0,4,11,18],'7sus':[0,5,10,14],'7alt':[0,4,10,15],'maj9':[0,4,7,11,14],'m9':[0,3,7,10,14],'9sus':[0,5,7,10,14]},PCS={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
 const voiced={};
 function sym(c){if(voiced[c])return voiced[c];const m=c.match(/^([A-G])(b|#)?(.*)$/);let pc=PCS[m[1]]+(m[2]==='b'?-1:m[2]==='#'?1:0);pc=(pc+12)%12;
  const q=QUAL[m[3]]||QUAL['7'],r=62+((pc-2+12)%12); // the chord's root between D4 and C#5, the rest stacked on it
  return voiced[c]={n:c,root:36+((pc-0+12)%12)-(pc>=11?12:0),v:q.map(x=>r+x)}}
 const songKey=()=>{const k=window.__song||qs.get('song');if(k&&SONGS[k])return k;const L=window.__lobby||[],key=String(window.__bandSeed??L[0]??'x');let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;const st=STYLE(),RAW=['blues','rhythm','four','atrain','another'],ks=Object.keys(SONGS).filter(x=>x!=='twofive'&&(st==='chord'?!!SONGS[x].c:!SONGS[x].c)&&(st==='chord'||(st==='raw'?RAW.includes(x):st==='modal'?SONGS[x].x:st==='free'?SONGS[x].f:st==='house'?/^house/.test(x):st==='electro'?x==='elecA'||x==='houseA':st==='kezia'?!SONGS[x].x&&!SONGS[x].f&&!SONGS[x].h:!SONGS[x].x&&!SONGS[x].f&&!SONGS[x].h&&!RAW.includes(x)||x==='autumn'))); /* kezia: Kezia's arranged quartet and all the standards, as it was before 4 Dec 00:45 */ /* the more open, modal tunes by default; ?formal: the standards */return ks[(h>>>3)%ks.length]};
 const song=()=>SONGS[songKey()]; // a different standard each game, chosen from the leader's id (or window.__bandSeed in /sim), so every phone plays the same one
 const PROG={get length(){return song().ch.length}}; // (kept for the names below)
 let hk=0; // the next chord of the song
 const hchord=k=>{if(!TRY)return chord(k);const L=song().ch;return sym(L[((k%L.length)+L.length)%L.length])};
 const voiceOf=r=>r==='drums'&&TRY?'chimes':r; // in the duets and ornaments the drummer plays chimes (drums under a melody sounded odd)
 const fold=(m,lo,hi)=>{while(m<lo)m+=12;while(m>hi)m-=12;return m};
 const CALLS=[[0,1,2,3],[1,0,2,4],[2,'b2',2,3],[0,2,1,3]],ANSWERS=[[3,2,1,0],[4,'b3',2,0],[2,1,'b0',0],[3,4,2,1,0]];
 // duet(kind, seat, chord): seat and chord are optional (the simulation passes them; on a phone they come from the room)
 const feel=(t,p)=>{if(!window.__haptic||window.__sim)return;setTimeout(()=>{try{window.__haptic(p)}catch(e){}},Math.max(0,(t-A.currentTime)*1000))};
 // the end's celebration: each stamped shape that pops plays the next note of one chord, climbing (1, 3, 5, 7, 9, then the same an octave up), no chord changes under it
 // the chord the band is playing right now (the ending chorus, the game, or the waiting band), so the end's sounds fit the music
 function curChord(){try{const b=document.body.classList,len=song().ch.length;if(CHORD())return hchord(b.contains('ended')?0:hk);
  if(b.contains('ended')&&endStart!=null){const k=Math.floor((nowS()-endStart)/(60/ENDBPM));return hchord(k<0?0:Math.min(Math.floor(k/4),len)%len)}
  if(b.contains('playing')&&clock0!=null)return hchord(Math.floor(beatAt(nowS()).b/4));
  return hchord(Math.floor(Math.floor(nowS()/(60/BPM))/4))}catch(e){return sym(song().ch[0])}}
 // a countdown (3-2-1 after a pause, and in the circle): a clear vibraphone tick on each number, a chord on 'go' (Sofi, 4 Dec)
 function countBeep(n){if(!ctx())return;if(A.state==='suspended')A.resume();const t=A.currentTime+.01;bus=FX;try{if(n>0){note('vibraphone',n===1?79:74,t,.3,{lp:4800,dur:.35,rel:.3,exact:1});chime(n===1?91:86,t,.06,{short:1})}else{[67,71,74,79].forEach((m,i)=>note('vibraphone',m,t+i*.03,.24,{lp:4800,dur:.9,rel:.6,exact:1}))}}finally{bus=null}}
 // someone is running out of ink: a soft heartbeat (two low notes) that every phone plays, faster when it is almost empty (Sofi, 4 Dec)
 function lowBeat(urgent){if(!ctx())return;if(A.state==='suspended')A.resume();const t=A.currentTime+.01;bus=FX;try{note('vibraphone',57,t,urgent?.34:.26,{lp:2200,dur:.18,rel:.2,exact:1});note('vibraphone',57,t+.16,urgent?.26:.18,{lp:2200,dur:.18,rel:.25,exact:1});if(urgent){chime(81,t,.04,{short:1}); /* almost empty (Sofi, 15 Dec): an alarm on top, three quick two-tone beeps, sharper the closer to empty */const lv=typeof urgent==='number'?urgent:1;[0,1,2].forEach(k=>{const at=t+.34+k*.11,o=A.createOscillator(),gg=A.createGain(),lp=A.createBiquadFilter();o.type='square';lp.type='lowpass';lp.frequency.value=2400+1200*lv;o.frequency.setValueAtTime(k%2?740:988,at);gg.gain.setValueAtTime(0,at);gg.gain.linearRampToValueAtTime(.1+.08*lv,at+.008);gg.gain.exponentialRampToValueAtTime(.001,at+.1);o.connect(lp);lp.connect(gg);gg.connect(FX);o.start(at);o.stop(at+.12)})}}finally{bus=null}}
 function endArp(i){if(!ctx())return;if(A.state==='suspended')A.resume();const c=curChord(),v=c.v.map(m=>m),r0=v[0];let b=r0;while(b<58)b+=12;while(b>69)b-=12;const L=[0,v[1]-r0,v[2]-r0,v[3]-r0,14],oc=Math.floor(i/5)%3,m=b+L[i%5]+12*oc,t=A.currentTime+.02;
  bus=FX;try{note('vibraphone',m,t,.2,{lp:4200,dur:1.6,rel:1.2,exact:1});chime(m+12,t,.05,{short:1})}finally{bus=null}}
 function duet(kind,si,ci){if(!SFX)return;if(CHORD())return cFx(kind,{si});if(!ctx())return;if(A.state==='suspended')A.resume();bus=FX;try{duetIn(kind,si,ci)}finally{bus=null}}
 // Three ways to sound a pass (window.__passMode or ?pass=…, while we choose):
 //  'duet'   – question and answer: the passer's instrument asks, the receiver's answers (the first version)
 //  'chords' – two chords of the progression, one per phone: the passer plays the chord the line leaves, the receiver the chord it arrives on
 //  'unison' – one short melody both instruments play together (each phone the same notes, in its own register), with an echo
 const passMode=()=>window.__passMode||qs.get('pass')||(TRY?'change':'duet');
 let ECHO=null;
 function echoBus(){if(ECHO)return ECHO;const d=A.createDelay(1),fb=A.createGain(),lp=A.createBiquadFilter(),wet=A.createGain();ECHO=A.createGain();
  d.delayTime.value=.27;fb.gain.value=.38;lp.type='lowpass';lp.frequency.value=2400;wet.gain.value=.55;
  ECHO.connect(FX);ECHO.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(FX);return ECHO}
 function seeded(n){let x=(n*2654435761)>>>0;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
 function passChords(kind,role,c,bl,t){const v=DUET;role=voiceOf(role);
  if(role==='drums'){if(kind==='call'){hit('kick-1',t,.1*v/DRUMS*.5,{f:500});brushTap(t,.18*v/DRUMS*.5,{body:.6,dec:.1})}else{hit('ride-pp',t,.1*v/DRUMS*.5,{f:7000,cut:.8});tom(118,t,.2*v/DRUMS*.5,0)}return}
  const [inst,lo,hi,vol,lp]=REG[role]||REG.piano,tones=[...c.v].map(m=>fold(m,lo,hi)).sort((a,b)=>a-b),dur=kind==='call'?bl*1.1:bl*2.2;
  if(role==='bass'){note(inst,fold(c.root,lo,hi),t,vol,{dur:bl*.9,lp});note(inst,fold(c.root+7,lo,hi),t+bl,vol*.8,{dur:dur*.6,lp});return}
  if(role==='sax'){tones.forEach((m,i)=>note(inst,m,t+i*bl*.18,vol*(.8+i*.07),{dur:i===3?dur:bl*.2,atk:.03,rel:.2,lp}));return} // a horn can't play a chord: it sings it, quickly
  const roll=role==='vibes'||role==='marimba'?.05:.012;tones.forEach((m,i)=>note(inst,m,t+i*roll,vol*.8,{dur,rel:.5,lp}));note(inst,tones[0]-12,t,vol*.5,{dur,rel:.5,lp})}
 function passUnison(kind,role,ci,bl,t){role=voiceOf(role);const r=seeded(ci*7+3),c=hchord(ci),scale=[...c.v,c.v[0]+12,c.v[1]+12].sort((a,b)=>a-b),len=5;
  let j=r()*3|0;const mel=[];for(let i=0;i<len;i++){mel.push(scale[j]);j=Math.max(0,Math.min(scale.length-1,j+(r()<.55?1:-1)*(r()<.3?2:1)))} // the same notes on both phones (the seed is the chord the line arrives on)
  mel[len-1]=scale[r()<.5?0:2];const at=i=>t+(Math.floor(i/2)+(i%2?SW:0))*bl,E=echoBus();bus=E;
  try{if(role==='drums'){mel.forEach((m,i)=>tom(90+(m-scale[0])*4,at(i),.18*DUET/DRUMS*.5,(i%2?.2:-.2)));return}
   const [inst,lo,hi,vol,lp]=REG[role]||REG.piano,base=fold(mel[0],lo,hi)-mel[0];
   mel.forEach((m,i)=>{const last=i===len-1;note(inst,m+base,at(i),vol*(i%2?.8:1),{dur:last?bl*1.5:bl*.45,atk:role==='sax'?.035:.008,rel:last?.4:.06,lp})})}finally{bus=FX}}
 // 'change' – the pass IS the chord change (the idea: the harmony moves when the line moves). The passer leads into the next chord
 //            with two approach notes; the receiver lands on the new chord, with its root in the bass under it.
 function passChange(kind,role,ci,bl,t){role=voiceOf(role);
  // two chords of the progression, one per phone: the passer plays the chord the line is leaving, the receiver the chord it arrives on.
  // Each one is a whole, clear chord (on that player's instrument) with its root in the bass under it.
  const c=hchord(ci),hold=kind==='call'?bl*1.1:bl*2.2,v=kind==='call'?.85:1;
  note('acoustic_bass',fold(c.root,36,52),t,.3*DUET*v,{dur:hold,rel:.4,lp:1300});
  if(role==='bass'){note('acoustic_bass',fold(c.root+7,36,57),t+bl*.5,.24*DUET*v,{dur:hold*.6,lp:1300});note('acoustic_bass',fold(c.v[1],40,60),t+bl,.2*DUET*v,{dur:hold*.5,lp:1300});return}
  const [inst,lo,hi,vol,lp]=REG[role]||REG.piano,tones=c.v.map(m=>fold(m,lo,hi)).sort((a,b)=>a-b);
  if(role==='sax'){tones.slice(0,3).forEach((m,i)=>note(inst,m,t+i*bl*.17,vol*.8*v,{dur:i===2?hold:bl*.18,atk:.03,rel:.25,lp}));return} // a horn sings the chord, quickly
  const roll=role==='chimes'?.03:role==='vibes'||role==='marimba'?.04:.01;
  tones.forEach((m,i)=>note(inst,m,t+i*roll,vol*.75*v,{dur:hold,rel:.6,lp}));
  if(role==='chimes'&&kind==='answer')tones.forEach((m,i)=>chime(m+12,t+.35+i*.06,vol*.25,{short:1}))} // and a little shimmer on top when it lands
 // a stamp is an ornament over the chord we're on: small, quick, on the stamper's own instrument. The shape picks the figure:
 // circle = a turn around a chord tone, triangle = a quick run up the chord, eye = a wink (the note above, then the note), star = a high sparkle.
 // 'big' (an outline filled) adds a short chord after it.
 // a dot reached (the dot-to-dot version): one soft vibraphone note on the chord we're in, climbing the chord's tones dot by dot (four up, then start again an octave lower), on the next swung eighth
 function dot(i){if(!SFX)return;if(!ctx())return;if(A.state==='suspended')A.resume();const IT=INTIME()&&clock0!=null,Q=IT?nextEighth(nowS()):null,t=IT?toA(Q.w):A.currentTime+.02,ci=IT?Math.floor(Q.beat/4):hk,c=hchord(ci);
  const tones=c.v.map(m=>fold(m,72,88)).sort((a,b)=>a-b),k=((i|0)%4+4)%4,m=tones[k%tones.length]+(k>=tones.length?12:0),last=i>=999;bus=FX;
  try{note('vibraphone',m,t,.16,{lp:3600,dur:.9,rel:.6,exact:1});if(k===3)note('vibraphone',m+12,t+.12,.06,{lp:4200,dur:.6,rel:.5,exact:1})}finally{bus=null}}
 function ornament(shape,si,cix,big){if(!SFX)return;if(CHORD())return cFx('stamp',{si,big});if(!ctx())return;if(A.state==='suspended')A.resume();bus=FX;try{ornIn(shape,si,cix,big)}finally{bus=null}}
 function ornIn(shape,si,cix,big){const IT=INTIME()&&clock0!=null,Q=IT?nextEighth(nowS()):null,role=voiceOf(si!=null?roleOf(si):seat().role),bl=IT?Q.len:gameT?60/curBpm:BEAT,t=IT?toA(Q.w):A.currentTime+.02,ci=IT?Math.floor(Q.beat/4):cix!=null?cix:TRY?hk++:(window.SND&&window.SND.chordIdx)?window.SND.chordIdx():0,c=hchord(ci),q=bl/4;
  if(role==='drums'){const v=DUET/DRUMS*.45;
   if(shape==='circle')for(let i=0;i<4;i++)brushTap(t+i*q,(.08+i*.02)*v,{dec:.05});
   else if(shape==='triangle')[150,118,95].forEach((f,i)=>tom(f,t+i*bl/3,.16*v,i*.2-.2));
   else if(shape==='eye'){hit('kick-1',t,.07*v,{f:500});hit('ride-pp',t,.08*v,{f:7000,cut:.6})}
   else{hit('ride-pp',t,.06*v,{f:9000,rate:1.5,cut:.4});hit('ride-pp',t+q*2,.05*v,{f:9000,rate:1.5,cut:.4})}
   if(big)brushTap(t+bl,.16*v,{body:.6,dec:.1});return}
  const [inst,lo,hi,vol,lp]=REG[role]||REG.piano,tones=c.v.map(m=>fold(m,lo,hi)).sort((a,b)=>a-b),tone=tones[2],v=vol*.55,o={atk:role==='sax'?.025:.006,rel:.05,lp};
  let fig;
  if(shape==='circle')fig=[[tone+2,q],[tone,q],[tone-1,q],[tone,q*2.5]];
  else if(shape==='triangle')fig=[[tones[0],q*.7],[tones[1],q*.7],[tones[2],q*.7],[tones[3],q*2.5]];
  else if(shape==='eye')fig=[[tone+1,q*.9],[tone,q*2.6]];
  else fig=[[tones[3]+12>hi+12?tones[3]:tones[3]+12,q],[tones[1]+12>hi+12?tones[1]:tones[1]+12,q*2]];
  let tt=t;fig.forEach(([m,d],i)=>{note(inst,m,tt,v*(i===fig.length-1?1:.75),{...o,dur:d*.95});feel(tt,12);tt+=d});
  const full=big||TRY; // with the progression, every stamp lands on its chord (with the root in the bass), so you can hear the harmony move
  if(full&&role!=='sax'&&role!=='bass')tones.forEach((m,i)=>note(inst,m,tt+i*.01,v*(big?.9:.7),{dur:bl*(big?1.2:.8),rel:.4,lp}));
  if(full&&(role==='sax'||role==='bass'))note(inst,tones[0],tt,v,{dur:bl*.8,rel:.3,lp});
  if(TRY)note('acoustic_bass',fold(c.root,36,52),tt,.26*DUET,{dur:bl*1.2,rel:.35,lp:1300})}
 function duetIn(kind,si,cix){const IT=INTIME()&&clock0!=null,Q=IT?nextEighth(nowS()):null,role=voiceOf(si!=null?roleOf(si):seat().role),bl=IT?Q.len:gameT?60/curBpm:BEAT,t=A.currentTime+(kind==='answer'?bl*.5:.02);
  const ci=IT?Math.floor(Q.beat/4):cix!=null?cix:TRY?(kind==='answer'?hk-1:hk):(window.SND&&window.SND.chordIdx)?window.SND.chordIdx():Math.floor(nowS()/bl/4),c=hchord(ci),mode=passMode(); // with the progression: the passer and the receiver play the same chord, then it moves on
  if(mode==='change'){const tt=IT?toA(Q.w):kind==='answer'?A.currentTime+bl*.5:A.currentTime+.02;feel(tt,kind==='answer'?[30,60,30]:25);return passChange(kind,role,ci,bl,tt)}
  if(mode==='chords')return passChords(kind,role,c,bl,kind==='answer'?A.currentTime+bl*.4:A.currentTime+.02);
  if(mode==='unison')return passUnison(kind,role,kind==='call'?ci+1:ci,bl,A.currentTime+.02); // the passer plays over the chord the line is moving to, so both phones play the same notes
  const at=i=>t+(Math.floor(i/2)+(i%2?SW:0))*bl; // swung eighths
  if(role==='drums'){ // the drummer talks with the drums: brushes, then toms
   const v=DUET*1.6/DRUMS*.5; // the drummer's duet stands out from the drum groove
   if(kind==='call'){brushTap(at(0),.14*v,{dec:.06});brushTap(at(1),.1*v,{dec:.05});[95,118,150].forEach((f,i)=>tom(f,at(i+2),.2*v,-.2+i*.2))}
   else{[190,150,118,95].forEach((f,i)=>tom(f,at(i),(.2-i*.02)*v,.3-i*.2));hit('kick-1',at(4),.08*v,{f:500});hit('ride-pp',at(4),.07*v,{f:7000,cut:.5})}return}
  const [inst,lo,hi,vol,lp]=REG[role]||REG.piano,pool=[...new Set([c.root,...c.v].map(m=>fold(m,lo,hi)))].sort((a,b)=>a-b);
  const pick=(x)=>typeof x==='number'?pool[Math.min(pool.length-1,x)]:pool[Math.min(pool.length-1,+x.slice(1))]-1; // 'b2' = a half step under the 2nd note (a jazz approach)
  const T=(kind==='call'?CALLS:ANSWERS)[Math.random()*4|0];
  T.forEach((x,i)=>{const last=i===T.length-1,m=pick(x)+(role==='guitar'?0:0),d=last?(kind==='answer'?bl*1.6:bl*.45):bl*(i%2?(1-SW):SW)*.95;
   note(inst,m,at(i),vol*(i%2?.8:1)*(last&&kind==='answer'?1.1:1),{dur:d,atk:role==='sax'?.035:.008,rel:last?.35:.06,lp,pan:kind==='call'?-.15:.15});
   if(role==='guitar')note(inst,m-12,at(i),vol*.6,{dur:d,rel:last?.35:.06,lp,pan:.1})}); // guitar plays in octaves
  if(kind==='answer'&&(role==='piano'||role==='guitar'))c.v.forEach((m,j)=>note(inst,fold(m,lo,hi)-(role==='guitar'?12:0),at(T.length)+j*.01,vol*.45,{dur:bl*1.2,rel:.4,lp})) // and lands with a soft chord
 }
 return{lowBeat,countBeep,endArp,isChord:()=>CHORD(),chordFx:(n,a)=>cFx(n,a||{}),chordVoices:()=>[...CV].map(([i,v])=>({i,m:v.m,ci:v.ci})),pure:!SFX,offset:()=>off,rtt:()=>bestRtt,keeper:()=>keeper,roomTime:()=>nowS(),tryOn:TRY,start,step,lobbyShake,seat,roleOf,bump,duet,ornament,dot,getHk:()=>hk,setHk(k){if(k!=null&&isFinite(k))hk=k|0},resetHarmony(){hk=0},chordName:()=>hchord(INTIME()&&clock0!=null?Math.floor(beatAt(nowS()).b/4):hk).n,chordNow:()=>hchord(INTIME()&&clock0!=null?Math.floor(beatAt(nowS()).b/4):TRY?Math.floor(nowS()/(60/BPM)/4):hk),songName:()=>song().name,songs:()=>Object.entries(SONGS).map(([k,v])=>[k,v.name]),bpm:()=>Math.round(curBpm),preview(n){preview=n|0;start()}};
})();
function PURE_MODE(){return BAND.pure}
const BASE=qs.get('sound')==='chunghwa'?SND_CHUNGHWA:qs.get('sound')==='tape'?SND_TAPE:SND_OLD2;
if(!qs.has('screen')){BASE.cross=()=>BAND.duet('call');BASE.arrive=()=>BAND.duet('answer')} // the line passes: the duet
if(BAND.tryOn&&!qs.has('screen')&&!qs.has('noend'))BASE.end=function(){}; // the band plays the ending instead
if(BAND.tryOn&&!qs.has('screen')){ // the chord count: every phone follows the one carried by each pass; a stamp plays the next chord and moves it on
 const oSet=BASE.setChord,oShape=BASE.shape;
 BASE.chordIdx=()=>BAND.getHk();
 BASE.setChord=function(k){BAND.setHk(k);try{oSet&&oSet.call(BASE,k)}catch(e){}};
 BASE.shape=function(r,shape){BAND.ornament(shape||'circle',null,null,false)}}
const wrap=(name,f)=>{const o=BASE[name];if(typeof o!=='function')return;BASE[name]=function(){try{f.apply(null,arguments)}catch(e){}return o.apply(BASE,arguments)}};
let lastChord=null;
wrap('setChord',k=>{if(k!=null&&k!==lastChord){if(lastChord!=null)BAND.bump(.5);lastChord=k}}); // every pass anywhere in the circle moves the chord: the drummer hears it
wrap('shape',()=>BAND.bump(.35));wrap('right',()=>BAND.bump(.6));
['line','right','wrong','spiral','brush'].forEach(n=>{const o=BASE[n];if(typeof o!=='function')return;BASE[n]=function(){if(BAND.isChord()){if(n!=='line'&&n!=='brush')try{BAND.chordFx(n,{})}catch(e){}return}return o.apply(BASE,arguments)}}); // One chord: the line is silent, the other effects gentle, on the chord
if(PURE_MODE()){const keep=new Set(['unlock','chordIdx','setChord','setActive','band','muted']);for(const k of Object.keys(BASE))if(typeof BASE[k]==='function'&&!keep.has(k))BASE[k]=function(){};} // pure: the band only
const SND=Object.assign(BASE,{unlock:(u=>function(){try{u.apply(BASE,arguments)}catch(e){}try{BAND.start()}catch(e){}})(BASE.unlock),step:PURE_MODE()?function(){}:BAND.step,lobbyShake:PURE_MODE()?function(){}:BAND.lobbyShake,dot:i=>{try{BAND.dot(i)}catch(e){}},band:BAND});
window.SND=SND; // handy for trying sounds from the console
// Settings: two sliders under the Sound switch, Music (the band) and Effects. Added from here so the game's file stays untouched.
(()=>{if(qs.has('screen'))return;let tries=0;const add=()=>{const st=document.getElementById('sndT'),lab=st&&st.closest('label');if(!lab){if(tries++<60)setTimeout(add,500);return}if(document.getElementById('volM'))return;
 const row=(id,name,key)=>{const l=document.createElement('label');l.style.cssText='display:flex;flex-direction:column;gap:4px;font-size:15px;font-weight:700';l.className='mine';
  l.innerHTML=name+' <span style="font-weight:500;font-size:13px;opacity:.7"></span><input type="range" id="'+id+'" min="0" max="100" step="5" style="width:100%">';
  const r=l.querySelector('input'),sp=l.querySelector('span'),show=()=>{sp.textContent=r.value+'%'};r.value=Math.round(VOL[key]*100);show();
  ['input','change'].forEach(ev=>r.addEventListener(ev,e=>{e.stopPropagation();VOL.set(key,r.value/100);show()})); // not one of the leader's shared settings: it stays on this phone
  return l};
 const m=row('volM','Music volume','music'),f=row('volF','Effects volume','fx');lab.insertAdjacentElement('afterend',m);m.insertAdjacentElement('afterend',f)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add()})();
['pointerdown','touchstart','keydown'].forEach(ev=>addEventListener(ev,()=>{try{SND.unlock()}catch(e){}},{capture:true,once:true,passive:true}));
// ---------- the welcome gate (phones only) ----------
// A small card over the cover, before anything else: it takes the first touch, so that touch starts the sound and asks for the motion
// sensors (iPhone needs a tap for both) without moving the cover on to the tutorial. Sound is on by default; the switch turns it off.
// Not on the big screen, inside /ui or /sim, or with ?nogate.
(()=>{const inFrame=(()=>{try{return window.top!==window}catch(e){return true}})();
 let again=false;try{again=sessionStorage.getItem('line-again')==='1'}catch(_){}if(again)return; /* Draw again: straight back into the circle, no card */
 if(qs.has('screen') /* back on by default (Sofi, 4 Dec 12:05): the card asks for sound and motion first, so the welcome screen has music */||qs.has('nogate')||qs.has('embed')||window.__trySound||inFrame)return; /* off since 4 Dec 09:40: the welcome screen's own tap starts the sound and asks for motion (iPhone shows its own box); ?gate brings the card back */
 function show(){if(document.getElementById('sgate'))return;let soundOn=true;
  const st=document.createElement('style');st.textContent=`#sgate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(20,18,16,.42);font-family:'Fira Sans Condensed',system-ui,sans-serif;color:#141210;transition:opacity .35s;-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px)}
#sgate.out{opacity:0;pointer-events:none}
#sgate{bottom:auto;height:var(--vvh,100%);left:0;right:0;margin:0 auto} /* centred in the part of the screen you see (the game sets --vvh) */
#sgate .c{display:flex;flex-direction:column;align-items:center;gap:9px;width:min(64vw,240px);padding:14px 14px 13px;text-align:center;background:#f7f1e4;border-radius:24px;border:1.5px solid #141210;box-shadow:0 18px 50px rgba(0,0,0,.25);animation:sgIn .35s cubic-bezier(.2,.9,.3,1.2)}
@keyframes sgIn{from{transform:translateY(14px) scale(.96);opacity:0}to{transform:none;opacity:1}}
#sgate h2{margin:2px 0 0;font-size:18px;font-weight:800;letter-spacing:-.01em}#sgate p{margin:0;font-size:12.5px;line-height:1.35;opacity:.7}
#sgate .row{display:flex;align-items:center;justify-content:space-between;align-self:stretch;gap:10px;padding:2px 2px 10px;border-bottom:1px solid rgba(20,18,16,.14);font-size:15px;font-weight:700;cursor:pointer;user-select:none;-webkit-user-select:none}
#sgate .row .l{display:flex;align-items:center;gap:10px}
#sgate .sec{display:flex;flex-direction:column;gap:12px;align-self:stretch}#sgate .hd{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;padding:0 2px}
#sgate .sw{width:44px;height:26px;border-radius:999px;border:1.5px solid #141210;background:#fff8ec;position:relative;transition:background .2s;flex:none;box-sizing:border-box}#sgate .sw i{position:absolute;top:2.5px;left:3px;width:18px;height:18px;border-radius:50%;background:#141210;transition:transform .2s}
#sgate .on .sw{background:#f3c21f}#sgate .on .sw i{transform:translateX(17px)}
#sgate button{font:600 16px 'Fira Sans Condensed',system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:8px;align-self:stretch;min-height:40px;padding:0 26px;border-radius:999px;border:1.5px solid #141210;background:#fff8ec;color:#141210;cursor:pointer} /* the same shape as the game's name field */
#sgate button:active{transform:scale(.97)}
#sgate .why{text-align:left;padding:0 2px}
#sgate .ph{flex:none;width:52px;height:52px;overflow:visible}#sgate .ph.sm{width:36px;height:36px;margin:-6px -4px -6px -6px}#sgate .ph.sm rect{stroke-width:3.6}#sgate .ph.sm .sk{stroke-width:3}
#sgate .ph g{transform-box:fill-box;transform-origin:50% 60%;animation:sgMove 3.2s ease-in-out infinite}
@keyframes sgMove{0%,100%{transform:rotate(-16deg)}22%{transform:rotate(16deg)}44%{transform:rotate(-16deg)}52%{transform:rotate(0)}56%{transform:rotate(-12deg)}60%{transform:rotate(12deg)}64%{transform:rotate(-12deg)}68%{transform:rotate(12deg)}72%{transform:rotate(-10deg)}76%{transform:rotate(0)}88%{transform:rotate(-16deg)}}
#sgate .ph .sk{opacity:0;animation:sgSk 3.2s linear infinite}@keyframes sgSk{0%,50%,78%,100%{opacity:0}54%,74%{opacity:1}}`;
  document.head.appendChild(st);
  const g=document.createElement('div');g.id='sgate';g.setAttribute('role','dialog');g.setAttribute('aria-label','Take my permission?');
  g.innerHTML=`<div class="c"><h2>Take my permission?</h2><div class="row on" role="switch" aria-checked="true" tabindex="0"><span class="l"><svg width="24" height="24" viewBox="0 0 30 30" aria-hidden="true"><path d="M5 11h5l7-6v20l-7-6H5z" fill="#141210"/><path d="M21 10q4 5 0 10M24 7q7 8 0 16" fill="none" stroke="#141210" stroke-width="2.4" stroke-linecap="round"/></svg>Sound</span><span class="sw"><i></i></span></div><div class="sec"><div class="hd"><svg class="ph sm" viewBox="0 0 52 52" aria-hidden="true"><path class="sk" d="M7 18l-4-2M6 26H2M7 34l-4 2M45 18l4-2M46 26h4M45 34l4 2" stroke="#141210" stroke-width="2.2" stroke-linecap="round" fill="none"/><g><rect x="16" y="8" width="20" height="36" rx="4.5" fill="#f7f1e4" stroke="#141210" stroke-width="2.6"/><circle cx="26" cy="27" r="4" fill="#d0281c"/></g></svg>Motion and orientation</div><div class="why"><p>To play, you tilt and shake your phone, so the line needs to feel its motion.</p></div><button type="button"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>I agree</button></div></div>`;
  const row=g.querySelector('.row'),flip=e=>{e.stopPropagation();soundOn=!soundOn;row.classList.toggle('on',soundOn);row.setAttribute('aria-checked',soundOn);try{window.__setMute&&window.__setMute(!soundOn)}catch(_){}};
  row.addEventListener('click',flip);row.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip(e)}});
  ['pointerdown','pointerup','touchstart','touchend','click'].forEach(ev=>g.addEventListener(ev,e=>e.stopPropagation())); // the cover underneath never sees these touches
  g.querySelector('button').addEventListener('click',async e=>{e.stopPropagation();
   try{const a=[];if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission)a.push(DeviceMotionEvent.requestPermission());if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)a.push(DeviceOrientationEvent.requestPermission());Promise.all(a.map(p=>p.catch(()=>0)))}catch(_){}
   try{window.__setMute&&window.__setMute(!soundOn)}catch(_){}try{SND.unlock()}catch(_){}try{window.__haptic&&window.__haptic(20)}catch(_){}
   g.classList.add('out');setTimeout(()=>g.remove(),500)});
  document.body.appendChild(g)}
 if(document.body)show();else addEventListener('DOMContentLoaded',show)})();
 // the first touch anywhere starts the music (browsers allow no sound before it)
})();
