// ---- the Gumdrop Bridge Troll: a big character who rises from the path, reacts, then ducks away
function buildTroll(){
  // own materials, so the see-through effect never dissolves his face
  const T=(c,o)=>new THREE.MeshPhongMaterial(Object.assign({color:new THREE.Color(c),shininess:25,fog:false},o||{}));
  const skin=T('#6fae4a',{emissive:0x14240c}),dark=T('#4f8234'),belly=T('#b9d98a'),white=T('#ffffff',{emissive:0x444444}),
    black=T('#1b1022'),nose=T('#e08a4c'),hair=T('#ff5fb8'),wood=T('#8a552b'),vest=T('#7a3fb0'),tooth=T('#fff6d8',{emissive:0x333322});
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);
  const add=(geo,m,x,y,z,sx,sy,sz,p=b)=>mesh(geo,m,x,y,z,sx,sy,sz,p);
  [-1,1].forEach(s=>{add(G.cyl,dark,s*.9,.6,0,.55,1.2,.55);add(G.sphere,skin,s*.95,.2,.45,.75,.35,1)});
  add(G.sphere,vest,0,2.5,0,1.9,1.8,1.45);add(G.sphere,belly,0,2.3,.55,1.35,1.4,1.05);
  const head=new THREE.Group();head.position.set(0,4.7,.15);b.add(head);
  add(G.sphere,skin,0,0,0,1.65,1.45,1.4,head);
  [-1,1].forEach(s=>{
    const ear=add(G.cone,skin,s*2.05,.2,0,.55,1.7,.3,head);ear.rotation.z=-s*1.25;
    add(G.sphere,white,s*.6,.35,1.18,.46,.46,.34,head);add(G.sphere,black,s*.55,.3,1.48,.2,.22,.12,head);
    add(G.sphere,white,s*.49,.39,1.59,.06,.06,.04,head);
    add(G.box,black,s*.62,.93,1.22,.85,.22,.22,head).rotation.z=s*.32;
  });
  add(G.sphere,nose,0,-.12,1.55,.52,.45,.55,head);
  const mouth=add(G.sphere,black,0,-.76,1.14,.78,.26,.3,head);
  [-1,1].forEach(s=>add(G.cone,tooth,s*.46,-.64,1.43,.14,.46,.14,head));
  for(let i=0;i<7;i++){const k=add(G.cone,hair,(i-3)*.3,1.55-Math.abs(i-3)*.07,.1,.24,1.1,.24,head);k.rotation.z=-(i-3)*.2}
  const arms=[-1,1].map(s=>{
    const a=new THREE.Group();a.position.set(s*1.75,3.35,0);b.add(a);
    add(G.cyl,skin,s*.25,-.75,.1,.42,1.7,.42,a).rotation.z=s*.32;add(G.sphere,skin,s*.55,-1.65,.2,.62,.58,.62,a);return a;
  });
  add(G.cyl,wood,.6,-.6,.4,.22,2.6,.22,arms[1]);add(G.sphere,wood,.6,.95,.4,.65,.85,.65,arms[1]);
  // his little candy bridge
  for(let i=-3;i<=3;i++)add(G.box,wood,i*.82,.02,1.45,.72,.2,1.6,g);
  ['#ff5fb8','#5db8ff','#ffd84d','#5fe0bd'].forEach((c,i)=>{const x=i<2?-3.1:3.1,z=i%2?2.15:.75;add(G.dome,T(c,{shininess:120}),x,.1,z,.55,.8,.55,g)});
  const sign=sprite('GUMDROP TROLL',.85,0,8.1,0,g,'#ffffff','#4f8234');sign.material.fog=false;
  return{g,b,head,mouth,arms};
}
let troll=null;
async function summonTroll(p){
  dismissTroll(true);
  const t=buildTroll(),here=p.g.position,at=tiles[p.pos];
  const dir=headingAt(p).setY(0).normalize(),spot=new THREE.Vector3(here.x,at.h,here.z).addScaledVector(dir,7);
  t.g.position.copy(spot);t.g.rotation.y=Math.atan2(here.x-spot.x,here.z-spot.z);t.g.scale.setScalar(1.8);
  t.b.position.y=-10;t.mood='idle';t.age=0;
  scene.add(t.g);troll=t;
  cam.intro=0;cam.map=false;cam.yaw=0;cam.zoom=1;cam.feature=spot;if(p.mark)p.mark.visible=false;cam.featureY=3.6;cam.featureUp=10;cam.featureDist=camera.aspect<1?23:17;
  $('modal').classList.add('troll');
  t.tick=(tm,dt)=>{
    t.age+=dt;
    const rise=Math.min(1,t.age/.8),up=1+2.7*Math.pow(rise-1,3)+1.7*Math.pow(rise-1,2);   // springs up with a small overshoot
    t.b.position.y=t.leave?t.b.position.y-dt*11:-10*(1-up);
    const laugh=t.mood==='laugh',mad=t.mood==='mad';
    t.b.rotation.z=Math.sin(tm*(laugh?14:2))*(laugh?.09:.04);
    t.head.rotation.x=laugh?-.18+Math.sin(tm*14)*.1:mad?.18:0;
    t.head.rotation.z=Math.sin(tm*1.7)*.08;
    t.mouth.scale.y=laugh?.55+Math.sin(tm*14)*.2:mad?.5:.26;
    t.arms[0].rotation.z=laugh?-.5-Math.sin(tm*12)*.3:-.15-Math.max(0,Math.sin(tm*3))*1.6;   // beckons for his toll
    t.arms[1].rotation.x=mad?-1.1+Math.sin(tm*12)*.7:0;
    if(t.leave&&t.b.position.y<-9){scene.remove(t.g);const k=anim.indexOf(t.tick);if(k>=0)anim.splice(k,1)}
  };
  anim.push(t.tick);
  sfx('stomp',{v:.9});sfx('stomp',{v:.8,wait:.3});sfx('troll',{v:.55,rate:1.15,wait:.35});sfx('laugh',{v:.6,rate:.8,wait:2.2});SND.duck(3,.3);
  burst(at.x,at.y,['✨','🍬','💥','🍬','✨'],'sparkle',46);
  say('The Gumdrop Troll pops up!');speak("Ho ho! Who is crossing my bridge?");
  await wait(2100);
}
function dismissTroll(now){
  const t=troll;if(!t)return;troll=null;markTurn();cam.feature=null;cam.featureY=cam.featureUp=cam.featureDist=undefined;$('modal').classList.remove('troll');
  if(now){scene.remove(t.g);const k=anim.indexOf(t.tick);if(k>=0)anim.splice(k,1)}else t.leave=true;
}
