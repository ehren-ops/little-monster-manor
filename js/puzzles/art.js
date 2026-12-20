// Ported from Sparkle Candy Kingdom: drawn picture art (ART), emoji to art map (E2A).
// Load art-extra.js (classic script) first: it sets window.SPARKLE_ART_EXTRA.
const EDGE_C='#2a1646',EDGE_W=2.4;
const svg=inner=>{
  const under=inner.replace(/<(path|circle|ellipse|rect|polygon|line|polyline)\b[^>]*?\/?>/g,t=>{
    const m=/stroke-width="([\d.]+)"/.exec(t);
    if(/\bstroke="/.test(t)&&(m?+m[1]:1)>=3.5){
      t=t.replace(/stroke-width="([\d.]+)"/,(x,n)=>'stroke-width="'+(+n+EDGE_W).toFixed(2)+'"').replace(/stroke="[^"]*"/,'stroke="'+EDGE_C+'"');
    }
    return t;});
  return '<svg class="svgp" viewBox="0 0 64 64" aria-hidden="true" shape-rendering="geometricPrecision"><g stroke="'+EDGE_C+'" stroke-width="'+EDGE_W+'" stroke-linejoin="round" stroke-linecap="round" opacity=".85">'+under+'</g>'+inner+'</svg>';
};
const ART={
 mop:svg('<line x1="46" y1="6" x2="28" y2="40" stroke="#b9772f" stroke-width="5" stroke-linecap="round"/><path d="M14 44Q27 36 40 44L44 60H10Z" fill="#ff8ac4"/><path d="M18 46V58M26 44V58M34 44V58M40 48V58" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'),
 rug:svg('<rect x="8" y="18" width="48" height="28" rx="6" fill="#7d4fd6"/><rect x="14" y="24" width="36" height="16" rx="4" fill="#ff8ac4"/><circle cx="32" cy="32" r="5" fill="#ffd23f"/><path d="M8 24H3M8 32H3M8 40H3M56 24h5M56 32h5M56 40h5" stroke="#b992ff" stroke-width="3" stroke-linecap="round"/>'),
 jug:svg('<path d="M22 12H42V22Q52 26 52 40Q52 56 32 56Q12 56 12 40Q12 26 22 22Z" fill="#3fa2ff"/><path d="M50 28Q62 28 62 40Q62 50 50 50" fill="none" stroke="#1f7fe0" stroke-width="5" stroke-linecap="round"/><rect x="20" y="8" width="24" height="8" rx="3" fill="#1f7fe0"/><ellipse cx="26" cy="36" rx="4" ry="8" fill="#fff" opacity=".45"/>'),
 lamp:svg('<path d="M18 6H46L54 30H10Z" fill="#ffd23f"/><rect x="30" y="30" width="4" height="22" fill="#7d4fd6"/><ellipse cx="32" cy="55" rx="15" ry="5" fill="#7d4fd6"/><path d="M22 10L16 28" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>'),
 plum:svg('<circle cx="32" cy="38" r="19" fill="#7d4fd6"/><path d="M32 19Q31 12 36 8" stroke="#6b4a20" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="12" rx="9" ry="5" transform="rotate(-25 42 12)" fill="#3cc98b"/><ellipse cx="24" cy="32" rx="4" ry="7" fill="#fff" opacity=".35"/>'),
 sled:svg('<rect x="8" y="26" width="48" height="9" rx="4" fill="#ff5fa8"/><path d="M5 48H48Q60 48 60 36" fill="none" stroke="#1f7fe0" stroke-width="5" stroke-linecap="round"/><path d="M18 35V48M42 35V48" stroke="#1f7fe0" stroke-width="4"/><path d="M12 26Q4 20 8 14" stroke="#ffd23f" stroke-width="3" fill="none" stroke-linecap="round"/>'),
 stick:svg('<line x1="12" y1="54" x2="52" y2="10" stroke="#a8692a" stroke-width="8" stroke-linecap="round"/><line x1="34" y1="32" x2="48" y2="38" stroke="#a8692a" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="40" r="1.8" fill="#6b4218"/><circle cx="40" cy="24" r="1.8" fill="#6b4218"/>'),
 brush:svg('<g transform="rotate(35 32 32)"><rect x="28" y="2" width="8" height="30" rx="4" fill="#ffb74a"/><rect x="25" y="32" width="14" height="8" fill="#b9b3c9"/><path d="M25 40H39L37 58H27Z" fill="#ff5fa8"/><path d="M29 44V56M32 44V56M35 44V56" stroke="#fff" stroke-width="1.8"/></g>'),
 pot:svg('<path d="M10 24H54V42Q54 56 40 56H24Q10 56 10 42Z" fill="#7d4fd6"/><rect x="8" y="20" width="48" height="7" rx="3" fill="#b992ff"/><path d="M4 30Q10 30 10 36M60 30Q54 30 54 36" stroke="#7d4fd6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M24 14Q20 8 24 4M34 14Q30 8 34 4M44 14Q40 8 44 4" stroke="#b992ff" stroke-width="3" fill="none" stroke-linecap="round"/>'),
 jam:svg('<rect x="14" y="22" width="36" height="34" rx="9" fill="#ff5fa8"/><rect x="12" y="12" width="40" height="11" rx="4" fill="#ffd23f"/><ellipse cx="32" cy="40" rx="11" ry="9" fill="#fff"/><path d="M32 46C24 40 26 33 32 36C38 33 40 40 32 46Z" fill="#d83a86"/>')
};
const RD='#ff5d6c',PK='#ff8ac4',YL='#ffd23f',OR='#ff9a3c',GR='#3cc98b',BL='#3fa2ff',PU='#7d4fd6',BR='#a8692a',GY='#b9b3c9',WH='#fff',DK='#43246f';
const C=(x,y,r,f,st)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${st?` stroke="${st}" stroke-width="2.5"`:''}/>`;
const E=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const R=(x,y,w,h,f,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx||0}" fill="${f}"/>`;
const Pa=(d,f,st,w)=>`<path d="${d}" fill="${f||'none'}"${st?` stroke="${st}" stroke-width="${w||3}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const gearSvg=(f,h)=>'<g fill="'+f+'"><rect x="28" y="4" width="8" height="14"/><rect x="28" y="46" width="8" height="14"/><rect x="4" y="28" width="14" height="8"/><rect x="46" y="28" width="14" height="8"/><rect x="28" y="4" width="8" height="14" transform="rotate(45 32 32)"/><rect x="28" y="46" width="8" height="14" transform="rotate(45 32 32)"/><rect x="28" y="4" width="8" height="14" transform="rotate(-45 32 32)"/><rect x="28" y="46" width="8" height="14" transform="rotate(-45 32 32)"/></g>'+C(32,32,19,f)+C(32,32,8,h);
const cloudS=C(22,38,14,'#e6f0ff')+C(38,32,18,'#e6f0ff')+C(50,42,12,'#e6f0ff')+R(14,40,44,14,'#e6f0ff',6);
Object.entries({
 cat:C(32,36,20,OR)+Pa('M14 24L16 6L28 18Z',OR)+Pa('M50 24L48 6L36 18Z',OR)+C(25,34,3,DK)+C(39,34,3,DK)+Pa('M29 41h6l-3 4z',PK)+Pa('M8 40H20M8 46L20 44M56 40H44M56 46L44 44',null,DK,2),
 cap:Pa('M10 40Q10 16 34 16Q54 16 54 40Z',BL)+R(8,38,48,6,'#1f7fe0',3)+Pa('M34 38Q58 38 60 46Q46 46 34 44Z','#1f7fe0')+C(34,14,3,YL),
 pan:C(28,34,20,'#6b6480')+C(28,34,15,'#8d87a3')+R(46,31,16,6,BR,3),
 pin:Pa('M32 60Q14 36 14 26A18 18 0 0 1 50 26Q50 36 32 60Z',RD)+C(32,26,7,WH),
 dog:E(11,32,7,14,'#8a5a2b')+E(53,32,7,14,'#8a5a2b')+C(32,34,19,'#d9a066')+C(25,30,3,DK)+C(39,30,3,DK)+E(32,41,8,6,DK)+Pa('M32 47V52Q28 55 25 52M32 52Q36 55 39 52',null,DK,2.5),
 pig:Pa('M12 20L18 6L28 16Z',PK)+Pa('M52 20L46 6L36 16Z',PK)+C(32,34,22,'#ffb3d1')+E(32,41,10,7,PK)+C(28,41,1.8,DK)+C(36,41,1.8,DK)+C(23,28,3,DK)+C(41,28,3,DK),
 hat:E(32,44,29,9,'#ffb74a')+Pa('M16 42Q16 12 32 12Q48 12 48 42Z','#ffb74a')+R(16,32,32,6,PK),
 bag:R(12,22,40,34,PU,6)+Pa('M22 22Q22 8 32 8Q42 8 42 22',null,'#5b34ad',4)+C(32,38,5,YL),
 sun:C(32,32,13,YL)+Pa('M32 4V14M32 50V60M4 32H14M50 32H60M12 12L19 19M45 45L52 52M52 12L45 19M19 45L12 52',null,OR,4),
 bus:R(6,18,52,30,YL,6)+R(11,23,12,10,'#cfeaff',2)+R(26,23,12,10,'#cfeaff',2)+R(41,23,12,10,'#cfeaff',2)+C(18,50,6,DK)+C(46,50,6,DK),
 bug:C(32,38,20,RD)+Pa('M32 18V58',null,DK,3)+C(24,34,4,DK)+C(40,34,4,DK)+C(26,47,3,DK)+C(38,47,3,DK)+C(32,16,8,DK),
 cup:Pa('M14 16H44L40 54H18Z',BL)+Pa('M44 24Q56 24 54 36Q52 44 42 44',null,'#1f7fe0',4)+R(14,16,30,5,'#8fd0ff'),
 nut:Pa('M16 30Q16 56 32 58Q48 56 48 30Z','#c98a4b')+Pa('M12 30Q12 12 32 12Q52 12 52 30Z','#8a5a2b')+R(30,6,4,8,'#8a5a2b'),
 bed:R(6,34,52,14,'#b992ff',3)+R(6,24,10,34,PU,3)+R(10,26,18,10,WH,4)+R(54,40,4,18,PU),
 web:Pa('M32 4V60M4 32H60M12 12L52 52M52 12L12 52',null,GY,2)+Pa('M32 18L46 32L32 46L18 32Z',null,GY,2)+Pa('M32 8L56 32L32 56L8 32Z',null,GY,2)+C(32,32,3,DK),
 box:R(8,18,48,38,'#c98a4b',3)+R(8,18,48,10,BR,3)+R(26,18,12,16,'#ffd9a0'),
 frog:C(32,38,22,GR)+C(20,18,9,GR)+C(44,18,9,GR)+C(20,18,5,WH)+C(44,18,5,WH)+C(20,18,2.5,DK)+C(44,18,2.5,DK)+Pa('M20 44Q32 54 44 44',null,DK,3),
 drum:Pa('M10 22V46Q32 58 54 46V22Z',RD)+E(32,22,22,8,'#ffb3b3')+Pa('M18 30L28 50M46 30L36 50',null,YL,3)+Pa('M14 6L30 20M50 6L34 20',null,BR,3),
 flag:R(14,6,4,54,BR)+Pa('M18 8H54L44 20L54 32H18Z',RD),
 tent:Pa('M4 54L32 8L60 54Z',PU)+Pa('M32 8L32 54L20 54Z','#b992ff')+Pa('M32 54L24 54L32 34L40 54Z',DK),
 duck:C(30,40,20,YL)+C(44,22,12,YL)+Pa('M54 22L64 26L54 28Z',OR)+C(46,19,2.5,DK)+Pa('M14 40Q24 52 38 44',null,'#ffb74a',3),
 fish:E(28,32,22,14,OR)+Pa('M48 32L62 20V44Z',OR)+C(16,29,3,DK)+Pa('M24 22Q32 32 24 42',null,'#e07b1a',3),
 ship:Pa('M6 40H58L50 54H14Z',RD)+R(30,10,3,30,'#6b6480')+Pa('M33 10L52 34H33Z',WH)+Pa('M30 16L14 34H30Z','#cfeaff')+Pa('M4 58Q16 52 28 58T52 58',null,BL,3),
 bell:Pa('M32 8Q16 10 16 30V40L10 48H54L48 40V30Q48 10 32 8Z',YL)+C(32,52,5,OR),
 moon:Pa('M44 8A24 24 0 1 0 56 44A20 20 0 1 1 44 8Z',YL),
 sock:Pa('M20 6H40V32L56 42Q60 56 46 58Q36 58 26 48L20 36Z',PK)+R(20,6,20,8,PU),
 truck:R(4,22,34,26,BL,3)+Pa('M38 30H52L60 40V48H38Z','#1f7fe0')+C(16,50,7,DK)+C(48,50,7,DK)+R(42,32,10,8,'#cfeaff',2),
 chick:C(32,36,22,YL)+Pa('M26 14Q32 4 38 14',null,OR,3)+C(24,32,3,DK)+C(40,32,3,DK)+Pa('M28 40L32 46L36 40Z',OR),
 clock:C(32,32,24,WH,DK)+Pa('M32 16V32L44 38',null,DK,4)+C(32,32,2.5,DK),
 shell:Pa('M32 54L8 30Q8 8 32 8Q56 8 56 30Z','#ffc4dc')+Pa('M32 54L32 12M32 54L18 14M32 54L46 14M32 54L10 30M32 54L54 30',null,PK,2.5),
 snail:C(38,28,18,'#b992ff')+Pa('M28 28A10 10 0 1 1 38 38',null,PU,3)+Pa('M4 54Q4 44 20 44H56Q60 54 50 54Z',GR)+Pa('M10 44V32M16 44V34',null,GR,3),
 spoon:E(32,16,12,14,GY)+R(29,28,6,30,GY,3),
 sheep:C(22,30,12,WH,GY)+C(34,24,12,WH,GY)+C(44,32,12,WH,GY)+C(32,38,13,WH,GY)+E(32,44,9,10,DK)+C(28,42,2,WH)+C(36,42,2,WH),
 train:R(6,26,34,22,RD,3)+R(40,16,16,32,'#6b6480',3)+R(10,30,10,8,'#cfeaff')+R(44,10,8,10,DK)+C(16,50,6,DK)+C(32,50,6,DK)+C(48,50,6,DK),
 plant:Pa('M16 40H48L44 58H20Z','#c98a4b')+Pa('M32 40V20',null,GR,3)+Pa('M32 28Q16 28 14 14Q30 14 32 28Z',GR)+Pa('M32 24Q48 24 50 10Q34 10 32 24Z',GR),
 cloud:cloudS,
 apple:C(32,38,20,RD)+Pa('M32 18Q31 10 36 6',null,'#6b4a20',3)+E(42,12,9,5,GR),
 orange:C(32,38,20,OR)+E(40,14,9,5,GR)+Pa('M32 18V12',null,'#6b4a20',3),
 grapes:C(22,28,8,PU)+C(36,28,8,PU)+C(50,28,8,PU)+C(29,41,8,'#9a6bea')+C(43,41,8,PU)+C(36,53,8,'#9a6bea')+Pa('M36 18V8Q42 6 48 8',null,GR,3),
 umbrella:Pa('M6 34A26 26 0 0 1 58 34Z',PK)+Pa('M32 34V52Q32 60 40 58',null,DK,3.5)+Pa('M19 34Q19 28 32 28Q45 28 45 34',null,'#ffd3e8',2),
 egg:E(32,36,16,21,'#fff6e0')+Pa('M16 36Q16 14 32 15Q48 14 48 36Q48 57 32 57Q16 57 16 36Z',null,'#e8c98a',3),
 rainbow:Pa('M6 52A26 26 0 0 1 58 52',null,RD,7)+Pa('M13 52A19 19 0 0 1 51 52',null,YL,7)+Pa('M20 52A12 12 0 0 1 44 52',null,BL,7),
 kite:Pa('M32 4L52 28L32 52L12 28Z',PK)+Pa('M32 4V52M12 28H52',null,WH,2)+Pa('M32 52Q22 58 32 60Q42 58 32 62',null,PU,3),
 igloo:Pa('M6 52A26 26 0 0 1 58 52Z',WH,GY,3)+R(24,40,16,12,DK,6)+Pa('M10 40H54M14 28H50M32 26V40',null,GY,2),
 leaf:Pa('M10 54Q8 14 54 10Q56 52 10 54Z',GR)+Pa('M10 54L40 24',null,'#25a06c',3),
 star:'<polygon points="32,5 39,24 59,25 43,37 49,57 32,46 15,57 21,37 5,25 25,24" fill="#ffd23f"/>',
 heart:Pa('M32 56C6 38 6 14 20 12Q30 12 32 22Q34 12 44 12C58 14 58 38 32 56Z','#ff5fa8'),
 gem:Pa('M18 10H46L58 26L32 58L6 26Z',BL)+Pa('M6 26H58M18 10L24 26L32 58M46 10L40 26L32 58M24 26L32 10L40 26',null,'#cfeaff',2),
 crown:Pa('M6 46L10 18L22 30L32 12L42 30L54 18L58 46Z',YL)+R(6,46,52,8,OR,3)+C(10,16,4,RD)+C(32,10,4,RD)+C(54,16,4,RD),
 flower:C(32,14,10,PK)+C(50,28,10,PK)+C(43,50,10,PK)+C(21,50,10,PK)+C(14,28,10,PK)+C(32,32,9,YL),
 car:Pa('M6 38Q6 30 14 30L22 18H42L50 30Q58 30 58 38V46H6Z',RD)+R(24,22,16,8,'#cfeaff')+C(18,48,7,DK)+C(46,48,7,DK),
 rocket:Pa('M32 4Q48 20 44 44H20Q16 20 32 4Z',WH,GY,2)+C(32,24,6,BL)+Pa('M20 34L8 48L20 44Z',RD)+Pa('M44 34L56 48L44 44Z',RD)+Pa('M26 46L32 60L38 46Z',OR),
 wrench:Pa('M44 8A12 12 0 0 0 30 22L8 44A6 6 0 0 0 20 56L42 34A12 12 0 0 0 56 20L48 26L40 22L38 14Z',GY),
 gear:gearSvg(GY,WH),
 cog:gearSvg(PU,WH),
 cone:Pa('M32 6L48 52H16Z',OR)+R(10,52,44,8,'#ff7a1a',3)+Pa('M26 24H38M22 38H42',null,WH,5),
 trophy:Pa('M18 8H46V26Q46 40 32 42Q18 40 18 26Z',YL)+Pa('M18 12H8Q8 28 20 30M46 12H56Q56 28 44 30',null,YL,4)+R(28,42,8,10,OR)+R(18,52,28,8,OR,3),
 wand:Pa('M10 56L40 26',null,BR,6)+'<polygon points="46,4 50,14 60,14 52,21 55,31 46,25 37,31 40,21 32,14 42,14" fill="#ffd23f"/>',
 book:R(8,10,48,44,PU,4)+R(14,10,36,40,WH,2)+Pa('M20 22H44M20 30H44M20 38H36',null,GY,3),
 basket:Pa('M8 28H56L50 56H14Z','#c98a4b')+Pa('M18 28Q18 6 32 6Q46 6 46 28',null,BR,4)+Pa('M14 38H50M16 48H48',null,BR,2),
 dino:E(28,40,22,14,GR)+Pa('M8 42L0 50L14 48Z',GR)+R(18,50,7,10,'#25a06c',2)+R(34,50,7,10,'#25a06c',2)+Pa('M40 34L50 14Q52 8 58 12Q62 18 56 24L48 38Z',GR)+C(54,16,2.3,DK)+Pa('M20 28L24 20L28 28M30 28L34 20L38 28',null,'#25a06c',3),
 unicorn:E(34,40,18,17,WH)+Pa('M30 6L38 22L26 22Z',YL)+Pa('M18 22L22 34L12 30Z',PU)+Pa('M16 40Q8 50 16 60',null,PK,5)+C(40,36,3,DK)+E(44,48,6,4,PK)+Pa('M24 20L30 26',null,PK,4),
 princess:Pa('M32 34L9 60H55Z',PK)+R(24,32,16,6,PK,2)+Pa('M21 24Q19 6 32 6Q45 6 43 24Q39 14 32 14Q25 14 21 24Z',BR)+C(32,23,10,'#ffd9b8')+C(28,23,1.6,DK)+C(36,23,1.6,DK)+Pa('M28 28Q32 31 36 28',null,RD,1.6)+Pa('M23 12L25 3L29 9L32 1L35 9L39 3L41 12Z',YL),
 castle:R(8,28,48,30,'#e9dcff',2)+R(4,16,14,42,'#d4c4ff',2)+R(46,16,14,42,'#d4c4ff',2)+Pa('M4 16L11 4L18 16Z',PK)+Pa('M46 16L53 4L60 16Z',PK)+Pa('M24 28L32 12L40 28Z',PK)+R(27,42,10,16,PU,5)+C(11,30,3,YL)+C(53,30,3,YL),
 home:Pa('M6 32L32 8L58 32V56H6Z',PU)+R(26,38,12,18,WH,2),
 back:Pa('M54 32H14M30 14L12 32L30 50',null,PU,8),
 speaker:Pa('M6 24H18L32 12V52L18 40H6Z',PU)+Pa('M40 22Q48 32 40 42M46 14Q60 32 46 50',null,PU,4),
 muted:Pa('M6 24H18L32 12V52L18 40H6Z',PU)+Pa('M42 24L58 42M58 24L42 42',null,'#e0436b',5),
 note:C(20,48,9,PU)+C(46,42,9,PU)+Pa('M28 48V12L54 6V42',null,PU,5),
 check:Pa('M10 34L26 50L56 14',null,WH,9),
 lock:R(14,28,36,28,'#8d87a3',6)+Pa('M22 28V20Q22 8 32 8Q42 8 42 20V28',null,'#8d87a3',6)+C(32,42,4,WH),
 rain:cloudS+Pa('M20 48L16 58M32 48L28 58M44 48L40 58',null,BL,3)
}).forEach(([k,v])=>{ART[k]=svg(v);});

Object.entries({
 map:R(6,12,52,40,'#ffe9a8',3)+Pa('M6 22L22 16L42 24L58 18',null,'#e0a84a',2)+Pa('M22 16V50M42 24V50',null,'#e0a84a',2)+Pa('M14 42Q26 30 38 42T54 34',null,RD,3),
 can:R(14,12,36,42,'#ff7a7a',4)+R(14,12,36,7,GY)+R(14,47,36,7,GY)+R(14,26,36,14,WH)+C(32,33,4,RD),
 ant:C(14,40,9,DK)+C(32,40,10,DK)+C(51,35,8,DK)+Pa('M53 29L58 18M48 29L44 18',null,DK,2.5)+Pa('M14 48L10 58M24 48L22 58M32 50V60M40 48L44 58',null,DK,2.5),
 bat:E(32,36,9,12,DK)+Pa('M23 30Q8 14 3 30Q9 28 12 38Q17 34 23 40Z',DK)+Pa('M41 30Q56 14 61 30Q55 28 52 38Q47 34 41 40Z',DK)+Pa('M26 26L24 16L31 23M38 26L40 16L33 23',DK)+C(29,32,2,YL)+C(35,32,2,YL),
 hen:C(30,40,19,'#f1d9b5')+C(46,24,11,'#f1d9b5')+Pa('M40 14Q43 6 47 12Q51 5 54 14',RD)+Pa('M56 24L63 28L56 30Z',OR)+C(48,22,2.2,DK)+Pa('M22 48Q34 46 40 36',null,'#c98a4b',3)+Pa('M26 58V62M34 58V62',null,OR,3),
 fox:Pa('M8 8L26 22L38 22L56 8L58 34Q50 56 32 58Q14 56 6 34Z',OR)+Pa('M20 44Q32 58 44 44Q32 40 20 44Z',WH)+C(24,34,3,DK)+C(40,34,3,DK)+C(32,50,3,DK),
 log:E(12,34,7,15,'#e0b070')+R(12,19,40,30,BR)+E(52,34,7,15,'#c98a4b')+Pa('M52 29A3 5 0 1 0 52 39',null,BR,1.5),
 mug:R(12,18,34,38,PK,6)+Pa('M46 26Q60 26 58 40Q56 50 46 48',null,PK,5)+Pa('M22 12Q18 6 22 2M32 12Q28 6 32 2',null,GY,2.5),
 rat:E(30,40,22,13,GY)+C(50,34,9,GY)+C(46,24,5,'#ffb3d1')+C(52,33,1.8,DK)+C(58,36,2,PK)+Pa('M8 44Q-2 52 10 58',null,PK,3),
 lip:Pa('M6 32Q20 16 32 26Q44 16 58 32Q44 52 32 50Q20 52 6 32Z',RD)+Pa('M10 32Q32 37 54 32',null,'#a8203a',3),
 van:R(4,20,56,28,BL,6)+R(10,26,14,10,'#cfeaff',2)+R(28,26,14,10,'#cfeaff',2)+R(46,26,10,10,'#cfeaff',2)+C(16,50,7,DK)+C(48,50,7,DK),
 crab:E(32,38,20,14,RD)+Pa('M14 30Q4 20 12 12Q18 14 18 22M50 30Q60 20 52 12Q46 14 46 22',null,RD,5)+C(26,30,3,WH)+C(38,30,3,WH)+Pa('M10 46L2 54M14 50L8 60M54 46L62 54M50 50L56 60',null,RD,3),
 milk:Pa('M18 22L32 8L46 22V58H18Z',WH,GY,2.5)+R(18,32,28,16,BL)+C(32,40,4,WH),
 nest:E(26,28,6,8,'#cfeaff')+E(38,28,6,8,'#cfeaff')+Pa('M6 34Q32 66 58 34Q56 50 32 56Q8 50 6 34Z',BR),
 hand:Pa('M18 58V36L12 26Q10 22 16 22L22 30V10Q22 6 26 6T30 10V8Q30 4 34 4T38 8V12Q38 8 42 8T46 12V32L50 22Q54 20 54 26L48 44Q46 58 36 58Z','#ffd3a8','#d9a066',2),
 stop:'<polygon points="22,6 42,6 58,22 58,42 42,58 22,58 6,42 6,22" fill="#ff5d6c"/>'+R(16,28,32,8,WH,3),
 gift:R(8,26,48,30,PK,3)+R(6,18,52,12,'#ff5fa8',3)+R(28,18,8,38,YL)+Pa('M32 18Q20 2 14 12Q18 22 32 18Q46 22 50 12Q44 2 32 18Z',YL),
 drop:Pa('M32 4Q54 30 50 42A18 18 0 0 1 14 42Q10 30 32 4Z',BL)+Pa('M22 42A10 10 0 0 0 30 52',null,'#cfeaff',3),
 tree:R(28,36,8,24,BR)+C(32,24,16,GR)+C(20,32,12,GR)+C(44,32,12,GR),
 bee:E(32,38,18,13,YL)+Pa('M24 28V48M32 26V50M40 28V48',null,DK,4)+E(24,20,9,6,'#cfeaff')+E(40,20,9,6,'#cfeaff')+C(51,36,2,DK),
 owl:E(32,36,19,22,BR)+E(32,46,10,9,'#d9b27a')+C(23,28,8,WH)+C(41,28,8,WH)+C(23,28,3.5,DK)+C(41,28,3.5,DK)+Pa('M28 37L32 45L36 37Z',OR)+Pa('M16 12L24 20M48 12L40 20',null,BR,4),
 cow:R(10,18,44,34,WH,10)+C(18,30,7,DK)+C(46,40,6,DK)+Pa('M10 22L4 14M54 22L60 14',null,GY,3)+E(32,48,13,8,PK)+C(27,48,1.8,DK)+C(37,48,1.8,DK)+C(24,28,2.5,DK)+C(40,28,2.5,DK),
 toy:C(18,16,8,'#c98a4b')+C(46,16,8,'#c98a4b')+C(32,40,17,'#c98a4b')+C(32,26,13,'#c98a4b')+E(32,30,6,5,'#f1d9b5')+C(27,23,2,DK)+C(37,23,2,DK)+C(32,29,2,DK),
 light:Pa('M32 4A18 18 0 0 0 20 36Q22 42 22 46H42Q42 42 44 36A18 18 0 0 0 32 4Z',YL)+R(24,46,16,5,GY,2)+R(26,53,12,5,GY,2)+Pa('M27 30L32 20L37 30',null,OR,2),
 boat:Pa('M8 44H56L48 56H16Z',BR)+R(31,8,3,36,'#6b6480')+Pa('M34 10L52 40H34Z',WH,GY,1.5)+Pa('M30 16L14 40H30Z',PK),
 shirt:Pa('M22 8L6 18L12 30L20 26V56H44V26L52 30L58 18L42 8Q32 18 22 8Z',BL),
 bird:C(30,34,18,BL)+C(46,24,10,BL)+Pa('M54 24L62 28L54 30Z',OR)+C(48,22,2.2,DK)+Pa('M14 34Q4 30 6 42Q14 44 22 40Z','#1f7fe0')+Pa('M26 52V60M34 52V60',null,OR,3),
 fork:Pa('M20 6V22Q20 30 28 30V58H36V30Q44 30 44 22V6M32 6V28',null,GY,5),
 tooth:Pa('M14 14Q22 6 32 12Q42 6 50 14Q54 28 46 36Q44 58 38 58Q34 58 32 44Q30 58 26 58Q20 58 18 36Q10 28 14 14Z',WH,GY,2.5),
 spider:C(32,38,10,DK)+C(32,22,7,DK)+Pa('M24 36L8 28L4 40M24 40L10 48L8 58M40 36L56 28L60 40M40 40L54 48L56 58',null,DK,3)+C(29,20,1.8,WH)+C(35,20,1.8,WH),
 goat:C(32,36,18,'#f1e6d0')+Pa('M20 22L14 8L26 18M44 22L50 8L38 18',null,'#8d87a3',3.5)+Pa('M22 46Q32 62 42 46',null,'#f1e6d0',4)+C(25,32,2.5,DK)+C(39,32,2.5,DK)+E(32,44,5,3,PK),
 coat:Pa('M22 6L6 16V56H24V30L32 40L40 30V56H58V16L42 6L32 20Z','#c98a4b')+C(32,48,2.5,DK)+C(32,38,2.5,DK),
 ring:Pa('M32 58A18 18 0 1 1 32 22A18 18 0 0 1 32 58Z',null,YL,7)+'<polygon points="22,18 32,4 42,18 32,28" fill="#3fa2ff"/>',
 jet:E(32,32,28,6,'#e6f0ff')+Pa('M26 30L16 12H26L42 30Z',GY)+Pa('M26 34L16 52H26L42 34Z',GY)+Pa('M54 30L60 24V32Z',RD)+C(48,31,2.5,BL),
 pen:Pa('M10 54L12 42L44 10L54 20L22 52Z',BL)+Pa('M10 54L12 42L22 52Z',PK)+Pa('M44 10L54 20L50 24L40 14Z',GY),
 snake:Pa('M8 54Q16 36 26 48T44 40T56 22',null,GR,8)+C(56,18,7,GR)+C(58,16,1.8,DK),
 seed:E(32,36,10,14,BR)+Pa('M4 54Q32 46 60 54',null,'#8a5a2b',4),
 sprout:Pa('M32 56V34',null,GR,4)+Pa('M32 40Q18 40 16 28Q30 28 32 40Z',GR)+Pa('M32 34Q46 34 48 22Q34 22 32 34Z',GR)+Pa('M6 58H58',null,BR,5),
 sunrise:Pa('M16 48A16 16 0 0 1 48 48Z',YL)+Pa('M4 48H60',null,BR,4)+Pa('M32 22V10M12 30L6 24M52 30L58 24',null,OR,3),
 sunset:Pa('M16 48A16 16 0 0 1 48 48Z',OR)+Pa('M4 48H60',null,PU,4)+Pa('M10 56H54',null,PK,3),
 hatch:E(32,46,17,13,'#fff6e0')+C(32,30,10,YL)+C(29,28,1.8,DK)+C(35,28,1.8,DK)+Pa('M31 33L33 33L32 36Z',OR)+Pa('M15 42L21 36L27 42L33 36L39 42L45 36L49 42',null,'#e8c98a',2.5)
}).forEach(([k,v])=>{ART[k]=svg(v);});
Object.entries(window.SPARKLE_ART_EXTRA||{}).forEach(([k,v])=>{ART[k]=svg('<g transform="translate(32 32) scale(.93) translate(-32 -32)">'+v+'</g>');});
const nz=x=>x.replace(/️/g,'');
const E2A={};Object.entries({'🐱':'cat','🧢':'cap','🍳':'pan','📌':'pin','🐶':'dog','🐷':'pig','👒':'hat','👜':'bag','☀️':'sun','🚌':'bus','🐛':'bug','🥤':'cup','🥜':'nut','🛏️':'bed','🕸️':'web','📦':'box','🐸':'frog','🥁':'drum','🚩':'flag','⛺':'tent','🦆':'duck','🐟':'fish','🚢':'ship','🔔':'bell','🌙':'moon','🧦':'sock','🚚':'truck','🐤':'chick','🕐':'clock','🐚':'shell','🐌':'snail','🥄':'spoon','🐑':'sheep','🚂':'train','🌱':'plant','☁️':'cloud','🍎':'apple','🍊':'orange','🍇':'grapes','☂️':'umbrella','🥚':'egg','🌈':'rainbow','🪁':'kite','🍃':'leaf'}).forEach(([k,v])=>{E2A[nz(k)]=v;});

Object.entries({'🗺️':'map','🥫':'can','🐜':'ant','🦇':'bat','🐔':'hen','🦊':'fox','☕':'mug','🐀':'rat','👄':'lip','🚐':'van','🦀':'crab','🥛':'milk','✋':'hand','🛑':'stop','🎁':'gift','💧':'drop','🌳':'tree','🐝':'bee','🦉':'owl','🐮':'cow','🧸':'toy','💡':'light','⛵':'boat','👕':'shirt','🐦':'bird','🍴':'fork','🦷':'tooth','🕷️':'spider','🐐':'goat','🧥':'coat','💍':'ring','✈️':'jet','🖊️':'pen','🏆':'trophy','💎':'gem','⭐':'star','🚗':'car','📖':'book','👑':'crown','🎵':'note','🌧️':'rain','🐍':'snake','🌷':'flower'}).forEach(([k,v])=>{E2A[nz(k)]=v;});
Object.entries({'🐯':'tiger','🐢':'turtle','🐭':'mouse','🐻':'bear','🐴':'horse','🐘':'elephant','🦁':'lion','🐰':'rabbit','🐳':'whale','🦓':'zebra','🐙':'octopus','🦈':'shark','🦢':'swan','🍕':'pizza','🍌':'banana','🍉':'watermelon','🧀':'cheese','🌽':'corn','🍑':'peach','🔑':'key','🪑':'chair','🛁':'tub','🧼':'soap','📬':'mail','⛓️':'chain','🥾':'boot','🧹':'broom','🛒':'cart','🧣':'scarf','🚙':'jeep','⛪':'church','🤡':'clown','👦':'boy','👧':'girl','🌊':'sea','🍵':'tea','🍽️':'dish','🦨':'skunk','🎨':'paint','🏠':'home','🚀':'rocket','🔒':'lock'}).forEach(([k,v])=>{E2A[nz(k)]=v;});
Object.entries({'👨':'man','🧒':'kid','🚰':'tap','😴':'nap','🍖':'ham','🗑️':'bin','⛽':'gas','😢':'sad','😡':'mad','🦵':'leg','🤗':'hug','🏃':'run','✂️':'cut','🔟':'ten','🔴':'red','🥅':'net','💦':'wet','⚡':'zap','🔥':'fire','🚕':'cab','📝':'pad','🏷️':'tag','⚙️':'cog'}).forEach(([k,v])=>{E2A[nz(k)]=v;});
export {ART,E2A,nz,svg};
