/* Maths Quest: the arcade. Tokens are earned by finishing a set; each token buys one game.
   Games: Sum Storm, Times Invaders, Number Muncher, Word Storm. High scores are kept per child on this tablet. */

const ARCADE=[
 {id:'storm',name:'Sum Storm',blurb:'Sums fall from the sky. Type the answer to blast them before they land.',ctl:'pad'},
 {id:'invaders',name:'Times Invaders',blurb:'Aliens carry answers. Shoot the one that matches the question.',ctl:'aim'},
 {id:'muncher',name:'Number Muncher',blurb:'Munch every number that fits the rule. Dodge the ghosts!',ctl:'dpad'},
 {id:'words',name:'Word Storm',blurb:'Hear a word, spell it, blast it before it lands.',ctl:'kbd',listen:true}];
const arcById=id=>ARCADE.find(g=>g.id===id);
const AW=360,AH=540,GROUND=462;

/* ---------- tokens ---------- */
const tokCap=()=>D.parent.tokenCap==null?3:D.parent.tokenCap;
const engX2=()=>!!(KIDS[D.current]||{}).engX2;
function earnToken(n){n=n||1;laneSetDone();const d=today();if(P.tokDay!==d){P.tokDay=d;P.tokToday=0}if(P.tokToday>=tokCap())return 0;P.tokToday++;P.tokens=(P.tokens||0)+n;save();return n}
const tokLeftToday=()=>{if(P.tokDay!==today())return tokCap();return Math.max(0,tokCap()-P.tokToday)};
const tokenLine=got=>laneLine()+(got?`<div class="fb good arcfb"><b>+${got} arcade token${got>1?'s':''}!${got>1?' Double for English!':''}</b>You have ${P.tokens} token${P.tokens===1?'':'s'}.<button class="big arcbtn" data-act="go:arcade">Play the arcade</button></div>`:'');
const TOKSVG='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#F2C230" stroke="#A7841C" stroke-width="1.5"/><text x="10" y="14" text-anchor="middle" font-size="10" font-weight="700" fill="#5A4208">A</text></svg>';

/* ---------- high scores (top 10 per game, per child, on this tablet) ---------- */
const hsList=id=>(P.hs&&P.hs[id])||[];
const hsBest=id=>{const l=hsList(id);return l.length?l[0].s:0};
const hsQualifies=(id,s)=>s>0&&(hsList(id).length<10||s>hsList(id)[9].s);
function hsAdd(id,name,s){P.hs=P.hs||{};const l=hsList(id).slice();const e={n:name,s,d:today()};l.push(e);l.sort((a,b)=>b.s-a.s);P.hs[id]=l.slice(0,10);save();return P.hs[id].indexOf(e)}

/* ---------- sound effects (tiny synth, no files) ---------- */
let ACX=null;
function sfx(type){if(!AR||AR.mute)return;try{ACX=ACX||new (window.AudioContext||window.webkitAudioContext)();if(ACX.state==='suspended')ACX.resume();
 const S={laser:['square',900,240,.13,.05],boom:['sawtooth',180,40,.3,.08],good:['triangle',520,1040,.16,.07],bad:['square',220,90,.28,.06],munch:['triangle',300,700,.09,.07],wave:['triangle',440,880,.4,.06],over:['sawtooth',420,60,.9,.08],step:['square',110,90,.05,.025]}[type];if(!S)return;
 const o=ACX.createOscillator(),g=ACX.createGain(),t=ACX.currentTime;o.type=S[0];o.frequency.setValueAtTime(S[1],t);o.frequency.exponentialRampToValueAtTime(S[2],t+S[3]);
 g.gain.setValueAtTime(S[4],t);g.gain.exponentialRampToValueAtTime(.0008,t+S[3]);o.connect(g);g.connect(ACX.destination);o.start(t);o.stop(t+S[3]+.03)}catch(e){}}

/* ---------- question sources ---------- */
function factPick(){const F=liveFacts(P),w=F.map(k=>{const b=boxOf(P,k);return b<0?3:b<2?4:b<3?2:1});let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<F.length;i++){r-=w[i];if(r<=0)return F[i]}return F[0]}
function factQ(){const [t,n]=factPick().split('-').map(Number);return Math.random()<.5?{q:`${n} × ${t}`,ans:t*n,t,n}:{q:`${t} × ${n}`,ans:t*n,t,n}}
function mathQ(){if(Math.random()<.6)return factQ();const st=stat('addsub'),lv=Math.min(4,Math.max(1,st.placed?st.level:(youngKid()?1:2)));
 for(let k=0;k<8;k++){const g=topicById('addsub').steps[lv-1].g();if(typeof g.ans==='number'&&g.prompt.length<=11&&!g.prompt.includes('?'))return{q:g.prompt,ans:g.ans}}return factQ()}
const slow=()=>youngKid()?.78:1;

/* ---------- arcade state & loop ---------- */
let AR=null,arcRaf=0,arcLast=0;
function startArcade(id){if((P.tokens||0)<1){toast('Finish a set of questions to earn a token.');return}
 if(arcById(id).listen&&!canSpeak){toast('This tablet can’t read words aloud, so Word Storm won’t work here.');return}
 if(arcById(id).listen)return needVolume('arcgo:'+id);beginArcade(id)}
function beginArcade(id){P.tokens--;P.arcadePlays=(P.arcadePlays||0)+1;save();
 AR={id,score:0,lives:3,wave:1,t:0,input:'',streak:0,parts:[],lasers:[],msg:null,over:false,paused:false,mute:!!P.calm,stars:Array.from({length:40},()=>[Math.random()*AW,Math.random()*GROUND,Math.random()*1.6+.4])};
 ({storm:stormInit,invaders:invInit,muncher:munInit,words:wordInit})[id]();go('play');arcStart()}
function arcStart(){cancelAnimationFrame(arcRaf);arcLast=performance.now();const me=AR;
 const loop=now=>{if(view!=='play'||AR!==me)return;const dt=Math.min(.05,(now-arcLast)/1000);arcLast=now;if(!AR.paused&&!AR.over){AR.t+=dt;arcUpdate(dt)}arcDraw();arcRaf=requestAnimationFrame(loop)};arcRaf=requestAnimationFrame(loop)}
function arcUpdate(dt){({storm:stormUpdate,invaders:invUpdate,muncher:munUpdate,words:wordUpdate})[AR.id](dt);
 AR.parts=AR.parts.filter(p=>(p.l-=dt)>0);AR.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt});
 AR.lasers=AR.lasers.filter(l=>(l.l-=dt)>0);if(AR.msg&&(AR.msg.l-=dt)<=0)AR.msg=null}
function boom(x,y,col,n){for(let i=0;i<(n||18);i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*140;AR.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,l:.6+Math.random()*.4,c:col})}}
function flash(text,col,l){AR.msg={text,col:col||'#fff',l:l||1.6}}
function arcLog(q,given,ans,ok){logAns({mode:'arcade',topic:'Arcade: '+arcById(AR.id).name,step:'Wave '+AR.wave,q,given,ans,res:ok?'right':'wrong',ms:0,tag:''})}
function loseLife(){AR.lives--;sfx('bad');if(AR.lives<=0)arcGameOver()}
function arcGameOver(){if(AR.over)return;AR.over=true;sfx('over');save();setTimeout(()=>{if(view!=='play')return;AR.final=AR.score;AR.isHigh=hsQualifies(AR.id,AR.score);AR.ini=AR.ini||[(P.name[0]||'A').toUpperCase(),(P.name[1]||'A').toUpperCase(),(P.name[2]||'A').toUpperCase()];go(AR.isHigh?'initials':'over')},1400)}

/* ---------- drawing helpers ---------- */
let CTX=null;
const PIX='"Press Start 2P", ui-monospace, monospace';
function arcCanvas(){const c=document.getElementById('gcan');if(!c)return null;const dpr=Math.min(2,window.devicePixelRatio||1);if(c.width!==AW*dpr){c.width=AW*dpr;c.height=AH*dpr}const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);return x}
function txt(s,x,y,size,col,align){const c=CTX;c.font=`${size}px ${PIX}`;c.fillStyle=col;c.textAlign=align||'center';c.textBaseline='middle';c.fillText(s,x,y)}
function bg(){const c=CTX,m=P.theme==='magic',g=c.createLinearGradient(0,0,0,AH);g.addColorStop(0,m?'#0B0626':'#04101F');g.addColorStop(1,m?'#2A1660':'#0B2A3F');c.fillStyle=g;c.fillRect(0,0,AW,AH);
 AR.stars.forEach(([x,y,r],i)=>{c.globalAlpha=.4+.6*Math.abs(Math.sin(AR.t*1.5+i));c.fillStyle='#fff';c.fillRect(x,y,r,r)});c.globalAlpha=1}
function hud(){const c=CTX;c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,0,AW,34);txt(String(AR.score).padStart(6,'0'),10,18,13,'#F7E26B','left');txt('WAVE '+AR.wave,AW/2,18,10,'#9EF0FF');
 for(let i=0;i<3;i++){c.fillStyle=i<AR.lives?'#FF4D6D':'rgba(255,255,255,.18)';const x=AW-20-i*20,y=12;c.beginPath();c.moveTo(x,y+4);c.bezierCurveTo(x,y,x-7,y,x-7,y+4);c.bezierCurveTo(x-7,y+8,x,y+11,x,y+14);c.bezierCurveTo(x,y+11,x+7,y+8,x+7,y+4);c.bezierCurveTo(x+7,y,x,y,x,y+4);c.fill()}
 if(hsBest(AR.id)&&AR.score>hsBest(AR.id))txt('NEW BEST!',AW/2,46,9,'#FF9F1C');
 AR.parts.forEach(p=>{c.globalAlpha=Math.min(1,p.l*2);c.fillStyle=p.c;c.fillRect(p.x,p.y,3,3)});c.globalAlpha=1;
 AR.lasers.forEach(l=>{c.strokeStyle=l.c;c.lineWidth=3;c.globalAlpha=Math.min(1,l.l*5);c.beginPath();c.moveTo(l.x1,l.y1);c.lineTo(l.x2,l.y2);c.stroke();c.globalAlpha=1});
 if(AR.msg){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(20,AH/2-34,AW-40,56);txt(AR.msg.text,AW/2,AH/2-6,AR.msg.text.length>22?9:12,AR.msg.col)}
 if(AR.paused&&!AR.over){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,0,AW,AH);txt('PAUSED',AW/2,AH/2,20,'#fff')}
 if(AR.over){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,AW,AH);txt('GAME OVER',AW/2,AH/2-10,24,'#FF4D6D');txt('SCORE '+AR.score,AW/2,AH/2+26,12,'#F7E26B')}}
function inputBar(label){const c=CTX;c.fillStyle='rgba(0,0,0,.55)';c.fillRect(70,AH-52,AW-140,36);c.strokeStyle='#9EF0FF';c.lineWidth=2;c.strokeRect(70,AH-52,AW-140,36);
 txt(AR.input||label||'',AW/2,AH-33,AR.input?16:9,AR.input?'#fff':'#7FA7B5')}
function arcDraw(){CTX=arcCanvas();if(!CTX)return;bg();({storm:stormDraw,invaders:invDraw,muncher:munDraw,words:wordDraw})[AR.id]();hud()}

/* ========== 1. SUM STORM (Asteroids / Missile Command) ========== */
const TOWX=[60,180,300];
function stormInit(){Object.assign(AR,{mets:[],spawnT:1,cleared:0,towers:[1,1,1]})}
function stormSpeed(){return (24+AR.wave*4)*slow()}
function stormUpdate(dt){AR.spawnT-=dt;const maxM=Math.min(youngKid()?3:4,1+Math.ceil(AR.wave/2));
 if(AR.spawnT<=0&&AR.mets.length<maxM){const q=mathQ();let x;let k=0;do{x=55+Math.random()*(AW-110);k++}while(AR.mets.some(m=>Math.abs(m.x-x)<90&&m.y<120)&&k<12);
  AR.mets.push(Object.assign(q,{x,y:50,vy:stormSpeed()*(.85+Math.random()*.3),rot:Math.random()*6}));AR.spawnT=Math.max(1.4,4.4-AR.wave*.35)}
 AR.mets.forEach(m=>{m.y+=m.vy*dt;m.rot+=dt});
 const landed=AR.mets.filter(m=>m.y>=GROUND-12);AR.mets=AR.mets.filter(m=>m.y<GROUND-12);
 landed.forEach(m=>{boom(m.x,GROUND-8,'#FF7A00',26);sfx('boom');flash(`${m.q} = ${m.ans}`,'#FFD166',2);arcLog(m.q,'(missed)',String(m.ans),false);AR.streak=0;
  let best=-1,bd=1e9;AR.towers.forEach((t,i)=>{if(t&&Math.abs(TOWX[i]-m.x)<bd){bd=Math.abs(TOWX[i]-m.x);best=i}});if(best>=0)AR.towers[best]=0;AR.lives=AR.towers.filter(Boolean).length;if(AR.lives<=0)arcGameOver()})}
function stormKey(d){if(AR.over||AR.paused)return;if(d==='⌫'){AR.input=AR.input.slice(0,-1);return}if(d==='C'){AR.input='';return}if(AR.input.length>=5)return;AR.input+=d;
 const hit=AR.mets.filter(m=>String(m.ans)===AR.input).sort((a,b)=>b.y-a.y)[0];
 if(hit){const ti=TOWX.map((x,i)=>[Math.abs(x-hit.x),i]).filter(([,i])=>AR.towers[i]).sort((a,b)=>a[0]-b[0])[0];const tx=ti?TOWX[ti[1]]:AW/2;
  AR.lasers.push({x1:tx,y1:GROUND-46,x2:hit.x,y2:hit.y,l:.25,c:P.theme==='magic'?'#B79CFF':'#7CFFB2'});sfx('laser');setTimeout(()=>sfx('boom'),80);boom(hit.x,hit.y,'#FFD166');
  AR.mets=AR.mets.filter(m=>m!==hit);AR.streak++;AR.score+=10*AR.wave+(AR.streak>=3?5*AR.streak:0);AR.cleared++;AR.input='';arcLog(hit.q,String(hit.ans),String(hit.ans),true);
  if(AR.cleared%8===0){AR.wave++;sfx('wave');flash('WAVE '+AR.wave+'!','#9EF0FF',1.4);AR.score+=50}return}
 if(!AR.mets.some(m=>String(m.ans).startsWith(AR.input))){sfx('bad');AR.streak=0;AR.input='';const m=AR.mets.slice().sort((a,b)=>b.y-a.y)[0];if(m)arcLog(m.q,'(wrong key)',String(m.ans),false)}}
function stormDraw(){const c=CTX,m=P.theme==='magic';
 c.fillStyle=m?'#1A1240':'#1D6B33';c.fillRect(0,GROUND,AW,AH-GROUND);if(!m){c.fillStyle='#22803C';for(let x=0;x<AW;x+=40)c.fillRect(x,GROUND,20,AH-GROUND)}
 TOWX.forEach((x,i)=>{const up=AR.towers[i];c.globalAlpha=up?1:.35;
  if(m){c.fillStyle='#3B2C7A';c.fillRect(x-16,GROUND-40,32,40);c.beginPath();c.moveTo(x-20,GROUND-38);c.lineTo(x,GROUND-66);c.lineTo(x+20,GROUND-38);c.fillStyle='#7B4FE0';c.fill();c.fillStyle=up?'#F7C948':'#555';c.fillRect(x-4,GROUND-30,8,12)}
  else{c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(x-22,GROUND-34,44,34);c.fillStyle=up?P.colour:'#555';c.fillRect(x-8,GROUND-50,16,16);c.fillStyle='#fff';c.fillRect(x-2,GROUND-58,4,10)}
  c.globalAlpha=1});
 AR.mets.forEach(mt=>{const r=Math.max(26,mt.q.length*6.2);c.save();c.translate(mt.x,mt.y);
  if(m){c.fillStyle='rgba(183,156,255,.28)';c.beginPath();c.moveTo(-r*.55,-8);c.lineTo(r*.55,-8);c.lineTo(0,-r-46);c.closePath();c.fill();c.fillStyle='#5B4A8C';c.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2+mt.rot*.3,rr=r*(i%2?.9:1);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.62)}c.closePath();c.fill();c.strokeStyle='#B79CFF';c.lineWidth=2;c.stroke()}
  else{c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-4,-r-30,8,30);c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,r,r*.62,0,0,Math.PI*2);c.fill();c.strokeStyle='#222';c.lineWidth=2;c.stroke()}
  c.restore();txt(mt.q,mt.x,mt.y+1,11,m?'#fff':'#111')});
 inputBar('TYPE THE ANSWER')}

/* ========== 2. TIMES INVADERS (Space Invaders) ========== */
const INV_BMP=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'];
function invInit(){Object.assign(AR,{cx:AW/2,tx:AW/2,bullet:null,fireQueued:false});invWave()}
function invWave(){const rows=youngKid()&&AR.wave<3?2:3,cols=5,seen=new Set(),al=[];let k=0;
 while(al.length<rows*cols&&k<400){k++;const f=factQ();if(seen.has(f.ans))continue;seen.add(f.ans);al.push(f)}
 AR.aliens=al.map((f,i)=>Object.assign(f,{c:i%cols,r:Math.floor(i/cols),alive:true,hit:0}));AR.ox=20;AR.oy=70;AR.dir=1;AR.stepT=0;invTarget()}
function invTarget(){const alive=AR.aliens.filter(a=>a.alive);if(!alive.length){AR.score+=100*AR.wave;AR.wave++;sfx('wave');flash('WAVE '+AR.wave+'!','#9EF0FF',1.4);return invWave()}const front=alive.filter(a=>!alive.some(b=>b.c===a.c&&b.r>a.r));AR.target=pick(front)}
const invRect=a=>({x:AR.ox+a.c*64,y:AR.oy+a.r*52,w:56,h:46});
function invUpdate(dt){const step=Math.max(.35,(1.15-AR.wave*.08))/slow();AR.stepT+=dt;
 if(AR.stepT>=step){AR.stepT=0;AR.ox+=10*AR.dir;sfx('step');const w=5*64-8;if(AR.ox+w>AW-6||AR.ox<6){AR.dir*=-1;AR.ox+=10*AR.dir;AR.oy+=12}}
 const dx=AR.tx-AR.cx;AR.cx+=Math.sign(dx)*Math.min(Math.abs(dx),340*dt);if(AR.fireQueued&&Math.abs(AR.tx-AR.cx)<2){AR.fireQueued=false;invFire()}
 if(AR.bullet){AR.bullet.y-=480*dt;const b=AR.bullet;const hit=AR.aliens.find(a=>{if(!a.alive)return false;const r=invRect(a);return b.x>r.x&&b.x<r.x+r.w&&b.y>r.y&&b.y<r.y+r.h});
  if(hit){AR.bullet=null;if(hit===AR.target){hit.alive=false;const r=invRect(hit);boom(r.x+28,r.y+20,'#7CFFB2');sfx('boom');AR.streak++;AR.score+=20*AR.wave+(AR.streak>=3?5*AR.streak:0);arcLog(hit.q,String(hit.ans),String(hit.ans),true);invTarget()}
   else{hit.hit=.5;sfx('bad');AR.streak=0;AR.oy+=12;flash(`${hit.ans} isn’t ${AR.target.q}`,'#FF8FA3',1.2);arcLog(AR.target.q,String(hit.ans),String(AR.target.ans),false)}}
  else if(b.y<40)AR.bullet=null}
 AR.aliens.forEach(a=>{if(a.hit>0)a.hit-=dt});
 const bottom=Math.max(...AR.aliens.filter(a=>a.alive).map(a=>invRect(a).y+46));if(bottom>=GROUND-40){flash(`${AR.target.q} = ${AR.target.ans}`,'#FFD166',1.8);AR.oy=70;loseLife()}}
function invFire(){if(AR.bullet||AR.over||AR.paused)return;AR.bullet={x:AR.cx,y:GROUND-30};sfx('laser')}
function invAim(x){AR.tx=Math.max(20,Math.min(AW-20,x));AR.fireQueued=true}
function invDraw(){const c=CTX;
 AR.aliens.forEach(a=>{if(!a.alive)return;const r=invRect(a),sz=3,col=a.hit>0?'#FF4D6D':(P.theme==='magic'?'#B79CFF':'#9EF0FF');c.fillStyle=col;
  INV_BMP.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1'){const fr=Math.floor(AR.t*2)%2;c.fillRect(r.x+11+x*sz,r.y+(y===7&&fr?-1:0)+y*sz,sz,sz)}}));
  txt(String(a.ans),r.x+28,r.y+36,11,'#fff')});
 c.fillStyle='#2BD96B';c.fillRect(0,GROUND,AW,2);
 const x=AR.cx;c.fillStyle=P.theme==='magic'?'#F7C948':P.colour==='#26262B'?'#ddd':'#fff';c.fillRect(x-16,GROUND-16,32,12);c.fillRect(x-4,GROUND-26,8,12);
 if(AR.bullet){c.fillStyle='#FFE45C';c.fillRect(AR.bullet.x-2,AR.bullet.y-8,4,12)}
 c.fillStyle='rgba(0,0,0,.55)';c.fillRect(70,AH-58,AW-140,44);c.strokeStyle='#F7E26B';c.lineWidth=2;c.strokeRect(70,AH-58,AW-140,44);txt(AR.target?AR.target.q+' = ?':'',AW/2,AH-36,16,'#F7E26B')}

/* ========== 3. NUMBER MUNCHER (Pac-Man / Number Munchers) ========== */
const MC=5,MR=6,MW=68,MH=62,MX=10,MY=66;
function munRule(){const lv=AR.wave,L=youngKid();const tables=SETS.slice(0,P.sets).flat().filter(t=>t!==10||L);
 const r=Math.random();
 if(L&&lv===1)return mkMult(pick([2,5,10]));
 if(r<.5)return mkMult(pick(tables.filter(t=>t>1)));
 if(r<.8){const N=L?pick([10,20]):pick([20,50,100]);return{desc:`make ${N}`,title:`SUMS THAT MAKE ${N}`,gen:ok=>{let a,b;if(ok){a=ri(1,N-1);b=N-a}else{let s;do{s=N+pick([-3,-2,-1,1,2,3])}while(s<2);a=ri(1,s-1);b=s-a}return{label:`${a}+${b}`,ok}}}}
 if(L)return{desc:'even',title:'EVEN NUMBERS',gen:ok=>{const n=ok?2*ri(1,25):2*ri(0,24)+1;return{label:String(n),ok}}};
 const N=pick([12,18,24,36]),F=[];for(let i=1;i<=N;i++)if(N%i===0)F.push(i);
 return{desc:`a factor of ${N}`,title:`FACTORS OF ${N}`,gen:ok=>{let n;if(ok)n=pick(F);else do{n=ri(2,N+6)}while(N%n===0);return{label:String(n),ok}}}}
function mkMult(n){return{desc:`a multiple of ${n}`,title:`MULTIPLES OF ${n}`,gen:ok=>{let v;if(ok)v=n*ri(1,12);else do{v=ri(2,n*12)}while(v%n===0);return{label:String(v),ok}}}}
function munInit(){munLevel()}
function munLevel(){AR.rule=munRule();const n=MC*MR,okN=Math.round(n*.4),flags=shuffle(Array.from({length:n},(_,i)=>i<okN));
 AR.cells=flags.map(ok=>AR.rule.gen(ok)).map(c=>Object.assign(c,{done:false}));AR.px=2;AR.py=5;AR.inv=1.5;
 const ng=Math.min(youngKid()?2:3,1+Math.floor((AR.wave+1)/2));AR.ghosts=Array.from({length:ng},(_,i)=>({x:i%2?MC-1:0,y:0,t:-(2+i*1.5)}));flash(AR.rule.title,'#9EF0FF',1.6)}
function munUpdate(dt){if(AR.inv>0)AR.inv-=dt;const step=Math.max(.45,1.2-AR.wave*.08)/slow();
 AR.ghosts.forEach(g=>{g.t+=dt;if(g.t>=step){g.t=0;const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[g.x+dx,g.y+dy]).filter(([x,y])=>x>=0&&y>=0&&x<MC&&y<MR);
  const chase=Math.random()<.6;let pickd=chase?opts.sort((a,b)=>(Math.abs(a[0]-AR.px)+Math.abs(a[1]-AR.py))-(Math.abs(b[0]-AR.px)+Math.abs(b[1]-AR.py)))[0]:pick(opts);[g.x,g.y]=pickd}
  if(g.t>=0&&g.x===AR.px&&g.y===AR.py&&AR.inv<=0){AR.inv=2;sfx('bad');flash('CAUGHT!','#FF4D6D',1);g.x=g.x<2?MC-1:0;g.y=0;g.t=-1.5;AR.px=2;AR.py=5;loseLife()}})}
function munMove(dx,dy){if(AR.over||AR.paused)return;AR.px=Math.max(0,Math.min(MC-1,AR.px+dx));AR.py=Math.max(0,Math.min(MR-1,AR.py+dy))}
function munMunch(){if(AR.over||AR.paused)return;const c=AR.cells[AR.py*MC+AR.px];if(c.done)return;
 if(c.ok){c.done=true;sfx('munch');AR.streak++;AR.score+=10*AR.wave+(AR.streak>=4?5:0);boom(MX+AR.px*MW+MW/2,MY+AR.py*MH+MH/2,'#F7E26B',10);arcLog(`Munch ${AR.rule.desc}`,c.label,'yes',true);
  if(AR.cells.every(x=>!x.ok||x.done)){AR.score+=50*AR.wave;AR.wave++;sfx('wave');setTimeout(()=>{if(AR&&!AR.over)munLevel()},600);flash('LEVEL CLEAR!','#7CFFB2',1)}}
 else{AR.streak=0;flash(`${c.label} isn’t ${AR.rule.desc}`,'#FF8FA3',1.6);arcLog(`Munch ${AR.rule.desc}`,c.label,'no',false);loseLife()}}
function munDraw(){const c=CTX;txt(AR.rule.title,AW/2,50,10,'#9EF0FF');
 AR.cells.forEach((cl,i)=>{const x=MX+(i%MC)*MW,y=MY+Math.floor(i/MC)*MH;c.strokeStyle=P.theme==='magic'?'#4B3A9A':'#1E5E8A';c.lineWidth=2;c.strokeRect(x+2,y+2,MW-4,MH-4);if(!cl.done)txt(cl.label,x+MW/2,y+MH/2,cl.label.length>4?10:13,'#fff')});
 const px=MX+AR.px*MW+MW/2,py=MY+AR.py*MH+MH/2,mo=.25+.2*Math.abs(Math.sin(AR.t*8));c.globalAlpha=AR.inv>0&&Math.floor(AR.t*10)%2?.4:1;
 c.fillStyle='#FFE45C';c.beginPath();c.moveTo(px,py);c.arc(px,py,20,mo,Math.PI*2-mo);c.closePath();c.fill();c.globalAlpha=1;
 AR.ghosts.forEach((g,i)=>{if(g.t<0&&Math.floor(AR.t*6)%2)return;const gx=MX+g.x*MW+MW/2,gy=MY+g.y*MH+MH/2;c.fillStyle=['#FF4D6D','#4DD2FF','#FF9F1C'][i%3];c.beginPath();c.arc(gx,gy-4,16,Math.PI,0);c.lineTo(gx+16,gy+14);for(let k=0;k<4;k++)c.lineTo(gx+16-(k+.5)*8,gy+(k%2?14:8));c.lineTo(gx-16,gy+14);c.closePath();c.fill();
  c.fillStyle='#fff';c.fillRect(gx-8,gy-8,6,7);c.fillRect(gx+2,gy-8,6,7);c.fillStyle='#113';c.fillRect(gx-6,gy-6,3,4);c.fillRect(gx+4,gy-6,3,4)});
 txt('Munch every number that is '+AR.rule.desc,AW/2,AH-30,7,'#B9C7D9')}

/* ========== 4. WORD STORM (spelling) ========== */
function wordInit(){Object.assign(AR,{mets:[],spawnT:.8,cleared:0,towers:[1,1,1]})}
function wordUpdate(dt){AR.spawnT-=dt;const maxM=AR.wave>=3&&!youngKid()?2:1;
 if(AR.spawnT<=0&&AR.mets.length<maxM){const w=pick(pickWords(6)).toLowerCase(),x=80+Math.random()*(AW-160);AR.mets.push({w,x,y:56,vy:(13+AR.wave*2.2)*slow()});AR.spawnT=AR.mets.length?6:1.2;say(`${w}. ${(wordInfo(w)||{sen:''}).sen} ${w}.`)}
 AR.mets.forEach(m=>m.y+=m.vy*dt);const landed=AR.mets.filter(m=>m.y>=GROUND-14);AR.mets=AR.mets.filter(m=>m.y<GROUND-14);
 landed.forEach(m=>{boom(m.x,GROUND-8,'#FF7A00',26);sfx('boom');flash(`It’s spelled: ${m.w}`,'#FFD166',2.2);arcLog(`Spell “${m.w}”`,AR.input||'(missed)',m.w,false);AR.streak=0;AR.input='';let k=AR.towers.indexOf(1);if(k>=0)AR.towers[k]=0;AR.lives=AR.towers.filter(Boolean).length;if(AR.lives<=0)arcGameOver()})}
function wordKey(ch){if(AR.over||AR.paused)return;if(ch==='back'){AR.input=AR.input.slice(0,-1);return}if(ch==='fire'){const m=AR.mets.find(x=>x.w===AR.input);if(m)return wordHit(m);if(AR.input){sfx('bad');AR.streak=0;const low=AR.mets.slice().sort((a,b)=>b.y-a.y)[0];if(low)arcLog(`Spell “${low.w}”`,AR.input,low.w,false);AR.input=''}return}
 if(AR.input.length<14)AR.input+=ch;const m=AR.mets.find(x=>x.w===AR.input);if(m)wordHit(m)}
function wordHit(m){AR.lasers.push({x1:AW/2,y1:GROUND-50,x2:m.x,y2:m.y,l:.25,c:'#7CFFB2'});sfx('laser');boom(m.x,m.y,'#9EF0FF');AR.mets=AR.mets.filter(x=>x!==m);AR.streak++;AR.score+=m.w.length*5*AR.wave+(AR.streak>=3?10:0);arcLog(`Spell “${m.w}”`,m.w,m.w,true);AR.input='';AR.cleared++;
 if(AR.cleared%5===0){AR.wave++;sfx('wave');flash('WAVE '+AR.wave+'!','#9EF0FF',1.4);AR.score+=50}AR.spawnT=Math.min(AR.spawnT,1)}
function wordDraw(){const c=CTX,m=P.theme==='magic';c.fillStyle=m?'#1A1240':'#1D6B33';c.fillRect(0,GROUND,AW,AH-GROUND);
 [90,180,270].forEach((x,i)=>{c.globalAlpha=AR.towers[i]?1:.3;c.fillStyle=m?'#3B2C7A':'#ddd';c.fillRect(x-14,GROUND-34,28,34);c.fillStyle=m?'#7B4FE0':P.colour;c.fillRect(x-18,GROUND-40,36,8);c.globalAlpha=1});
 AR.mets.forEach(mt=>{c.fillStyle=m?'rgba(183,156,255,.25)':'rgba(255,255,255,.2)';c.fillRect(mt.x-3,mt.y-50,6,36);c.fillStyle=m?'#5B4A8C':'#E9EEF5';c.beginPath();c.ellipse(mt.x,mt.y,Math.max(40,mt.w.length*9),22,0,0,Math.PI*2);c.fill();
  const hint=mt.w[0]+' '+'_ '.repeat(mt.w.length-1).trim();txt(hint,mt.x,mt.y+1,10,m?'#fff':'#111')});
 inputBar('LISTEN, THEN SPELL');txt('TAP HEAR IT AGAIN TO LISTEN',AW/2,AH-8,7,'#7FA7B5')}

/* ---------- screens ---------- */
function arcCabinet(g){const best=hsBest(g.id);return `<div class="cab"><div class="cabtop"><span class="cabname">${esc(g.name)}</span><span class="cabbest">BEST ${String(best).padStart(5,'0')}</span></div><p>${esc(g.blurb)}${g.listen?' 🔊':''}</p>
 <div class="row"><button class="arcplay" data-act="arc:${g.id}" ${(P.tokens||0)<1?'disabled':''}>PLAY · 1 TOKEN</button><button class="arcghost" data-act="hof:${g.id}">SCORES</button></div></div>`}
function vArcade(){const left=tokLeftToday();return `<div class="arcade-page"><div class="top">${back()}<div class="chips"><span class="chip tokchip">${TOKSVG} ${P.tokens||0} token${P.tokens===1?'':'s'}</span></div></div>
 <h1 class="arch1">ARCADE</h1><p class="arcsub">${(P.tokens||0)<1?`No tokens yet. Finish a set of questions to earn one${left?` (you can earn ${left} more today)`:''}.`:`Each game costs 1 token.${left?` You can earn ${left} more today.`:' That’s all the tokens for today!'}`}</p>
 <div class="cabs">${ARCADE.map(arcCabinet).join('')}</div><button class="arcghost wide" data-act="hof:all">HALL OF FAME</button></div>`}
function ctlHTML(){const g=arcById(AR.id);
 if(g.ctl==='pad')return `<div class="apad">${['1','2','3','4','5','6','7','8','9','⌫','0','C'].map(k=>`<button data-act="ak:${k}">${k}</button>`).join('')}</div>`;
 if(g.ctl==='aim')return `<div class="aaim"><button data-act="ainv:left" aria-label="Move left">◀</button><button data-act="ainv:fire" class="fire">FIRE</button><button data-act="ainv:right" aria-label="Move right">▶</button></div><p class="atip">Tip: tap an alien to aim and fire.</p>`;
 if(g.ctl==='dpad')return `<div class="adpad"><span></span><button data-act="amun:up" aria-label="Up">▲</button><span></span><button data-act="amun:left" aria-label="Left">◀</button><button data-act="amun:munch" class="fire">MUNCH</button><button data-act="amun:right" aria-label="Right">▶</button><span></span><button data-act="amun:down" aria-label="Down">▼</button><span></span></div>`;
 return `<button class="hear arch" data-act="aword:hear">${SPK}<span>Hear it again</span></button>${kbdHTML()}<button class="big" data-act="aword:fire">FIRE</button>`}
function vPlay(){return `<div class="arcade-page play"><div class="top"><button class="ghost" data-act="aquit">Quit</button><div class="row"><button class="ghost" data-act="amute">${AR.mute?'Sound off':'Sound on'}</button><button class="ghost" data-act="apause">${AR.paused?'Resume':'Pause'}</button></div></div>
 <canvas id="gcan" class="gcan" width="${AW}" height="${AH}" aria-label="${esc(arcById(AR.id).name)} game"></canvas>${ctlHTML()}</div>`}
function vInitials(){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';return `<div class="arcade-page"><h1 class="arch1 blink">NEW HIGH SCORE!</h1><p class="arcsub">${esc(arcById(AR.id).name)} · ${String(AR.final).padStart(6,'0')}</p>
 <p class="arcsub">Enter your initials</p><div class="ini">${AR.ini.map((ch,i)=>`<div class="inicol"><button data-act="ini:${i}:1" aria-label="Next letter">▲</button><span>${ch}</span><button data-act="ini:${i}:-1" aria-label="Previous letter">▼</button></div>`).join('')}</div>
 <button class="arcplay big2" data-act="inidone">SAVE</button></div>`}
function hofTable(id,hiIdx){const l=hsList(id);return `<table class="hof"><thead><tr><th>RANK</th><th>NAME</th><th class="n">SCORE</th></tr></thead><tbody>${Array.from({length:10},(_,i)=>{const e=l[i];return `<tr class="${i===hiIdx?'me':''}"><td>${['1ST','2ND','3RD'][i]||(i+1)+'TH'}</td><td>${e?esc(e.n):'---'}</td><td class="n">${e?String(e.s).padStart(6,'0'):'000000'}</td></tr>`}).join('')}</tbody></table>`}
let HOF='all';
function vHof(){const ids=HOF==='all'?ARCADE.map(g=>g.id):[HOF];return `<div class="arcade-page"><div class="top">${back('arcade','Arcade')}</div><h1 class="arch1">HALL OF FAME</h1><p class="arcsub">${esc(P.name)}’s top scores on this tablet</p>
 ${ids.map(id=>`<h2 class="hofh">${esc(arcById(id).name)}</h2>${hofTable(id,AR&&AR.savedIdx!=null&&AR.id===id?AR.savedIdx:-1)}`).join('')}</div>`}
function vOver(){const best=hsBest(AR.id);return `<div class="arcade-page"><h1 class="arch1">GAME OVER</h1><p class="arcsub">${esc(arcById(AR.id).name)}</p><div class="bigscore">${String(AR.final).padStart(6,'0')}</div>
 <p class="arcsub">${AR.isHigh?'':`Your best is ${String(best).padStart(6,'0')}. ${best-AR.final>0?`Only ${best-AR.final} to beat it!`:''}`}</p>
 ${AR.savedIdx!=null?hofTable(AR.id,AR.savedIdx):''}
 <div class="row" style="justify-content:center;margin-top:16px">${(P.tokens||0)>0?`<button class="arcplay" data-act="arc:${AR.id}">PLAY AGAIN · 1 TOKEN</button>`:''}<button class="arcghost" data-act="go:arcade">ARCADE</button><button class="arcghost" data-act="go:home">HOME</button></div></div>`}

/* ---------- input ---------- */
function arcadeAct(a,arg){
 if(a.startsWith('arc:')){startArcade(arg);return true}
 if(a.startsWith('hof:')){HOF=arg;go('hof');return true}
 if(a.startsWith('ak:')){if(AR)stormKey(arg);return true}
 if(a.startsWith('ainv:')){if(!AR)return true;if(arg==='fire')invFire();else{AR.tx=Math.max(20,Math.min(AW-20,AR.tx+(arg==='left'?-64:64)))}return true}
 if(a.startsWith('amun:')){if(!AR)return true;if(arg==='munch')munMunch();else munMove(...{up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[arg]);return true}
 if(a.startsWith('aword:')){if(!AR)return true;if(arg==='hear'){const m=AR.mets.slice().sort((x,y)=>y.y-x.y)[0];if(m)say(`${m.w}. ${(wordInfo(m.w)||{sen:''}).sen} ${m.w}.`)}else wordKey('fire');return true}
 if(a.startsWith('ini:')){const [,i,d]=a.split(':');const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';AR.ini[+i]=A[(A.indexOf(AR.ini[+i])+(+d)+26)%26];render();return true}
 if(a==='inidone'){AR.savedIdx=hsAdd(AR.id,AR.ini.join(''),AR.final);go('over');confetti();return true}
 if(a==='apause'){AR.paused=!AR.paused;render();arcStart();return true}
 if(a==='amute'){AR.mute=!AR.mute;render();arcStart();return true}
 if(a==='aquit'){if(AR&&!AR.over&&AR.score>0){AR.over=true;AR.final=AR.score;AR.isHigh=hsQualifies(AR.id,AR.score);AR.ini=[(P.name[0]||'A').toUpperCase(),(P.name[1]||'A').toUpperCase(),(P.name[2]||'A').toUpperCase()];return go(AR.isHigh?'initials':'over'),true}go('arcade');return true}
 return false}
function arcadeTypeLetter(ch){if(view==='play'&&AR&&AR.id==='words'){wordKey(ch==='back'?'back':ch);return true}return false}
function arcadeKey(e){if(view!=='play'||!AR)return false;const k=e.key;
 if(k===' '||k==='Escape'&&false){}
 if(AR.id==='storm'){if(/^\d$/.test(k))stormKey(k);else if(k==='Backspace'){e.preventDefault();stormKey('⌫')}}
 else if(AR.id==='invaders'){if(k==='ArrowLeft')AR.tx=Math.max(20,AR.tx-64);else if(k==='ArrowRight')AR.tx=Math.min(AW-20,AR.tx+64);else if(k===' '||k==='Enter'){e.preventDefault();invFire()}}
 else if(AR.id==='muncher'){const mv={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(mv){e.preventDefault();munMove(...mv)}else if(k===' '||k==='Enter'){e.preventDefault();munMunch()}}
 else if(AR.id==='words'){if(/^[a-zA-Z]$/.test(k))wordKey(k.toLowerCase());else if(k==='Backspace'){e.preventDefault();wordKey('back')}else if(k==='Enter')wordKey('fire')}
 if(k==='p'||k==='P'){AR.paused=!AR.paused}
 return true}
document.addEventListener('pointerdown',e=>{if(view!=='play'||!AR)return;const c=e.target.closest&&e.target.closest('#gcan');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*AW,y=(e.clientY-r.top)/r.height*AH;
 if(AR.id==='invaders')invAim(x);
 if(AR.id==='muncher'){const cx=Math.floor((x-MX)/MW),cy=Math.floor((y-MY)/MH);if(cx>=0&&cy>=0&&cx<MC&&cy<MR){const dx=cx-AR.px,dy=cy-AR.py;if(dx===0&&dy===0)munMunch();else if(Math.abs(dx)>=Math.abs(dy))munMove(Math.sign(dx),0);else munMove(0,Math.sign(dy))}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&AR&&view==='play'&&!AR.over){AR.paused=true;render();arcStart()}});
