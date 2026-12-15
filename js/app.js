/* Maths Quest: state, reporting, speech, screens and input (maths + English) */

/* ============ state ============ */
const KEY='mathsquest-v1';
/* children: Lucy and Mia (8, P4) share the younger settings; Tom (10, P5) the older. Mia only shows on a tablet set to her. */
const KIDS={lucy:{name:'Lucy',young:true},tom:{name:'Tom',young:false,engX2:true},mia:{name:'Mia',young:true,own:true}};
const KID_IDS=Object.keys(KIDS);
const youngKid=p=>{p=p||P;return !!(p&&KIDS[p.id]&&KIDS[p.id].young)};
const newProf=id=>{const L=KIDS[id].young;return{id,name:KIDS[id].name,theme:L?'magic':'football',colour:L?'#7B4FE0':'#7A1F3D',team:'Kelpie Rovers',tower:'Moon Tower',sets:L?1:2,ttMax:L?10:12,div:!L,calm:false,autoRead:false,
 pts:0,streak:0,lastDay:'',missions:0,sprints:0,warmups:0,topics:{},tt:{},mission:{},stickers:[],badges:[],log:[],focus:'',
 subject:'maths',sp:{},eStart:L?0:4,eSets:L?1:2,emission:{},eWarmups:0,eBadges:[],efocus:'',games:0,tokens:0,tokDay:'',tokToday:0,hs:{},arcadePlays:0,lane:{on:L,coins:0,earned:0,spent:0,bag:[],fr:{},gifts:0}}};
const defaults=()=>({v:1,profiles:Object.fromEntries(KID_IDS.map(id=>[id,newProf(id)])),current:'',parent:{pin:'',endpoint:'',lock:''},queue:[],sent:0,lastSent:0,sendErr:'',dev:Math.random().toString(36).slice(2,8)});
let D=defaults();
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw),d=defaults();D=Object.assign(d,o);D.parent=Object.assign(d.parent,o.parent||{});
 for(const id of KID_IDS)D.profiles[id]=Object.assign(newProf(id),(o.profiles||{})[id]||{})}}catch(e){}
let storageOK=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){storageOK=false}}
let P=null;
const stat=id=>P.topics[id]||(P.topics[id]={level:1,placed:false,att:0,first:0,run:0,miss:0,last:'',hist:[]});
const SUBJ={maths:{label:'Maths',topics:()=>TOPICS},english:{label:'English',topics:()=>ETOPICS}};
const subjOf=tid=>ETOPICS.some(t=>t.id===tid)?'english':'maths';
const tName=t=>subjOf(t.id)==='english'?'English: '+t.name:t.name;
function missionFor(s){const k=s==='english'?'emission':'mission';if(P[k].day!==today())P[k]={day:today(),tt:false,sp:false,cheered:false,topic:''};return P[k]}
const mission=()=>missionFor('maths');
function markActive(){const d=today();if(P.lastDay!==d){P.streak=P.lastDay===yday()?P.streak+1:1;P.lastDay=d}}

/* ============ remote reporting (Google Sheet via Apps Script) ============ */
const DEFAULT_ENDPOINT='https:\/\/script.google.com/macros/s/AKfycbyAfGDE5KuHNWCfheixUpJG06Zgpl8HpYTz-KJf-qtCmR3Z08cDln8EjzwXZse6Sw1v/exec';
const endpoint=()=>D.parent.endpoint||DEFAULT_ENDPOINT;
const GS=(typeof google==='object'&&google&&google.script&&google.script.run)?google.script.run:null;
let flushing=false,flushT=null;
function logAns(o){laneEarn(o);const row={id:D.dev+'-'+Date.now().toString(36)+ri(100,999),ts:new Date().toISOString(),child:P.name,mode:o.mode,topic:o.topic,step:o.step||'',question:o.q,given:o.given,answer:o.ans,result:o.res,secs:Math.round(o.ms/100)/10,pattern:o.tag?TAGS[o.tag]||o.tag:'',device:D.dev};
 P.log.push({ts:row.ts,mode:o.mode,topic:o.topic,step:o.step||'',q:o.q,given:o.given,ans:o.ans,res:o.res,ms:o.ms,tag:o.tag||''});if(P.log.length>800)P.log.splice(0,P.log.length-800);
 D.queue.push(row);if(D.queue.length>5000)D.queue.splice(0,D.queue.length-5000);save();clearTimeout(flushT);flushT=setTimeout(flush,2500)}
async function flush(){if(flushing||!D.queue.length||(!GS&&!endpoint()))return;if(/(^|\.)claude\.ai$|claudeusercontent|claude\.site/.test(location.hostname)&&!GS)return;if(navigator.onLine===false)return;flushing=true;const batch=D.queue.slice(0,100);
 try{if(GS)await new Promise((res,rej)=>GS.withSuccessHandler(res).withFailureHandler(rej).logRows(JSON.stringify(batch)));
  else await fetch(endpoint(),{method:'POST',mode:'no-cors',credentials:'omit',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({rows:batch})});
  const ids=new Set(batch.map(r=>r.id));D.queue=D.queue.filter(r=>!ids.has(r.id));D.sent+=batch.length;D.lastSent=Date.now();D.sendErr='';save();if(D.queue.length)setTimeout(flush,800)}
 catch(e){D.sendErr=String((e&&e.message)||e).slice(0,140);save()}finally{flushing=false;if(view==='parent')render()}}
window.addEventListener('online',()=>flush());setInterval(flush,60000);

/* ============ read it to me ============ */
const canSpeak='speechSynthesis' in window&&typeof SpeechSynthesisUtterance==='function';
const FW={2:['half','halves'],3:['third','thirds'],4:['quarter','quarters'],5:['fifth','fifths'],6:['sixth','sixths'],8:['eighth','eighths'],10:['tenth','tenths'],12:['twelfth','twelfths']};
function speakable(s){return s.replace(/\?\/(\d+)/g,(m,b)=>FW[b]?`how many ${FW[b][1]}`:`what over ${b}`).replace(/(\d+)\/(\d+)/g,(m,a,b)=>FW[b]?`${a} ${FW[b][+a===1?0:1]}`:`${a} over ${b}`)
 .replace(/£(\d+)\.(\d\d)/g,(m,a,b)=>`${a} pound${a==='1'?'':'s'}${+b?' '+(+b):''}`).replace(/£(\d+)/g,(m,a)=>`${a} pound${a==='1'?'':'s'}`).replace(/(\d)p\b/g,'$1 pence')
 .replace(/(\d)\s?cm²/g,'$1 square centimetres').replace(/(\d)\s?cm\b/g,'$1 centimetres').replace(/(\d)\s?ml\b/g,'$1 millilitres').replace(/(\d)\s?kg\b/g,'$1 kilograms')
 .replace(/×/g,' times ').replace(/÷/g,' divided by ').replace(/−/g,' take away ').replace(/\+/g,' plus ').replace(/=/g,' equals ').replace(/_{2,}/g,' blank ').replace(/(^|\s)\?(?=\s|$|\/)/g,'$1what').replace(/[’‘]/g,"'").replace(/[“”]/g,'')}
function say(text){if(!canSpeak)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(speakable(text));u.lang='en-GB';u.rate=youngKid()?.85:.95;const v=speechSynthesis.getVoices().find(v=>/en-GB/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>';

/* ============ app flow ============ */
let view='pick',SP=null,W=null,breakT=null,autoT=null,toastT=null,factSel=null,pinBuf='',pinMsg='',ptab='lucy',confirmReset='';
function applyTheme(){const th=view==='pick'||view==='pin'||view==='parent'?(view==='pick'?'pick':'parent'):P.theme;document.body.dataset.th=th;
 document.body.classList.toggle('lane',!!P&&LANE_VIEWS.includes(view)&&P.theme===document.body.dataset.th);document.body.classList.toggle('calm',!!(P&&P.calm&&th===P.theme));
 if(P&&th===P.theme){TV=TH[P.theme];document.body.style.setProperty('--acc',P.colour)}else document.body.style.removeProperty('--acc');
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=th==='magic'?'#1F1546':th==='football'?'#1D7A3B':'#F3F0E8'}
function setProfile(id){P=D.profiles[id];D.current=id;TV=TH[P.theme];save();go('home')}
function go(v){clearInterval(breakT);clearTimeout(autoT);if(canSpeak)try{speechSynthesis.cancel()}catch(e){}view=v;render();window.scrollTo(0,0)}
function toast(msg){let el=document.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=msg;clearTimeout(toastT);toastT=setTimeout(()=>el.remove(),3000)}
function confetti(){if(P&&P.calm)return;const box=document.getElementById('confetti'),cols=['#F7C948','#16865A','#3D6FD8','#E8604C','#9B59D0','#fff'];for(let i=0;i<54;i++){const c=document.createElement('i');c.style.left=Math.random()*100+'%';c.style.background=cols[i%cols.length];c.style.animationDelay=Math.random()*.5+'s';box.appendChild(c)}setTimeout(()=>box.innerHTML='',2500)}
function recommended(s){s=s||P.subject||'maths';const m=missionFor(s);if(m.topic&&topicById(m.topic))return topicById(m.topic);const L=SUBJ[s].topics(),f=s==='english'?P.efocus:P.focus;
 let t=f&&topicById(f);if(!t)t=L.find(x=>!stat(x.id).placed);
 if(!t)t=[...L].sort((a,b)=>{const A=stat(a.id),B=stat(b.id),ra=A.hist.length?A.hist.reduce((s,x)=>s+x,0)/A.hist.length:0,rb=B.hist.length?B.hist.reduce((s,x)=>s+x,0)/B.hist.length:0;return(A.last<B.last?-1:A.last>B.last?1:0)||ra-rb})[0];
 m.topic=t.id;save();return t}
function checkMission(s){const m=missionFor(s);if(m.tt&&m.sp&&!m.cheered){m.cheered=true;P.missions++;P.pts+=25;laneMission();const k=giveSticker(`Daily ${s==='english'?'English':'maths'} mission`);save();setTimeout(()=>{confetti();toast(`${SUBJ[s].label} mission complete! New ${TV.sticker}: ${STK[P.theme][k][0]}`)},350)}}

/* sprints and placement checks (both subjects) */
function startSprint(tid){const st=stat(tid);P.subject=subjOf(tid);SP={tid,check:!st.placed,i:0,n:5,results:[],pts:0,ups:[],last:''};
 if(SP.check){SP.cs={step:youngKid()?1:2,misses:0,best:0,start:youngKid()?1:2};SP.n=0}nextQ();go('sprint')}
function nextQ(){const t=topicById(SP.tid),lvl=SP.check?SP.cs.step:stat(SP.tid).level,step=t.steps[lvl-1];let q,k=0;do{q=step.g();k++}while(q.prompt===SP.last&&!q.visual&&k<6);
 Object.assign(SP,{q,lvl,tries:0,phase:'ans',input:'',note:'',wrongs:[],picked:null,ord:[],last:q.prompt,t0:Date.now()});if(P.autoRead)setTimeout(()=>say(fullSay(q)),250)}
function fullSay(q){if(q.say)return q.say;let s=q.prompt+(q.sub?'. '+q.sub:'');if(q.type==='tap')s+='. The sentence is: '+q.words.join(' ');if(q.type==='mc'&&subjOf(SP.tid)==='english')s+='. Is it: '+q.options.join('? or ')+'?';return s}
function checkAns(q,raw){const s=String(raw).trim();if(!s)return'empty';if(q.type==='mc')return s===q.ans?'right':'wrong';
 if(q.type==='tap')return[].concat(q.ans).includes(+s)?'right':'wrong';
 if(q.type==='order')return s===q.ans?'right':'wrong';
 if(q.type==='text')return[].concat(q.ans).some(a=>sameWord(a,s))?'right':'wrong';
 if(q.type==='frac'){const m=s.match(/^(\d+)\/(\d+)$/);if(!m||+m[2]===0)return'wrong';const [an,ad]=q.ans.split('/').map(Number);return +m[1]*ad===an*+m[2]?'right':'wrong'}
 const v=parseFloat(s);if(isNaN(v)||!/^\d*\.?\d+$/.test(s))return'wrong';return Math.abs(v-q.ans)<1e-6?'right':'wrong'}
const tagOf=(q,g)=>(q.tags&&q.tags[g])||(q.diag&&q.diag(g))||'';
function ansText(q){if(q.type==='num')return(q.prefix||'')+(q.prefix==='£'?(+q.ans).toFixed(2):num(q.ans))+(q.suffix||'');if(q.type==='tap')return[].concat(q.ans).map(i=>q.words[i]).join(' or ');return String(q.ans)}
const givenText=(q,v)=>q.type==='tap'?(q.words[+v]||v):v;
function submit(val){const q=SP.q,r=checkAns(q,val);if(r==='empty')return;SP.tries++;const t=topicById(SP.tid),ms=Date.now()-SP.t0,gt=givenText(q,val),qtxt=q.type==='tap'?q.prompt+' '+q.words.join(' '):q.prompt;
 if(SP.check){const ok=r==='right';SP.phase=ok?'right':'reveal';if(!ok)SP.wrongs.push(val);P.pts+=ok?5:0;SP.pts+=ok?5:0;SP.results.push(ok?'ok':'no');const st=stat(SP.tid);st.att++;st.last=today();if(ok)st.first++;st.hist.push(ok?1:0);if(st.hist.length>20)st.hist.shift();
  logAns({mode:'check',topic:tName(t),step:t.steps[SP.lvl-1].n,q:qtxt+(q.sub?' ('+q.sub+')':''),given:gt,ans:ansText(q),res:ok?'right':'wrong',ms,tag:ok?'':tagOf(q,val)});render();return}
 if(r==='right'){record(true);SP.phase='right';logAns({mode:'sprint',topic:tName(t),step:t.steps[SP.lvl-1].n,q:qtxt,given:[...SP.wrongs.map(w=>givenText(q,w)),gt].join(' then '),ans:ansText(q),res:SP.tries===1?'right':'right 2nd try',ms,tag:SP.wrongs.length?tagOf(q,SP.wrongs[0]):''})}
 else{SP.wrongs.push(val);if(SP.tries===1){SP.phase='retry';SP.input='';SP.picked=null;SP.ord=[]}else{SP.phase='reveal';record(false);logAns({mode:'sprint',topic:tName(t),step:t.steps[SP.lvl-1].n,q:qtxt,given:SP.wrongs.map(w=>givenText(q,w)).join(' then '),ans:ansText(q),res:'wrong',ms,tag:tagOf(q,SP.wrongs[0])||tagOf(q,val)})}}
 render()}
function record(ok){const st=stat(SP.tid),t=topicById(SP.tid);st.att++;st.last=today();
 const up=()=>{if(st.level<6){st.level++;st.run=0;SP.ups.push(t.steps[st.level-1].n);toast(`Level up! ${t.name}: ${t.steps[st.level-1].n}`)}};
 if(ok&&SP.tries===1){st.first++;st.run++;st.miss=0;st.hist.push(1);P.pts+=10;SP.pts+=10;if(st.run>=3||(st.att<=6&&st.run>=2))up()}
 else if(ok){st.run=0;st.hist.push(0);P.pts+=5;SP.pts+=5}
 else{st.run=0;st.miss++;st.hist.push(0);if(st.miss>=2&&st.level>1){st.level--;st.miss=0}}
 if(st.hist.length>20)st.hist.shift();SP.results.push(ok?(SP.tries===1?'ok':'so'):'no');save()}
function next(){if(SP.check){const c=SP.cs,ok=SP.phase==='right';
  if(ok){c.best=Math.max(c.best,c.step);if(c.step>=6)return finishCheck();c.step++}
  else{c.misses++;if(c.misses>=2)return finishCheck();if(c.step===c.start&&c.step>1&&c.best===0)c.step--}
  SP.i++;nextQ();render();window.scrollTo(0,0);return}
 SP.i++;if(SP.i>=SP.n)finish();else{nextQ();render();window.scrollTo(0,0)}}
function finishCheck(){const st=stat(SP.tid);st.placed=true;st.level=Math.max(1,SP.cs.best);st.run=0;st.miss=0;SP.placedAt=st.level;wrapUp()}
function finish(){P.pts+=20;SP.pts+=20;wrapUp()}
function wrapUp(){markActive();P.sprints++;const s=subjOf(SP.tid),m=missionFor(s);if(SP.tid===m.topic)m.sp=true;
 const x2=s==='english'&&engX2();if(x2){P.pts+=SP.pts;SP.pts*=2;SP.x2=true}SP.token=earnToken(x2?2:1);const perfect=!SP.check&&SP.results.every(r=>r==='ok');if(perfect){SP.sticker=giveSticker('Perfect '+TV.sprint.toLowerCase())}
 save();go('done');if(perfect||SP.check)confetti();checkMission(s)}

/* times-tables warm-up */
function buildWarm(){const N=youngKid()?12:15,today_=dayIdx(),F=liveFacts(P),newest=setFacts(P,P.sets-1),items=[];
 const unseen=shuffle(F.filter(k=>boxOf(P,k)<0)).sort((a,b)=>(newest.includes(b)?1:0)-(newest.includes(a)?1:0));
 const due=shuffle(F.filter(k=>{const x=P.tt[k];return x&&x.seen&&x.box<5&&x.due<=today_})).sort((a,b)=>P.tt[a].box-P.tt[b].box);
 const known=shuffle(F.filter(k=>boxOf(P,k)>=3));
 const take=(arr,n)=>{for(const k of arr){if(items.length>=N||n<=0)break;if(!items.includes(k)){items.push(k);n--}}};
 take(due,Math.ceil(N*.5));take(unseen,N-items.length-2);take(known,2);take(shuffle(F),N-items.length);
 return shuffle(items).map(k=>{const [t,n]=k.split('-').map(Number),x=P.tt[k],div=P.div&&x&&x.box>=2&&Math.random()<.25;
  if(div)return{k,t,n,div:true,prompt:`${t*n} ÷ ${t}`,ans:n};return Math.random()<.5?{k,t,n,prompt:`${n} × ${t}`,ans:t*n}:{k,t,n,prompt:`${t} × ${n}`,ans:t*n}})}
function ttRecord(it,ok,ms){const x=P.tt[it.k]||(P.tt[it.k]={box:0,seen:0,right:0,wrong:0,ms:[],due:0});x.seen++;
 if(ok){x.right++;x.ms.push(Math.min(ms,30000));if(x.ms.length>5)x.ms.shift();if(x.seen===1)x.box=ms<3500?3:ms<7000?2:1;else if(ms<7000)x.box=Math.min(5,x.box+1);else if(x.box===0)x.box=1}
 else{x.wrong++;x.box=Math.max(0,x.box-2)}x.due=dayIdx()+INTERVAL[x.box]}
function startWarm(){P.subject='maths';W={items:buildWarm(),i:0,input:'',phase:'ans',t0:Date.now(),right:0,wrong:0,fast:0,re:{},startM:mastered(P)};go('warm');if(P.autoRead)say(W.items[0].prompt)}
function warmSubmit(){if(!W||W.phase!=='ans'||!W.input)return;const it=W.items[W.i],v=+W.input,ms=Date.now()-W.t0,ok=v===it.ans;ttRecord(it,ok,ms);
 const tag=ok?'':(Math.abs(v-it.ans)===it.t||Math.abs(v-it.ans)===it.n)&&!it.div?'ttNeighbour':(v===it.t+it.n&&!it.div?'ttAdd':'');
 logAns({mode:'tables',topic:'Times tables',step:`${it.t} times table`,q:it.prompt,given:W.input,ans:String(it.ans),res:ok?'right':'wrong',ms,tag});
 if(ok){W.right++;P.pts+=2;if(ms<3500)W.fast++;W.phase='right';W.ms=ms;save();render();autoT=setTimeout(warmNext,ms<3500?600:850)}
 else{W.wrong++;W.phase='wrong';W.given=W.input;if(!W.re[it.k]){W.re[it.k]=1;W.items.splice(Math.min(W.items.length,W.i+3+ri(0,2)),0,Object.assign({},it,{retry:true}))}save();render()}}
function warmNext(){clearTimeout(autoT);if(!W)return;W.i++;W.input='';W.phase='ans';W.t0=Date.now();
 if(W.i>=W.items.length){P.pts+=10;P.warmups++;markActive();mission().tt=true;
  for(let i=0;i<P.sets;i++)if(setDone(P,i)&&!P.badges.some(b=>b.i===i))P.badges.push({i,day:today()});
  if(P.sets<SETS.length&&setDone(P,P.sets-1)){W.unlocked=P.sets;P.sets++}
  W.token=earnToken();save();go('wdone');if(W.unlocked||W.right>=W.items.length*.8)confetti();checkMission('maths')}
 else{render();if(P.autoRead)say(W.items[W.i].prompt)}}

/* ============ views ============ */
const topBar=left=>`<div class="top">${left||`<div class="brand">${esc(P.theme==='football'?P.team:TV.school)}</div>`}<div class="chips"><span class="chip" title="Days in a row">${P.streak} day${P.streak===1?'':'s'}</span><span class="chip" title="${TV.pts}">${ptsIcon()} ${P.pts}</span>${laneOn()?coinChip():''}</div></div>`;
const back=(to,label)=>`<button class="ghost" data-act="go:${to||'home'}">${label||'Back'}</button>`;
const pickIds=()=>KID_IDS.filter(id=>!KIDS[id].own||D.parent.lock===id||D.parent.show===id);
const parentIds=()=>KID_IDS.filter(id=>!KIDS[id].own||D.parent.lock===id||D.parent.show===id||(D.profiles[id].log||[]).length);
function vPick(){return `<div class="top"><div class="brand">Maths Quest</div><button class="ghost" data-act="pin" style="color:var(--ink)">Grown-ups</button></div>
 <h1>Who’s playing?</h1><p class="soft">Tap your name.</p>
 <div class="pick">${pickIds().map(id=>{const p=D.profiles[id],th=p.theme;return `<button class="pcard ${th}" data-act="who:${id}">${th==='magic'?artMagic():artFootball(p.colour)}<div class="pn">${esc(p.name)}</div><div class="ps">${th==='magic'?'Moonbright Academy':esc(p.team)}</div></button>`}).join('')}</div>`}
function track(t){const st=stat(t.id);return `<div class="track">${t.steps.map((s,i)=>`<span class="seg ${!st.placed?'':i+1<st.level?'done':i+1===st.level?'cur':''}"></span>`).join('')}</div>`}
const mstep=(ok,n,title,sub,act)=>`<div class="mstep${ok?' mdone':''}"><span class="mnum">${ok?'✓':n}</span><div class="mtxt"><b>${title}</b><span class="soft small">${sub}</span></div>${ok?'':`<button class="mbtn" data-act="${act}">Go</button>`}</div>`;
const tilesHTML=(L,focus)=>`<div class="tiles">${L.map(t=>{const st=stat(t.id);return `<button class="tile" data-act="start:${t.id}">${focus===t.id?'<span class="tag">Top pick</span>':''}<span><span class="tn">${esc(t.name)}</span><br><span class="ts">${esc(t.sub[P.theme])}</span></span><span><span class="ts">${st.placed?'Level '+st.level+' of 6':'New: quick check'}</span>${track(t)}</span></button>`}).join('')}</div>`;
function vHome(){const s=P.subject==='english'?'english':'maths',m=missionFor(s),rec=recommended(s),rst=stat(rec.id),done=m.tt&&m.sp,nStk=P.stickers.length,other=s==='maths'?missionFor('english'):missionFor('maths');
 const tabs=`<div class="subj">${['maths','english'].map(k=>{const mm=missionFor(k);return `<button aria-pressed="${s===k}" data-act="subj:${k}">${SUBJ[k].label}${mm.tt&&mm.sp?' ✓':''}</button>`}).join('')}</div>`;
 const missionCard=`<div class="card"><div class="qhead"><span>Today’s ${s==='english'?'English':'maths'} mission</span>${done?'<b style="color:var(--good)">Complete!</b>':''}</div>
  ${s==='maths'?mstep(m.tt,1,TV.warm,TV.warmSub,'warm'):mstep(m.tt,1,TV.eWarm+' 🔊',TV.eWarmSub,'spell')}
  ${mstep(m.sp,2,`${TV.sprint}: ${esc(rec.name)}`,rst.placed?`5 questions · ${esc(rec.steps[rst.level-1].n)}`:'A quick check to find your level','start:'+rec.id)}
  ${done?`<p style="margin:8px 0 0;color:var(--good);font-weight:600">${other.tt&&other.sp?'Both missions done! Anything else today is a bonus.':`Mission done! Fancy the ${s==='maths'?'English':'maths'} one too?`}</p>`:''}</div>`;
 let body;
 if(s==='maths')body=`<h2>Your maths topics</h2>${tilesHTML(TOPICS,P.focus)}
 <h2>Times tables ${TV.spells}</h2><button class="card ttcard" data-act="go:tables"><div class="strip">${SETS.map((x,i)=>badgeSVG(P.theme,i,hasBadge(P,i))).join('')}</div><div><div class="bignum">${mastered(P)}<span> / ${liveFacts(P).length}</span></div><div class="csoft small">facts mastered · ${SETS.slice(0,P.sets).map(x=>x.join(', ')).join(' · ')}</div></div></button>`;
 else body=`<h2>Your English topics</h2>${tilesHTML(ETOPICS,P.efocus)}
 <h2>Word games</h2><div class="gtiles">${GAMES.map(g=>`<button class="tile gtile" data-act="game:${g.id}"><span class="tn">${esc(g.name[P.theme])}</span><span class="ts">${esc(g.blurb[P.theme])}${g.listen?' 🔊':''}</span></button>`).join('')}</div>
 <h2>My word lists</h2><button class="card ttcard" data-act="go:words"><div class="strip">${liveSets(P).slice(-3).map(i=>badgeSVG(P.theme,0,spSetDone(P,i),'List '+(i+1))).join('')}</div><div><div class="bignum">${spMastered(P)}<span> / ${liveWords(P).length}</span></div><div class="csoft small">words mastered · now on “${esc(SPELL_SETS[Math.min(SPELL_SETS.length-1,P.eStart+P.eSets-1)].n)}”</div></div></button>`;
 return topBar()+`<div class="hero"><h1>Hi, ${esc(P.name)}!</h1>${P.theme==='magic'?artMagic():artFootball(P.colour)}</div>${tabs}${missionCard}${body}
 ${laneOn()?`<h2>Starlight Lane</h2><button class="card ttcard lanecard" data-act="go:lane"><div class="lanemini">${myFriends().length?myFriends().slice(0,3).map(f=>friendSVG(f,fst(f.id),{still:true})).join(''):streetSVG()}</div><div><div class="bignum">${L_().coins}<span> star coins</span></div><div class="csoft small">${myFriends().length?'Go shopping for your magical friends':'Choose your first magical friend!'}</div></div></button>`:''}
 <h2>Arcade</h2><button class="card ttcard arcard" data-act="go:arcade"><div class="arcmini">ARCADE</div><div><div class="bignum">${P.tokens||0}<span> token${P.tokens===1?'':'s'}</span></div><div class="csoft small">${(P.tokens||0)?'Ready to play! Sum Storm, Times Invaders, Number Muncher, Word Storm':'Finish a set of questions to earn a token'}</div></div></button>
 <h2>${esc(TV.book)}</h2><button class="card ttcard" data-act="go:stickers"><div class="strip">${nStk?P.stickers.slice(-5).map(x=>stkSVG(x.th,x.k)).join(''):`<span class="csoft">Finish a daily mission to win your first ${TV.sticker}!</span>`}</div><div class="csoft small" style="margin-left:auto">${nStk} collected</div></button>
 <div class="row" style="margin-top:24px">${D.parent.lock?'':`<button class="ghost" data-act="go:pick">Switch player</button>`}<button class="ghost" data-act="go:settings">My settings</button><button class="ghost" data-act="pin">Grown-ups</button></div>`}
function keypad(q){const ks=(q&&q.keys)||[];const keys=['7','8','9','⌫','4','5','6','C','1','2','3',ks[0]||'','',  '0',ks[1]||'',''];
 return `<div class="pad">${keys.map(k=>k?`<button data-act="key:${esc(k)}" aria-label="${k==='⌫'?'Delete':k==='C'?'Clear':esc(k)}">${esc(k)}</button>`:'<button disabled aria-hidden="true"></button>').join('')}</div>`}
function vSprint(){const q=SP.q,t=topicById(SP.tid),answering=SP.phase==='ans'||SP.phase==='retry',eng=subjOf(SP.tid)==='english';
 const boxes=SP.check?'':`<div class="boxes">${Array.from({length:SP.n},(_,i)=>{const r=SP.results[i];return `<span class="${r||''}${i===SP.i&&!r?' on':''}">${r==='ok'||r==='so'?'✓':r==='no'?'·':i+1}</span>`}).join('')}</div>`;
 let body='';
 if(q.type==='mc'){const short=q.options.length===2||q.options.every(o=>o.length<9);body=`<div class="mc${short?' two':''}${eng&&!short?' eng':''}">${q.options.map((o,i)=>{let c='';if(SP.picked===o)c=o===q.ans?'pickok':'pickno';if(!answering&&o===q.ans)c='pickok';return `<button class="${c}" data-act="mc:${i}" ${answering?'':'disabled'}>${fracify(esc(o))}</button>`}).join('')}</div>`}
 else if(q.type==='tap'){const good=[].concat(q.ans);body=`<div class="wtaps">${q.words.map((w,i)=>/^[.?!]$/.test(w)?`<span class="punct">${esc(w)}</span>`:`<button class="wtap ${!answering&&good.includes(i)?'ok':''}${SP.wrongs.map(Number).includes(i)?' no':''}" data-act="tap:${i}" ${answering?'':'disabled'}>${esc(w)}</button>`).join('')}</div>`}
 else if(q.type==='order')body=orderHTML(q,SP.ord,answering)+(answering?`<button class="big" data-act="ocheck" ${SP.ord.length<q.tiles.length?'disabled style="opacity:.5"':''}>Check</button>`:'');
 else body=`<div class="answer" aria-live="polite">${q.prefix?`<span class="fix">${esc(q.prefix)}</span>`:''}<span id="inp">${esc(SP.phase==='reveal'||SP.phase==='right'?SP.input||'':SP.input)}</span>${answering?'<span class="caret"></span>':''}${q.suffix?`<span class="fix">${esc(q.suffix)}</span>`:''}</div>${answering?keypad(q)+`<button class="big" data-act="check">Check</button>`:''}`;
 let fb='';
 if(SP.phase==='retry')fb=`<div class="fb hint"><b>Not quite. Have another go!</b>${fracify(esc(q.hint))}</div>`;
 if(SP.phase==='right')fb=`<div class="fb good"><b>${SP.check?pick(TV.cheers):SP.tries===1?pick(TV.cheers)+' +10':'Got it on your second go! +5'}</b>${SP.tries===2||eng?fracify(esc(q.sol)):''}</div>`;
 if(SP.phase==='reveal')fb=`<div class="fb sol"><b>${SP.check?'Good try! ':''}The answer is ${fracify(esc(ansText(q)))}</b>${fracify(esc(q.sol))}</div>`;
 const head=SP.check?`<div class="card" style="margin-bottom:12px;padding:12px 16px"><b class="ft" style="font-size:19px">Quick check: ${esc(t.name)}</b><br><span class="csoft small">Just a few questions so I can find the right level for you. Do your best, and it’s fine to get some wrong!</span></div>`:'';
 const sayLbl=q.passage?'Read the story to me':'Read it to me';
 return `<div class="top">${back('home','Stop')}<div class="chips"><span class="chip">${SP.check?'Question '+(SP.i+1):(SP.i+1)+' of '+SP.n}</span><span class="chip">${ptsIcon()} ${P.pts}</span></div></div>${head}${boxes}
 <div class="card"><div class="qhead"><span>${esc(t.name)} · ${esc(t.steps[SP.lvl-1].n)}</span>${canSpeak?`<button class="say" data-act="say">${SPK} ${sayLbl}</button>`:''}</div>
 ${q.passage&&q.visual?`<div class="visual">${q.visual}</div>`:''}
 <div class="qtext${q.prompt.length>40||eng?' long':''}">${fracify(esc(q.prompt))}</div>${q.sub?`<p class="qsub">${esc(q.sub)}</p>`:''}
 ${!q.passage&&q.visual?`<div class="visual">${q.visual}</div>`:''}${answering?fb:''}${body}${answering?'':fb+`<button class="big" data-act="next">${SP.check?'Next':SP.i===SP.n-1?'Finish':'Next question'}</button>`}</div>`}
function vDone(){const t=topicById(SP.tid),ok=SP.results.filter(r=>r==='ok').length,s=subjOf(SP.tid);let head,sub;
 if(SP.check){head='Check complete!';sub=`You’ll start ${esc(t.name)} at Level ${SP.placedAt}: ${esc(t.steps[SP.placedAt-1].n)}.`}
 else{head=ok===5?'Perfect '+TV.sprint.toLowerCase()+'!':ok>=3?'Great '+TV.sprint.toLowerCase()+'!':'Well done for sticking with it!';sub=`${ok} of 5 right first time. +${SP.pts} ${TV.pts}${SP.x2?' (double for English!)':''}.`}
 const m=missionFor(s),nextBtn=!m.tt?(s==='maths'?`<button class="big" data-act="warm">Next: ${esc(TV.warm)}</button>`:`<button class="big" data-act="spell">Next: ${esc(TV.eWarm)} 🔊</button>`):`<button class="big" data-act="start:${SP.tid}">Another ${TV.sprint.toLowerCase()}</button>`;
 return topBar()+`<div class="card"><h1 style="color:var(--ink)">${head}</h1><p>${sub}</p>
 ${SP.ups.length?`<p><b>Level up:</b> ${SP.ups.map(esc).join(', ')}</p>`:''}
 ${SP.sticker!=null?`<div class="row" style="align-items:center">${stkSVG(P.theme,SP.sticker).replace('<svg','<svg style="width:64px;height:64px"')}<span>New ${TV.sticker}: <b>${esc(STK[P.theme][SP.sticker][0])}</b></span></div>`:''}
 ${tokenLine(SP.token)}<div class="brk"><b class="ft" style="font-size:19px">Brain break</b><p id="brk" style="margin:4px 0 10px">${esc(pick(TV.breaks))}</p><button class="ghost" data-act="break">Start 1-minute timer</button></div>
 ${m.tt&&m.sp?`<div class="fb good"><b>Today’s ${s==='english'?'English':'maths'} mission is complete!</b>Come back tomorrow to keep your ${P.streak}-day streak going.</div>`:''}
 ${nextBtn}<div class="row" style="margin-top:12px">${back('home','Home')}</div></div>`}
function vWarm(){const it=W.items[W.i],tot=W.items.length;let fb='';
 if(W.phase==='right')fb=`<div class="wfb">${W.ms<3500?'Lightning fast!':'Correct!'}</div>`;
 if(W.phase==='wrong')fb=`<div class="fb sol"><b>${it.div?`${it.t*it.n} ÷ ${it.t} = ${it.n}`:`${it.prompt} = ${it.ans}`}</b>${esc(ttTip(it.t,it.n))}<br><span class="small">This one will come back in a moment.</span></div><button class="big" data-act="wnext">Got it</button>`;
 return `<div class="top">${back('home','Stop')}<div class="chips"><span class="chip">${Math.min(W.i+1,tot)} of ${tot}</span><span class="chip">${ptsIcon()} ${P.pts}</span></div></div>
 <div class="wbar"><i style="width:${Math.round(W.i/tot*100)}%"></i></div>
 <div class="card"><div class="qhead"><span>${esc(TV.warm)}${it.retry?' · second look':''}</span>${canSpeak?`<button class="say" data-act="sayw">${SPK} Read it</button>`:''}</div>
 <div class="wq">${it.prompt}</div><div class="answer wans ${W.phase==='right'?'isok':W.phase==='wrong'?'isno':''}"><span id="inp">${esc(W.phase==='wrong'?W.given:W.input)}</span>${W.phase==='ans'?'<span class="caret"></span>':''}</div>
 ${fb}${W.phase==='ans'?keypad(null)+`<button class="big" data-act="wcheck">Check</button>`:''}</div>`}
function vWdone(){const gained=mastered(P)-W.startM;return topBar()+`<div class="card"><h1 style="color:var(--ink)">${W.wrong===0?'Perfect '+TV.spells+'!':TV.warm+' done!'}</h1>
 <p><b>${W.right}</b> right${W.fast?`, <b>${W.fast}</b> lightning fast`:''}.${gained>0?` <b>${gained}</b> more fact${gained===1?'':'s'} mastered.`:''}</p>
 ${W.unlocked?`<div class="fb good"><div class="row" style="align-items:center">${badgeSVG(P.theme,W.unlocked-1,true).replace('<svg','<svg style="width:64px;height:64px"')}<span><b>New ${TV.badge}!</b>You’ve mastered the ${SETS[W.unlocked-1].join(', ')} times tables. The ${SETS[W.unlocked].join(' and ')} ${TV.spells} are now unlocked!</span></div></div>`:''}
 ${tokenLine(W.token)}<button class="big" data-act="${mission().sp?'go:home':'start:'+recommended('maths').id}">${mission().sp?'Back home':'Next: '+TV.sprint}</button><div class="row" style="margin-top:12px">${back('tables','See my '+TV.spells)}${back('home','Home')}</div></div>`}
function ttGrid(Pr,interactive){const cols=Pr.ttMax;let h=`<div class="ttgrid" style="grid-template-columns:repeat(${cols+1},minmax(0,1fr))"><span class="gh">×</span>`+Array.from({length:cols},(_,i)=>`<span class="gh">${i+1}</span>`).join('');
 SETS.forEach((s,si)=>s.forEach(t=>{const lk=si>=Pr.sets;h+=`<span class="gh">${t}</span>`;for(let n=1;n<=cols;n++){const b=boxOf(Pr,tKey(t,n)),st=b>=0?`background:${BOXCOL[b]}`:'';h+=interactive&&!lk?`<button class="gc" data-act="fact:${t}:${n}" style="${st}" aria-label="${t} times ${n}">${b>=3?t*n:''}</button>`:`<span class="gc${lk?' lock':''}" style="${st}"></span>`}}));
 return h+'</div>'}
function vTables(){let sel='';if(factSel){const [t,n]=factSel,b=boxOf(P,tKey(t,n));sel=`<div class="fb hint"><b>${t} × ${n} = ${t*n}</b>${esc(ttTip(t,n))}<br><span class="small">${b<0?'Not tried yet':b>=3?'Mastered!':'Still learning'}</span></div>`}
 return topBar(back())+`<h1>My times tables ${TV.spells}</h1><p class="soft">${mastered(P)} of ${liveFacts(P).length} facts mastered. Faded rows are locked: master the ones above to unlock them.</p>
 <div class="card">${ttGrid(P,true)}<div class="legend csoft"><span><i style="background:var(--key)"></i>Not tried</span><span><i style="background:${BOXCOL[0]}"></i>Tricky</span><span><i style="background:${BOXCOL[2]}"></i>Getting there</span><span><i style="background:${BOXCOL[4]}"></i>Mastered</span></div></div>
 ${sel}<h2>${TV.badge}s</h2><div class="stk">${SETS.map((s,i)=>{const got=hasBadge(P,i);return `<figure class="${got?'':'no'}">${badgeSVG(P.theme,i,got)}<figcaption>${s.join(', ')}${i>=P.sets?' · locked':''}</figcaption></figure>`}).join('')}</div>
 <button class="big" data-act="warm">${mission().tt?'Practise again':'Start '+TV.warm}</button>`}
function vStickers(){const have={};P.stickers.forEach(s=>{const id=s.th+s.k;have[id]=(have[id]||0)+1});
 return topBar(back())+`<h1>${esc(TV.book)}</h1><p class="soft">Win a ${TV.sticker} for every daily mission (maths and English) and every perfect ${TV.sprint.toLowerCase()}.</p>
 <div class="stk">${STK[P.theme].map(([n],k)=>{const c=have[P.theme+k]||0;return `<figure class="${c?'':'no'}">${stkSVG(P.theme,k)}<figcaption>${c?esc(n)+(c>1?' ×'+c:''):'???'}</figcaption></figure>`}).join('')}</div>
 ${Object.keys(TH).filter(th=>th!==P.theme&&P.stickers.some(s=>s.th===th)).map(th=>`<h2>From your ${TH[th].label.toLowerCase()} days</h2><div class="strip">${P.stickers.filter(s=>s.th===th).map(s=>stkSVG(th,s.k)).join('')}</div>`).join('')}`}
function vSettings(){const sw=(k,label,sub)=>`<div class="toggle"><span><b>${label}</b><br><span class="csoft small">${sub}</span></span><button class="sw" role="switch" aria-checked="${!!P[k]}" aria-label="${label}" data-act="tog:${k}"></button></div>`;
 return topBar(back())+`<h1>My settings</h1><div class="card"><b>Theme</b><div class="opt">${Object.values(TH).map(t=>`<button aria-pressed="${P.theme===t.id}" data-act="theme:${t.id}">${t.label}</button>`).join('')}</div>
 <b>${P.theme==='magic'?'Robe colour':'Kit colour'}</b><div class="swatches">${TV.colours.map(([n,c])=>`<button class="swatch" style="background:${c}" aria-label="${n}" aria-pressed="${P.colour===c}" data-act="col:${c}"></button>`).join('')}</div>
 ${P.theme==='football'?`<b>Your team</b><div class="opt">${TEAMS.map(t=>`<button aria-pressed="${P.team===t}" data-act="team:${esc(t)}">${esc(t)}</button>`).join('')}</div>`:`<b>Your tower</b><div class="opt">${TOWERS.map(t=>`<button aria-pressed="${P.tower===t}" data-act="tower:${esc(t)}">${esc(t)}</button>`).join('')}</div>`}
 ${canSpeak?sw('autoRead','Read questions to me','Every question is read out loud automatically. Turn your volume up!'):''}${sw('calm','Calm mode','No confetti or cheering')}
 ${canSpeak?`<button class="ghost" data-act="voltest" style="color:var(--ink);margin-top:12px">${SPK} Test the sound</button>`:''}</div>`}
function vPin(){const has=!!D.parent.pin&&D.parent.pin!=='*';return `<div class="top">${back(P?'home':'pick')}</div><div class="card" style="max-width:420px;margin:0 auto;text-align:center"><h1 style="color:var(--ink)">${has?'Grown-ups only':'Set a parent PIN'}</h1>
 <p class="csoft">${has?'Enter the 4-digit PIN.':'Choose 4 digits. You’ll need them to open the grown-ups page.'}</p><div class="pins">${[0,1,2,3].map(i=>`<i class="${i<pinBuf.length?'f':''}"></i>`).join('')}</div>${pinMsg?`<p style="color:var(--miss);font-weight:600">${esc(pinMsg)}</p>`:''}
 <div class="pad" style="grid-template-columns:repeat(3,minmax(0,1fr))">${['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k=>`<button data-act="pk:${k}">${k}</button>`).join('')}</div></div>`}

/* ============ grown-ups page ============ */
const tokCapFor=()=>D.parent.tokenCap==null?3:D.parent.tokenCap;
const ENG_TAGS=new Set(Object.keys(ETAGS));
function insights(Pr,subj){const out={weak:[],strong:[],untried:[],patterns:[],extra:[]},L=subj==='english'?ETOPICS:TOPICS;
 L.forEach(t=>{const st=Pr.topics[t.id];if(!st||!st.att){out.untried.push(t.name);return}const h=st.hist.slice(-12),rate=h.length?h.reduce((s,x)=>s+x,0)/h.length:0,sn=t.steps[st.level-1].n;
  if(h.length>=4&&rate<.6)out.weak.push(`${t.name}: finding “${sn}” tricky. About ${Math.round(rate*10)} in 10 right first time lately.`);else if(h.length>=5&&rate>=.85)out.strong.push(`${t.name}: confident, now on “${sn}”.`)});
 const cnt={};Pr.log.slice(-300).forEach(r=>{if(r.tag&&(subj==='english')===ENG_TAGS.has(r.tag))cnt[r.tag]=(cnt[r.tag]||0)+1});out.patterns=Object.entries(cnt).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,n])=>`${TAGS[k]||k} (${n} times)`);
 if(subj==='maths'){const tricky=Object.entries(Pr.tt).filter(([,x])=>x.seen>=2&&x.box<2).sort((a,b)=>a[1].box-b[1].box||b[1].wrong-a[1].wrong).slice(0,8).map(([k])=>k.replace('-',' × '));
  const slow=Object.entries(Pr.tt).filter(([,x])=>x.ms.length>=2&&x.ms.reduce((s,v)=>s+v,0)/x.ms.length>7000).slice(0,6).map(([k])=>k.replace('-',' × '));
  out.extra.push(`${mastered(Pr)} of ${liveFacts(Pr).length} facts mastered on the ${SETS.slice(0,Pr.sets).map(s=>s.join(', ')).join(' / ')} tables.${Pr.sets<SETS.length?` Next to unlock: ${SETS[Pr.sets].join(' and ')}.`:''}`);
  if(tricky.length)out.extra.push(`Tricky facts right now: ${tricky.join(', ')}.`);if(slow.length)out.extra.push(`Right but slow (over 7 seconds): ${slow.join(', ')}.`)}
 else{const tricky=Object.entries(Pr.sp).filter(([,x])=>x.seen>=2&&x.box<2).sort((a,b)=>a[1].box-b[1].box||b[1].wrong-a[1].wrong).slice(0,10).map(([w])=>w);
  out.extra.push(`${spMastered(Pr)} of ${liveWords(Pr).length} words mastered on ${liveSets(Pr).map(i=>`“${SPELL_SETS[i].n}”`).join(', ')}.`);if(tricky.length)out.extra.push(`Tricky spellings right now: ${tricky.join(', ')}.`);
  if(Pr.games)out.extra.push(`${Pr.games} word game${Pr.games===1?'':'s'} played.`)}
 return out}
function summaryText(Pr){const L=[`Maths Quest summary for ${Pr.name} (${today()})`,`${Pr.missions} daily missions, ${Pr.sprints} topic sessions, ${Pr.warmups} tables warm-ups, ${Pr.eWarmups} spelling practices, ${Pr.games||0} word games. Streak: ${Pr.streak} day(s).`];
 for(const s of ['maths','english']){const I=insights(Pr,s);L.push('',`${SUBJ[s].label.toUpperCase()}`,(s==='maths'?'Times tables: ':'Spelling: ')+I.extra.join(' '),'Topics:');
  (s==='maths'?TOPICS:ETOPICS).forEach(t=>{const st=Pr.topics[t.id];L.push(st&&st.att?`- ${t.name}: Level ${st.level} of 6, “${t.steps[st.level-1].n}” (${LEVEL(st.level)}), ${Math.round(st.first/st.att*100)}% right first time over ${st.att} questions`:`- ${t.name}: not started`)});
  if(I.weak.length)L.push('Finding hard:',...I.weak.map(x=>'- '+x));if(I.patterns.length)L.push('Mistake patterns:',...I.patterns.map(x=>'- '+x))}
 return L.join('\n')}
function subjSection(Pr,s){const I=insights(Pr,s),li=a=>a.map(x=>`<li>${esc(x)}</li>`).join(''),L=s==='english'?ETOPICS:TOPICS;
 const rows=L.map(t=>{const st=Pr.topics[t.id]||{};return `<tr><td data-l="Topic">${esc(t.name)}</td><td data-l="Step">${st.att?`${st.level}. ${esc(t.steps[st.level-1].n)}`:st.placed?'Placed':'–'}</td><td data-l="CfE">${st.att?LEVEL(st.level):'–'}</td><td data-l="First try" class="n">${st.att?Math.round(st.first/st.att*100)+'%':'–'}</td><td data-l="Questions" class="n">${st.att||0}</td><td data-l="Last done" class="n">${st.last||'–'}</td></tr>`}).join('');
 return `<h2 class="psub">${SUBJ[s].label}</h2><div class="card">
 ${I.weak.length?`<h3>Finding hard</h3><ul class="ins">${li(I.weak)}</ul>`:''}${I.patterns.length?`<h3>Mistake patterns</h3><ul class="ins">${li(I.patterns)}</ul>`:''}${I.strong.length?`<h3>Going well</h3><ul class="ins">${li(I.strong)}</ul>`:''}
 <h3>${s==='maths'?'Times tables':'Spelling'}</h3><ul class="ins">${li(I.extra)}</ul>${I.untried.length?`<p class="csoft small">Not started yet: ${esc(I.untried.join(', '))}.</p>`:''}
 ${!I.weak.length&&!I.patterns.length?'<p class="csoft small">Weak spots and patterns appear here after a few days of practice.</p>':''}</div>
 <div class="card" style="margin-top:12px"><table class="pt stack"><thead><tr><th>Topic</th><th>Step</th><th>CfE</th><th class="n">First try</th><th class="n">Questions</th><th class="n">Last done</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${s==='maths'?`<div class="card" style="margin-top:12px">${ttGrid(Pr,false)}</div>`:''}`}
function vParent(){const Pr=D.profiles[ptab];
 const inArtifact=/claude/.test(location.hostname),link=GS?'<span class="status ok">Connected (served by Apps Script)</span>':inArtifact?'<span class="status wait">Not sending from a Claude artifact</span>':D.sent?'<span class="status ok">Sending to your Google Sheet</span>':'<span class="status wait">Ready to send to your Google Sheet</span>';
 const topicOpts=(L,cur)=>`<option value="">No preference (the app chooses)</option>${L.map(t=>`<option value="${t.id}" ${cur===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}`;
 return `<div class="top"><button class="ghost" data-act="pout">Done</button><div class="brand">Grown-ups</div></div>
 <div class="tabs">${parentIds().map(id=>`<button aria-pressed="${ptab===id}" data-act="ptab:${id}">${esc(D.profiles[id].name)}</button>`).join('')}</div>
 <div class="card"><h2 style="margin-top:0">At a glance</h2><p>${Pr.missions} daily missions · ${Pr.sprints} topic sessions · ${Pr.warmups} tables warm-ups · ${Pr.eWarmups} spelling practices · ${Pr.games||0} word games · ${Pr.streak}-day streak · ${Pr.stickers.length} ${TH[Pr.theme].sticker}s.</p></div>
 ${subjSection(Pr,'maths')}${subjSection(Pr,'english')}
 <h2>Adjust ${esc(Pr.name)}’s practice</h2><div class="card">
  <label for="focus">Push a maths topic to the front</label><select id="focus" data-chg="focus">${topicOpts(TOPICS,Pr.focus)}</select>
  <label for="efocus">Push an English topic to the front</label><select id="efocus" data-chg="efocus">${topicOpts(ETOPICS,Pr.efocus)}</select>
  <p class="csoft small" style="margin-top:-4px">Use these when you hear what the class is doing. The topic becomes that subject’s daily mission (today too, if today’s isn’t done yet) until you change it back, and is marked “Top pick”.</p>
  <label for="ttmax">Times tables go up to</label><select id="ttmax" data-chg="ttmax"><option value="10" ${Pr.ttMax===10?'selected':''}>× 10</option><option value="12" ${Pr.ttMax===12?'selected':''}>× 12</option></select>
  <label for="estart">Spelling starts from</label><select id="estart" data-chg="estart">${SPELL_SETS.map((s,i)=>`<option value="${i}" ${Pr.eStart===i?'selected':''}>List ${i+1}: ${esc(s.n)} (${s.lv} Level)</option>`).join('')}</select>
  <label for="tokcap">Arcade tokens a day (on this tablet)</label><select id="tokcap" data-chg="tokcap">${[0,1,2,3,4,5,6].map(n=>`<option value="${n}" ${tokCapFor()===n?'selected':''}>${n===0?'Arcade off':n}</option>`).join('')}</select>
  <p class="csoft small" style="margin-top:-4px">A token is earned for each finished set (warm-up, topic or spelling), up to this many a day. One token = one arcade game of a few minutes. ${esc(Pr.name)} has ${Pr.tokens||0} now.</p>
  <div class="toggle"><span><b>Starlight Lane</b><br><span class="csoft small">Star coins for right answers, spent on magical friends. ${laneOn(Pr)?`${esc(Pr.name)} has ${Pr.lane.coins} coins (${Pr.lane.earned||0} earned, ${Pr.lane.spent||0} spent) and ${Object.keys(Pr.lane.fr||{}).length} friend${Object.keys(Pr.lane.fr||{}).length===1?'':'s'}.`:'Off for '+esc(Pr.name)+'.'}</span></span><button class="sw" role="switch" aria-checked="${laneOn(Pr)}" aria-label="Starlight Lane" data-act="plane"></button></div>
  <div class="toggle"><span><b>Division facts in warm-ups</b><br><span class="csoft small">Adds “24 ÷ 4” style questions once a fact is known</span></span><button class="sw" role="switch" aria-checked="${!!Pr.div}" aria-label="Division facts" data-act="pdiv"></button></div>
  <div class="row" style="margin-top:12px">${Pr.sets<SETS.length?`<button class="ghost" data-act="unlock">Unlock the ${SETS[Pr.sets].join(' and ')} tables now</button>`:''}${Pr.eStart+Pr.eSets<SPELL_SETS.length?`<button class="ghost" data-act="eunlock">Unlock the next word list now</button>`:''}<button class="ghost" data-act="ptoken">Give ${esc(Pr.name)} 1 arcade token</button>${laneOn(Pr)?`<button class="ghost" data-act="pcoins">Give ${esc(Pr.name)} 20 star coins</button>`:''}<button class="ghost" data-act="recheck">Redo all starting checks</button>
  <button class="ghost" data-act="preset" style="color:var(--miss)">${confirmReset===ptab?'Tap again to erase '+esc(Pr.name)+'’s progress':'Reset '+esc(Pr.name)+'’s progress'}</button></div></div>
 <h2>Summary to copy</h2><textarea id="sumtxt" rows="12" readonly>${esc(summaryText(Pr))}</textarea><button class="ghost" data-act="copy:sumtxt">Copy summary</button>
 <h2>Reports to your Google Sheet</h2><div class="card"><p>${link}</p>
  <p><b>${D.queue.length}</b> answer${D.queue.length===1?'':'s'} waiting to send · <b>${D.sent}</b> sent from this tablet${D.lastSent?` · last sent ${new Date(D.lastSent).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'})}`:''}.</p>
  ${D.sendErr?`<p class="small" style="color:var(--miss)">Last attempt failed: ${esc(D.sendErr)}</p>`:''}
  ${GS?'':`<p class="csoft small">Answers are kept on this tablet until they can be sent. English answers show in the sheet with “English:” at the start of the topic.</p>
  <label for="ep">Different Apps Script web app address (leave blank to use the built-in one)</label><input type="url" id="ep" placeholder="https:\/\/script.google.com/macros/s/…/exec" value="${esc(D.parent.endpoint)}"><button class="ghost" data-act="saveep">Save address</button>`}
  <div class="row" style="margin-top:10px">${D.queue.length&&(GS||endpoint())&&!inArtifact?'<button class="ghost" data-act="sendnow">Send now</button>':''}<button class="ghost" data-act="csv">Copy all answers as CSV</button></div>
  <textarea id="csvtxt" rows="3" readonly style="display:none"></textarea></div>
 <h2>This tablet</h2><div class="card"><label for="lock">Who uses this tablet?</label><select id="lock" data-chg="lock"><option value="">Anyone (show “Who’s playing?”)</option>${KID_IDS.map(id=>`<option value="${id}" ${D.parent.lock===id?'selected':''}>Only ${esc(KIDS[id].name)}</option>`).join('')}</select>
  <p class="csoft small">Each tablet keeps its own progress. ${storageOK?'':'<b>Warning: this browser is not saving progress.</b>'}</p>${isIOS&&!standalone?'<p class="small" style="background:#FFF3C4;border-radius:12px;padding:10px 12px"><b>iPad or iPhone:</b> Safari can wipe saved progress if this page isn’t opened for 7 days. To keep it safe, tap the Share button, then <b>Add to Home Screen</b>, and always open Maths Quest from that icon.</p>':''}<button class="ghost" data-act="newpin">Change PIN</button></div>`}
const VIEWS={pick:vPick,home:vHome,sprint:vSprint,done:vDone,warm:vWarm,wdone:vWdone,tables:vTables,stickers:vStickers,settings:vSettings,pin:vPin,parent:vParent,
 vol:vVol,spell:vSpell,sdone:vSdone,words:vWords,games:vGames,game:vGame,gdone:vGdone,arcade:vArcade,play:vPlay,initials:vInitials,hof:vHof,over:vOver,lane:vLane,shop:vShop,friend:vFriend,pier:vPier};
function render(){applyTheme();const V=VIEWS[view]||vPick;
 if(!P&&!['pick','pin','parent'].includes(view))view='pick';document.getElementById('app').innerHTML=(V===vPick||!P&&V!==vPin&&V!==vParent?vPick:V)();laneAfter()}

/* ============ input ============ */
function press(k){if(view==='warm'){if(!W||W.phase!=='ans')return;if(k==='⌫')W.input=W.input.slice(0,-1);else if(k==='C')W.input='';else if(/^\d$/.test(k)&&W.input.length<4)W.input+=k;const el=document.getElementById('inp');if(el)el.textContent=W.input;return}
 if(!SP||!(SP.phase==='ans'||SP.phase==='retry'))return;if(k==='⌫')SP.input=SP.input.slice(0,-1);else if(k==='C')SP.input='';else if(SP.input.length<9)SP.input+=k;const el=document.getElementById('inp');if(el)el.textContent=SP.input}
function typeLetter(c){if(arcadeTypeLetter(c))return;let o=null,max=20;if(view==='spell'&&SW&&SW.phase==='ans')o=SW;else if(view==='game'&&G&&G.phase==='ans'&&(G.id==='duel'||G.id==='lock')){o=G;if(G.id==='lock')max=G.word.length}if(!o)return;
 if(c==='back')o.input=o.input.slice(0,-1);else if(o.input.length<max)o.input+=c;if(view==='game'&&G.id==='lock')return render();const el=document.getElementById('inp');if(el)el.textContent=o.input}
function pinKey(k){if(k==='C'){pinBuf='';pinMsg=''}else if(k==='⌫')pinBuf=pinBuf.slice(0,-1);else if(pinBuf.length<4)pinBuf+=k;
 if(pinBuf.length===4){if(!D.parent.pin||D.parent.pin==='*'){D.parent.pin=pinBuf;save();pinBuf='';pinMsg='';ptab=P?P.id:'lucy';return go('parent')}
  if(pinBuf===D.parent.pin){pinBuf='';pinMsg='';ptab=P?P.id:'lucy';return go('parent')}pinBuf='';pinMsg='That’s not the PIN. Try again.'}render()}
function copyText(txt,ok){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>toast(ok||'Copied'),()=>toast('Select the text and copy it'));else toast('Select the text and copy it')}
function csv(){const H=['Timestamp','Child','Mode','Topic','Step','Question','Answer given','Correct answer','Result','Seconds','Mistake pattern'];const q=v=>`"${String(v==null?'':v).replace(/"/g,'""')}"`;
 const rows=[];KID_IDS.forEach(id=>{const p=D.profiles[id];p.log.forEach(r=>rows.push([r.ts,p.name,r.mode,r.topic,r.step,r.q,r.given,r.ans,r.res,Math.round(r.ms/100)/10,r.tag?TAGS[r.tag]||r.tag:'']))});
 rows.sort((a,b)=>a[0]<b[0]?-1:1);return [H,...rows].map(r=>r.map(q).join(',')).join('\n')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,arg=a.slice(a.indexOf(':')+1);
 if(a!=='preset')confirmReset='';
 if(arcadeAct(a,arg))return;
 if(laneAct(a,arg))return;
 if(a.startsWith('key:'))return press(arg);
 if(a.startsWith('kb:'))return typeLetter(arg);
 if(a.startsWith('pk:'))return pinKey(arg);
 if(a.startsWith('go:')){factSel=null;return go(arg)}
 if(a.startsWith('who:'))return setProfile(arg);
 if(a.startsWith('subj:')){P.subject=arg;save();return render()}
 if(a.startsWith('start:'))return startSprint(arg);
 if(a.startsWith('game:'))return startGame(arg);
 if(a.startsWith('hear:'))return say(arg);
 if(a.startsWith('fact:')){const [,t,n]=a.split(':').map(Number);factSel=[t,n];render();if(canSpeak)say(`${t} times ${n} is ${t*n}`);return}
 if(a.startsWith('mc:')){if(!SP||!(SP.phase==='ans'||SP.phase==='retry'))return;const o=SP.q.options[+arg];SP.picked=o;SP.input=o;return submit(o)}
 if(a.startsWith('tap:')){if(!SP||!(SP.phase==='ans'||SP.phase==='retry'))return;return submit(arg)}
 if(a.startsWith('tile:')){const i=+arg;if(view==='sprint'){if(!SP.ord.includes(i))SP.ord.push(i)}else if(G&&!G.ord.includes(i))G.ord.push(i);return render()}
 if(a.startsWith('untile:')){const j=+arg;if(view==='sprint')SP.ord.splice(j,1);else if(G)G.ord.splice(j,1);return render()}
 if(a.startsWith('hunt:'))return huntTap(+arg);
 if(a.startsWith('mixp:'))return mixPick(+arg);
 if(a.startsWith('theme:')){P.theme=arg;TV=TH[arg];if(!TV.colours.some(c=>c[1]===P.colour))P.colour=TV.colours[0][1];save();return render()}
 if(a.startsWith('col:')){P.colour=arg;save();return render()}
 if(a.startsWith('team:')){P.team=arg;save();return render()}
 if(a.startsWith('tower:')){P.tower=arg;save();return render()}
 if(a.startsWith('tog:')){P[arg]=!P[arg];save();return render()}
 if(a.startsWith('ptab:')){ptab=arg;return render()}
 if(a.startsWith('copy:')){const ta=document.getElementById(arg);return copyText(ta.value)}
 switch(a){
  case'check':return submit(SP.input);
  case'ocheck':{if(SP.ord.length<SP.q.tiles.length)return;return submit(SP.ord.map(i=>SP.q.tiles[i]).join(' '))}
  case'next':return next();
  case'say':return say(fullSay(SP.q));
  case'sayw':return say(W.items[W.i].prompt);
  case'warm':return startWarm();
  case'wcheck':return warmSubmit();
  case'wnext':return warmNext();
  case'spell':P.subject='english';return startSpell();
  case'spellgo':return spellGo();
  case'scheck':return spellSubmit();
  case'snext':return spellNext();
  case'hearw':return speakWord(SW.items[SW.i]);
  case'hearg':return speakWord(G.words[G.i]);
  case'voltest':return say('Can you hear me? Great! You are ready to go.');
  case'volgo':{const n=VOL;VOL=null;if(n==='spellgo')return spellGo();if(n==='duelgo')return duelGo();if(n&&n.indexOf('arcgo:')===0)return beginArcade(n.slice(6));return go('home')}
  case'gcheck':return G.id==='duel'?duelSubmit():G.id==='lock'?lockSubmit():G.id==='build'?buildSubmit():null;
  case'gnext':return gameNext();
  case'lclue':G.showClue=true;return render();
  case'mixback':G.picked.pop();return render();
  case'mixclear':G.picked=[];return render();
  case'pin':pinBuf='';pinMsg='';return go('pin');
  case'pout':return D.parent.lock?setProfile(D.parent.lock):go(P?'home':'pick');
  case'break':{clearInterval(breakT);let s=60;b.disabled=true;b.textContent='1:00';const el=document.getElementById('brk');breakT=setInterval(()=>{s--;b.textContent=`0:${pad(s)}`;if(s<=0){clearInterval(breakT);b.textContent='Break done!';if(el)el.textContent='Ready for the next one?'}},1000);return}
  case'pdiv':{const Pr=D.profiles[ptab];Pr.div=!Pr.div;save();return render()}
  case'unlock':{const Pr=D.profiles[ptab];if(Pr.sets<SETS.length)Pr.sets++;save();toast('Unlocked');return render()}
  case'eunlock':{const Pr=D.profiles[ptab];if(Pr.eStart+Pr.eSets<SPELL_SETS.length)Pr.eSets++;save();toast('Next word list unlocked');return render()}
  case'plane':{const Pr=D.profiles[ptab];Pr.lane=Pr.lane||newProf(ptab).lane;Pr.lane.on=!Pr.lane.on;save();return render()}
  case'pcoins':{const Pr=D.profiles[ptab];Pr.lane.coins+=20;Pr.lane.earned=(Pr.lane.earned||0)+20;save();toast(`${Pr.name} now has ${Pr.lane.coins} star coins`);return render()}
  case'ptoken':{const Pr=D.profiles[ptab];Pr.tokens=(Pr.tokens||0)+1;save();toast(`${Pr.name} now has ${Pr.tokens} token${Pr.tokens===1?'':'s'}`);return render()}
  case'recheck':{const Pr=D.profiles[ptab];Object.values(Pr.topics).forEach(s=>s.placed=false);save();toast('Each topic will start with a quick check again');return render()}
  case'preset':{if(confirmReset!==ptab){confirmReset=ptab;return render()}confirmReset='';const old=D.profiles[ptab];const np=newProf(ptab);['theme','colour','team','tower','calm','autoRead'].forEach(k=>np[k]=old[k]);D.profiles[ptab]=np;if(P&&P.id===ptab)P=np;save();toast('Progress reset');return render()}
  case'saveep':{const v=document.getElementById('ep').value.trim();if(v&&v.slice(0,8)!=='https:\/\/'){toast('The address must start with https:\/\/');return}D.parent.endpoint=v;save();toast('Saved');flush();return render()}
  case'sendnow':return flush();
  case'csv':{const ta=document.getElementById('csvtxt');ta.value=csv();ta.style.display='block';return copyText(ta.value,'Copied: paste into the sheet')}
  case'newpin':D.parent.pin='*';pinBuf='';pinMsg='';return go('pin');
 }});
document.addEventListener('change',e=>{const el=e.target.closest('[data-chg]');if(!el)return;const k=el.dataset.chg,Pr=D.profiles[ptab];
 if(k==='focus'){Pr.focus=el.value;if(Pr.mission&&Pr.mission.day===today()&&!Pr.mission.sp)Pr.mission.topic=Pr.focus}
 if(k==='efocus'){Pr.efocus=el.value;if(Pr.emission&&Pr.emission.day===today()&&!Pr.emission.sp)Pr.emission.topic=Pr.efocus}
 if(k==='estart'){const v=+el.value;Pr.eStart=v;Pr.eSets=1}
 if(k==='tokcap')D.parent.tokenCap=+el.value;if(k==='ttmax')Pr.ttMax=+el.value;if(k==='lock')D.parent.lock=el.value;save();render()});
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key;if(arcadeKey(e))return;
 if(view==='pin'){if(/^\d$/.test(k))pinKey(k);else if(k==='Backspace')pinKey('⌫');return}
 if(view==='spell'&&SW){if(SW.phase==='wrong'){if(k==='Enter'){e.preventDefault();spellNext()}return}if(/^[a-zA-Z]$/.test(k))typeLetter(k.toLowerCase());else if(k==='Backspace'){e.preventDefault();typeLetter('back')}else if(k==='Enter'){e.preventDefault();spellSubmit()}return}
 if(view==='game'&&G&&(G.id==='duel'||G.id==='lock')){if(G.phase!=='ans'){if(k==='Enter'&&G.id==='duel'){e.preventDefault();gameNext()}return}if(/^[a-zA-Z]$/.test(k))typeLetter(k.toLowerCase());else if(k==='Backspace'){e.preventDefault();typeLetter('back')}else if(k==='Enter'){e.preventDefault();G.id==='duel'?duelSubmit():lockSubmit()}return}
 if(view==='warm'&&W){if(W.phase==='wrong'){if(k==='Enter'){e.preventDefault();warmNext()}return}if(/^\d$/.test(k))press(k);else if(k==='Backspace'){e.preventDefault();press('⌫')}else if(k==='Enter'){e.preventDefault();warmSubmit()}return}
 if(view!=='sprint'||!SP)return;const q=SP.q;if(SP.phase==='right'||SP.phase==='reveal'){if(k==='Enter'){e.preventDefault();next()}return}
 if(q.type==='mc'){const i=parseInt(k,10);if(i>=1&&i<=q.options.length){SP.picked=q.options[i-1];submit(SP.picked)}return}
 if(q.type!=='num'&&q.type!=='frac')return;
 if(/^[0-9./]$/.test(k))press(k);else if(k==='Backspace'){e.preventDefault();press('⌫')}else if(k==='Enter'){e.preventDefault();submit(SP.input)}});
if(canSpeak)try{speechSynthesis.getVoices()}catch(e){}

/* start */
try{const q=new URLSearchParams(location.search).get('child');if(q&&KIDS[q]&&!D.parent.lockSet){D.parent.lock=q;D.parent.lockSet=q;if(KIDS[q].own)D.parent.show=q;save()}}catch(e){}
/* iPad and iPhone: Safari only allows speech after a tap, and may clear saved progress after 7 days unless the app is on the Home Screen */
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=!!(window.navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
document.addEventListener('pointerdown',function unlockSpeech(){document.removeEventListener('pointerdown',unlockSpeech,true);if(canSpeak)try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}},true);
const startId=D.parent.lock||'';
if(startId){P=D.profiles[startId];TV=TH[P.theme];view='home'}else view='pick';
render();window.__mqStarted=true;flush();
window.__MQ={TOPICS,ETOPICS,TH,setTV:v=>{TV=v},checkAns,speakable,TAGS,spellDiag,SPELL_SETS,PASSAGES,GRAM,st:()=>({SW,G,SP,W,view,P,D,AR,LN})};
