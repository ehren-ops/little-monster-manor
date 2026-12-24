/* The Last Lightkeepers story, crew and upgrades. Change words here. */
'use strict';
const INK='#1b1430';
/* ---------- comic portraits: art/<who>-<mood>.webp. mood: ok, happy, shock, angry ---------- */
const face=(who,mood='ok')=>`<img class="f-${who}" src="art/${who}-${mood}.webp" alt="" draggable="false">`;
/* fetch every face up front, so none pops in late */
const FACES=['june','brick','pip','ink','gale','tobias'].flatMap(w=>['ok','happy','shock','angry'].map(m=>{const i=new Image();i.src=`art/${w}-${m}.webp`;return i}));
/* ---------- comic scenes: art/bg-<name>.webp. Swap a file to change a scene everywhere it appears ----------
   each panel: [scene, zoom, focus x%, focus y%] */
const SCENES=[
  [['isles',1,60,40],['dark',1.15,50,30],['isles',1.7,95,45],['break',1,60,40]],
  [['canyon',1,50,60],['canyon-storm',1,50,45],['canyon',1.7,85,30],['dark',1.2,80,30]],
  [['city',1,50,50],['city',1.7,20,40],['dark',1.2,75,30],['city-storm',1,50,45]],
  [['edge-storm',1,40,30],['edge',1,60,60],['edge-storm',1.5,10,20],['break',1.1,40,50]]];
const THUMB=['isles','canyon','city','edge'];
const scene2d=([n,z,x,y])=>`<img class="bgi" src="art/bg-${n}.webp" alt="" draggable="false" style="object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%">`;
const stand=(who,c='')=>`<img class="st-${who} ${c}" src="art/stand-${who}.webp" alt="" draggable="false">`;
for(const n of['isles','dark','canyon','canyon-storm','city','city-storm','edge','edge-storm','break','road']){const i=new Image();i.src=`art/bg-${n}.webp`;FACES.push(i)}
/* ---------- crew ---------- */
const CREW={
  june:{n:'Wren',ship:'The Swiftlet',c:'#12a7a0',bg:'#ffcf4a',tag:"Gale's granddaughter. Fearless in the air. Bad at sitting still.",st:[3,3,4],sp:'Gust Bomb',spd:'A blast of air clears everything near.',v:320,
    q:{hit:['That was on purpose. Mostly.','Still flying!','Nobody tell Gran.'],kill:['Next.','That is how you do it.','Clear ahead!'],low:['She is holding together. So am I.'],ring:['Threaded it.'],near:['Close. Very close.']}},
  brick:{n:'Tor',ship:'The Cobblestone',c:'#e8912b',bg:'#9fd4ff',tag:'Seven tons. Has always wanted to float.',st:[4,5,2],sp:'Rockslide',spd:'Ten homing boulders.',v:110,
    q:{hit:['Hm. I felt that.','That was my good side.','I am all right. Are you all right?'],kill:['Sorry.','So sorry.','I am sure it had a mother.'],low:['I am developing cracks.'],ring:['I fit. I actually fit.'],near:['Pardon me.']}},
  pip:{n:'Squall',ship:'The Static',c:'#6a5ae0',bg:'#ff9ac0',tag:'A storm. A small one. Do not bring it up.',st:[2,2,5],sp:'Chain Zap',spd:'Lightning that jumps from foe to foe.',v:560,
    q:{hit:['I am FINE.','That made me rain a little.','Rude!'],kill:['ZAP!','That is for calling me a puff!','Who is small NOW?'],low:['I do not want to be a puddle.'],ring:['Did you see that? Tell me you saw that.'],near:['I meant to do that!']}},
  ink:{n:'Professor Fathom',ship:'The Eighth Arm',c:'#a83a8c',bg:'#c8f07a',tag:'Nine degrees. Certain of everything. Right about half.',st:[5,2,3],sp:'Ink Cloud',spd:'Slows everything but you.',v:200,
    q:{hit:['That was statistically impossible.','I will revise that.','Merely a rounding error.'],kill:['As I predicted.','Quite elementary.','You may quote me.'],low:['I have calculated our odds. Never mind.'],ring:['Geometry. Lovely.'],near:['Precisely as planned.']}}};
const IDS=Object.keys(CREW);
const FRIENDS={june:'brick',brick:'pip',pip:'ink',ink:'june'};
/* ---------- shop: five tracks, five steps ---------- */
const SHOP=[{id:'guns',n:'Blasters',d:'Hit harder',f:l=>`+${l*22}% damage`},{id:'hull',n:'Shields',d:'Take more hits',f:l=>`${100+l*22} shield`},{id:'jets',n:'Jets',d:'Dodge and boost',f:l=>`+${l*10}% speed`},{id:'spec',n:'Special',d:'Charges faster, hits bigger',f:l=>`+${l*20}% charge`},{id:'mag',n:'Magnet',d:'Pull in bolts from afar',f:l=>`${4+l*3}m reach`}];
const PRICE=[60,130,240,400,650];
/* ---------- each pilot picks one at every level up ---------- */
const PERKS={extra:{n:'Extra Barrel',d:'One more shot every time you fire.'},mirror:{n:'Mirror Roll',d:'Rolling sends shots back at them.'},wind2:{n:'Second Wind',d:'Get back up once per mission.'},lucky:{n:'Lucky Bolts',d:'Bolts are worth 50% more.'},charged:{n:'Fully Charged',d:'Start each mission with a full Special.'},seek:{n:'True Aim',d:'Blaster shots bend toward foes.'},thick:{n:'Storm Hardened',d:'Take 20% less damage.'},snack:{n:'Tailwind',d:'Wind rings heal twice as much.'},crash:{n:'Ramming Speed',d:'Ram foes while boosting without a scratch.'}};
const XPAT=[0,400,1000,1900,3100,4700,6700,9200];
/* ---------- missions. talk = [metres flown, who, mood, line]. FRIEND is whoever flies with you ---------- */
const MISSIONS=[
 {n:'The Morning Isles',sub:'The first light goes out',boss:{id:'ray',n:'THE THUNDER RAY',hp:300,hi:['tobias','ok','That is only the first one, Gale. Please turn them back.'],bye:['tobias','shock','...She flies like you did.']},len:4300,hard:1,
  comic:[{who:'gale',mood:'happy',bg:'#ffb55c',cap:'The Morning Isles. A perfect day.',say:'Four great lights keep the storms off these islands. In forty years, *not one* has gone out.'},{who:'tobias',mood:'ok',bg:'#4a5f8c',sfx:'CLICK.',say:'Good morning, Gale. I put out the lights. *All four.*'},{who:'gale',mood:'angry',bg:'#5fa8dc',say:'Wick. Of course. There were always two keepers. I got the lamp. He got the *last word.*'},{who:'YOU',mood:'angry',bg:'#ffd23f',pair:'gale',say:'Then we go and *light them again.*',say2:'Through all that? Take a *scarf.*'}],
  talk:[[120,'gale','happy','Drag to fly, dear. Your blasters look after themselves.'],[620,'gale','ok','Go through the wind rings. They mend your shields.'],[1250,'FRIEND','ok','Tap ROLL to bounce their shots away.'],[1900,'gale','ok','That lamp was broken for parts. Bring me any lens you find.'],[2500,'tobias','ok','You left the kettle on, by the way.'],[2720,'gale','angry','That was 1987, Wick.'],[3350,'FRIEND','shock','Weather ahead. It is looking at us.']],
  lit:['gale','happy','There she is. Oh, there she is.'],
  end:{who:'gale',mood:'happy',say:'One lit, three to go. You lost a bit of wing, dear. You have another.'}},
 {n:'Ember Canyon',sub:'A long way down, and warm',boss:{id:'wyrm',n:'THE CINDER WYRM',hp:460,hi:['ink','ok','Fire creatures are notoriously shy. It will not...'],bye:['ink','shock','I will revise that.']},len:4800,hard:1.25,
  comic:[{who:'ink',mood:'ok',bg:'#e0955a',cap:'Ember Canyon. Late afternoon.',say:'Storms cannot form over lava. It is quite *impossible.* I wrote the *book.*'},{who:'pip',mood:'shock',bg:'#6a5a8c',sfx:'KRAKOOM!',say:'Your book is *on fire.*'},{who:'brick',mood:'happy',bg:'#9fd4ff',say:'My family is from here. Third pillar on the left. If we could avoid *shooting* it.'},{who:'tobias',mood:'ok',bg:'#4a5f8c',pair:'gale',say:'You never asked me *why,* Gale.',say2:'I am a *little busy,* Wick.'}],
  talk:[[150,'gale','ok','Mind the spires. They have been there longer than you.'],[800,'brick','happy','Hello, Uncle. ...That was my uncle.'],[1700,'FRIEND','ok','The big ones are slow. Save your Special for them.'],[2350,'tobias','ok','Has the lamp ever made you wonder, Gale? The storms always come to it.'],[2600,'gale','angry','They come, and it turns them back. That is the job.'],[2900,'tobias','ok','Moths come to a candle too.'],[3650,'FRIEND','shock','The smoke just moved. Against the wind.']],
  lit:['brick','happy','My uncle says it is beautiful. He says it slowly.'],
  end:{who:'ink',mood:'ok',say:'As I have always said, storms form over lava constantly.'}},
 {n:'Lantern City',sub:'Sunset, and nobody lit the lamp',boss:{id:'angler',n:'THE LAMP EATER',hp:640,hi:['pip','shock','It ate the LIGHTHOUSE?'],bye:['pip','happy','That one looked like my cousin. ...It was not my cousin.']},len:5200,hard:1.5,
  comic:[{who:'pip',mood:'shock',bg:'#c8648c',cap:'Lantern City. Just before dark.',say:'Everyone keeps *closing their windows* when I float by.'},{who:'brick',mood:'ok',bg:'#9fd4ff',say:'They are frightened of storms, little one. They have not met a *good one* yet.'},{who:'tobias',mood:'angry',bg:'#4a5f8c',say:'Tell them about *Low Harbor,* Gale. Or shall I?'},{who:'gale',mood:'shock',bg:'#5f78a8',pair:'YOU',say:'...Fly now, dear. I will tell you when you are back.',say2:'Gale? What is *Low Harbor?*'}],
  talk:[[150,'gale','ok','Keep between the towers. People live there.'],[1000,'pip','angry','A lady waved at me! She WAVED! Everyone be cool!'],[1900,'tobias','ok','The biggest storm in a hundred years. I asked her to put out the light.'],[2250,'gale','ok','There were boats out, Wick. They needed it.'],[2600,'tobias','ok','And it came straight to the lamp. Straight over my town.'],[3000,'gale','ok','Everyone got out.'],[3250,'tobias','ok','Yes. Nothing else did.'],[3950,'FRIEND','shock','There is a light down there. It is... swimming.']],
  lit:['pip','happy','They are opening the windows. They are opening ALL the windows!'],
  end:{who:'gale',mood:'ok',say:'He was right to be angry. I never told him so. Forty years is a long time to be busy.'}},
 {n:'The Edge of the Sky',sub:'The last light, and the first storm',boss:{id:'first',n:'THE FIRST STORM',hp:900,hi:['tobias','shock','It is all of them, Gale. Every storm we ever turned away.'],bye:['gale','ok','Hold still, everyone. Look. It is only tired.']},len:5600,hard:1.8,
  comic:[{who:'tobias',mood:'ok',bg:'#6fa8dc',cap:'The Edge of the Sky. Noon.',say:'Every storm we turned away had to go somewhere. They came *here.* Forty years of them.'},{who:'ink',mood:'shock',bg:'#c8f07a',say:'He is right. I have checked it twice. I would very much like to be *wrong.*'},{who:'brick',mood:'angry',bg:'#9fd4ff',say:'Then we cannot turn it away again. We will have to *stand in front of it.*'},{who:'YOU',mood:'angry',bg:'#ffd23f',pair:'gale',say:'I will get to the lamp. Then *we decide.*',say2:'*You* decide, dear. We had our turn.'}],
  talk:[[200,'gale','ok','First keepers built all this. Do try not to knock it over.'],[1150,'tobias','ok','You are favoring the left engine.'],[1350,'gale','angry','I am on the RADIO, Wick.'],[1600,'tobias','ok','I meant the pilot. You both do it.'],[2600,'FRIEND','angry','There is a lot of sky behind us now. Worth it.'],[3500,'tobias','ok','I am at the lamp, Gale. I will keep the door open for them.'],[3850,'gale','happy','You always did hold the door.'],[4350,'FRIEND','shock','That is not a cloud. That is every cloud.']],
  lit:['tobias','happy','Forty years, and I still love that sound.'],
  end:{who:'gale',mood:'happy',say:''}}];
/* the last lamp is the player's to decide */
const CHOICE={say:'The storm is quiet. The last lamp is in your hands. Wick and Gale are both looking at you, and for once neither one is talking.',
  a:{b:'Light it bright',s:'Keep every island safe, and keep watch for good.',h:'THE NEW KEEPER',m:'happy',t:'The storms turn away, and the islands sleep. Two old keepers share one kettle again. The third chair is yours.'},
  b:{b:'Turn it low',s:'Leave the storms a road home between the lights.',h:'THE OPEN ROAD',m:'happy',t:'The first storm drifts by, slow and enormous, and hurts nothing at all. '+CREW.pip.n+' waves. After a moment it rains, just a little, back.'}};
const BONK={2:'That rock was there last time, too.',4:'Have we considered going around?',7:'I have started naming them.'};
