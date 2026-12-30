const W=360,H=1900,SP=50;
function rng(seed){let s=seed;return()=>(s=(s*1664525+1013904223)%4294967296)/4294967296}
const R=rng(11);
const COLORS=[{n:'Pink',c:'#ff7ac8'},{n:'Purple',c:'#a46bff'},{n:'Mint',c:'#5fe0bd'},
 {n:'Sunny',c:'#ffd84d'},{n:'Sky',c:'#69c3ff'},{n:'Peach',c:'#ff9a6b'}];
const CANDY=[{e:'🍬',p:1},{e:'🍭',p:1},{e:'🍡',p:1},{e:'🧁',p:2},{e:'🍩',p:2},{e:'🍪',p:2},{e:'🍫',p:2},{e:'🍰',p:3},{e:'🍦',p:3}];
const GOLD={e:'⭐',p:5,gold:true};
const GINGER={e:'🍪',p:3,ginger:true};
function polyLen(p){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
function pointAt(p,d){
  for(let i=1;i<p.length;i++){
    const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    if(d<=l||i===p.length-1){const f=Math.min(1,d/l);return[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f]}
    d-=l;
  }
}
const tiles=[];
function addTile(x,y,seg){const t={i:tiles.length,x,y,seg,next:[],prev:[],type:'plain',treat:null,col:0};tiles.push(t);return t}
function link(a,b){a.next.push(b.i);b.prev.push(a.i)}
function trunk(pts,from,seg){
  const L=polyLen(pts),n=Math.max(1,Math.round(L/SP)),st=L/n,out=[];
  for(let k=0;k<=n;k++){const[x,y]=pointAt(pts,k*st);out.push(addTile(x,y,seg))}
  for(let k=1;k<out.length;k++)link(out[k-1],out[k]);
  from.forEach(a=>link(a,out[0]));return out;
}
function branch(pts,from,seg){
  const L=polyLen(pts),n=Math.max(2,Math.round(L/SP)),st=L/n,out=[];
  for(let k=1;k<n;k++){const[x,y]=pointAt(pts,k*st);out.push(addTile(x,y,seg))}
  link(from,out[0]);for(let k=1;k<out.length;k++)link(out[k-1],out[k]);return out;
}
const P0=[[50,1850],[170,1820],[300,1770],[310,1690],[200,1650],[70,1620],[60,1540],[170,1500],[300,1470],[300,1390],[190,1350]];
const PBR=[[190,1350],[150,1260],[120,1190],[100,1130]];
const PMA=[[190,1350],[265,1285],[325,1215],[300,1140],[215,1090],[100,1130]];
const P2=[[100,1130],[55,1050],[150,990],[300,1010],[280,940],[150,920],[55,870],[75,800],[190,770]];
const PMT=[[190,770],[180,700],[195,630],[190,550]];
const PVA=[[190,770],[300,745],[325,650],[300,580],[190,550]];
const P4=[[190,550],[100,500],[55,430],[130,370],[250,330],[305,260],[230,200],[190,130]];
const S0=trunk(P0,[],'meadow'),F1=S0[S0.length-1];
const B1=branch(PBR,F1,'bridge'),B2=branch(PMA,F1,'marsh');
const S2=trunk(P2,[B1[B1.length-1],B2[B2.length-1]],'hills'),F2=S2[S2.length-1];
const B3=branch(PMT,F2,'mountain'),B4=branch(PVA,F2,'valley');
const S4=trunk(P4,[B3[B3.length-1],B4[B4.length-1]],'village'),CASTLE=S4[S4.length-1];
F1.fork=[B1[0].i,B2[0].i];F2.fork=[B3[0].i,B4[0].i];
const FORKS={[F1.i]:{title:'Crossroads!',text:'Which way to the sweets?',opts:['Licorice Bridge (short)','Honey Marsh (long, golden candy)']},
 [F2.i]:{title:'The Mountain Fork!',text:'Climb over or stroll around?',opts:['Gumdrop Pass (steep and risky)','Sugar Valley (long and sweet)']}};
const ODDS={
 meadow:{hill:.07,dance:.08,hiccup:.06,story:.05},
 forest:{},
 hills:{hill:.07,slide:.05,honey:.08,sneeze:.1,dance:.06,hiccup:.06,story:.07,sour:.05},
 bridge:{dance:.12},
 marsh:{honey:.26,sneeze:.06,story:.08,sour:.06,slide:.04},
 mountain:{sneeze:.34,hill:.08,sour:.08},
 valley:{dance:.1,hill:.08,story:.08,slide:.05},
 village:{hill:.05,dance:.07,story:.08,hiccup:.05,sour:.06,sneeze:.07}};
tiles.forEach((t,idx)=>{
  const used=t.prev.map(p=>tiles[p].col);
  do{t.col=Math.floor(R()*6)}while(used.includes(t.col));
  const edge=t===F1||t===F2||t===CASTLE||t===tiles[0]||t===S2[0]||t===S4[0];
  if(t===tiles[0])t.type='start';
  else if(t===CASTLE)t.type='castle';
  else if(!edge&&!(t.seg==='meadow'&&t.i<4)){
    const o=ODDS[t.seg]||{};let r=R(),acc=0;
    for(const k in o){acc+=o[k];if(r<acc){t.type=k;break}}
    if(t.prev.some(p=>tiles[p].type===t.type))t.type='plain';
  }
  if(t.seg==='village'&&!edge&&[2,5,9].includes(t.i-S4[0].i))t.type='bakery';
  if(t.type==='plain'&&!edge&&R()<.97){
    t.treat=R()<(t.seg==='marsh'?.28:.07)?GOLD:CANDY[Math.floor(R()*CANDY.length)];
    t.eaten=false;t.pile=R()<.22;
  }
});
// sticky taffy pits beside the sand traps: land on one and you miss a turn
S2.filter(t=>t.y>=765&&t.y<=935&&t!==S2[S2.length-1]).filter((t,i)=>i%4===1).forEach(t=>{t.type='taffy';t.treat=null});
// colors repeat in a fixed order so hops stay short enough to count
(function(){const depth=new Map([[0,0]]),q=[0];
  while(q.length){const i=q.shift();tiles[i].next.forEach(n=>{if(!depth.has(n)){depth.set(n,depth.get(i)+1);q.push(n)}})}
  tiles.forEach(t=>t.col=depth.get(t.i)%6)})();
// giant treat landmarks, each in its matching land
const MEGA_TILES=[[S0,.35,'strawberry'],[S0,.9,'fountain'],[S2,.2,'marshmallow'],[S4,.3,'cupcake'],[S4,.75,'sundae']].map(([seg,f,key])=>{
  const t=seg[Math.round(f*(seg.length-1))];t.type='mega';t.mega=key;t.treat=null;return t});
if(typeof module!=='undefined')module.exports={tiles,S0,B1,B2,S2,B3,B4,S4};
