/* Maths Quest: English spelling practice, listening, on-screen keyboard and word games */

/* ---------- spelling lists: progress ---------- */
const liveSets=Pr=>{const a=[];for(let i=Pr.eStart;i<Math.min(SPELL_SETS.length,Pr.eStart+Pr.eSets);i++)a.push(i);return a};
const liveWords=Pr=>liveSets(Pr).flatMap(i=>SPELL_SETS[i].words.map(x=>x.w));
const spBox=(Pr,w)=>{const x=Pr.sp[w];return x&&x.seen?x.box:-1};
const spSetDone=(Pr,i)=>{const ws=SPELL_SETS[i].words;return ws.filter(x=>spBox(Pr,x.w)>=3).length>=Math.ceil(ws.length*.9)};
const spMastered=Pr=>liveWords(Pr).filter(w=>spBox(Pr,w)>=3).length;
function spRecord(w,ok,ms){const x=P.sp[w]||(P.sp[w]={box:0,seen:0,right:0,wrong:0,ms:[],due:0,last:''});x.seen++;
 if(ok){x.right++;x.ms.push(Math.min(ms,60000));if(x.ms.length>5)x.ms.shift();if(x.seen===1)x.box=3;else x.box=Math.min(5,x.box+1)}
 else{x.wrong++;x.box=Math.max(0,x.box-2)}x.due=dayIdx()+INTERVAL[x.box]}
function spCheckUnlock(){let unlocked=null;liveSets(P).forEach(i=>{if(spSetDone(P,i)&&!P.eBadges.some(b=>b.i===i))P.eBadges.push({i,day:today()})});
 const last=P.eStart+P.eSets-1;if(last<SPELL_SETS.length-1&&spSetDone(P,last)){P.eSets++;unlocked=last+1}return unlocked}
const sameWord=(a,b)=>String(a).trim().toLowerCase().replace(/[‘’]/g,"'")===String(b).trim().toLowerCase().replace(/[‘’]/g,"'");
function pickWords(n,opts){opts=opts||{};const today_=dayIdx(),L=liveWords(P),items=[];
 const due=shuffle(L.filter(w=>{const x=P.sp[w];return x&&x.seen&&x.box<5&&x.due<=today_})).sort((a,b)=>P.sp[a].box-P.sp[b].box);
 const unseen=shuffle(L.filter(w=>spBox(P,w)<0)),known=shuffle(L.filter(w=>spBox(P,w)>=3));
 const take=(arr,k)=>{for(const w of arr){if(items.length>=n||k<=0)break;if(!items.includes(w)&&(!opts.maxLen||w.length<=opts.maxLen)){items.push(w);k--}}};
 take(due,Math.ceil(n*.5));take(unseen,n-items.length-2);take(known,2);take(shuffle(L),n-items.length);if(items.length<n)take(shuffle(ALLWORDS.filter(x=>x.set<=P.eStart).map(x=>x.w)),n-items.length);return shuffle(items)}
const speakWord=w=>{const i=wordInfo(w);say(i?`${w}. ${i.sen} ... ${w}.`:w)};

/* ---------- volume card: shown before anything that needs listening ---------- */
let VOL=null;
function needVolume(next){VOL=next;go('vol')}
function vVol(){return topBar(back())+`<div class="card vol"><svg viewBox="0 0 120 100" class="volart" aria-hidden="true"><path d="M14 38h22l26-22v68L36 62H14z" fill="var(--acc)"/><path d="M76 34a22 22 0 0 1 0 32M88 24a36 36 0 0 1 0 52M100 14a50 50 0 0 1 0 72" fill="none" stroke="var(--acc)" stroke-width="7" stroke-linecap="round"/></svg>
 <h1 style="color:var(--ink)">Turn your volume up!</h1><p>This one needs listening. Press the <b>volume up</b> button on the side of your tablet, then tap <b>Test the sound</b>.</p>
 ${canSpeak?`<button class="big alt" data-act="voltest">${SPK} Test the sound</button><button class="big" data-act="volgo">I can hear it. Let’s go!</button>`:`<p class="fb sol"><b>This tablet can’t read words out loud.</b>Ask a grown-up to check the tablet’s text-to-speech settings.</p><button class="big" data-act="go:home">Back</button>`}
 <p class="csoft small" style="margin-top:12px">Can’t hear anything? Check the tablet isn’t on silent, and that headphones are plugged in properly.</p></div>`}

/* ---------- on-screen keyboard (avoids the tablet keyboard’s predictive text) ---------- */
function kbdHTML(colour){const rows=['qwertyuiop','asdfghjkl','zxcvbnm'];colour=colour||{};
 return `<div class="kb" aria-label="Keyboard">${rows.map((r,i)=>`<div class="kbr">${[...r].map(c=>`<button data-act="kb:${c}" class="${colour[c]||''}">${c}</button>`).join('')}${i===2?`<button data-act="kb:back" class="wide" aria-label="Delete">⌫</button>`:''}</div>`).join('')}</div>`}

/* ---------- spelling practice (the English warm-up) ---------- */
let SW=null;
function startSpell(){SW={items:pickWords(youngKid()?8:10),i:0,input:'',phase:'ans',t0:Date.now(),right:0,wrong:0,re:{},startM:spMastered(P)};needVolume('spellgo')}
function spellGo(){go('spell');const w=SW.items[0];setTimeout(()=>{if(view==='spell')speakWord(w)},350)}
function spellSubmit(){if(!SW||SW.phase!=='ans'||!SW.input)return;const w=SW.items[SW.i],ok=sameWord(SW.input,w),ms=Date.now()-SW.t0;spRecord(w,ok,ms);
 const tag=ok?'':spellDiag(w,SW.input);logAns({mode:'spelling',topic:'English: Spelling',step:SPELL_SETS[(wordInfo(w)||{set:0}).set].n,q:`Spell “${w}”`,given:SW.input,ans:w,res:ok?'right':'wrong',ms,tag});
 if(ok){SW.right++;P.pts+=3;SW.phase='right';save();render();autoT=setTimeout(spellNext,900)}
 else{SW.wrong++;SW.phase='wrong';SW.given=SW.input;if(!SW.re[w]){SW.re[w]=1;SW.items.splice(Math.min(SW.items.length,SW.i+3),0,w)}save();render()}}
function spellNext(){clearTimeout(autoT);if(!SW)return;SW.i++;SW.input='';SW.phase='ans';SW.t0=Date.now();
 if(SW.i>=SW.items.length){P.pts+=engX2()?20:10;P.eWarmups++;markActive();missionFor('english').tt=true;SW.unlocked=spCheckUnlock();SW.token=earnToken(engX2()?2:1);save();go('sdone');if(SW.unlocked!=null||SW.right>=SW.items.length*.8)confetti();checkMission('english')}
 else{render();const w=SW.items[SW.i];setTimeout(()=>{if(view==='spell')speakWord(w)},250)}}
function diffHTML(given,word){const g=String(given).toLowerCase(),w=String(word);let out='';for(let i=0;i<w.length;i++)out+=`<span class="${g[i]&&g[i]===w[i].toLowerCase()?'':'dif'}">${esc(w[i])}</span>`;return out}
function vSpell(){const w=SW.items[SW.i],tot=SW.items.length,info=wordInfo(w)||{sen:''};let fb='';
 if(SW.phase==='right')fb=`<div class="wfb">${esc(pick(TV.cheers))}</div>`;
 if(SW.phase==='wrong')fb=`<div class="fb sol"><b>It’s spelled: <span class="spellw">${diffHTML(SW.given,w)}</span></b>The coloured letters are the ones to watch. This word will come back in a moment.</div><button class="big" data-act="snext">Got it</button>`;
 return `<div class="top">${back('home','Stop')}<div class="chips"><span class="chip">${Math.min(SW.i+1,tot)} of ${tot}</span><span class="chip">${ptsIcon()} ${P.pts}</span></div></div>
 <div class="wbar"><i style="width:${Math.round(SW.i/tot*100)}%"></i></div>
 <div class="card"><div class="qhead"><span>${esc(TV.eWarm)}${SW.re[w]&&SW.items.indexOf(w)<SW.i?' · second look':''}</span><span class="volnote">🔊 Volume up</span></div>
 <button class="hear" data-act="hearw">${SPK}<span>Hear the word</span></button>
 ${SW.phase==='ans'?`<p class="csoft small" style="text-align:center;margin:0 0 6px">Listen, then type the word you hear.</p>`:`<p class="sen">${esc(info.sen)}</p>`}
 <div class="answer wans ${SW.phase==='right'?'isok':SW.phase==='wrong'?'isno':''}"><span id="inp">${esc(SW.phase==='wrong'?SW.given:SW.input)}</span>${SW.phase==='ans'?'<span class="caret"></span>':''}</div>
 ${fb}${SW.phase==='ans'?kbdHTML()+`<button class="big" data-act="scheck">Check</button>`:''}</div>`}
function vSdone(){const gained=spMastered(P)-SW.startM,m=missionFor('english');return topBar()+`<div class="card"><h1 style="color:var(--ink)">${SW.wrong===0?'Perfect spelling!':TV.eWarm+' done!'}</h1>
 <p><b>${SW.right}</b> spelled right.${gained>0?` <b>${gained}</b> more word${gained===1?'':'s'} mastered.`:''}</p>
 ${SW.unlocked!=null?`<div class="fb good"><b>New word list unlocked!</b>You’ve mastered “${esc(SPELL_SETS[SW.unlocked-1].n)}”. Next up: “${esc(SPELL_SETS[SW.unlocked].n)}”.</div>`:''}
 ${tokenLine(SW.token)}<button class="big" data-act="${m.sp?'go:home':'start:'+recommended('english').id}">${m.sp?'Back home':'Next: '+TV.sprint}</button><div class="row" style="margin-top:12px">${back('words','My word lists')}${back('home','Home')}</div></div>`}
function vWords(){const L=liveSets(P);
 return topBar(back())+`<h1>My word lists</h1><p class="soft">${spMastered(P)} of ${liveWords(P).length} words mastered. Tap a word to hear it (volume up!).</p>
 ${SPELL_SETS.map((s,i)=>{const lock=i>=P.eStart+P.eSets,past=i<P.eStart,done=spSetDone(P,i);return `<div class="card wlist${lock?' locked':''}"><div class="qhead"><b class="ft" style="font-size:19px;color:var(--ink)">${i+1}. ${esc(s.n)}</b><span>${lock?'Locked':done?'Mastered!':past?'Earlier list':`${s.words.filter(x=>spBox(P,x.w)>=3).length} / 10`}</span></div>
  ${lock?'':`<div class="wchips">${s.words.map(x=>{const b=spBox(P,x.w);return `<button data-act="hear:${esc(x.w)}" style="${b>=0?`background:${BOXCOL[b]}`:''}">${esc(x.w)}</button>`}).join('')}</div>`}</div>`}).join('')}
 <button class="big" data-act="spell">${missionFor('english').tt?'Practise again':'Start '+TV.eWarm}</button>`}

/* ---------- games ---------- */
const LOCK4=[['frog','a small green animal that hops'],['moon','it shines in the night sky'],['star','it twinkles at night'],['fish','it swims in the sea'],['cake','you eat it at a birthday party'],['bell','it rings'],['door','you open it to go into a room'],['lamp','it gives you light'],['milk','a white drink'],['nest','a bird’s home'],['ring','you wear it on your finger'],['sock','you wear it on your foot'],['tree','it has leaves and branches'],['wand','a wizard waves it'],['goal','you score one in football'],['kick','what you do to a ball with your foot'],['team','a group of players'],['rain','water falling from clouds'],['boat','it floats on water'],['snow','cold and white, it falls in winter'],['king','he wears a crown'],['bird','it has feathers and wings'],['hand','it has five fingers'],['book','you read it']];
const LOCK5=[['chair','you sit on it'],['train','it runs on a track'],['cloud','white and fluffy in the sky'],['horse','an animal you can ride'],['ghost','a spooky see-through spirit'],['plant','it grows in soil'],['smile','your mouth does this when you are happy'],['brush','you use it on your hair or teeth'],['crown','a king or queen wears it'],['dream','something you see when you sleep'],['magic','what wizards do'],['witch','she rides a broomstick'],['score','the number of goals'],['pitch','where football is played'],['coach','the person who trains a team'],['cheer','what the crowd does when you score'],['shirt','you wear it on top'],['tiger','a big striped cat'],['apple','a red or green fruit'],['beach','sand by the sea'],['night','when it is dark'],['spell','what a wizard casts'],['house','where people live'],['water','you drink it'],['snake','a long animal with no legs']];
const GAMES=[
 {id:'duel',name:{magic:'Spell Duel',football:'Penalty Shoot-out'},blurb:{magic:'Spell the word you hear to blast the dragon.',football:'Spell the word you hear to score past the keeper.'},listen:true},
 {id:'lock',name:{magic:'Unlock the Spellbook',football:'Crack the Locker Code'},blurb:{magic:'Guess the secret word in 6 tries.',football:'Guess the secret word in 6 tries.'}},
 {id:'build',name:{magic:'Sentence Builder',football:'Sentence Builder'},blurb:{magic:'Put jumbled words in order.',football:'Put jumbled words in order.'}},
 {id:'hunt',name:{magic:'Word Hunt',football:'Word Hunt'},blurb:{magic:'Find every noun, verb or adjective.',football:'Find every noun, verb or adjective.'}},
 {id:'mix',name:{magic:'Potion Mix',football:'Transfer Shuffle'},blurb:{magic:'Unscramble the letters from the clue.',football:'Unscramble the letters from the clue.'}}];
const gameName=id=>GAMES.find(g=>g.id===id).name[P.theme];
let G=null;
function startGame(id){if(id==='duel'){G={id,words:pickWords(8),i:0,input:'',phase:'ans',you:0,them:0,t0:0,log:[]};return needVolume('duelgo')}
 if(id==='lock'){const five=P.eStart+P.eSets>=5,[w,clue]=pick(five?LOCK5:LOCK4);G={id,word:w,clue,guesses:[],input:'',showClue:false,phase:'ans'}}
 if(id==='build'){const lv=stat('esent').level,pool=lv>=2||!youngKid()?ORDER2.concat(lv>=2?[]:ORDER1):ORDER1;G={id,qs:shuffle(pool).slice(0,5).map(orderQ),i:0,ord:[],tries:0,score:0,phase:'ans'}}
 if(id==='hunt'){const lv=stat('egram').level,tags=lv>=6?['N','V','A','Av']:lv>=3?['N','V','A']:lv>=2?['N','V']:['N'];G={id,rounds:Array.from({length:5},()=>{const t=pick(tags);let s,k=0;do{s=pick(GRAM);k++}while(!s.some(x=>x.t===t)&&k<40);return{t,s}}),i:0,found:[],miss:0,totalMiss:0,score:0,phase:'ans'}}
 if(id==='mix'){const ws=pickWords(6,{maxLen:9});G={id,items:ws.map(w=>{let l;do{l=shuffle([...w.toLowerCase()])}while(l.join('')===w.toLowerCase()&&w.length>2);return{w,letters:l}}),i:0,picked:[],tries:0,score:0,phase:'ans'}}
 G.t0=Date.now();go('game')}
function duelGo(){G.t0=Date.now();go('game');const w=G.words[0];setTimeout(()=>{if(view==='game')speakWord(w)},350)}
function gameLog(q,given,ans,ok,tag){logAns({mode:'game',topic:'English: '+gameName(G.id),step:'',q,given,ans,res:ok?'right':'wrong',ms:Date.now()-(G.t0||Date.now()),tag:tag||''})}
function endGame(stars,line){G.phase='end';G.stars=stars;G.line=line;P.pts+=5*stars;P.games=(P.games||0)+1;markActive();save();go('gdone');if(stars>=3)confetti()}
/* duel */
function duelSubmit(){if(G.phase!=='ans'||!G.input)return;const w=G.words[G.i],ok=sameWord(G.input,w);spRecord(w,ok,Date.now()-G.t0);gameLog(`Spell “${w}”`,G.input,w,ok,ok?'':spellDiag(w,G.input));
 if(ok)G.you++;else G.them++;G.phase=ok?'hit':'miss';G.given=G.input;save();render()}
function duelNext(){G.i++;G.input='';G.phase='ans';G.t0=Date.now();if(G.i>=G.words.length){const s=G.you>=8?3:G.you>=6?3:G.you>=4?2:1;return endGame(s,P.theme==='magic'?(G.you>G.them?`You beat the dragon ${G.you}–${G.them}!`:`The dragon won this time, ${G.them}–${G.you}. Try again!`):(G.you>G.them?`You won the shoot-out ${G.you}–${G.them}!`:`The keeper won this time, ${G.them}–${G.you}. Try again!`))}render();const nw=G.words[G.i];setTimeout(()=>{if(view==='game')speakWord(nw)},250)}
function duelArt(){const fb=P.theme==='football',hit=G.phase==='hit',miss=G.phase==='miss';
 if(fb)return `<svg viewBox="0 0 320 130" class="garts" aria-hidden="true"><rect width="320" height="130" rx="14" fill="#1D7A3B"/><path d="M60 118V20h200v98" fill="none" stroke="#fff" stroke-width="5"/><g stroke="#fff" opacity=".35">${[1,2,3,4,5,6,7,8,9].map(i=>`<line x1="${60+i*20}" y1="20" x2="${60+i*20}" y2="118"/>`).join('')}${[1,2,3,4].map(i=>`<line x1="60" y1="${20+i*20}" x2="260" y2="${20+i*20}"/>`).join('')}</g>
  <g transform="translate(${miss?175:150} ${hit?78:70})"><circle cx="10" cy="-26" r="10" fill="#F5C08A"/><rect x="-6" y="-16" width="32" height="34" rx="6" fill="#F2C230"/><path d="M-6 -8l-${miss?6:18} -${miss?24:6}M26 -8l${miss?6:18} -${miss?24:6}" stroke="#F2C230" stroke-width="7" stroke-linecap="round"/><rect x="-2" y="18" width="10" height="22" fill="#222"/><rect x="14" y="18" width="10" height="22" fill="#222"/></g>
  <circle cx="${hit?232:miss?190:160}" cy="${hit?40:miss?50:112}" r="10" fill="#fff" stroke="#222" stroke-width="2"/></svg>`;
 const hp=8-G.you;return `<svg viewBox="0 0 320 130" class="garts" aria-hidden="true"><rect width="320" height="130" rx="14" fill="#2E2166"/><g fill="#FFF3C4">${[[30,20],[290,30],[260,90],[60,100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>
  <g transform="translate(205 30)"><path d="M10 60q-20-30 10-50q30-10 45 15l20-8-8 20q10 25-15 35z" fill="${hit?'#E8604C':'#3FA56B'}"/><circle cx="55" cy="22" r="4" fill="#fff"/><path d="M20 30l-30-25 15 30z" fill="#2E8A55"/>${miss?'<path d="M75 40q30 0 40-10" stroke="#F7C948" stroke-width="6" fill="none"/>':''}</g>
  <g transform="translate(40 50)"><polygon points="20,0 40,40 0,40" fill="var(--acc)"/><circle cx="20" cy="48" r="10" fill="#F5C08A"/><rect x="8" y="58" width="24" height="30" rx="5" fill="var(--acc)"/>${hit?'<path d="M40 50L180 20" stroke="#F7C948" stroke-width="5" stroke-dasharray="8 6"/>':''}</g>
  <g>${Array.from({length:8},(_,i)=>`<rect x="${200+i*13}" y="112" width="10" height="8" rx="2" fill="${i<hp?'#E8604C':'#ffffff33'}"/>`).join('')}</g></svg>`}
function vDuel(){const w=G.words[G.i],fb=P.theme==='football';let msg='';
 if(G.phase==='hit')msg=`<div class="fb good"><b>${fb?'GOAL!':'Direct hit!'}</b>“${esc(w)}” is right.</div><button class="big" data-act="gnext">Next</button>`;
 if(G.phase==='miss')msg=`<div class="fb sol"><b>${fb?'Saved!':'The dragon dodged!'}</b>It’s spelled <span class="spellw">${diffHTML(G.given,w)}</span>.</div><button class="big" data-act="gnext">Next</button>`;
 return `<div class="top">${back('games','Stop')}<div class="chips"><span class="chip">${fb?'You':'You'} ${G.you} – ${G.them} ${fb?'Keeper':'Dragon'}</span><span class="chip">${G.i+1} of ${G.words.length}</span></div></div>
 <div class="card">${duelArt()}<button class="hear" data-act="hearg">${SPK}<span>Hear the word</span></button>
 <div class="answer wans ${G.phase==='hit'?'isok':G.phase==='miss'?'isno':''}"><span id="inp">${esc(G.phase==='miss'?G.given:G.input)}</span>${G.phase==='ans'?'<span class="caret"></span>':''}</div>
 ${msg}${G.phase==='ans'?kbdHTML()+`<button class="big" data-act="gcheck">${fb?'Shoot!':'Cast!'}</button>`:''}</div>`}
/* word lock (a gentle Wordle) */
function lockMarks(g,w){const r=Array(g.length).fill('x'),left={};[...w].forEach((c,i)=>{if(g[i]===c)r[i]='g';else left[c]=(left[c]||0)+1});[...g].forEach((c,i)=>{if(r[i]!=='g'&&left[c]){r[i]='y';left[c]--}});return r}
function lockSubmit(){const L=G.word.length;if(G.phase!=='ans'||G.input.length!==L){if(G.input.length<L)toast(`The word has ${L} letters.`);return}
 G.guesses.push(G.input);const win=G.input===G.word;G.input='';
 if(win||G.guesses.length>=6){gameLog(`Word Lock (${L} letters)`,G.guesses.join(', '),G.word,win,'');G.phase=win?'win':'lose';render();
  const g0=G;setTimeout(()=>{if(G!==g0||view!=='game')return;endGame(win?(G.guesses.length<=3?3:G.guesses.length<=5?2:1):1,win?`You found “${G.word}” in ${G.guesses.length} ${G.guesses.length===1?'try':'tries'}!`:`The word was “${G.word}”. So close! Try another one.`)},1300);return}
 render()}
function vLock(){const L=G.word.length,rows=[];for(let r=0;r<6;r++){const g=G.guesses[r],cur=r===G.guesses.length&&G.phase==='ans';const marks=g?lockMarks(g,G.word):[];
  rows.push(`<div class="lrow" style="grid-template-columns:repeat(${L},1fr)">${Array.from({length:L},(_,i)=>{const ch=g?g[i]:cur?(G.input[i]||''):'';return `<span class="lt ${g?marks[i]:''}${cur&&G.input[i]?' f':''}">${esc(ch)}</span>`}).join('')}</div>`)}
 const col={};G.guesses.forEach(g=>lockMarks(g,G.word).forEach((m,i)=>{const c=g[i],rank={g:3,y:2,x:1};if(!col[c]||rank[m]>rank[col[c]])col[c]=m}));
 return `<div class="top">${back('games','Stop')}<div class="chips"><span class="chip">Try ${Math.min(G.guesses.length+1,6)} of 6</span></div></div>
 <div class="card"><p class="csoft small" style="margin:0 0 8px">Guess the ${L}-letter word. <span class="lt g mini">a</span> right letter, right place · <span class="lt y mini">a</span> in the word, wrong place · <span class="lt x mini">a</span> not in the word.</p>
 <div class="lgrid">${rows.join('')}</div>
 ${G.showClue?`<p class="fb hint"><b>Clue</b>${esc(cap(G.clue))}.</p>`:`<button class="ghost" data-act="lclue" style="color:var(--ink);margin:8px 0">Show a clue</button>`}
 ${G.phase==='ans'?kbdHTML(Object.fromEntries(Object.entries(col).map(([c,m])=>[c,'k'+m])))+`<button class="big" data-act="gcheck">Try this word</button>`:`<div class="fb ${G.phase==='win'?'good':'sol'}"><b>${G.phase==='win'?'Unlocked!':'Locked out!'}</b>The word was “${esc(G.word)}”.</div>`}</div>`}
/* sentence builder & word hunt & potion mix */
function vBuild(){const q=G.qs[G.i];let fb='';
 if(G.phase==='right')fb=`<div class="fb good"><b>${esc(pick(TV.cheers))}</b>${esc(q.sol)}</div><button class="big" data-act="gnext">Next</button>`;
 if(G.phase==='retry')fb=`<div class="fb hint"><b>Not quite. Try again!</b>${esc(q.hint)}</div>`;
 if(G.phase==='reveal')fb=`<div class="fb sol"><b>Here’s the sentence:</b>${esc(q.sol)}</div><button class="big" data-act="gnext">Next</button>`;
 return `<div class="top">${back('games','Stop')}<div class="chips"><span class="chip">${G.i+1} of ${G.qs.length}</span><span class="chip">Score ${G.score}</span></div></div>
 <div class="card"><div class="qtext long">${esc(q.prompt)}</div>${orderHTML(q,G.ord,G.phase==='ans'||G.phase==='retry')}${fb}${G.phase==='ans'||G.phase==='retry'?`<button class="big" data-act="gcheck" ${G.ord.length<q.tiles.length?'disabled style="opacity:.5"':''}>Check</button>`:''}</div>`}
function buildSubmit(){const q=G.qs[G.i];if(G.ord.length<q.tiles.length)return;const s=G.ord.map(i=>q.tiles[i]).join(' '),ok=s===q.ans;G.tries++;
 if(ok){G.score+=G.tries===1?2:1;G.phase='right';gameLog(q.sol,s,q.ans,true)}else if(G.tries===1){G.phase='retry';G.ord=[]}else{G.phase='reveal';gameLog(q.sol,s,q.ans,false,'')}render()}
function vHunt(){const R=G.rounds[G.i],idx=R.s.map((x,i)=>x.t===R.t?i:-1).filter(i=>i>=0),done=idx.every(i=>G.found.includes(i)),name=TAGNAME[R.t].split(' (')[0];
 return `<div class="top">${back('games','Stop')}<div class="chips"><span class="chip">${G.i+1} of 5</span><span class="chip">Score ${G.score}</span></div></div>
 <div class="card"><div class="qtext long">Tap every ${esc(name)}.</div><p class="qsub">A ${esc(TAGNAME[R.t])}. There ${idx.length===1?'is 1':'are '+idx.length} to find.</p>
 <div class="wtaps">${R.s.map((x,i)=>x.t==='X'&&/^[.?!]$/.test(x.w)?`<span class="punct">${esc(x.w)}</span>`:`<button class="wtap ${G.found.includes(i)?'ok':''}${G.flash===i?' no':''}" data-act="hunt:${i}" ${done?'disabled':''}>${esc(x.w)}</button>`).join('')}</div>
 ${done?`<div class="fb good"><b>All found!</b>${G.miss?`${G.miss} wrong tap${G.miss>1?'s':''} on the way.`:'No wrong taps!'}</div><button class="big" data-act="gnext">Next</button>`:`<p class="csoft small">Found ${G.found.length} of ${idx.length}</p>`}</div>`}
function huntTap(i){const R=G.rounds[G.i];if(G.found.includes(i))return;const ok=R.s[i].t===R.t;
 if(ok){G.found.push(i);G.flash=null;const idx=R.s.map((x,j)=>x.t===R.t?j:-1).filter(j=>j>=0);if(idx.every(j=>G.found.includes(j))){G.score+=G.miss===0?2:1;gameLog(`Tap every ${TAGNAME[R.t].split(' (')[0]}: ${R.s.map(x=>x.w).join(' ')}`,G.miss?`${G.miss} wrong taps`:'all right',idx.map(j=>R.s[j].w).join(', '),G.miss===0,G.miss?'wrongWord':'')}}
 else{G.miss++;G.totalMiss++;G.flash=i;toast(`“${R.s[i].w}” isn’t ${R.t==='A'||R.t==='Av'?'an':'a'} ${TAGNAME[R.t].split(' (')[0]}.`)}render()}
function vMix(){const it=G.items[G.i],w=it.w,info=wordInfo(w)||{sen:''},clue=info.sen.replace(new RegExp('\\b'+w+'\\b','i'),'_____'),built=G.picked.map(i=>it.letters[i]).join('');let fb='';
 if(G.phase==='right')fb=`<div class="fb good"><b>${esc(pick(TV.cheers))}</b>${esc(info.sen)}</div><button class="big" data-act="gnext">Next</button>`;
 if(G.phase==='reveal')fb=`<div class="fb sol"><b>The word was “${esc(w)}”.</b>${esc(info.sen)}</div><button class="big" data-act="gnext">Next</button>`;
 return `<div class="top">${back('games','Stop')}<div class="chips"><span class="chip">${G.i+1} of ${G.items.length}</span><span class="chip">Score ${G.score}</span></div></div>
 <div class="card"><div class="qtext long">Unscramble the word.</div><p class="fb hint" style="margin-top:0"><b>Clue</b>${esc(clue)}</p>
 <div class="slots">${it.letters.map((_,i)=>`<span class="slot">${esc(built[i]||'')}</span>`).join('')}</div>
 ${G.phase==='ans'?`<div class="mixl">${it.letters.map((c,i)=>`<button class="wt" data-act="mixp:${i}" ${G.picked.includes(i)?'disabled':''}>${esc(c)}</button>`).join('')}</div>
 <div class="row" style="justify-content:center;margin-top:10px"><button class="ghost" style="color:var(--ink)" data-act="mixback">⌫ Undo</button><button class="ghost" style="color:var(--ink)" data-act="mixclear">Start again</button></div>${G.tries?'<p class="csoft small" style="text-align:center">Not quite, try again!</p>':''}`:''}${fb}</div>`}
function mixPick(i){const it=G.items[G.i];if(G.phase!=='ans'||G.picked.includes(i))return;G.picked.push(i);
 if(G.picked.length===it.letters.length){const s=G.picked.map(j=>it.letters[j]).join('');if(sameWord(s,it.w)){G.score+=G.tries?1:2;G.phase='right';gameLog(`Unscramble ${it.letters.join('')}`,s,it.w,true)}
  else{G.tries++;if(G.tries>=2){G.phase='reveal';gameLog(`Unscramble ${it.letters.join('')}`,s,it.w,false,spellDiag(it.w,s))}else{const g0=G;setTimeout(()=>{if(G!==g0||view!=='game')return;G.picked=[];render()},700)}}}render()}
function gameNext(){const id=G.id;
 if(id==='duel')return duelNext();
 G.i++;G.phase='ans';G.tries=0;G.ord=[];G.found=[];G.miss=0;G.picked=[];G.flash=null;
 const n=id==='build'?G.qs.length:id==='hunt'?5:G.items.length;
 if(G.i>=n){const max=n*2,s=G.score>=max*.85?3:G.score>=max*.5?2:1;return endGame(s,`You scored ${G.score} out of ${max}.`)}render();window.scrollTo(0,0)}
function orderHTML(q,ord,live){const built=ord.map((ti,j)=>`<button class="wt on" data-act="untile:${j}" ${live?'':'disabled'}>${esc(q.tiles[ti])}</button>`).join('');
 return `<div class="built">${built||'<span class="csoft small">Tap the words below…</span>'}</div><div class="pool">${q.tiles.map((t,i)=>`<button class="wt" data-act="tile:${i}" ${!live||ord.includes(i)?'disabled':''}>${esc(t)}</button>`).join('')}</div>`}
function vGame(){return({duel:vDuel,lock:vLock,build:vBuild,hunt:vHunt,mix:vMix})[G.id]()}
function vGdone(){return topBar()+`<div class="card"><h1 style="color:var(--ink)">${esc(gameName(G.id))}</h1>
 <div class="stars" aria-label="${G.stars} of 3 stars">${[1,2,3].map(i=>`<svg viewBox="0 0 40 40" class="${i<=G.stars?'on':''}"><polygon points="${star(20,21,18,8)}"/></svg>`).join('')}</div>
 <p style="font-size:19px">${esc(G.line)}</p><p class="csoft">+${5*G.stars} ${TV.pts}</p>
 <button class="big" data-act="game:${G.id}">Play again</button><div class="row" style="margin-top:12px">${back('games','More games')}${back('home','Home')}</div></div>`}
function vGames(){return topBar(back())+`<h1>Word games</h1><p class="soft">They get harder as your English levels go up.</p>
 <div class="gtiles">${GAMES.map(g=>`<button class="tile gtile" data-act="game:${g.id}"><span class="tn">${esc(g.name[P.theme])}</span><span class="ts">${esc(g.blurb[P.theme])}${g.listen?' 🔊':''}</span></button>`).join('')}</div>`}
