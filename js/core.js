/* Maths Quest: shared helpers, themes, drawings and art */
/* ============ helpers ============ */
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const clean=v=>Math.round(v*1e6)/1e6;
const f=v=>Math.round(v*10)/10;
const num=v=>Number(v).toLocaleString('en-GB');
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fracify=s=>s.replace(/(\d+)\/(\d+)/g,'<span class="fr"><i>$1</i><i>$2</i></span>');
const pounds=p=>'£'+(p/100).toFixed(2);
const pp=p=>p>=100?pounds(p):p+'p';
const dayStr=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>dayStr(new Date());
const yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dayStr(d)};
const dayIdx=()=>{const d=new Date();return Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5)};
const uniq=a=>[...new Set(a)];
function poly(cx,cy,r,n,rot){const p=[],r0=(rot==null?-90:rot)*Math.PI/180;for(let i=0;i<n;i++){const a=r0+i*2*Math.PI/n;p.push(f(cx+r*Math.cos(a))+','+f(cy+r*Math.sin(a)))}return p.join(' ')}
function star(cx,cy,R,r){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;p.push(f(cx+rr*Math.cos(a))+','+f(cy+rr*Math.sin(a)))}return p.join(' ')}

/* ============ themes ============ */
const TEAMS=['Kelpie Rovers','Lochside Albion','Pinewood Athletic','Harbourgate City','Ardmore United','Glenburn Wanderers'];
const PLAYERS=['Rory','Isla','Kai','Mia','Fin','Ellie','Zak','Ruby'];
const TOWERS=['Moon Tower','Sun Tower','Star Tower','Comet Tower'];
const TH={
 magic:{id:'magic',label:'Magic school',school:'Moonbright Academy',spell:'spell',spells:'spells',warm:'Spell practice',warmSub:'Cast your times-table spells',sprint:'Lesson',pts:'stardust',
  sticker:'charm',book:'Charm collection',eWarm:'Word scrolls',eWarmSub:'Hear a word, then spell it',badge:'Spell badge',item:'stars',shape:'star',people:'apprentices',obj:'wand',liquid:'potion',
  colours:[['Moonlight purple','#7B4FE0'],['Starlight blue','#2F7DE1'],['Enchanted teal','#0F9486'],['Rose quartz','#D2427A'],['Dragon orange','#E06A1B']],
  things:['potions','spellbooks','feathers','crystals','toadstools','wands'],
  shop:[['a potion','potions'],['a spellbook','spellbooks'],['a feather quill','feather quills'],['a crystal','crystals'],['a bag of toadstools','bags of toadstools'],['a jar of wand polish','jars of wand polish']],
  cats:['Owls','Toads','Cats','Pixies','Dragons'],
  events:['Potions class','Broomstick club','Spell practice','The owl post round','Charms class'],
  big:n=>`The castle library has ${num(n)} books.`,
  units:[['the height of the castle tower','metres'],['the length of a magic wand','centimetres'],['how much potion is in a cauldron','litres'],['a spoonful of potion','millilitres'],['the weight of a bag of toadstools','kilograms'],['the weight of an owl feather','grams']],
  cheers:['Spellbinding!','Magic!','Brilliant spellwork!','Wand-erful!','Sparkling!','Top of the class!'],
  breaks:['Stretch up tall like a wizard’s hat, then touch your toes 5 times.','Flap your owl wings 10 times.','Stir a giant cauldron: 5 big circles one way, 5 the other.','Freeze like a castle statue for 10 seconds.','Tiptoe like you’re sneaking past a sleeping dragon, there and back.','Get a glass of water: every wizard needs a drink.']},
 football:{id:'football',label:'Football',school:'Kelpie Rovers',spell:'drill',spells:'drills',warm:'Training drills',warmSub:'Warm up with your times tables',sprint:'Match',pts:'goals',
  sticker:'trophy',book:'Trophy cabinet',eWarm:'Spelling drills',eWarmSub:'Listen, then spell the word',badge:'Cap',item:'footballs',shape:'ball',people:'players',obj:'pencil',liquid:'water',
  colours:[['Maroon','#7A1F3D'],['Navy','#1D3A8A'],['Red','#C8312F'],['Sky blue','#2C8FD0'],['Orange','#E06A1B'],['Black','#26262B']],
  things:['footballs','tickets','scarves','programmes','cones','shirts'],
  shop:[['a match ticket','match tickets'],['a scarf','scarves'],['a programme','programmes'],['a pie','pies'],['a drink','drinks'],['a pack of stickers','packs of stickers']],
  cats:null,
  events:['Training','The first half','The penalty shoot-out practice','The warm-up','Team talk'],
  big:n=>`The crowd at the ${pick(TEAMS)} game was ${num(n)}.`,
  units:[['the length of a football pitch','metres'],['the length of a football boot','centimetres'],['how much water is in a big team water tank','litres'],['a sip of water','millilitres'],['the weight of a bag of footballs','kilograms'],['the weight of a match ticket','grams']],
  cheers:['Goal!','Back of the net!','What a strike!','Top bins!','Hat-trick hero!','Man of the match!'],
  breaks:['Do 10 pretend keepy-uppies.','Jog on the spot for 20 seconds, like a warm-up.','Do 5 big goalkeeper jumps, reaching up high.','Get a drink of water, like at half-time.','Stretch your legs: touch your toes 5 times.','Do a goal celebration dance for 10 seconds!']}
};
let TV=TH.magic;
const catsNow=()=>TV.cats||PLAYERS.slice(0,5);
const ptsIcon=()=>TV.id==='magic'?`<svg viewBox="0 0 20 20"><polygon points="${star(10,10.5,9,4)}" fill="#F7C948"/></svg>`:`<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5" fill="#fff" stroke="#222" stroke-width="1.5"/><polygon points="${poly(10,10,3.5,5)}" fill="#222"/></svg>`;

/* ============ drawings for questions ============ */
const SV=(w,h,inner,mx)=>`<svg viewBox="0 0 ${w} ${h}" class="vis" style="max-width:${mx||Math.round(w*1.3)}px" aria-hidden="true">${inner}</svg>`;
const T=(x,y,s,cls,a)=>`<text x="${f(x)}" y="${f(y)}" class="${cls||'vt'}" text-anchor="${a||'middle'}" dominant-baseline="middle">${s}</text>`;
function blocksSVG(n){const t=Math.floor(n/10),o=n%10;let s='',x=10;
 for(let i=0;i<t;i++){for(let j=0;j<10;j++)s+=`<rect x="${x}" y="${10+j*14}" width="14" height="14" class="blk"/>`;x+=22}
 x+=12;for(let j=0;j<o;j++)s+=`<rect x="${x+(j%3)*20}" y="${10+Math.floor(j/3)*20}" width="14" height="14" class="blk"/>`;
 return SV(Math.max(x+70,180),160,s)}
const COIN={1:[17,'cu','1p'],2:[21,'cu','2p'],5:[15,'ag','5p'],10:[20,'ag','10p'],20:[18,'ag','20p',7],50:[23,'ag','50p',7],100:[20,'au','£1',12],200:[24,'bi','£2']};
function coinsSVG(list){const W=360;let x=12,y=30,rh=48,s='',mx=0;
 list.forEach(v=>{if(v>=500){const w=100,h=52;if(x+w>W-8){x=12;y+=rh+10}s+=`<rect x="${x}" y="${y-26}" width="${w}" height="${h}" rx="6" class="note n${v}"/>`+T(x+w/2,y+1,'£'+v/100,'cl');x+=w+10;mx=Math.max(mx,x);return}
  const [r,c,l,n]=COIN[v];if(x+2*r>W-8){x=12;y+=rh+10}const cx=x+r;
  s+=n?`<polygon points="${poly(cx,y,r,n)}" class="coin ${c}"/>`:`<circle cx="${cx}" cy="${y}" r="${r}" class="coin ${c}"/>`;
  if(c==='bi')s+=`<circle cx="${cx}" cy="${y}" r="${r-7}" class="coin ag"/>`;
  s+=T(cx,y+1,l,'cl');x+=2*r+10;mx=Math.max(mx,x)});
 mx=Math.max(mx,x);return SV(mx+2,y+34,s,Math.round((mx+2)*1.7))}
function nlineSVG(a,b,step,every,mark){const W=360,X=v=>24+(v-a)/(b-a)*(W-48);let s=`<line x1="16" y1="62" x2="${W-16}" y2="62" class="nl"/>`;
 for(let v=a;v<=b+1e-9;v+=step){const big=Math.abs((v-a)/every-Math.round((v-a)/every))<1e-9;s+=`<line x1="${f(X(v))}" y1="${big?50:55}" x2="${f(X(v))}" y2="${big?74:69}" class="nl"/>`;if(big)s+=T(X(v),90,num(clean(v)),'vt')}
 if(mark!=null)s+=`<path d="M${f(X(mark))} 47 l-9 -15 h18z" class="mk"/>`+T(X(mark),18,num(mark),'vtb');
 return SV(W,102,s,440)}
function pizzaSVG(n,d){const c=90,r=80;let s='';for(let i=0;i<d;i++){const a0=(-90+i*360/d)*Math.PI/180,a1=(-90+(i+1)*360/d)*Math.PI/180;
  s+=`<path d="M${c} ${c} L${f(c+r*Math.cos(a0))} ${f(c+r*Math.sin(a0))} A${r} ${r} 0 0 1 ${f(c+r*Math.cos(a1))} ${f(c+r*Math.sin(a1))}Z" class="${i<n?'fon':'foff'}"/>`}
 return SV(180,180,s,240)}
function fbarSVG(rows){const W=320;let s='';rows.forEach(([n,d],k)=>{const y=6+k*50,cw=(W-16)/d;for(let i=0;i<d;i++)s+=`<rect x="${f(8+i*cw)}" y="${y}" width="${f(cw)}" height="36" class="${i<n?'fon':'foff'}"/>`});return SV(W,rows.length*50+4,s,420)}
function symb(x,y,sh,r){r=r||12;return sh==='star'?`<polygon points="${star(x,y,r+1,r*.46)}" class="dotc"/>`:`<circle cx="${x}" cy="${y}" r="${r}" class="ballc"/><polygon points="${poly(x,y,r*.38,5)}" fill="#222"/>`}
function arraySVG(r,c){const g=32;let s='';for(let i=0;i<r;i++)for(let j=0;j<c;j++)s+=symb(12+j*g+g/2,10+i*g+g/2,TV.shape);return SV(c*g+24,r*g+20,s)}
function groupsSVG(groups,each){const g=26,gw=Math.min(each,5)*g+12,rows=Math.ceil(each/5);let s='';for(let k=0;k<groups;k++){const gx=8+(k%4)*(gw+10),gy=8+Math.floor(k/4)*(rows*g+22);
  s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${rows*g+10}" rx="12" fill="none" stroke="var(--soft)" stroke-width="2" stroke-dasharray="5 4"/>`;
  for(let i=0;i<each;i++)s+=symb(gx+6+(i%5)*g+g/2,gy+5+Math.floor(i/5)*g+g/2,TV.shape,10)}
 const cols=Math.min(groups,4);return SV(cols*(gw+10)+8,Math.ceil(groups/4)*(rows*g+22)+6,s,440)}
function rulerSVG(a,b){const u=26,x0=24,W=x0*2+12*u;let s=`<rect x="${x0-14}" y="66" width="${12*u+28}" height="52" rx="5" class="rul"/>`;
 for(let i=0;i<=12;i++){const x=x0+i*u;s+=`<line x1="${x}" y1="66" x2="${x}" y2="88" class="rk"/>`+T(x,103,i,'rn');if(i<12)s+=`<line x1="${x+u/2}" y1="66" x2="${x+u/2}" y2="78" class="rk"/>`}
 const xa=x0+a*u,xb=x0+b*u;s+=`<line x1="${xa}" y1="30" x2="${xa}" y2="66" stroke="var(--soft)" stroke-dasharray="3 3"/><line x1="${xb}" y1="30" x2="${xb}" y2="66" stroke="var(--soft)" stroke-dasharray="3 3"/>`;
 s+=`<rect x="${xa}" y="34" width="${xb-xa-14}" height="18" rx="4" class="obj"/>`+(TV.id==='magic'?`<polygon points="${star(xb-7,43,11,4.5)}" class="objt"/>`:`<polygon points="${xb-14},34 ${xb},43 ${xb-14},52" class="objt"/>`);
 return SV(W,124,s,460)}
function jugSVG(v,max,step,every){const x0=130,w=120,top=24,bot=186,Y=m=>bot-(m/max)*(bot-top-14);let s=`<rect x="${x0+3}" y="${f(Y(v))}" width="${w-6}" height="${f(bot-Y(v))}" class="liq"/>`;
 for(let m=0;m<=max;m+=step){const lab=m%every===0;s+=`<line x1="${x0}" y1="${f(Y(m))}" x2="${x0+(lab?34:20)}" y2="${f(Y(m))}" class="jl"/>`;if(lab)s+=T(x0-10,Y(m),m+' ml','ax','end')}
 s+=`<path d="M${x0} ${top} V${bot} H${x0+w} V${top}" class="jug"/><path d="M${x0+w} ${top+16} q30 10 0 60" class="jug"/>`;return SV(300,200,s,360)}
function shapeSVG(k){const c=110;let s;
 if(k==='circle')s=`<circle cx="${c}" cy="95" r="72" class="shp"/>`;
 else if(k==='rectangle')s=`<rect x="25" y="45" width="170" height="100" class="shp"/>`;
 else if(k==='square')s=`<rect x="40" y="22" width="140" height="140" class="shp"/>`;
 else if(k==='isosceles')s=`<polygon points="110,14 55,172 165,172" class="shp"/>`;
 else{const n={triangle:3,pentagon:5,hexagon:6,octagon:8}[k];s=`<polygon points="${poly(c,n===3?108:95,n===3?90:78,n,n%2?-90:-90+180/n)}" class="shp"/>`}
 return SV(220,190,s,280)}
function angleSVG(d){const vx=d>90?170:50,vy=150,a=d*Math.PI/180;let s=`<line x1="${vx}" y1="${vy}" x2="${vx+130}" y2="${vy}" class="ray"/><line x1="${vx}" y1="${vy}" x2="${f(vx+125*Math.cos(a))}" y2="${f(vy-125*Math.sin(a))}" class="ray"/>`;
 s+=d===90?`<path d="M${vx+24} ${vy} V${vy-24} H${vx}" class="arc"/>`:`<path d="M${vx+32} ${vy} A32 32 0 0 0 ${f(vx+32*Math.cos(a))} ${f(vy-32*Math.sin(a))}" class="arc"/>`;return SV(320,170,s,380)}
function compassSVG(dir){const c=110,A={N:0,E:90,S:180,W:270}[dir]*Math.PI/180,P=(r,a)=>f(c+r*Math.sin(a))+','+f(c-r*Math.cos(a));let s=`<circle cx="${c}" cy="${c}" r="76" class="cmp"/>`;
 [['N',0],['E',90],['S',180],['W',270]].forEach(([l,d])=>{const a=d*Math.PI/180;s+=T(c+96*Math.sin(a),c-96*Math.cos(a),l,'vtb')});
 s+=`<line x1="${c}" y1="${c}" x2="${f(c+50*Math.sin(A))}" y2="${f(c-50*Math.cos(A))}" class="arw"/><polygon points="${P(70,A)} ${P(46,A-.32)} ${P(46,A+.32)}" class="arh"/><circle cx="${c}" cy="${c}" r="6" class="hub"/>`;return SV(220,220,s,260)}
function gridSVG(w,h){const u=32;let s='';for(let i=0;i<h;i++)for(let j=0;j<w;j++)s+=`<rect x="${16+j*u}" y="${10+i*u}" width="${u}" height="${u}" class="gsq"/>`;return SV(w*u+32,h*u+20,s)}
function clockSVG(h,m){const c=110;let s=`<circle cx="${c}" cy="${c}" r="100" class="cf"/>`;
 for(let i=0;i<60;i++){const a=i*Math.PI/30,r1=i%5?91:84;s+=`<line x1="${f(c+r1*Math.sin(a))}" y1="${f(c-r1*Math.cos(a))}" x2="${f(c+96*Math.sin(a))}" y2="${f(c-96*Math.cos(a))}" class="${i%5?'tk':'tk5'}"/>`}
 for(let n=1;n<=12;n++){const a=n*Math.PI/6;s+=T(c+72*Math.sin(a),c-72*Math.cos(a)+1,n,'cn')}
 const ha=((h%12)+m/60)*Math.PI/6,ma=m*Math.PI/30;
 s+=`<line x1="${c}" y1="${c}" x2="${f(c+38*Math.sin(ha))}" y2="${f(c-38*Math.cos(ha))}" class="hh"/><line x1="${c}" y1="${c}" x2="${f(c+60*Math.sin(ma))}" y2="${f(c-60*Math.cos(ma))}" class="mh"/><circle cx="${c}" cy="${c}" r="7" class="hub"/>`;
 return SV(220,220,s,250)}
function barSVG(cats,vals,step,max){const W=360,H=230,l=42,b=36,t=14,cw=(W-l-10)/cats.length,sy=(H-t-b)/max;let s='';
 for(let v=0;v<=max;v+=step){const y=H-b-v*sy;s+=`<line x1="${l}" y1="${f(y)}" x2="${W-6}" y2="${f(y)}" class="gl"/>`+T(l-8,y,v,'ax','end')}
 cats.forEach((c,i)=>{const x=l+i*cw+cw*.18,w=cw*.64,h=vals[i]*sy;s+=`<rect x="${f(x)}" y="${f(H-b-h)}" width="${f(w)}" height="${f(h)}" rx="4" class="bar"/>`+T(x+w/2,H-b+17,esc(c),'ax')});
 return SV(W,H,s,460)}
function tallySVG(n){let s='',x=14;for(let g=0;g<Math.ceil(n/5);g++){const k=Math.min(5,n-g*5);for(let i=0;i<Math.min(k,4);i++)s+=`<line x1="${x+i*13}" y1="14" x2="${x+i*13}" y2="76" class="ty"/>`;if(k===5)s+=`<line x1="${x-8}" y1="64" x2="${x+48}" y2="26" class="ty"/>`;x+=72}return SV(Math.max(x,130),90,s)}
function pictoSVG(rows,per){const u=30,lw=86,id='h'+ri(1e4,9e4);let s='',mx=0;
 rows.forEach(([lab,val],r)=>{const y=22+r*40,full=Math.floor(val/per),half=val%per?1:0;mx=Math.max(mx,full+half);s+=T(lw-8,y,esc(lab),'vt','end');
  for(let i=0;i<full+half;i++){const x=lw+8+i*u+u/2;s+=i<full?symb(x,y,TV.shape):`<clipPath id="${id}${r}"><rect x="${x-15}" y="${y-15}" width="15" height="30"/></clipPath><g clip-path="url(#${id}${r})">${symb(x,y,TV.shape)}</g>`}});
 const ky=rows.length*40+22;s+=T(lw-8,ky,'Key:','vt','end')+symb(lw+23,ky,TV.shape)+T(lw+44,ky,'= '+per,'vtb','start');
 return SV(Math.max(lw+20+mx*u,260),ky+20,s,460)}
function tableHTML(head,rows){return `<table class="qtab"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`}

/* ============ art: scenes, stickers, badges ============ */
function artMagic(){const st=[[30,30],[70,60],[120,22],[170,48],[220,18],[260,64],[380,30],[350,80],[95,95],[300,40],[20,90],[240,100]].map(([x,y],i)=>`<polygon points="${star(x,y,i%3?3:5,i%3?1.3:2)}" fill="#FFF3C4" opacity="${i%2?.7:1}"/>`).join('');
 return `<svg viewBox="0 0 400 190" class="art" aria-hidden="true"><defs><radialGradient id="mg"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".55"/><stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/></radialGradient><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2166"/><stop offset="1" stop-color="#4A2F8E"/></linearGradient></defs>
 <rect width="400" height="190" fill="url(#sk)"/>${st}<circle cx="330" cy="54" r="62" fill="url(#mg)"/><circle cx="330" cy="54" r="28" fill="#FFEFB0"/><circle cx="320" cy="47" r="5" fill="#F3DE93"/><circle cx="338" cy="64" r="4" fill="#F3DE93"/>
 <path d="M0 160 Q90 120 190 150 T400 140 V190 H0Z" fill="#1A1240"/>
 <g fill="#120B2E"><rect x="140" y="92" width="120" height="80"/><rect x="118" y="70" width="32" height="102"/><rect x="250" y="62" width="32" height="110"/><rect x="186" y="44" width="30" height="60"/>
 <polygon points="112,72 134,22 156,72"/><polygon points="244,64 266,12 288,64"/><polygon points="181,46 201,4 221,46"/>${[150,170,190,210,230].map(x=>`<rect x="${x}" y="84" width="12" height="10"/>`).join('')}</g>
 <g fill="#F7C948"><rect x="128" y="96" width="10" height="16" rx="5"/><rect x="260" y="88" width="10" height="16" rx="5"/><rect x="196" y="64" width="10" height="16" rx="5"/><rect x="160" y="120" width="12" height="18" rx="6"/><rect x="228" y="120" width="12" height="18" rx="6"/></g>
 <path d="M188 172v-26a12 12 0 0 1 24 0v26z" fill="#F7C948" opacity=".85"/><path d="M60 44q8-6 16 0q8-6 16 0" stroke="#120B2E" stroke-width="3" fill="none"/></svg>`}
function artFootball(acc){let crowd='';for(let r=0;r<3;r++)for(let i=0;i<34;i++)crowd+=`<circle cx="${6+i*12+(r%2)*6}" cy="${14+r*12}" r="5" fill="${(i+r)%3===0?'#fff':acc}" opacity="${.75+((i*7+r)%3)*.08}"/>`;
 return `<svg viewBox="0 0 400 190" class="art" aria-hidden="true"><rect width="400" height="52" fill="#10351E"/>${crowd}<rect y="50" width="400" height="6" fill="${acc}"/>
 ${[0,1,2,3,4,5,6].map(i=>`<rect x="0" y="${56+i*19.3}" width="400" height="19.3" fill="${i%2?'#218441':'#1D7A3B'}"/>`).join('')}
 <g stroke="#fff" stroke-width="3" fill="none" opacity=".9"><path d="M20 184 L70 66 H330 L380 184"/><path d="M200 66 V184"/><ellipse cx="200" cy="130" rx="42" ry="22"/><path d="M262 66 L276 104 H342 L330 66"/></g>
 <g stroke="#fff" stroke-width="4" fill="none"><path d="M282 66 V36 H326 V66"/></g><g stroke="#fff" stroke-width="1" opacity=".6">${[0,1,2,3,4].map(i=>`<line x1="${286+i*9}" y1="38" x2="${286+i*9}" y2="66"/>`).join('')}<line x1="282" y1="48" x2="326" y2="48"/><line x1="282" y1="58" x2="326" y2="58"/></g>
 <ellipse cx="150" cy="168" rx="20" ry="5" fill="#0002"/><circle cx="150" cy="150" r="17" fill="#fff" stroke="#222" stroke-width="2"/><polygon points="${poly(150,150,6.5,5)}" fill="#222"/><path d="M150 143.5V134M156 148l8-3M154 155l5 7M146 155l-5 7M144 148l-8-3" stroke="#222" stroke-width="1.6"/></svg>`}
const STK={magic:[
 ['Lucky star',`<polygon points="${star(32,33,24,10)}" fill="#F7C948" stroke="#B8860B" stroke-width="2"/>`],
 ['Moon charm',`<path d="M38 8a24 24 0 1 0 18 40A20 20 0 1 1 38 8z" fill="#FFE9A8" stroke="#C9A43A" stroke-width="2"/>`],
 ['Bubbling potion',`<path d="M26 10h12v12l12 20a8 8 0 0 1-7 12H21a8 8 0 0 1-7-12l12-20z" fill="#E9F7F4" stroke="#2D6F66" stroke-width="2"/><path d="M17 38h30l3 5a6 6 0 0 1-5 9H19a6 6 0 0 1-5-9z" fill="#3FC1A5"/><rect x="24" y="5" width="16" height="7" rx="2" fill="#9C6B3C"/>`],
 ['Wise owl',`<ellipse cx="32" cy="36" rx="20" ry="22" fill="#9C6B3C"/><path d="M15 16l8 9M49 16l-8 9" stroke="#9C6B3C" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="30" r="8" fill="#fff"/><circle cx="40" cy="30" r="8" fill="#fff"/><circle cx="24" cy="30" r="4" fill="#222"/><circle cx="40" cy="30" r="4" fill="#222"/><path d="M29 38l3 6 3-6z" fill="#F2A541"/><ellipse cx="32" cy="49" rx="11" ry="7" fill="#D8B58A"/>`],
 ['Crystal ball',`<circle cx="32" cy="28" r="20" fill="#B9A6F5" stroke="#6C4FD0" stroke-width="2"/><circle cx="25" cy="21" r="5" fill="#fff" opacity=".75"/><path d="M18 52h28l-4-9H22z" fill="#9C6B3C"/>`],
 ['Magic wand',`<path d="M12 54L40 26" stroke="#4A2F1B" stroke-width="6" stroke-linecap="round"/><path d="M12 54l5-5" stroke="#fff" stroke-width="6" stroke-linecap="round"/><polygon points="${star(46,18,13,5.5)}" fill="#F7C948"/>`],
 ['Castle tower',`<rect x="20" y="26" width="24" height="32" fill="#8B86B8"/><polygon points="16,28 32,4 48,28" fill="#6C4FD0"/><rect x="28" y="34" width="8" height="11" rx="4" fill="#F7C948"/><rect x="26" y="49" width="12" height="9" fill="#4A2F1B"/>`],
 ['Cauldron',`<path d="M10 26h44l-4 22a8 8 0 0 1-8 6H22a8 8 0 0 1-8-6z" fill="#3A3548"/><ellipse cx="32" cy="26" rx="22" ry="5" fill="#57D68D"/><circle cx="26" cy="16" r="4" fill="#57D68D"/><circle cx="38" cy="11" r="3" fill="#57D68D"/>`],
 ['Spellbook',`<path d="M8 14q12-4 24 2v38q-12-6-24-2z" fill="#D9487D"/><path d="M56 14q-12-4-24 2v38q12-6 24-2z" fill="#B23A66"/><polygon points="${star(20,33,7,3)}" fill="#F7C948"/>`],
 ['Toadstool',`<path d="M8 33a24 21 0 0 1 48 0z" fill="#E0463D"/><circle cx="22" cy="23" r="4" fill="#fff"/><circle cx="38" cy="18" r="3" fill="#fff"/><circle cx="44" cy="28" r="3" fill="#fff"/><rect x="25" y="33" width="14" height="22" rx="5" fill="#F4EAD5"/>`]],
football:[
 ['Match ball',`<circle cx="32" cy="32" r="24" fill="#fff" stroke="#222" stroke-width="2"/><polygon points="${poly(32,32,8,5)}" fill="#222"/><path d="M32 24V9M40 30l14-5M37 39l9 11M27 39l-9 11M24 30l-14-5" stroke="#222" stroke-width="2"/>`],
 ['Golden trophy',`<path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#F2C230"/><path d="M18 12h-7a7 7 0 0 0 7 12M46 12h7a7 7 0 0 1-7 12" fill="none" stroke="#F2C230" stroke-width="4"/><rect x="28" y="36" width="8" height="10" fill="#C99A12"/><rect x="18" y="46" width="28" height="10" rx="2" fill="#7A4E1B"/>`],
 ['Lucky boot',`<path d="M14 10h16v22l20 7a6 6 0 0 1 4 6v5H10V14z" fill="#222"/><path d="M12 52h40" stroke="#ccc" stroke-width="4" stroke-dasharray="4 4"/><path d="M30 20h-9M30 26h-9" stroke="#fff" stroke-width="2"/>`],
 ['Winner’s medal',`<path d="M20 4l12 22 12-22" fill="none" stroke="#E8604C" stroke-width="7"/><circle cx="32" cy="40" r="16" fill="#F2C230" stroke="#C99A12" stroke-width="2"/><polygon points="${star(32,40,8,3.5)}" fill="#C99A12"/>`],
 ['Ref’s whistle',`<circle cx="26" cy="38" r="14" fill="#C0C6CE" stroke="#6E7681" stroke-width="2"/><rect x="26" y="24" width="28" height="10" rx="3" fill="#C0C6CE" stroke="#6E7681" stroke-width="2"/><circle cx="26" cy="38" r="4" fill="#6E7681"/>`],
 ['Top-bins goal',`<path d="M8 52V14h48v38" fill="none" stroke="#fff" stroke-width="4"/><g stroke="#fff" stroke-width="1" opacity=".6"><path d="M18 14v38M28 14v38M38 14v38M48 14v38M8 24h48M8 34h48M8 44h48"/></g><circle cx="47" cy="22" r="6" fill="#fff" stroke="#222" stroke-width="1.5"/>`],
 ['Club scarf',`<g transform="rotate(-35 32 32)"><rect x="8" y="24" width="48" height="16" rx="3" fill="#7A1F3D"/><rect x="18" y="24" width="8" height="16" fill="#fff"/><rect x="38" y="24" width="8" height="16" fill="#fff"/><path d="M8 40v6M12 40v6M52 40v6M56 40v6" stroke="#7A1F3D" stroke-width="2"/></g>`],
 ['Number 10 shirt',`<path d="M20 8l-14 10 6 10 6-4v32h28V24l6 4 6-10-14-10q-6 6-12 6t-12-6z" fill="#7A1F3D" stroke="#fff" stroke-width="2"/><text x="32" y="44" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#fff">10</text>`],
 ['Corner flag',`<path d="M18 58V6" stroke="#fff" stroke-width="4"/><path d="M20 6l26 8-26 8z" fill="#F2C230"/><path d="M8 58q20-12 48 0" stroke="#fff" stroke-width="3" fill="none"/>`],
 ['Star player',`<polygon points="${star(32,33,24,10)}" fill="#fff" stroke="#F2C230" stroke-width="3"/>`]]};
const stkSVG=(th,k)=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${th==='magic'?'#2E2166':'#1D7A3B'}"/>${STK[th][k%STK[th].length][1]}</svg>`;
function badgeSVG(th,i,got,lab0){const lab=lab0||SETS[i].join(' ');const c=got?'#F2C230':'#bbb';
 return th==='magic'?`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l24 8v18c0 16-11 26-24 30C19 56 8 46 8 30V12z" fill="${got?'#6C4FD0':'#ccc'}" stroke="${c}" stroke-width="3"/><text x="32" y="${lab.length>4?36:38}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${lab.length>5?11:14}" fill="#fff">${lab}</text></svg>`
 :`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 40a22 22 0 0 1 44 0z" fill="${got?'#7A1F3D':'#ccc'}"/><path d="M50 40h12v5H44z" fill="${got?'#5A1730':'#aaa'}"/><rect x="8" y="38" width="44" height="6" rx="2" fill="${c}"/><path d="M32 18v-8" stroke="${c}" stroke-width="3"/><circle cx="32" cy="9" r="4" fill="${c}"/><text x="32" y="33" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${lab.length>5?10:12}" fill="#fff">${lab}</text></svg>`}
function giveSticker(why){const k=P.stickers.length%10;P.stickers.push({k,th:P.theme,why,day:today()});return k}

