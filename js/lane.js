/* Starlight Lane: Lucy's magical street.
   STORY: a cobbled lane at dusk under the Second Star. Friends live here: a unicorn foal, a baby dragon, a pocket fairy,
     a mermaid, a bridge troll and a young pirate captain (all original characters; Peter Pan flavour, no Disney designs).
   LOOP: right answers earn star coins → buy things in five shops → give them to friends → their qualities change →
     qualities unlock each friend's three dreams (ribbons) → more coins invite new friends from the Second Star Pier.
   CHOICE: every item has ratings that push some qualities up and some down, and each friend has secret likes and dislikes
     that change how much a present helps. Lucy discovers them by giving presents.
   LEARNING: coins only come from learning; prices are whole numbers to add and take away; the shopkeeper sometimes
     asks for the change (a money question that goes to the sheet); every description can be read aloud.
   WELLBEING: no decay, nothing can be lost, no random boxes, no timers. Qualities never drop below 0. */

const STATS=[{k:'spark',n:'Sparkle',i:'✨',c:'#A86FE0'},{k:'brave',n:'Courage',i:'🦁',c:'#F08A3C'},{k:'kind',n:'Kindness',i:'💗',c:'#EC5C93'},{k:'energy',n:'Energy',i:'⚡',c:'#E0AE12'},{k:'happy',n:'Happiness',i:'😊',c:'#2FA593'}];
const SK=STATS.map(s=>s.k);
const statOf=k=>STATS.find(s=>s.k===k);
const UNIT=5;
const FRIEND_PRICE=[0,120,200,300,400,500];
const DREAM_AT=[45,65,85];
const TAGN={pink:'pink things',flower:'flowers',sweet:'sweet treats',stinky:'stinky things',spicy:'spicy food',treasure:'treasure',adventure:'adventure kit',sea:'sea things',cosy:'cosy things',sparkle:'sparkly magic',music:'music',fancy:'fancy things',earthy:'forest food',muddy:'mud',fruit:'fruit',potion:'potions',tiny:'tiny things'};

/* ---------- drawing helpers ---------- */
let svgUid=0;
const eyes=(x1,x2,y,r)=>[x1,x2].map(x=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r*1.18).toFixed(1)}" fill="#2B1D3A"/><circle cx="${(x+r*.35).toFixed(1)}" cy="${(y-r*.4).toFixed(1)}" r="${(r*.4).toFixed(1)}" fill="#fff"/><circle cx="${(x-r*.3).toFixed(1)}" cy="${(y+r*.45).toFixed(1)}" r="${(r*.17).toFixed(1)}" fill="#fff"/>`).join('');
const blush=(x1,x2,y)=>[x1,x2].map(x=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#FF7FA8" opacity=".5"/>`).join('');
function mouth(x,y,h){if(h>=60)return `<path d="M${x-9} ${y-2} Q${x} ${y+13} ${x+9} ${y-2}Z" fill="#8E2C48"/><path d="M${x-4} ${y+5} Q${x} ${y+9} ${x+4} ${y+5}Z" fill="#FF8FB1"/>`;
 if(h>=18)return `<path d="M${x-8} ${y} Q${x} ${y+8} ${x+8} ${y}" fill="none" stroke="#8E2C48" stroke-width="3" stroke-linecap="round"/>`;
 return `<path d="M${x-6} ${y+3} Q${x} ${y} ${x+6} ${y+3}" fill="none" stroke="#8E2C48" stroke-width="3" stroke-linecap="round"/>`}
const STARP='l2.5 5 5.5 .6 -4 3.8 1 5.4 -5 -2.6 -5 2.6 1 -5.4 -4 -3.8 5.5 -.6z';
function paint(fill,u){
 if(fill==='stars')return{defs:`<pattern id="pt${u}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#27306B"/><path d="M8 2${STARP}" fill="#F7C948" transform="scale(.8) translate(2 2)"/></pattern>`,fill:`url(#pt${u})`};
 if(fill==='stripes')return{defs:`<pattern id="pt${u}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><rect width="12" height="6" fill="#E8484C"/></pattern>`,fill:`url(#pt${u})`};
 if(fill==='dots')return{defs:`<pattern id="pt${u}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#6E8B3D"/><circle cx="6" cy="6" r="2.2" fill="#C9DB8A"/></pattern>`,fill:`url(#pt${u})`};
 if(fill==='rainbow')return{defs:`<linearGradient id="pt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F06292"/><stop offset=".25" stop-color="#FFB74D"/><stop offset=".5" stop-color="#FFE45C"/><stop offset=".75" stop-color="#6FD3A0"/><stop offset="1" stop-color="#7E8CF0"/></linearGradient>`,fill:`url(#pt${u})`};
 if(fill==='shimmer')return{defs:`<linearGradient id="pt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ED6C8"/><stop offset=".5" stop-color="#B9A6F5"/><stop offset="1" stop-color="#F7A8D0"/></linearGradient>`,fill:`url(#pt${u})`};
 return{defs:'',fill}}

/* accessories, drawn around (0,0): head items sit on it, neck items hang from it */
const HEADART={
 crown:`<path d="M-24 0 L-28 -30 L-13 -15 L0 -36 L13 -15 L28 -30 L24 0Z" fill="#F7C948" stroke="#B8860B" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-9" r="4.5" fill="#E8604C"/><circle cx="-14" cy="-6" r="3" fill="#3BB3A0"/><circle cx="14" cy="-6" r="3" fill="#7B4FE0"/>`,
 flowers:[-3,-2,-1,0,1,2,3].map((i,j)=>{const x=i*11,y=-11+i*i*1.1,c=['#F48FC0','#FFFFFF','#C9A0F0','#F7C948'][j%4];return `<ellipse cx="${x+5}" cy="${y+5}" rx="6" ry="3" fill="#6DBE6D" transform="rotate(30 ${x+5} ${y+5})"/><circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#0002"/><circle cx="${x}" cy="${y}" r="2.6" fill="#F2A93B"/>`}).join(''),
 bow:`<path d="M0 -10 C-10 -28 -34 -26 -30 -8 C-28 6 -10 2 0 -10Z" fill="#F48FC0" stroke="#D2669D" stroke-width="2.5"/><path d="M0 -10 C10 -28 34 -26 30 -8 C28 6 10 2 0 -10Z" fill="#F48FC0" stroke="#D2669D" stroke-width="2.5"/><circle cx="0" cy="-10" r="7" fill="#F06AA8"/>`,
 witch:`<path d="M-38 0 Q0 -12 38 0 Q0 10 -38 0Z" fill="#7B4FE0"/><path d="M-22 -4 Q-10 -30 4 -50 Q12 -58 22 -52 Q10 -48 12 -30 Q16 -14 22 -4Z" fill="#9B6FE8"/><path d="M-21 -9 Q0 -15 21 -9 L21 -3 Q0 -9 -21 -3Z" fill="#F48FC0"/><path d="M0 -36${STARP}" fill="#F7C948"/>`,
 captain:`<path d="M-40 -2 Q-34 -34 0 -36 Q34 -34 40 -2 Q20 -14 0 -12 Q-20 -14 -40 -2Z" fill="#2B2440"/><path d="M-40 -2 Q-20 -14 0 -12 Q20 -14 40 -2" fill="none" stroke="#F7C948" stroke-width="3"/><path d="M0 -28${STARP}" fill="#F7C948"/><path d="M20 -30 Q40 -52 48 -42 Q38 -36 26 -26Z" fill="#F48FC0"/>`,
 pearls:[-4,-3,-2,-1,0,1,2,3,4].map(i=>`<circle cx="${i*7}" cy="${(10-i*i*.6).toFixed(1)}" r="4" fill="#FFFDF5" stroke="#9C8B70" stroke-width="1.6"/>`).join(''),
 scarf:`<path d="M-30 -6 Q0 6 30 -6 L30 6 Q0 18 -30 6Z" fill="#E8604C"/><path d="M-20 -2 V10 M-6 2 V14 M8 2 V14 M22 -2 V10" stroke="#F7C948" stroke-width="4"/><path d="M14 8 L24 34 L10 34Z" fill="#E8604C"/><path d="M12 22 L22 22" stroke="#F7C948" stroke-width="4"/>`,
 pendant:`<path d="M-22 -6 Q0 14 22 -6" fill="none" stroke="#C99A1E" stroke-width="2"/><path d="M0 2${STARP}" fill="#F7C948" stroke="#B8860B" stroke-width="1" transform="translate(0 0) scale(1.3)"/>`};

/* ---------- the friends ---------- */
const FRIENDS=[
 {id:'rosie',n:'Rosie',what:'a unicorn foal',glow:'#FF8FC8',outfit:'#C9A0F0',start:{spark:30,brave:15,kind:35,energy:25,happy:30},keys:['spark','kind','happy'],
  likes:['pink','flower','sweet'],dis:['stinky','spicy'],dreams:['Join the Starlight Parade','Grow a rainbow mane','Lead the Starlight Parade'],
  bio:'Shy at first, but her horn glows when she is happy.',hi:'Hello! Will you be my friend?',
  say:{love:['Ooh! I LOVE this!','My favourite! Thank you!','This is SO pretty!'],ok:['Thank you!','That’s lovely.','Ooh, nice!'],dis:['Hmm… not really my thing.','Pooh! That smells funny.'],full:['I’ve had lots of those today!']},
  anc:{head:[100,50,1],neck:[100,128,1],hand:[152,186,1]},
  top:`<path d="M93 50 L100 8 L107 50Z" fill="#F7C948" stroke="#C99A1E" stroke-width="2" stroke-linejoin="round"/><path d="M95 41 L105 37 M96 31 L104 27 M98 21 L102 19" stroke="#C99A1E" stroke-width="2"/>`,
  draw:o=>`<path d="M140 160 C182 160 190 128 172 112 C180 132 166 146 150 146Z" fill="#C9A0F0"/><path d="M142 166 C176 172 186 146 176 132 C176 150 160 160 146 156Z" fill="#F48FC0"/>
<ellipse cx="62" cy="176" rx="20" ry="13" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3"/><ellipse cx="138" cy="176" rx="20" ry="13" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3"/>
<ellipse cx="100" cy="150" rx="44" ry="36" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3"/>
<path d="M60 140 Q100 120 140 140 L136 166 Q100 178 64 166Z" fill="${o.O}" stroke="#0002" stroke-width="2"/>
<rect x="76" y="158" width="18" height="34" rx="9" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3"/><rect x="106" y="158" width="18" height="34" rx="9" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3"/>
<rect x="76" y="184" width="18" height="9" rx="4" fill="#F4A9CB"/><rect x="106" y="184" width="18" height="9" rx="4" fill="#F4A9CB"/>
<path d="M66 54 L70 22 L88 46Z" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3" stroke-linejoin="round"/><path d="M73 45 L73 32 L82 43Z" fill="#F7B6D2"/>
<path d="M134 54 L130 22 L112 46Z" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3" stroke-linejoin="round"/><path d="M127 45 L127 32 L118 43Z" fill="#F7B6D2"/>
<ellipse cx="100" cy="84" rx="46" ry="42" fill="#FFF6FB" stroke="#E7B6D0" stroke-width="3"/>
<circle cx="62" cy="58" r="14" fill="#F48FC0"/><circle cx="54" cy="76" r="13" fill="#C9A0F0"/><circle cx="54" cy="94" r="12" fill="#F48FC0"/><circle cx="60" cy="110" r="10" fill="#C9A0F0"/>
<circle cx="76" cy="48" r="11" fill="#F48FC0"/><circle cx="90" cy="45" r="12" fill="#C9A0F0"/><circle cx="108" cy="44" r="11" fill="#F48FC0"/>
<ellipse cx="100" cy="106" rx="27" ry="18" fill="#FFE0EE"/><ellipse cx="91" cy="103" rx="2.6" ry="3.5" fill="#C27A9B"/><ellipse cx="109" cy="103" rx="2.6" ry="3.5" fill="#C27A9B"/>
${eyes(82,120,82,7)}${blush(70,132,98)}${o.M(100,113)}`},
 {id:'ember',n:'Ember',what:'a baby dragon',glow:'#FFB36B',outfit:'#7B4FE0',start:{spark:20,brave:35,kind:20,energy:35,happy:30},keys:['brave','energy','spark'],
  likes:['spicy','treasure','adventure'],dis:['sea','cosy'],dreams:['Breathe a first sparkle-flame','Fly over Starlight Lane','Guard the Dragon’s Hoard'],
  bio:'Tiny but fierce. Collects anything shiny.',hi:'Rawr! I mean… hello!',
  say:{love:['Ooh, that’s FIRE!','Roar! Brilliant!','Shiny! Mine! Thank you!'],ok:['Thanks!','Not bad, not bad.','Cool!'],dis:['Eek! Too soggy for a dragon.','Yawn… too sleepy for me.'],full:['My tummy is full of those!']},
  anc:{head:[100,48,1],neck:[100,122,.95],hand:[62,168,1]},
  draw:o=>`<path d="M72 128 C40 112 22 80 30 58 C42 74 54 74 60 66 C62 86 72 92 82 98Z" fill="#F25C78" stroke="#C93D5A" stroke-width="3" stroke-linejoin="round"/><path d="M128 128 C160 112 178 80 170 58 C158 74 146 74 140 66 C138 86 128 92 118 98Z" fill="#F25C78" stroke="#C93D5A" stroke-width="3" stroke-linejoin="round"/>
<path d="M136 172 C172 182 186 160 176 140" fill="none" stroke="#FF8A7A" stroke-width="13" stroke-linecap="round"/><path d="M176 144 C166 132 172 120 178 110 C182 122 194 128 186 142Z" fill="#FFB347"/><path d="M178 140 C174 132 177 126 180 122 C182 128 186 132 182 140Z" fill="#FFE45C"/>
<ellipse cx="80" cy="186" rx="16" ry="9" fill="#FF8A7A" stroke="#D9614F" stroke-width="3"/><ellipse cx="120" cy="186" rx="16" ry="9" fill="#FF8A7A" stroke="#D9614F" stroke-width="3"/>
<ellipse cx="100" cy="150" rx="42" ry="38" fill="#FF8A7A" stroke="#D9614F" stroke-width="3"/>
<ellipse cx="100" cy="158" rx="24" ry="27" fill="#FFE3B8"/><path d="M86 146 H114 M82 158 H118 M86 170 H114" stroke="#F3C68A" stroke-width="2.5" stroke-linecap="round"/>
<path d="M60 140 Q66 120 84 118 L80 182 Q64 176 60 160Z" fill="${o.O}" stroke="#0002" stroke-width="2"/><path d="M140 140 Q134 120 116 118 L120 182 Q136 176 140 160Z" fill="${o.O}" stroke="#0002" stroke-width="2"/>
<ellipse cx="66" cy="152" rx="9" ry="14" fill="#FF8A7A" stroke="#D9614F" stroke-width="3" transform="rotate(20 66 152)"/><ellipse cx="134" cy="152" rx="9" ry="14" fill="#FF8A7A" stroke="#D9614F" stroke-width="3" transform="rotate(-20 134 152)"/>
<path d="M80 50 L88 30 L96 46 L104 26 L112 46 L120 32 L124 52Z" fill="#F25C78"/>
<path d="M70 60 Q56 42 64 30 Q70 44 82 50Z" fill="#FFF0C9" stroke="#D9B26F" stroke-width="2"/><path d="M130 60 Q144 42 136 30 Q130 44 118 50Z" fill="#FFF0C9" stroke="#D9B26F" stroke-width="2"/>
<ellipse cx="100" cy="84" rx="46" ry="40" fill="#FF8A7A" stroke="#D9614F" stroke-width="3"/>
<ellipse cx="100" cy="104" rx="25" ry="15" fill="#FFA898"/><circle cx="92" cy="100" r="2.6" fill="#B84A3C"/><circle cx="108" cy="100" r="2.6" fill="#B84A3C"/>
${eyes(80,120,80,7.5)}${blush(66,134,98)}${o.M(100,111)}`},
 {id:'twink',n:'Twink',what:'a pocket fairy',glow:'#9EE6FF',outfit:'#F7A8D0',start:{spark:35,brave:25,kind:25,energy:30,happy:30},keys:['spark','kind','energy'],
  likes:['sparkle','flower','music'],dis:['stinky','muddy'],dreams:['Light the first lantern','Teach fairy-dust flying','Light every lantern on the Lane'],
  bio:'Small as a teacup, made of laughter and fairy dust.',hi:'Hee hee! Hello, giant!',
  say:{love:['Sparkly! *twirls*','Ooh, it makes me glow!','Best. Present. Ever!'],ok:['Thank you!','Hee hee, nice!','Ooh!'],dis:['Ew! It’ll make my wings mucky.','Pfft. Not for fairies.'],full:['I’m too full to fly!']},
  anc:{head:[100,46,.85],neck:[100,120,.7],hand:[140,154,.9]},
  draw:o=>`<ellipse cx="66" cy="104" rx="30" ry="44" transform="rotate(-28 66 104)" fill="#C8EEFF" opacity=".85" stroke="#8CCBEF" stroke-width="2.5"/><ellipse cx="134" cy="104" rx="30" ry="44" transform="rotate(28 134 104)" fill="#C8EEFF" opacity=".85" stroke="#8CCBEF" stroke-width="2.5"/>
<ellipse cx="72" cy="148" rx="20" ry="28" transform="rotate(32 72 148)" fill="#DDF5FF" opacity=".85" stroke="#8CCBEF" stroke-width="2.5"/><ellipse cx="128" cy="148" rx="20" ry="28" transform="rotate(-32 128 148)" fill="#DDF5FF" opacity=".85" stroke="#8CCBEF" stroke-width="2.5"/>
<rect x="88" y="168" width="8" height="22" rx="4" fill="#F6D3B6"/><rect x="104" y="168" width="8" height="22" rx="4" fill="#F6D3B6"/><ellipse cx="91" cy="190" rx="8" ry="5" fill="#F06AA8"/><ellipse cx="109" cy="190" rx="8" ry="5" fill="#F06AA8"/>
<path d="M86 126 Q72 140 68 152" stroke="#F6D3B6" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M114 126 Q128 136 136 146" stroke="#F6D3B6" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M86 118 Q100 112 114 118 L124 140 Q138 168 132 176 Q122 172 116 178 Q108 172 100 178 Q92 172 84 178 Q78 172 68 176 Q62 168 76 140Z" fill="${o.O}" stroke="#0002" stroke-width="2"/>
<rect x="95" y="106" width="10" height="14" fill="#F6D3B6"/>
<path d="M60 80 Q58 40 100 36 Q142 40 140 80 Q144 104 132 112 L68 112 Q56 104 60 80Z" fill="#F48FC0"/><circle cx="100" cy="30" r="15" fill="#F48FC0"/><circle cx="100" cy="30" r="6" fill="#F9B8D6"/>
<path d="M66 80 L50 66 L68 92Z" fill="#F6D3B6"/><path d="M134 80 L150 66 L132 92Z" fill="#F6D3B6"/>
<circle cx="100" cy="80" r="36" fill="#F6D3B6"/>
<path d="M64 78 Q70 46 100 44 Q130 46 136 78 Q120 62 104 66 Q90 58 64 78Z" fill="#F48FC0"/>
${eyes(86,114,82,6)}${blush(76,124,94)}${o.M(100,99)}`},
 {id:'marina',n:'Marina',what:'a mermaid',glow:'#7FE3D6',outfit:'#F7C948',start:{spark:30,brave:20,kind:30,energy:25,happy:35},keys:['happy','spark','brave'],
  likes:['sea','music','fancy'],dis:['spicy','earthy'],dreams:['Sing in the Moon Lagoon','Ride the biggest wave','Star of the Lagoon Concert'],
  bio:'Lives in the Moon Lagoon and sings to the stars.',hi:'Splash! Hello there!',
  say:{love:['Oh, it’s beautiful! La-la-laaa!','Like treasure from the sea!','I love it!'],ok:['Thank you!','How nice!','Lovely!'],dis:['Hot! Hot! Water, quick!','Hmm, that’s not very sea-ish.'],full:['No more, my tail feels heavy!']},
  anc:{head:[100,44,.9],neck:[100,114,.8],hand:[62,160,.9]},
  draw:o=>`<path d="M62 76 Q52 130 66 172 Q82 160 84 140 L116 140 Q118 160 134 172 Q148 130 138 76Z" fill="#2BB3A8"/>
<ellipse cx="100" cy="188" rx="72" ry="12" fill="#8D7FA8"/>
<path d="M78 136 Q72 172 98 184 Q130 194 152 172 Q134 176 120 166 Q126 150 122 136Z" fill="#6FD3C6" stroke="#3BA99B" stroke-width="3"/>
<path d="M86 152 q6 6 12 0 M98 152 q6 6 12 0 M92 164 q6 6 12 0 M104 168 q6 6 12 0" fill="none" stroke="#3BA99B" stroke-width="2"/>
<path d="M150 172 Q170 150 186 158 Q172 168 176 182 Q162 176 150 172Z" fill="#9BE3D8" stroke="#3BA99B" stroke-width="3"/>
<path d="M80 112 Q100 104 120 112 L124 140 L76 140Z" fill="#E2A980"/>
<path d="M78 116 Q100 106 122 116 L123 136 Q100 144 77 136Z" fill="${o.O}" stroke="#0002" stroke-width="2"/>
<path d="M80 118 Q66 132 64 150" stroke="#E2A980" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M120 118 Q134 130 136 146" stroke="#E2A980" stroke-width="8" stroke-linecap="round" fill="none"/>
<rect x="94" y="102" width="12" height="12" fill="#E2A980"/>
<circle cx="100" cy="78" r="36" fill="#E2A980"/>
<path d="M62 82 Q62 42 100 40 Q138 42 138 82 Q130 60 110 58 Q96 66 78 62 Q66 70 62 82Z" fill="#2BB3A8"/>
<path d="M126 54${STARP}" fill="#FF9AA2"/>
${eyes(86,114,82,6.5)}${blush(74,126,94)}${o.M(100,99)}`},
 {id:'bramble',n:'Bramble',what:'a bridge troll',glow:'#B5E08A',outfit:'#9B6B43',start:{spark:15,brave:30,kind:35,energy:30,happy:30},keys:['kind','happy','brave'],
  likes:['stinky','earthy','muddy','cosy'],dis:['fancy','sparkle'],dreams:['Make a friend at the bridge','Win the Riddle Contest','Keeper of the Mossy Bridge'],
  bio:'Lives under the Mossy Bridge. Looks grumpy, gives the best hugs.',hi:'Hrrm. Hello. You can cross my bridge.',
  say:{love:['Smelly! My favourite!','Mmm, mud-tastic!','Bramble happy. Very happy.'],ok:['Hrrm. Thank you.','Not bad.','Nice, nice.'],dis:['Achoo! Too sparkly!','Too fancy for a troll.'],full:['Burp! No more of those.']},
  anc:{head:[100,54,1],neck:[100,124,1],hand:[160,160,1]},
  draw:o=>`<ellipse cx="72" cy="188" rx="20" ry="10" fill="#6E9662"/><ellipse cx="128" cy="188" rx="20" ry="10" fill="#6E9662"/>
<ellipse cx="46" cy="150" rx="12" ry="20" fill="#8DB580" stroke="#5F8754" stroke-width="3"/><ellipse cx="154" cy="150" rx="12" ry="20" fill="#8DB580" stroke="#5F8754" stroke-width="3"/>
<ellipse cx="100" cy="146" rx="56" ry="46" fill="#8DB580" stroke="#5F8754" stroke-width="3"/>
<path d="M50 150 Q100 136 150 150 L144 180 Q100 198 56 180Z" fill="${o.O}" stroke="#0002" stroke-width="2"/><rect x="80" y="122" width="40" height="30" rx="6" fill="${o.O}" stroke="#0002" stroke-width="2"/>
<path d="M82 126 L70 112 M118 126 L130 112" stroke="${o.O}" stroke-width="7" stroke-linecap="round"/><circle cx="86" cy="130" r="3" fill="#F7C948"/><circle cx="114" cy="130" r="3" fill="#F7C948"/><rect x="92" y="134" width="16" height="11" rx="3" fill="#0002"/>
<path d="M62 80 Q30 66 24 76 Q36 92 64 96Z" fill="#8DB580" stroke="#5F8754" stroke-width="3"/><path d="M138 80 Q170 66 176 76 Q164 92 136 96Z" fill="#8DB580" stroke="#5F8754" stroke-width="3"/>
<ellipse cx="100" cy="86" rx="42" ry="38" fill="#8DB580" stroke="#5F8754" stroke-width="3"/>
<circle cx="72" cy="70" r="4" fill="#7AA36D"/><circle cx="128" cy="66" r="3" fill="#7AA36D"/><circle cx="132" cy="104" r="3.5" fill="#7AA36D"/>
<path d="M86 52 Q84 34 94 40 Q98 26 106 40 Q116 32 114 52Z" fill="#4E7A43"/><circle cx="114" cy="42" r="6" fill="#F48FC0"/><circle cx="114" cy="42" r="2.5" fill="#F7C948"/>
${eyes(82,118,80,6)}${blush(68,132,98)}
<ellipse cx="100" cy="95" rx="14" ry="11" fill="#7FA872" stroke="#5F8754" stroke-width="2"/>
${o.M(100,111)}<path d="M88 111 l3 -6 3 6Z M106 111 l3 -6 3 6Z" fill="#FFFDF2"/>`},
 {id:'poppy',n:'Poppy',what:'a young pirate captain',glow:'#FFD36B',outfit:'#FFFFFF',start:{spark:20,brave:40,kind:25,energy:35,happy:30},keys:['brave','energy','happy'],
  likes:['adventure','treasure','sea'],dis:['cosy','fancy'],dreams:['Climb to the crow’s nest','Find the hidden map','Sail to the Second Star'],
  bio:'Captain of the good ship Pink Gull. Dreams of the Second Star.',hi:'Ahoy, matey! Welcome aboard!',
  say:{love:['Shiver me timbers, I love it!','Treasure! Thank you, matey!','Arr, that’s brilliant!'],ok:['Thanks, matey!','Aye, that’s nice.','Arr, thank you!'],dis:['Too frilly for a pirate!','Yawn… pirates don’t do snoozing.'],full:['Me belly’s full of those!']},
  anc:{head:[100,50,.95],neck:[100,116,.8],hand:[60,162,.9]},
  draw:o=>`<path d="M66 84 Q58 116 64 138" stroke="#3B2416" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="64" cy="141" r="5" fill="#E8604C"/><path d="M134 84 Q142 116 136 138" stroke="#3B2416" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="136" cy="141" r="5" fill="#E8604C"/>
<rect x="76" y="178" width="20" height="14" rx="5" fill="#2B2440"/><rect x="104" y="178" width="20" height="14" rx="5" fill="#2B2440"/>
<path d="M74 156 L126 156 L122 182 L104 182 L100 168 L96 182 L78 182Z" fill="#33407A"/>
<path d="M76 122 Q64 136 62 154" stroke="#C98E6B" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M124 122 Q136 136 138 152" stroke="#C98E6B" stroke-width="8" stroke-linecap="round" fill="none"/>
<path d="M74 118 Q100 108 126 118 L130 160 L70 160Z" fill="${o.O}" stroke="#0002" stroke-width="2"/>
<path d="M72 150 L128 150 L128 158 L72 158Z" fill="#E8604C"/>
<rect x="94" y="104" width="12" height="14" fill="#C98E6B"/>
<circle cx="100" cy="80" r="36" fill="#C98E6B"/>
<path d="M64 84 Q62 48 100 44 Q138 48 136 84 Q128 66 100 64 Q72 66 64 84Z" fill="#3B2416"/>
<path d="M64 70 Q100 36 136 70 Q100 56 64 70Z" fill="#E8604C"/><circle cx="92" cy="56" r="2" fill="#fff"/><circle cx="106" cy="52" r="2" fill="#fff"/><circle cx="118" cy="58" r="2" fill="#fff"/><circle cx="139" cy="70" r="5" fill="#E8604C"/><path d="M141 72 L152 82 L138 80Z" fill="#E8604C"/>
<circle cx="80" cy="93" r="1.4" fill="#8A5A3C"/><circle cx="84" cy="96" r="1.4" fill="#8A5A3C"/><circle cx="116" cy="96" r="1.4" fill="#8A5A3C"/><circle cx="120" cy="93" r="1.4" fill="#8A5A3C"/>
${eyes(86,114,84,6.5)}${blush(76,124,98)}${o.M(100,103)}`}];
const STARTERS=['rosie','ember','twink'];
const friendById=id=>FRIENDS.find(f=>f.id===id);

/* ---------- shops and items ---------- */
const SHOPS=[
 {id:'thread',n:'Twinkle & Thread',sub:'Outfits and cloaks',keeper:'Madame Pinstitch',ke:'🦔',who:'the hedgehog tailor',hi:'Welcome, dearie! Every stitch is sewn with a wish.',wall:'#F7B6D2',trim:'#B0306A',awn:'#F06292',win:['👗','🧵','🎀']},
 {id:'crown',n:'The Crown & Wand',sub:'Hats, crowns, jewels and wands',keeper:'Mr Glimwick',ke:'🦉',who:'the owl jeweller',hi:'Hoo-hoo! Something sparkly for someone special?',wall:'#CBB0F5',trim:'#5E35B1',awn:'#9B59D0',win:['👑','🪄','💎']},
 {id:'bakery',n:'Sugarplum Bakery',sub:'Cakes, pies and snacks',keeper:'Granny Crumble',ke:'🦡',who:'the badger baker',hi:'Fresh from the oven! Mind, it’s hot!',wall:'#FFD8A8',trim:'#A8551A',awn:'#F28C38',win:['🧁','🥧','🍪']},
 {id:'brew',n:'Bubble & Brew',sub:'Drinks and potions',keeper:'Mr Fizzwhistle',ke:'🐸',who:'the frog potion-maker',hi:'Ribbit! Shake well and sip slowly!',wall:'#A8E6CF',trim:'#24704F',awn:'#3BB3A0',win:['🧪','☕','🧋']},
 {id:'dust',n:'Fairy Dust Emporium',sub:'Sparkles, treasures and charms',keeper:'Madame Flutterby',ke:'🦋',who:'the butterfly who sells moonlight',hi:'Shh… the starlight is sleeping. What can I find for you?',wall:'#AFC0F7',trim:'#283593',awn:'#5C6BC0',win:['✨','🐚','🗺️']}];
const shopById=id=>SHOPS.find(s=>s.id===id);
const I=(id,shop,slot,n,p,fx,tags,d,x)=>Object.assign({id,shop,slot,n,p,fx,tags,d},x||{});
const ITEMS=[
 I('rose','thread','body','Rose Petal Dress',60,{kind:2,happy:1},['pink','flower'],'Soft as petals and pink as a sunset.',{fill:'#F48FC0'}),
 I('cloak','thread','body','Midnight Star Cloak',80,{spark:3,happy:-1},['sparkle','fancy'],'Stitched with real stars. A little bit spooky!',{fill:'stars'}),
 I('dungs','thread','body','Sunshine Dungarees',50,{energy:2,happy:1,spark:-1},['cosy'],'Lots of pockets for snacks. Very bouncy.',{fill:'#FFD447'}),
 I('stripes','thread','body','Pirate Stripes',55,{brave:2,energy:1,kind:-1},['adventure'],'Red and white, like a proper sailor.',{fill:'stripes'}),
 I('silk','thread','body','Mermaid Shimmer Silk',70,{spark:1,happy:2},['sea','fancy'],'It ripples like water when you twirl.',{fill:'shimmer'}),
 I('jumper','thread','body','Rainbow Jumper',90,{happy:2,kind:1,energy:1},['cosy','pink'],'Knitted from seven colours and one big hug.',{fill:'rainbow'}),
 I('overalls','thread','body','Puddle-Proof Overalls',45,{brave:1,energy:1,spark:-1},['muddy'],'Perfect for splashing. Mud just slides off.',{fill:'dots'}),
 I('crown','crown','head','Tiny Gold Crown',90,{brave:2,spark:1,kind:-1},['treasure','fancy'],'Real gold! You feel like royalty… maybe a bit bossy.',{art:'crown'}),
 I('flowers','crown','head','Flower Crown',50,{kind:2,happy:1},['flower','pink'],'Daisies, roses and one sleepy bee.',{art:'flowers'}),
 I('bow','crown','head','Big Pink Bow',35,{happy:2},['pink','fancy'],'Big, bouncy and very, very pink.',{art:'bow'}),
 I('witch','crown','head','Star Witch Hat',70,{spark:3,kind:-1},['sparkle'],'Pointy, purple and full of spells.',{art:'witch'}),
 I('captain','crown','head','Captain’s Hat',65,{brave:3,kind:-1},['adventure'],'Every captain needs one. Arr!',{art:'captain'}),
 I('pearls','crown','neck','Pearl Necklace',60,{kind:1,spark:1,happy:1},['sea','fancy'],'Pearls from the Moon Lagoon.',{art:'pearls'}),
 I('scarf','crown','neck','Stripy Scarf',30,{happy:1,energy:1},['cosy'],'Long, warm and a bit tickly.',{art:'scarf'}),
 I('pendant','crown','neck','Star Pendant',75,{spark:2,brave:1},['sparkle'],'It glows when you are brave.',{art:'pendant'}),
 I('wand','crown','hand','Starlight Wand',85,{spark:3,energy:-1},['sparkle'],'Wave it gently. Very gently.',{e:'🪄'}),
 I('scope','crown','hand','Brass Telescope',55,{brave:2,energy:1},['adventure','treasure'],'See all the way to the Second Star.',{e:'🔭'}),
 I('lantern','crown','hand','Glow Lantern',40,{brave:1,kind:1},['cosy'],'For dark nights and spooky corners.',{e:'🏮'}),
 I('posy','crown','hand','Bunch of Flowers',30,{kind:2},['flower'],'To give away or to keep. Smells lovely.',{e:'💐'}),
 I('teddy','crown','hand','Cuddly Teddy',35,{happy:1,kind:1,brave:1},['cosy'],'For hugging when it thunders.',{e:'🧸'}),
 I('cupcake','bakery','food','Pink Cupcake',12,{happy:2,energy:1,kind:-1},['sweet','pink'],'Pink icing and a cherry on top. Sugar rush!',{e:'🧁'}),
 I('straw','bakery','food','Strawberries',10,{energy:1,kind:1},['fruit','pink'],'Sweet, juicy and good for you.',{e:'🍓'}),
 I('toast','bakery','food','Honey Toast',14,{energy:2,kind:1},['cosy','sweet'],'Warm, golden and dripping with honey.',{e:'🍯'}),
 I('pie','bakery','food','Dragon-Pepper Pie',18,{brave:3,happy:-1},['spicy'],'Hot, hot, HOT! Only for the brave.',{e:'🌶️'}),
 I('cheese','bakery','food','Stinky Sock Cheese',15,{brave:2,kind:-1},['stinky'],'Smells like old socks. Tastes… interesting.',{e:'🧀'}),
 I('stew','bakery','food','Mushroom Stew',16,{energy:2,kind:1,spark:-1},['earthy'],'Picked fresh from the forest floor.',{e:'🍄'}),
 I('cookie','bakery','food','Star Biscuits',12,{spark:1,happy:1},['sweet','sparkle'],'Shaped like stars and dusted with sugar.',{e:'🍪'}),
 I('crackers','bakery','food','Seaweed Crackers',12,{energy:1,brave:1},['sea'],'Crunchy and salty, like the seaside.',{e:'🍘'}),
 I('lolly','bakery','food','Rainbow Lolly',8,{happy:2,energy:-1},['sweet'],'Lick it slowly. It lasts all week.',{e:'🍭'}),
 I('cake','bakery','food','Big Birthday Cake',40,{happy:3,kind:1,energy:-1},['sweet','pink'],'Candles included. Make a wish!',{e:'🎂'}),
 I('mud','bakery','food','Mud Pie',6,{energy:1,spark:-1},['muddy','earthy'],'Made of real mud. Trolls think it’s delicious.',{e:'🥧'}),
 I('cocoa','brew','drink','Hot Cocoa',12,{happy:2,energy:-1},['cosy','sweet'],'With marshmallows bobbing on top.',{e:'☕'}),
 I('lemon','brew','drink','Pixie Lemonade',10,{energy:2,spark:1,happy:-1},['fruit'],'So sour it makes your ears wiggle!',{e:'🍋'}),
 I('moon','brew','drink','Moon Milk',14,{kind:2,energy:-1},['cosy'],'Warm milk with a sprinkle of moonlight. Sleepy…',{e:'🥛'}),
 I('boba','brew','drink','Bubble Tea',16,{happy:2,energy:1,kind:-1},['sweet'],'Wobbly bubbles at the bottom. Slurp!',{e:'🧋'}),
 I('swamp','brew','drink','Swamp Smoothie',12,{energy:2,brave:1,happy:-1},['earthy','stinky'],'Green, lumpy and full of goodness.',{e:'🥤'}),
 I('pbrave','brew','potion','Courage Potion',30,{brave:3,kind:-1},['potion'],'Fizzes like fireworks. Makes you feel ten feet tall.',{e:'🧪',hue:150}),
 I('pgiggle','brew','potion','Giggle Potion',30,{happy:3,energy:-1},['potion'],'One sip and you can’t stop giggling.',{e:'🧪',hue:250}),
 I('pkind','brew','potion','Kindness Potion',30,{kind:3,brave:-1},['potion'],'Tastes like a warm hug.',{e:'🧪',hue:300}),
 I('pzoom','brew','potion','Zoom Potion',30,{energy:3,kind:-1},['potion'],'Zoom! Zoom! Hold on to your hat!',{e:'🧪',hue:0}),
 I('pspark','brew','potion','Sparkle Potion',35,{spark:3,energy:-1},['potion','sparkle'],'Swirls with tiny stars.',{e:'🧪',hue:60}),
 I('dust','dust','magic','Pinch of Fairy Dust',20,{spark:2,energy:1},['sparkle','tiny'],'A sprinkle, a happy thought… and your toes leave the ground!',{e:'✨'}),
 I('star','dust','magic','Jar of Starlight',45,{spark:3,happy:1,energy:-1},['sparkle'],'Caught from the Second Star on a clear night.',{e:'🌟'}),
 I('shell','dust','magic','Wishing Shell',25,{happy:1,spark:1,kind:1},['sea'],'Hold it to your ear and make a wish.',{e:'🐚'}),
 I('ruby','dust','magic','Dragon’s Ruby',60,{brave:2,spark:2,kind:-1},['treasure'],'Red as fire and twice as warm.',{e:'💎'}),
 I('clover','dust','magic','Lucky Clover',20,{happy:1,brave:1},['earthy','flower'],'Four leaves! That’s extra lucky.',{e:'🍀'}),
 I('music','dust','magic','Music Box',35,{happy:2,kind:1},['music'],'Plays a lullaby the mermaids taught it.',{e:'🎵'}),
 I('map','dust','magic','Treasure Map',40,{brave:2,energy:1},['adventure','treasure'],'X marks the spot!',{e:'🗺️'}),
 I('feather','dust','magic','Phoenix Feather',50,{energy:2,brave:1,spark:1},['sparkle'],'Warm as a campfire and light as air.',{e:'🪶'})];
const itemById=id=>ITEMS.find(i=>i.id===id);
const WEAR=['body','head','neck','hand'];
const isWear=it=>WEAR.includes(it.slot);
const SLOTN={body:'Outfit',head:'Hat',neck:'Necklace',hand:'To hold'};

/* ---------- state ---------- */
const laneOn=p=>{p=p||P;return !!(p&&p.lane&&p.lane.on)};
function L_(){const L=P.lane||(P.lane={on:false,coins:0,earned:0,spent:0,bag:[],fr:{},gifts:0});L.bag=L.bag||[];L.fr=L.fr||{};return L}
function fst(id){const L=L_();if(!L.fr[id]){const f=friendById(id);L.fr[id]={st:Object.assign({},f.start),ward:[],wear:{},fed:{day:'',c:{}},known:[],tier:0,gifts:0,since:today()}}return L.fr[id]}
const hasFriend=id=>!!(P&&P.lane&&P.lane.fr&&P.lane.fr[id]);
const myFriends=()=>FRIENDS.filter(f=>hasFriend(f.id));
let LN={};
let laneRun=0,laneLast=null;
function laneAddCoins(n){const L=L_();L.coins=(L.coins||0)+n;L.earned=(L.earned||0)+n}
/* called from logAns for every answer */
function laneEarn(o){if(!laneOn()||o.mode==='arcade'||o.mode==='lane')return;const n=o.res==='right'?2:/^right/.test(o.res)?1:0;if(n){laneAddCoins(n);laneRun+=n}}
/* called when a set is finished (warm-up, topic, spelling) */
function laneSetDone(){if(!laneOn()){laneRun=0;laneLast=null;return}laneAddCoins(15);laneLast={run:laneRun,bonus:15};laneRun=0;save()}
function laneMission(){if(!laneOn())return;laneAddCoins(25);if(laneLast)laneLast.mission=25}
const COINSVG='<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#F7C948" stroke="#B8860B" stroke-width="1.5"/><path d="M10 4.2l1.7 3.5 3.8.5-2.8 2.6.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z" fill="#FFF3B0" stroke="#B8860B" stroke-width=".8"/></svg>';
const coinChip=()=>`<span class="chip coinchip" title="Star coins">${COINSVG} ${L_().coins}</span>`;
function laneLine(){if(!laneOn()||!laneLast)return'';const t=laneLast.run+laneLast.bonus+(laneLast.mission||0);
 return `<div class="fb good lanefb"><b>+${t} star coins!</b><span class="small">${laneLast.run} for right answers, ${laneLast.bonus} for finishing${laneLast.mission?', 25 for the mission':''}. You have ${L_().coins}.</span><button class="big lanebtn" data-act="go:lane">Go to Starlight Lane</button></div>`}

/* ---------- prices ---------- */
function special(){const d=today();let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))%9973;return ITEMS[h%ITEMS.length]}
const priceOf=it=>special().id===it.id?Math.ceil(it.p/2):it.p;

/* ---------- pictures ---------- */
function friendSVG(f,s,o){o=o||{};const u=++svgUid,st=s?s.st:f.start,w=(s&&s.wear)||{};
 const outfit=w.body?itemById(w.body).fill:f.outfit,p=paint(outfit,u);
 const sp=st.spark,glow=`<radialGradient id="au${u}"><stop offset="0" stop-color="${f.glow}" stop-opacity="${(.18+sp/140).toFixed(2)}"/><stop offset="1" stop-color="${f.glow}" stop-opacity="0"/></radialGradient>`;
 const twk=sp>=60?[[34,40],[168,36],[180,120],[22,124],[150,18]].slice(0,sp>=80?5:3).map((q,i)=>`<path class="twk" style="animation-delay:${i*.4}s" d="M${q[0]} ${q[1]-8} Q${q[0]+1.5} ${q[1]-1.5} ${q[0]+8} ${q[1]} Q${q[0]+1.5} ${q[1]+1.5} ${q[0]} ${q[1]+8} Q${q[0]-1.5} ${q[1]+1.5} ${q[0]-8} ${q[1]} Q${q[0]-1.5} ${q[1]-1.5} ${q[0]} ${q[1]-8}Z" fill="#FFF3B0"/>`).join(''):'';
 const at=(slot,inner)=>{const a=f.anc[slot];return `<g transform="translate(${a[0]} ${a[1]}) scale(${a[2]})">${inner}</g>`};
 const neck=w.neck?at('neck',HEADART[itemById(w.neck).art]):'',head=w.head?at('head',HEADART[itemById(w.head).art]):'';
 const hand=w.hand?(()=>{const a=f.anc.hand,it=itemById(w.hand);return `<text x="${a[0]}" y="${a[1]}" font-size="${Math.round(36*a[2])}" text-anchor="middle">${it.e}</text>`})():'';
 const ttl=o.title?`<title>${esc(o.title)}</title>`:'';
 return `<svg class="fr${o.cls?' '+o.cls:''}" viewBox="0 0 200 200" role="img" aria-label="${esc(f.n+', '+f.what)}">${ttl}<defs>${p.defs}${glow}</defs><circle cx="100" cy="112" r="96" fill="url(#au${u})"/>${twk}<g class="frbody${o.still?'':' bob'}" style="--spd:${(3.4-st.energy/50).toFixed(2)}s">${f.draw({O:p.fill,M:(x,y)=>mouth(x,y,st.happy)})}${neck}${head}${f.top||''}${hand}</g></svg>`}
function itemIcon(it,big){const cls='ico'+(big?' big':'');
 if(it.art)return `<span class="${cls}"><svg viewBox="${it.slot==='head'?'-46 -62 92 72':'-40 -16 80 56'}" aria-hidden="true">${HEADART[it.art]}</svg></span>`;
 if(it.fill){const u=++svgUid,p=paint(it.fill,u);return `<span class="${cls}"><svg viewBox="0 0 60 60" aria-hidden="true"><defs>${p.defs}</defs><path d="M22 8 Q30 12 38 8 L44 14 L40 22 L48 52 Q30 58 12 52 L20 22 L16 14Z" fill="${p.fill}" stroke="#0003" stroke-width="2" stroke-linejoin="round"/></svg></span>`}
 return `<span class="${cls}"${it.hue!=null?` style="filter:hue-rotate(${it.hue}deg)"`:''}>${it.e}</span>`}
const fxChips=(fx,small)=>SK.filter(k=>fx[k]).map(k=>{const v=fx[k],s=statOf(k);return `<span class="fx ${v>0?'up':'down'}${small?' sm':''}" title="${s.n} ${v>0?'up':'down'} ${Math.abs(v)}">${s.i}${small?'':' '+s.n} ${v>0?'+'.repeat(v):'−'.repeat(-v)}</span>`}).join('');
function streetSVG(){const st=[[20,20],[44,70],[90,24],[120,52],[150,14],[178,40],[214,22],[236,66],[330,90],[340,20],[110,90],[16,104]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.2:1.8}" fill="#fff" opacity=".8"/>`).join('');
 const win=(x,y)=>`<rect x="${x}" y="${y}" width="9" height="12" rx="2" fill="#FFD27A"/>`;
 return `<svg class="street" viewBox="0 0 360 200" role="img" aria-label="Starlight Lane at dusk, with the Second Star shining">
<defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1A5E"/><stop offset=".55" stop-color="#8E3E8E"/><stop offset="1" stop-color="#F59AB8"/></linearGradient><radialGradient id="sg1"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".35" stop-color="#FFE58A" stop-opacity=".7"/><stop offset="1" stop-color="#FFE58A" stop-opacity="0"/></radialGradient></defs>
<rect width="360" height="200" fill="url(#sky1)"/>${st}
<circle cx="296" cy="40" r="34" fill="url(#sg1)"/><path d="M296 18 Q299 37 318 40 Q299 43 296 62 Q293 43 274 40 Q293 37 296 18Z" fill="#FFF6C8"/>
<path d="M262 48 Q263.5 55 270 56 Q263.5 57 262 64 Q260.5 57 254 56 Q260.5 55 262 48Z" fill="#FFF6C8" opacity=".9"/>
<circle cx="54" cy="42" r="17" fill="#FFF3C4"/><circle cx="62" cy="36" r="15" fill="#3A2168"/>
<path d="M150 68 Q200 50 246 56" fill="none" stroke="#FFF3B0" stroke-width="1.5" stroke-dasharray="2 5" opacity=".8"/>
<g transform="translate(196 58) rotate(-8)"><path d="M-22 0 L22 0 L16 9 L-16 9Z" fill="#5A2E58"/><path d="M-2 0 V-26" stroke="#5A2E58" stroke-width="2"/><path d="M0 -25 Q16 -14 0 -3Z" fill="#FFD9EA"/><path d="M-4 -22 Q-18 -12 -4 -3Z" fill="#FFB8D6"/><path d="M-2 -26 l7 2 -7 2Z" fill="#E8604C"/></g>
<path d="M0 200 L0 96 L20 96 L20 80 L36 66 L52 80 L52 92 L74 92 L74 74 L90 60 L106 74 L106 120 L134 200Z" fill="#3B2A6B"/>${win(8,108)}${win(28,104)}${win(60,104)}${win(82,86)}${win(82,116)}${win(30,136)}${win(62,140)}
<path d="M360 200 L360 92 L340 92 L340 76 L322 62 L306 76 L306 96 L286 96 L286 80 L270 68 L254 80 L254 120 L226 200Z" fill="#3B2A6B"/>${win(343,104)}${win(318,92)}${win(318,124)}${win(290,108)}${win(266,96)}${win(266,128)}${win(296,144)}
<rect x="33" y="62" width="6" height="10" fill="#2A1D52"/><rect x="316" y="58" width="6" height="12" fill="#2A1D52"/>
<path d="M134 200 L172 124 L188 124 L226 200Z" fill="#7A4C86"/><path d="M150 168 H210 M141 186 H219 M160 146 H200 M166 134 H194" stroke="#9A6AA6" stroke-width="2"/>
<path d="M126 200 V132" stroke="#2A1D52" stroke-width="3"/><circle cx="126" cy="128" r="6" fill="#FFD27A"/><circle cx="126" cy="128" r="13" fill="#FFD27A" opacity=".25"/>
<path d="M234 200 V132" stroke="#2A1D52" stroke-width="3"/><circle cx="234" cy="128" r="6" fill="#FFD27A"/><circle cx="234" cy="128" r="13" fill="#FFD27A" opacity=".25"/>
</svg>`}
function shopSVG(s){return `<svg viewBox="0 0 160 150" aria-hidden="true"><rect x="12" y="30" width="136" height="120" fill="${s.wall}"/>
<path d="M4 36 L80 4 L156 36Z" fill="${s.trim}"/><circle cx="80" cy="24" r="7" fill="#FFF3C4"/>
${[0,1,2,3,4,5,6].map(i=>`<rect x="${12+i*19.43}" y="40" width="19.43" height="16" fill="${i%2?'#fff':s.awn}"/><circle cx="${21.7+i*19.43}" cy="56" r="9.7" fill="${i%2?'#fff':s.awn}"/>`).join('')}
<rect x="20" y="74" width="72" height="50" rx="6" fill="#FFF3C9" stroke="${s.trim}" stroke-width="3"/><path d="M20 108 H92" stroke="${s.trim}" stroke-width="2"/>
${s.win.map((e,i)=>`<text x="${33+i*23}" y="104" font-size="18" text-anchor="middle">${e}</text>`).join('')}
<rect x="18" y="126" width="76" height="9" rx="3" fill="#7A4C2E"/><circle cx="28" cy="125" r="4" fill="#F48FC0"/><circle cx="42" cy="124" r="4" fill="#FFF"/><circle cx="56" cy="125" r="4" fill="#F7C948"/><circle cx="70" cy="124" r="4" fill="#F48FC0"/><circle cx="84" cy="125" r="4" fill="#C9A0F0"/>
<path d="M104 150 V90 Q121 70 138 90 V150Z" fill="${s.trim}"/><circle cx="121" cy="92" r="7" fill="#FFF3C9"/><circle cx="131" cy="124" r="2.5" fill="#F7C948"/>
<circle cx="150" cy="72" r="5" fill="#FFD27A"/><circle cx="150" cy="72" r="10" fill="#FFD27A" opacity=".3"/></svg>`}

/* ---------- dreams ---------- */
function dreamNeeds(f,t){const n=f.keys.map(k=>[k,DREAM_AT[t]]);if(t===2)SK.filter(k=>!f.keys.includes(k)).forEach(k=>n.push([k,50]));return n}
const dreamMet=(f,s,t)=>dreamNeeds(f,t).every(([k,v])=>s.st[k]>=v);
const ribbons=t=>`<span class="ribbons" aria-label="${t} of 3 dreams come true">${[0,1,2].map(i=>`<span class="${i<t?'on':''}">★</span>`).join('')}</span>`;

/* ---------- actions ---------- */
let LCX=null;
function chime(kind){if(P&&P.calm&&kind!=='buy')return;try{LCX=LCX||new (window.AudioContext||window.webkitAudioContext)();if(LCX.state==='suspended')LCX.resume();
 const seq={buy:[784,988],love:[659,784,988,1319],ok:[659,880],dis:[392,330],dream:[523,659,784,1047,1319]}[kind]||[660];const t0=LCX.currentTime;
 seq.forEach((f,i)=>{const o=LCX.createOscillator(),g=LCX.createGain(),t=t0+i*.11;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.08,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+.35);o.connect(g);g.connect(LCX.destination);o.start(t);o.stop(t+.4)})}catch(e){}}
function laneBuy(id){const it=itemById(id),L=L_(),pr=priceOf(it);if(!it||L.coins<pr)return;
 const had=L.coins;L.coins-=pr;L.spent=(L.spent||0)+pr;L.bag.push(id);chime('buy');LN.sel=null;
 if(Math.random()<.5&&had>pr){const left=had-pr,opts=new Set([left]);[left+10,left-10,left+1,left-1,left+5,left+20].forEach(v=>{if(opts.size<3&&v>=0&&v!==left)opts.add(v)});
  LN.quiz={id,had,pr,left,opts:shuffle([...opts]),t0:Date.now(),picked:null}}else LN.bought=id;
 save();render()}
function laneQuiz(v){const q=LN.quiz;if(!q||q.picked!=null)return;q.picked=+v;const ok=q.picked===q.left;
 logAns({mode:'lane',topic:'Starlight Lane: change',step:'',q:`You have ${q.had} coins and spend ${q.pr}. How many are left?`,given:String(q.picked),ans:String(q.left),res:ok?'right':'wrong',ms:Date.now()-q.t0,tag:ok?'':'sub'});
 if(ok){laneAddCoins(2);chime('ok')}save();render()}
function laneGive(fid,iid){const L=L_(),f=friendById(fid),it=itemById(iid),s=fst(fid),bi=L.bag.indexOf(iid);if(bi<0||!f||!it)return;
 if(isWear(it)&&s.ward.includes(iid)){toast(`${f.n} already has one of those`);return}
 L.bag.splice(bi,1);
 const mood=f.likes.some(t=>it.tags.includes(t))?'love':f.dis.some(t=>it.tags.includes(t))?'dis':'ok';
 let mult=1;
 if(isWear(it)){s.ward.push(iid);s.wear[it.slot]=iid}
 else{if(s.fed.day!==today())s.fed={day:today(),c:{}};const n=s.fed.c[iid]||0;mult=n===0?1:n===1?.5:0;s.fed.c[iid]=n+1}
 const old=Object.assign({},s.st),d={};
 SK.forEach(k=>{let u=it.fx[k]||0;if(mood==='love'&&u>0)u+=1;if(mood==='dis'&&u>0)u=Math.floor(u/2);d[k]=u});
 if(mood==='love')d.happy+=1;if(mood==='dis')d.happy-=2;
 SK.forEach(k=>{s.st[k]=Math.max(0,Math.min(100,s.st[k]+Math.round(d[k]*UNIT*mult)))});
 const tags=mood==='love'?it.tags.filter(t=>f.likes.includes(t)):mood==='dis'?it.tags.filter(t=>f.dis.includes(t)):[];
 const fresh=tags.filter(t=>!s.known.includes(t));s.known.push(...fresh);
 s.gifts++;L.gifts=(L.gifts||0)+1;
 let newDream=-1;while(s.tier<3&&dreamMet(f,s,s.tier)){newDream=s.tier;s.tier++}
 const line=mult===0?pick(f.say.full):pick(f.say[mood]);
 LN.react={fid,mood:mult===0?'full':mood,line,old,iid,fresh,dream:newDream};
 if(newDream>=0){const k=giveSticker(`${f.n}: ${f.dreams[newDream]}`);LN.react.sticker=k;chime('dream');setTimeout(()=>{if(view==='friend')confetti()},450)}else chime(mult===0?'ok':mood);
 save();LN.fid=fid;LN.pickFor=null;if(view!=='friend')go('friend');else{render();window.scrollTo({top:0,behavior:'smooth'})}}
function laneInvite(fid){const L=L_(),n=myFriends().length,pr=FRIEND_PRICE[Math.min(n,FRIEND_PRICE.length-1)];
 if(n===0&&!STARTERS.includes(fid))return;if(L.coins<pr)return;L.coins-=pr;L.spent=(L.spent||0)+pr;fst(fid);
 const f=friendById(fid);LN.fid=fid;LN.react={fid,mood:'hello',line:f.hi,old:Object.assign({},fst(fid).st)};chime('dream');save();go('friend');setTimeout(()=>{if(view==='friend')confetti()},300)}
function laneWear(fid,iid){const s=fst(fid),it=itemById(iid);if(!s.ward.includes(iid))return;s.wear[it.slot]=s.wear[it.slot]===iid?null:iid;save();LN.react=null;render()}

/* ---------- screens ---------- */
const laneTop=(to,label)=>`<div class="top">${back(to,label)}<div class="chips">${coinChip()}</div></div>`;
function vLane(){const L=L_(),fr=myFriends(),sp=special(),bag=L.bag;LN.sel=null;LN.quiz=null;LN.bought=null;
 const friends=fr.length?`<div class="frow">${fr.map(f=>{const s=fst(f.id);return `<button class="fcard" data-act="lnfriend:${f.id}">${friendSVG(f,s,{still:true})}<b>${esc(f.n)}</b>${ribbons(s.tier)}<span class="small csoft">${s.tier<3?esc(f.dreams[s.tier]):'All dreams came true!'}</span></button>`}).join('')}
  ${fr.length<FRIENDS.length?`<button class="fcard newf" data-act="go:pier"><span class="plus">+</span><b>Meet a new friend</b><span class="small csoft">at the Second Star Pier</span></button>`:''}</div>`
  :`<div class="card firstcard"><div class="frow mini">${STARTERS.map(id=>friendSVG(friendById(id),null,{still:true})).join('')}</div><h3 class="ft">Choose your first friend!</h3><p class="csoft">They’re waiting at the Second Star Pier. Your first friend is free.</p><button class="big" data-act="go:pier">Go to the pier</button></div>`;
 return laneTop('home','Home')+`<div class="lnhero">${streetSVG()}<div class="lntitle"><h1>Starlight Lane</h1><p>Second star to the right…</p></div></div>
 <h2>My friends</h2>${friends}
 <div class="card specialcard">${itemIcon(sp)}<div><b>Half price today!</b><br><span class="csoft small">${esc(sp.n)} at ${esc(shopById(sp.shop).n)}: <s>${sp.p}</s> <b>${priceOf(sp)}</b> coins</span></div><button class="ghost" data-act="lnshop:${sp.shop}">Go</button></div>
 <h2>The shops</h2><div class="shops">${SHOPS.map(s=>`<button class="shopcard" data-act="lnshop:${s.id}">${shopSVG(s)}<b>${esc(s.n)}</b><span class="small">${esc(s.sub)}</span></button>`).join('')}
  <button class="shopcard pier" data-act="go:pier">${pierSVG()}<b>Second Star Pier</b><span class="small">Meet new friends</span></button></div>
 <h2>My bag</h2><div class="card">${bag.length?`<div class="bagrow">${bagGroups().map(([id,n])=>`<span class="bagit" title="${esc(itemById(id).n)}">${itemIcon(itemById(id))}${n>1?`<b>×${n}</b>`:''}</span>`).join('')}</div><p class="csoft small" style="margin:8px 0 0">Tap a friend to give them something from your bag.</p>`:`<p class="csoft" style="margin:0">Your bag is empty. Buy something in the shops!</p>`}</div>
 <div class="card earncard"><b>How to earn star coins</b><ul class="small"><li>2 coins for each right answer (1 if it’s right on the second try)</li><li>15 coins for finishing a set</li><li>25 coins for a daily mission</li><li>2 coins tip if you work out your change</li></ul></div>`}
function bagGroups(){const m=new Map();L_().bag.forEach(id=>m.set(id,(m.get(id)||0)+1));return [...m]}
function pierSVG(){return `<svg viewBox="0 0 160 150" aria-hidden="true"><rect width="160" height="150" fill="#3A2168"/><path d="M118 14 Q120 30 136 32 Q120 34 118 50 Q116 34 100 32 Q116 30 118 14Z" fill="#FFF6C8"/><circle cx="118" cy="32" r="22" fill="#FFE58A" opacity=".2"/>
<rect y="104" width="160" height="46" fill="#4C3A9E"/><path d="M0 112 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#8C7BE0" stroke-width="2"/>
<g transform="translate(70 96)"><path d="M-34 0 L34 0 L24 14 L-24 14Z" fill="#F06AA8"/><path d="M0 0 V-50" stroke="#5A2E58" stroke-width="3"/><path d="M2 -48 Q30 -28 2 -6Z" fill="#FFF6FB"/><path d="M-3 -42 Q-26 -24 -3 -6Z" fill="#FFD9EA"/><path d="M0 -50 l12 3 -12 3Z" fill="#E8604C"/></g>
<path d="M110 104 V140 M150 104 V140" stroke="#7A4C2E" stroke-width="5"/><rect x="104" y="98" width="56" height="8" fill="#9B6B43"/></svg>`}
function vShop(){const s=shopById(LN.shop)||SHOPS[0],L=L_(),sp=special(),items=ITEMS.filter(i=>i.shop===s.id);let panel='';
 if(LN.quiz){const q=LN.quiz,it=itemById(q.id),done=q.picked!=null,ok=q.picked===q.left;
  panel=`<div class="card quizcard"><div class="keeper"><span class="kface">${s.ke}</span><div class="bubble">${done?(ok?`Clever counting! Here’s a 2 coin tip.`:`Not quite. You have <b>${q.left}</b> left: ${q.had} take away ${q.pr} is ${q.left}.`):`Before you go: you had <b>${q.had}</b> coins and the ${esc(it.n)} cost <b>${q.pr}</b>. How many coins do you have now?`}</div></div>
  ${done?'':`<div class="mc two qopts">${q.opts.map(v=>`<button data-act="lnq:${v}">${v}</button>`).join('')}</div><button class="lnhear" data-act="hear:${esc(`You had ${q.had} coins and spent ${q.pr}. How many coins do you have now?`)}">${SPK} Read it to me</button>`}
  ${done?`<button class="big" data-act="lnqdone">Carry on</button>`:''}</div>`}
 else if(LN.bought){const it=itemById(LN.bought),fr=myFriends();
  panel=`<div class="card boughtcard">${itemIcon(it,true)}<div><b>${esc(it.n)} is in your bag!</b><p class="csoft small" style="margin:0">${fr.length?'Give it to a friend now, or keep it for later.':'Choose your first friend at the pier, then you can give it to them.'}</p></div>
  <div class="giverow">${fr.map(f=>{const has=isWear(it)&&fst(f.id).ward.includes(it.id);return `<button class="giveto" data-act="lngive:${f.id}:${it.id}" ${has?'disabled':''}>${friendSVG(f,fst(f.id),{still:true})}<span>${has?'Has one':esc(f.n)}</span></button>`}).join('')}</div>
  <button class="ghost" data-act="lnkeep">Keep shopping</button></div>`}
 else if(LN.sel){const it=itemById(LN.sel),pr=priceOf(it),short=pr-L.coins;
  panel=`<div class="card selcard"><div class="selhead">${itemIcon(it,true)}<div><h3 class="ft">${esc(it.n)}</h3><p class="csoft" style="margin:0">${esc(it.d)}</p>
  <button class="lnhear" data-act="hear:${esc(it.n+'. '+it.d)}">${SPK} Read it to me</button></div></div>
  <div class="fxrow">${fxChips(it.fx)}</div><p class="small csoft">${isWear(it)?`${SLOTN[it.slot]}: ${'they keep it and can wear it.'}`:it.slot==='food'||it.slot==='drink'?'Something to eat or drink.':'A magical treat.'} Some friends love it, some don’t!</p>
  ${short>0?`<button class="big" disabled style="opacity:.55">You need ${short} more coin${short===1?'':'s'}</button>`:`<button class="big" data-act="lnbuy:${it.id}">Buy for ${pr} coins</button>`}
  <button class="ghost" data-act="lnclose" style="margin-top:10px">Not now</button></div>`}
 return laneTop('lane','Lane')+`<div class="shophead">${shopSVG(s)}<div><h1>${esc(s.n)}</h1><div class="keeper"><span class="kface">${s.ke}</span><div class="bubble"><b>${esc(s.keeper)}</b>, ${esc(s.who)}: “${esc(s.hi)}”</div></div></div></div>
 ${panel}<div class="igrid">${items.map(it=>{const pr=priceOf(it);return `<button class="icard${LN.sel===it.id?' on':''}" data-act="lnsel:${it.id}">${sp.id===it.id?'<span class="tag">Half price</span>':''}${itemIcon(it)}<b>${esc(it.n)}</b><span class="fxrow">${fxChips(it.fx,true)}</span><span class="price${pr>L.coins?' dear':''}">${COINSVG} ${pr}</span></button>`}).join('')}</div>`}
function vFriend(){const f=friendById(LN.fid);if(!f||!hasFriend(f.id))return vLane();const s=fst(f.id),r=LN.react&&LN.react.fid===f.id?LN.react:null,L=L_();
 const old=r?r.old:s.st;
 const bars=STATS.map(st=>{const d=s.st[st.k]-old[st.k];return `<div class="srow"><span class="sname">${st.i} ${st.n}</span><span class="sbar"><i style="width:${old[st.k]}%;background:${st.c}" data-to="${s.st[st.k]}"></i></span><b class="sval">${s.st[st.k]}</b>${d?`<span class="delta ${d>0?'up':'down'}">${d>0?'+':''}${d}</span>`:''}</div>`}).join('');
 const t=s.tier,needs=t<3?dreamNeeds(f,t):null;
 const dream=t<3?`<div class="card dreamcard"><div class="qhead"><span>Dream ${t+1} of 3</span>${ribbons(t)}</div><h3 class="ft">${esc(f.dreams[t])}</h3><p class="csoft small">${esc(f.n)} needs:</p>
  ${needs.map(([k,v])=>{const st=statOf(k),ok=s.st[k]>=v;return `<div class="need${ok?' ok':''}"><span>${ok?'✓':st.i}</span> ${st.n} ${v} or more <span class="csoft small">(now ${s.st[k]})</span></div>`}).join('')}</div>`
  :`<div class="card dreamcard"><h3 class="ft">All of ${esc(f.n)}’s dreams came true! ${ribbons(3)}</h3><p class="csoft small">You can still spoil ${esc(f.n)} with presents and new outfits.</p></div>`;
 const likesKnown=s.known.filter(x=>f.likes.includes(x)),disKnown=s.known.filter(x=>f.dis.includes(x));
 const fav=`<div class="card"><b>What ${esc(f.n)} thinks</b><div class="likes"><span>💖 Loves:</span>${likesKnown.map(x=>`<span class="lk">${esc(TAGN[x])}</span>`).join('')}${'<span class="lk q">?</span>'.repeat(f.likes.length-likesKnown.length)}</div>
  <div class="likes"><span>🙅 Not keen on:</span>${disKnown.map(x=>`<span class="lk no">${esc(TAGN[x])}</span>`).join('')}${'<span class="lk q">?</span>'.repeat(f.dis.length-disKnown.length)}</div><p class="csoft small" style="margin:6px 0 0">Give presents to find out! Things they love help more.</p></div>`;
 const ward=s.ward.length?`<h2>${esc(f.n)}’s wardrobe</h2><p class="soft small">Tap to put on or take off. It’s just for looks, so swap as much as you like.</p><div class="wardrow">${s.ward.map(id=>{const it=itemById(id),on=s.wear[it.slot]===id;return `<button class="wardit${on?' on':''}" data-act="lnwear:${f.id}:${id}" aria-pressed="${on}">${itemIcon(it)}<span>${esc(it.n)}</span></button>`}).join('')}</div>`:'';
 const groups=bagGroups();
 const give=`<h2>Give a present</h2>${groups.length?`<div class="igrid give">${groups.map(([id,n])=>{const it=itemById(id),has=isWear(it)&&s.ward.includes(id),fed=!isWear(it)&&s.fed.day===today()?(s.fed.c[id]||0):0;
   return `<button class="icard" data-act="lngive:${f.id}:${id}" ${has?'disabled':''}>${n>1?`<span class="tag">×${n}</span>`:''}${itemIcon(it)}<b>${esc(it.n)}</b><span class="fxrow">${fxChips(it.fx,true)}</span><span class="small csoft">${has?'Already has one':fed===1?'Had one today: half effect':fed>=2?'Too full today':''}</span></button>`}).join('')}</div>`
  :`<div class="card"><p class="csoft" style="margin:0 0 10px">Your bag is empty.</p><button class="big" data-act="go:lane">Go shopping</button></div>`}`;
 let bub=r?esc(r.line):esc(f.hi);
 if(r&&r.fresh&&r.fresh.length)bub+=`<br><span class="small">${r.mood==='love'?'💖 You found out '+esc(f.n)+' loves '+r.fresh.map(x=>TAGN[x]).join(' and ')+'!':'🙅 Now you know '+esc(f.n)+' isn’t keen on '+r.fresh.map(x=>TAGN[x]).join(' or ')+'.'}</span>`;
 const dreamWow=r&&r.dream>=0?`<div class="card wowcard"><div class="bigstar">★</div><h2>Dream come true!</h2><p><b>${esc(f.n)}</b>: ${esc(f.dreams[r.dream])}</p><p class="csoft small">You won a new ${esc(TV.sticker)} for your ${esc(TV.book)}!</p></div>`:'';
 return laneTop('lane','Lane')+`${dreamWow}<div class="frhero"><div class="bubble big${r?' '+r.mood:''}">${bub}</div>${friendSVG(f,s,{cls:'hero'+(r?' react-'+r.mood:'')})}<h1>${esc(f.n)}</h1><p class="soft">${esc(f.what)} · ${esc(f.bio)}</p>
 <button class="lnhear lnlight" data-act="hear:${esc((r?r.line:f.hi))}">${SPK} Hear ${esc(f.n)}</button></div>
 <div class="card"><b>Qualities</b>${bars}</div>${dream}${give}${fav}${ward}`}
function vPier(){const n=myFriends().length,L=L_(),pr=FRIEND_PRICE[Math.min(n,FRIEND_PRICE.length-1)];const list=FRIENDS.filter(f=>!hasFriend(f.id)&&(n>0||STARTERS.includes(f.id)));
 return laneTop('lane','Lane')+`<div class="pierhead">${pierSVG()}<div><h1>Second Star Pier</h1><p class="soft">${n===0?'Three friends are waiting. Choose one to come home with you. Your first friend is free!':`Each new friend costs ${pr} star coins. You have ${L.coins}.`}</p></div></div>
 ${list.length?`<div class="pierlist">${list.map(f=>{const short=pr-L.coins;return `<div class="card piercard">${friendSVG(f,null)}<div><h3 class="ft">${esc(f.n)}</h3><p class="csoft small" style="margin:0 0 4px">${esc(f.what)}</p><p class="small" style="margin:0">${esc(f.bio)}</p><p class="small csoft" style="margin:4px 0 0">Dream: ${esc(f.dreams[2])}</p>
  ${short>0?`<button class="big" disabled style="opacity:.55">You need ${short} more coins</button>`:`<button class="big" data-act="lninvite:${f.id}">${pr?`Invite ${esc(f.n)} (${pr} coins)`:`Choose ${esc(f.n)}`}</button>`}</div></div>`}).join('')}</div>`
  :`<div class="card"><p style="margin:0">Everyone lives on Starlight Lane now! 🌟</p></div>`}`}

/* ---------- glue ---------- */
const LANE_VIEWS=['lane','shop','friend','pier'];
function laneAfter(){if(!LANE_VIEWS.includes(view))return;requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.sbar i[data-to]').forEach(el=>{el.style.width=el.dataset.to+'%'})))}
function laneAct(a,arg){
 if(a.startsWith('lnshop:')){LN.shop=arg;LN.sel=null;LN.quiz=null;LN.bought=null;go('shop');return true}
 if(a.startsWith('lnsel:')){LN.sel=LN.sel===arg?null:arg;LN.bought=null;render();const p=document.querySelector('.selcard');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});return true}
 if(a.startsWith('lnbuy:')){laneBuy(arg);const p=document.querySelector('.quizcard,.boughtcard');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});return true}
 if(a.startsWith('lnq:')){laneQuiz(arg);return true}
 if(a==='lnqdone'){const q=LN.quiz;LN.quiz=null;LN.bought=q?q.id:null;render();return true}
 if(a==='lnkeep'){LN.bought=null;render();return true}
 if(a==='lnclose'){LN.sel=null;render();return true}
 if(a.startsWith('lngive:')){const [,fid,iid]=a.split(':');laneGive(fid,iid);return true}
 if(a.startsWith('lnfriend:')){LN.fid=arg;LN.react=null;go('friend');return true}
 if(a.startsWith('lninvite:')){laneInvite(arg);return true}
 if(a.startsWith('lnwear:')){const [,fid,iid]=a.split(':');laneWear(fid,iid);return true}
 return false}
