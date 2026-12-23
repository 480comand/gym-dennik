/* Linka 155 – 3D scéna hovoru: miesto, volajúci a pacient tak, ako si ich operátor predstaví z toho, čo už vie.
   Prostredie sa postaví po otázke na adresu, pacient po otázke, čo sa stalo; farba kože, dych, krv a vedomie až po odpovedi. */
"use strict";
/* situácia → prostredie, poloha pacienta, kto to je (m/z + vek), prípadne vek volajúceho */
const SC_T={
  'Zástava srdca':'byt lezi m62','Zástava srdca na ulici':'zastavka lezi m55','Vytiahnutý z vody':'voda lezi m35','Dojča nedýcha':'detska dojca m0','Isté známky smrti':'spalna postel m84','Mŕtvy na lavičke':'park sedi_spi m60','Nájdený mŕtvy v byte':'kuchyna lezi m50',
  'Bezvedomie':'chodba lezi z58','Diabetik v bezvedomí':'byt lezi m55','Kolaps seniorky':'kuchyna sedi_slabo z76','Krátky kolaps':'park sedi_slabo z16','Mdloba, ktorá prešla':'kuchyna sedi z30','Ležiaci muž, volajúci odchádza':'ulica lezi m48',
  'Ťažká dýchavica':'byt sedi_dych m68','Astmatický záchvat':'detska sedi_dych m13','Dusenie':'kuchyna dusi m74','Hyperventilácia':'byt sedi_dych z19','Kašeľ a teplota':'byt sedi m35',
  'Zvracanie krvi':'kupelna sedi_zem m64','Krvácanie z nosa pri liekoch na riedenie':'byt sedi_predklon z78','Zastavené krvácanie z nosa':'detska sedi m9',
  'Prudká bolesť brucha':'byt brucho m52','Studená noha':'byt sedi_slabo z71','Bolesť chrbta s mravčením':'byt sedi_predklon m44','Bolesť chrbta s únikom moču':'spalna postel m49','Obličková kolika':'byt brucho m38','Dlhodobá bolesť chrbta':'byt sedi_predklon m50',
  'Bolesť na hrudi':'byt hrud m59','Tlak na hrudi':'byt hrud m61','Výboje defibrilátora':'byt hrud m66','Búšenie srdca':'byt hrud m34','Nepravidelný pulz':'byt sedi_slabo m57','Zabudnutá tabletka na tlak':'kuchyna sedi z63','Vysoký tlak':'kuchyna sedi z58',
  'Mozgová príhoda':'byt sedi_slabo z72','Kŕče, ktoré neprestávajú':'detska krce m17','Horúčkové kŕče':'detska krce z2','Epileptik po záchvate':'spalna postel m28','Závrat':'byt sedi_predklon z47',
  'Hrozí skokom':'balkon stoji m24','Agresívny pacient':'byt zuri m31','Akútna reakcia na stres':'byt hlava_v_rukach z60','Úzkosť':'spalna sedi m27',
  'Anafylaxia':'dvor sedi_dych z22','Žihľavka po lieku':'byt sedi z36','Štípnutie včelou':'dvor stoji m8','Zmätený diabetik':'kuchyna sedi_slabo m58','Nízky cukor':'kuchyna sedi m40','Vysoký cukor bez ťažkostí':'kuchyna sedi m52',
  'Zakliesnený vodič':'cesta v_aute m41','Zrazený chodec':'cesta lezi z45','Nehoda motorkára':'cesta:moto lezi m29','Ťukanec s bolesťou krku':'cesta hlava_v_rukach z33','Nehoda bez zranených':'cesta stoji m40','Hromadná nehoda':'cesta:bus lezi m50',
  'Pád z lešenia':'stavba lezi m37','Skok do plytkej vody':'voda lezi m21','Pád seniorky':'byt lezi_bok z81','Bodnutie':'ulica lezi m30','Rana motorovou pílou':'dvor sedi_zem m46','Zlomená ruka':'ulica sedi_zem m11','Odreté koleno':'park sedi z7','Ťažký pacient na zemi':'spalna lezi m63',
  'Zranený turista':'hory sedi_zem m33','Kolaps na túre':'hory hrud m56','Vyčerpaná turistka':'hory sedi_zem z42','Predávkovanie liekmi':'spalna postel z18','Opitá maloletá':'zastavka lavicka z14','Otrava CO':'kupelna sedi_slabo z15','Dieťa vypilo čistič':'kuchyna sedi_zem m2','Zjedená tabletka':'detska sedi_zem m3',
  'Opitý muž s rozbitou hlavou':'zastavka sedi_zem m49','Dehydratácia seniorky':'spalna postel z83','Horúčka u dieťaťa':'detska postel m4','Upchatý katéter':'spalna postel m79','Pôrod':'spalna porod z31','Kontrakcie každých päť minút':'byt sedi_predklon z28','Krvácanie v tehotenstve':'spalna postel z29','Menštruačné bolesti':'spalna brucho z20',
  'Mama nedvíha telefón':'byt sedi_slabo z66','Sused počul pád':'byt lezi_bok m77','Otec spadol na videohovore':'kuchyna lezi m70','Otec volal, že ho bolí hrudník':'byt hrud m65','Kamarátka napísala, že nevie hovoriť':'byt sedi_slabo z39',
  'Manžel chrápe a nedá sa zobudiť':'byt gauc m67','Zrútil sa na tribúne':'tribuna lezi m54','Babka zrazu hovorí z cesty':'kuchyna sedi_slabo z75','Pálenie žalúdka a studený pot':'byt hrud z57','Bodla ma osa a škriabe ma v hrdle':'dvor stoji m44','Tretie dieťa sa ponáhľa':'spalna porod z33',
  'Horúčka a fľaky, ktoré nezblednú':'detska postel z5','Celá rodina má chrípku':'byt sedi_slabo z69','Otec zrazu nevie hovoriť':'kuchyna sedi_slabo m62','Motorkár v priekope':'cesta:moto lezi m26','Túlavý pes':'park:pes - m0','Krádež':'ulica - m0','Strom na ceste':'cesta:strom - m0'};
function scSpec(tpl){
  const s=(tpl && SC_T[tpl.title]) || 'byt sedi m45', [env,pose,who]=s.split(' '), [e,v]=env.split(':');
  return {env:e, variant:v||'', pose:pose==='-' ? null : pose, sex:who[0], age:+who.slice(1), self:!!(tpl && tpl.self)};
}
/* typ dioramy na mape */
function miestoTyp(inc){
  if(!inc.tpl) return inc.cat==='dn' ? 'cesta' : 'ulica';
  const e=scSpec(inc.tpl).env; return ({cesta:'cesta',voda:'voda',hory:'hory',stavba:'stavba',ulica:'ulica',zastavka:'ulica',park:'ulica',tribuna:'ulica',dvor:'dom'})[e]||'dom';
}

/* ---------- postava s kĺbmi ---------- */
const POSES={
  stoji:{hy:.92,aL:[-.05,0,.1],aR:[-.05,0,-.1],fL:-.15,fR:-.15},
  telefon:{hy:.92,sp:.04,hd:.06,aL:[-.35,0,.25],fL:-1.5,aR:[-.75,0,-.55],fR:-2.35},
  telefon_klak:{hy:.47,sp:.28,hd:.12,aL:[-.7,0,.1],fL:-.4,aR:[-.85,0,-.5],fR:-2.3,lL:[.05,0,0],lR:[-1.5,0,0],sL:1.55,sR:1.5},
  klak:{hy:.47,sp:.5,hd:.2,aL:[-.95,0,-.05],aR:[-.95,0,.05],fL:-.35,fR:-.35,sL:1.55,sR:1.55,lL:[.05,0,0],lR:[.05,0,0]},
  kpr:{hy:.47,sp:.86,hd:.05,aL:[-.98,0,-.27],aR:[-.98,0,.27],fL:-.03,fR:-.03,sL:1.55,sR:1.55,lL:[.02,0,.1],lR:[.02,0,-.1]},
  mava:{hy:.92,aL:[-.05,0,.1],aR:[-2.7,0,-.3],fR:-.4},
  bezi:{hy:.9,sp:.22,run:1},
  lezi:{hy:.13,hx:-1.57,aL:[-.05,0,.55],aR:[-.05,0,-.4],fL:-.1,fR:-.25,lL:[0,0,.1],lR:[0,0,-.14]},
  lezi_bok:{hy:.2,hx:-1.57,hyr:1.35,sp:.1,aL:[-1.2,0,0],aR:[-.6,0,0],fL:-1,fR:-.5,lL:[-1,0,0],sL:1.2,lR:[-.35,0,0],sR:.5},
  postel:{hy:.14,hx:-1.3,sp:-.05,hd:.35,aL:[-.1,0,.25],aR:[-.2,0,-.2],fL:-.4,fR:-.4,up:'postel'},
  porod:{hy:.2,hx:-1.02,sp:.1,hd:.4,aL:[-.2,0,.5],aR:[-.2,0,-.5],fL:-.5,fR:-.5,lL:[-1.35,0,.55],lR:[-1.35,0,-.55],sL:1.7,sR:1.7,up:'postel'},
  gauc:{hy:.13,hx:-.5,sp:-.1,hd:.55,hr:.5,aL:[.1,0,.4],aR:[-.1,0,-.2],fL:-.2,fR:-.6,lL:[-1.1,0,.12],lR:[-1,0,-.1],sL:1.4,sR:1.2,up:'gauc'},
  lavicka:{hy:.14,hx:-1.57,hyr:.5,hd:.2,aL:[-.4,0,.6],aR:[-.3,0,-.2],fL:-.3,fR:-.9,lL:[-.4,0,0],sL:.7,lR:[-.6,0,0],sR:.9,up:'lavicka'},
  sedi:{hy:.13,sp:.05,aL:[-.45,0,.05],aR:[-.45,0,-.05],fL:-.75,fR:-.75,lL:[-1.5,0,.08],lR:[-1.5,0,-.08],sL:1.5,sR:1.5,up:'stolicka'},
  sedi_slabo:{hy:.13,sp:.2,hd:.42,hr:.22,aL:[-.25,0,.2],aR:[-.3,0,-.1],fL:-.4,fR:-.6,lL:[-1.45,0,.12],lR:[-1.45,0,-.08],sL:1.4,sR:1.5,up:'stolicka'},
  sedi_spi:{hy:.13,sp:.12,hd:.6,hr:.3,aL:[-.1,0,.12],aR:[-.1,0,-.12],fL:-.3,fR:-.3,lL:[-1.45,0,.12],lR:[-1.45,0,-.1],sL:1.35,sR:1.45,up:'lavicka'},
  sedi_dych:{hy:.13,sp:.48,hd:-.25,aL:[-.95,0,.15],aR:[-.95,0,-.15],fL:-.2,fR:-.2,lL:[-1.5,0,.2],lR:[-1.5,0,-.2],sL:1.5,sR:1.5,up:'stolicka'},
  sedi_predklon:{hy:.13,sp:.6,hd:.15,aL:[-.8,0,.1],aR:[-1.35,0,.25],fL:-.7,fR:-1.75,lL:[-1.5,0,.1],lR:[-1.5,0,-.1],sL:1.5,sR:1.5,up:'stolicka'},
  hrud:{hy:.13,sp:.24,hd:.12,aL:[-.6,0,.12],fL:-1,aR:[-.95,.1,.42],fR:-1.75,lL:[-1.5,0,.12],lR:[-1.45,0,-.12],sL:1.5,sR:1.4,up:'stolicka'},
  brucho:{hy:.13,sp:.55,hd:.2,aL:[-.55,0,-.32],fL:-1.35,aR:[-.55,0,.32],fR:-1.35,lL:[-1.62,0,.05],lR:[-1.62,0,-.05],sL:1.6,sR:1.6,up:'stolicka'},
  hlava_v_rukach:{hy:.13,sp:.5,hd:.35,aL:[-1.55,0,-.12],aR:[-1.55,0,.12],fL:-1.75,fR:-1.75,lL:[-1.5,0,.1],lR:[-1.5,0,-.1],sL:1.5,sR:1.5,up:'stolicka'},
  sedi_zem:{hy:.13,sp:.18,hd:.18,aL:[.35,0,.35],aR:[-.75,0,-.05],fL:-.1,fR:-.5,lL:[-1.45,0,.15],lR:[-1.85,0,-.1],sL:.12,sR:.95},
  dusi:{hy:.9,sp:.36,hd:-.18,aL:[-1.15,0,-.42],fL:-2.05,aR:[-1.15,0,.42],fR:-2.05,lL:[-.1,0,.08],lR:[-.05,0,-.08],sL:.15,sR:.1},
  predklon:{hy:.88,sp:1.05,hd:.2,aL:[-1.1,0,.1],aR:[-1.1,0,-.1],fL:-.5,fR:-.5,lL:[-.12,0,.08],lR:[-.12,0,-.08],sL:.2,sR:.2},
  drzi:{hy:.86,sp:.3,hd:.25,aL:[-1.2,0,-.18],aR:[-1.2,0,.18],fL:-.8,fR:-.8,lL:[-.25,0,.12],lR:[.1,0,-.12],sL:.3,sR:.2},
  udiera:{hy:.86,sp:.35,hd:.25,aL:[-1.15,0,-.1],fL:-.5,aR:[-1.6,0,-.1],fR:-1.1,lL:[-.25,0,.12],lR:[.1,0,-.12],sL:.3,sR:.2},
  drzi2:{hy:.84,sp:.42,hd:.28,aL:[-1.02,0,-.3],aR:[-1.02,0,.3],fL:-1.25,fR:-1.25,lL:[-.28,0,.12],lR:[.1,0,-.12],sL:.38,sR:.25},
  zuri:{hy:.92,sp:.1,aL:[-1.3,0,.5],fL:-1,aR:[-2.1,0,-.4],fR:-.9,lL:[-.2,0,.15],lR:[.15,0,-.15]},
  v_aute:{hy:.13,sp:.2,hd:.35,hr:.2,aL:[-.6,0,.1],aR:[-.7,0,-.1],fL:-.8,fR:-.7,lL:[-1.4,0,.08],lR:[-1.4,0,-.08],sL:1.2,sR:1.2,up:'auto'},
  krce:{hy:.13,hx:-1.57,aL:[-.4,0,.4],aR:[-.4,0,-.4],fL:-1.6,fR:-1.6,lL:[0,0,.12],lR:[0,0,-.12],shake:1},
  dojca:{hy:.1,hx:-1.57,aL:[-.4,0,1],aR:[-.4,0,-1],fL:-.7,fR:-.7,lL:[-.7,0,.5],lR:[-.7,0,-.5],sL:1,sR:1,up:'stol'},
};
/* čo robí voľná ruka, kým človek telefonuje: ukazuje, chytá sa za hlavu, rozhadzuje */
const GESTA={ kludna:{aL:[-.05,0,.14],fL:-.3}, hlava:{aL:[-1.8,-1.0,1.0],fL:-1.5,hd:.12}, ukaz:{aL:[-1.25,0,.35],fL:-.25}, rozhod:{aL:[-.75,0,.7],fL:-1.15}, usta:{aL:[-1.4,-0.8,0.2],fL:-2.0,hd:.1}, bok:{aL:[.25,0,.75],fL:-1.35} };
const GEST_E={panika:['hlava','ukaz','rozhod','rozhod','ukaz'],zdesenie:['hlava','usta','ukaz'],plac:['usta','hlava','kludna'],strach:['rozhod','ukaz','usta','kludna'],zmatok:['hlava','kludna','rozhod'],hnev:['rozhod','ukaz','bok'],nervy:['bok','rozhod','kludna'],ulava:['kludna','hlava','kludna']};
const SKINS=[0xE9B994,0xDFA982,0xF0C6A4,0xC98E66], HAIRS=[0x3A2A20,0x5B4030,0x1F1B1A,0x8A6239,0xA8472C];
class Osoba{
  constructor(o){
    const S=Osoba, L=c=>new THREE.MeshStandardMaterial({color:c, roughness:.82});
    this.o=o; const a=o.age, kid=a<13, old=a>=62;
    this.k = a<1 ? .4 : a<3 ? .52 : a<6 ? .64 : a<10 ? .76 : a<13 ? .87 : o.sex==='z' ? .955 : 1;
    this.skin=L(o.skin||SKINS[o.seed%SKINS.length]); this.base=this.skin.color.clone();
    this.top=L(o.top); this.pants=L(o.pants); const shoe=L(0x2A2F36), hc=old ? (o.seed%2 ? 0xD6D8DA : 0xA9ADB2) : HAIRS[o.seed%HAIRS.length], hair=L(hc);
    this.g=new THREE.Group(); this.hips=new THREE.Group(); this.hips.rotation.order='XYZ'; this.g.add(this.hips);
    const m=(geo,mat,p,par,s,r)=>{ const x=new THREE.Mesh(geo,mat); if(p) x.position.set(...p); if(s) x.scale.set(...s); if(r) x.rotation.set(...r); x.castShadow=true; x.receiveShadow=true; par.add(x); return x; };
    const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,5,14), w=o.sex==='z' ? .92 : 1, fat=o.fat||1;
    m(cap(.135,.09),this.pants,[0,.02,0],this.hips,[1.1*w*fat,.95,.86*fat],[0,0,Math.PI/2]);
    this.spine=new THREE.Group(); this.spine.position.y=.08; this.hips.add(this.spine);
    this.chest=new THREE.Group(); this.spine.add(this.chest);
    m(cap(.15,.24),this.top,[0,.2,0],this.chest,[1.12*w*fat,1,.78*fat]);
    m(cap(.13,.12),this.top,[0,.03,0],this.chest,[1.08*w*fat,1,.84*fat]); m(cap(.095,.2),this.top,[0,.4,-.005],this.chest,[1,1.12*w,.9],[0,0,Math.PI/2]);
    if(o.belly) m(new THREE.SphereGeometry(.19,18,14),this.top,[0,.13,.09],this.chest,[.95,1,.9]);
    m(new THREE.CylinderGeometry(.052,.06,.12,12),this.skin,[0,.53,0],this.spine);
    this.head=new THREE.Group(); this.head.position.y=.56; this.spine.add(this.head); const hs=kid ? 1.22 : 1; this.head.scale.setScalar(hs);
    m(new THREE.SphereGeometry(.112,24,18),this.skin,[0,.115,.008],this.head,[.9,1.12,.98]);
    m(new THREE.SphereGeometry(.018,10,8),this.skin,[0,.1,.122],this.head,[.85,1.1,1]);
    for(const s of [-1,1]) m(new THREE.SphereGeometry(.024,10,8),this.skin,[s*.103,.11,-.002],this.head,[.45,1,.8]);
    if(!(o.sex==='m' && old && o.seed%3===0)) m(new THREE.SphereGeometry(.119,22,14,0,Math.PI*2,0,o.sex==='z' ? 1.75 : 1.45),hair,[0,.128,-.012],this.head,[.95,1.08,1],[-.42,0,0]);
    if(o.sex==='z' && !(a<1)){ if(old) m(new THREE.SphereGeometry(.055,14,10),hair,[0,.2,-.1],this.head); else m(cap(.062,.15),hair,[0,.03,-.088],this.head,[1.35,1,.62]); }
    const white=S.w||(S.w=new THREE.MeshBasicMaterial({color:0xffffff})), black=S.b||(S.b=new THREE.MeshBasicMaterial({color:0x23211F}));
    this.eyes=[]; this.brows=[]; this.lids=[];
    for(const s of [-1,1]){
      const e=new THREE.Group(); e.position.set(s*.04,.132,.096); this.head.add(e);
      const wh=m(new THREE.SphereGeometry(.0175,12,10),white,[0,0,0],e,[1.1,.95,.7]), pu=m(new THREE.SphereGeometry(.0095,10,8),black,[0,-.001,.0085],e); wh.castShadow=pu.castShadow=false; this.eyes.push(e);
      const l=m(new THREE.BoxGeometry(.034,.006,.008),black,[s*.04,.128,.11],this.head); l.visible=false; this.lids.push(l);
      this.brows.push(m(cap(.0055,.026),hair,[s*.041,.166,.104],this.head,null,[0,0,Math.PI/2]));
    }
    this.lips=new THREE.MeshStandardMaterial({color:0xB5655A, roughness:.7}); this.lipBase=this.lips.color.clone();
    this.mouth=m(new THREE.SphereGeometry(.024,14,10),this.lips,[0,.058,.1],this.head,[1,.25,.5]); this.inner=m(new THREE.SphereGeometry(.018,12,8),black,[0,.058,.108],this.head,[1,.1,.4]);
    this.arm={},this.fore={},this.leg={},this.shin={},this.hand={};
    for(const [n,s] of [['L',1],['R',-1]]){
      const A=this.arm[n]=new THREE.Group(); A.position.set(s*.205*w,.415,0); this.spine.add(A); m(cap(.047,.2),this.top,[0,-.13,0],A);
      const F=this.fore[n]=new THREE.Group(); F.position.y=-.27; A.add(F); m(new THREE.SphereGeometry(.0445,12,10),this.top,[0,0,0],F); m(new THREE.SphereGeometry(.058,14,10),this.top,[0,-.005,0],A); m(cap(.038,.18),o.shortSleeve ? this.skin : this.top,[0,-.11,0],F);
      const H=this.hand[n]=new THREE.Group(); H.position.y=-.26; F.add(H); m(new THREE.SphereGeometry(.043,12,10),this.skin,[0,0,0],H,[.8,1.15,.6]);
      const T=this.leg[n]=new THREE.Group(); T.position.set(s*.092,-.01,0); this.hips.add(T); m(cap(.07,.28),this.pants,[0,-.2,0],T);
      const K=this.shin[n]=new THREE.Group(); K.position.y=-.42; T.add(K); m(new THREE.SphereGeometry(.062,14,10),this.pants,[0,0,0],K); m(new THREE.SphereGeometry(.086,14,10),this.pants,[0,-.01,0],T); m(cap(.053,.3),this.pants,[0,-.19,0],K); m(cap(.045,.12),shoe,[0,-.415,.055],K,[1,1,.8],[Math.PI/2,0,0]);
    }
    if(o.phone) this.phone=m(new THREE.BoxGeometry(.03,.15,.075),S.ph||(S.ph=new THREE.MeshStandardMaterial({color:0x14181D, roughness:.3})),[.03,-.03,.03],this.hand.R,null,[.3,0,0]);
    if(o.vest){ const y=L(o.vest); m(cap(.158,.2),y,[0,.2,0],this.chest,[1.12,1,.8]); for(const yy of [.12,.24]) m(new THREE.CylinderGeometry(.187,.187,.03,20),white,[0,yy,0],this.chest,[1,1,.72]); }
    this.g.scale.setScalar(this.k);
    this.cur={}; this.breath='normal'; this.emo='strach'; this.talk=0; this.closed=false; this.ph=(o.seed%10)*.7; this.y0=0; this.pose('stoji',true);
  }
  place(x,z,r=0,y=0){ this.g.position.set(x,y,z); this.g.rotation.y=r; this.y0=y; return this; }
  pose(name, now){ const p=POSES[name]||POSES.stoji; this.pn=name; this.tp=p; if(now){ for(const [k,v] of this.keys(p)) this.cur[k]=v; this.apply(0); } return this; }
  keys(p){ const z=[0,0,0], out=[['hy',p.hy??.92],['hx',p.hx||0],['hyr',p.hyr||0],['sp',p.sp||0],['hd',p.hd||0],['hr',p.hr||0]];
    for(const j of ['aL','aR','lL','lR']){ const v=p[j]||z; for(let i=0;i<3;i++) out.push([j+i,v[i]]); } for(const j of ['fL','fR','sL','sR']) out.push([j,p[j]||0]); return out; }
  step(dt,t){ const k=1-Math.exp(-dt*5.5), tel=/^telefon/.test(this.pn);
    if(tel && !this.closed){ if(t>(this.gN||0)){ const L=GEST_E[this.emo]||['kludna','bok']; let g=L[Math.floor(Math.random()*L.length)]; if(g===this.gId) g=L[(L.indexOf(g)+1)%L.length]; if(this.pn==='telefon_klak' && g!=='hlava') g=''; this.gId=g; this.gN=t+(this.emo==='panika' ? 1.3 : 2)+Math.random()*2.2; } } else this.gId='';
    this.ly=(this.ly||0)+((this.lyT||0)-(this.ly||0))*(1-Math.exp(-dt*3.5)); this.lx=(this.lx||0)+((this.lxT||0)-(this.lx||0))*(1-Math.exp(-dt*3.5));
    for(const [n,v] of this.keys(this.gId ? {...this.tp,...GESTA[this.gId]} : this.tp)) this.cur[n]=(this.cur[n]??v)+(v-(this.cur[n]??v))*k; this.apply(t); }
  apply(t){
    const c=this.cur, p=this.tp; let hy=c.hy, sp=c.sp, hx=c.hx; const T=t+this.ph;
    const nerv={panika:1,zdesenie:1.1,plac:.8,strach:.6,nervy:.35,hnev:.6}[this.emo]||.12, live=!this.dead;
    this.hips.rotation.set(hx,c.hyr,0);
    let hd=c.hd, hr=c.hr, hyaw=0;
    if(live && !this.closed && !p.shake){ sp+=Math.sin(T*1.7)*.012; hd+=Math.sin(T*2.9)*.03*nerv; hyaw=Math.sin(T*.8)*.12+Math.sin(T*3.3)*.05*nerv; }
    if(this.talk>0) hd+=Math.sin(T*9)*.035+Math.sin(T*3.7)*.04; hyaw+=this.ly||0; hd+=this.lx||0;
    for(const n of ['L','R']){
      this.arm[n].rotation.set(c['a'+n+0],c['a'+n+1],c['a'+n+2]); this.fore[n].rotation.x=c['f'+n];
      this.leg[n].rotation.set(c['l'+n+0],c['l'+n+1],c['l'+n+2]); this.shin[n].rotation.x=c['s'+n];
    }
    /* stojaci človek prenáša váhu z nohy na nohu, pri reči mu chodí ruka */
    if(live && !p.run && !p.shake && c.hy>.84 && Math.abs(hx)<.2){ const q=Math.sin(T*(.55+nerv*.5))*(.03+nerv*.035); this.hips.position.x=q*.9; this.hips.rotation.z=-q*.8; this.spine.rotation.z=q*1.1; for(const n of ['L','R']){ this.leg[n].rotation.z-=q*.35; } this.shin.L.rotation.x+=Math.max(0,q)*3; this.leg.L.rotation.x-=Math.max(0,q)*1.6; this.shin.R.rotation.x+=Math.max(0,-q)*3; this.leg.R.rotation.x-=Math.max(0,-q)*1.6; } else { this.hips.position.x=0; this.spine.rotation.z=0; }
    if(this.gId && this.talk>0){ this.fore.L.rotation.x+=Math.sin(T*7.3)*.16; this.arm.L.rotation.x+=Math.sin(T*5.1)*.08; }
    if(p.run){ const w=T*9.5; for(const [n,s] of [['L',1],['R',-1]]){ this.leg[n].rotation.x=Math.sin(w)*s*.95; this.shin[n].rotation.x=.5+Math.max(0,-Math.cos(w)*s)*1; this.arm[n].rotation.x=-Math.sin(w)*s*.9; this.fore[n].rotation.x=-1.5; } hy+=Math.abs(Math.sin(w))*.05; }
    if(this.pn==='mava') this.arm.R.rotation.z=-.3+Math.sin(T*7)*.4;
    if(this.pn==='zuri'){ this.arm.R.rotation.x+=Math.sin(T*6)*.5; sp+=Math.sin(T*3)*.1; }
    if(this.pn==='udiera' && this.beat) { this.arm.R.rotation.x+=Math.max(0,Math.sin(T*8))*.75; }
    if(this.pn==='drzi' && this.beat) { const q=Math.max(0,Math.sin(T*6)); this.fore.L.rotation.x-=q*.45; this.fore.R.rotation.x-=q*.45; hy+=q*.03; }
    if(p.shake && !this.calm){ const j=Math.sin(T*31), i=Math.sin(T*27+1); for(const n of ['L','R']){ this.arm[n].rotation.x+=j*.16; this.fore[n].rotation.x+=i*.2; this.leg[n].rotation.x+=i*.09; this.shin[n].rotation.x+=Math.abs(j)*.14; } hd+=j*.1; }
    /* stláčanie hrudníka v tempe hráča */
    if(this.press!=null){ sp+=this.press*.1; hy-=this.press*.02; }
    this.hips.position.y=hy; this.spine.rotation.x=sp; this.head.rotation.set(hd,hyaw,hr);
    /* dych */
    let b=0; if(this.breath==='normal') b=Math.sin(T*1.7)*.035; else if(this.breath==='fast') b=Math.sin(T*4.2)*.045; else if(this.breath==='hard') b=Math.sin(T*3)*.08; else if(this.breath==='slow') b=Math.sin(T*.8)*.035;
    else if(this.breath==='gasp'){ const q=(T%7); b=q<.9 ? Math.sin(q/.9*Math.PI)*.12 : 0; this.gasping=q<.9; if(q<.9) this.head.rotation.x-=b*1.6; }
    if(this.sink) b-=this.sink*.17;
    this.chest.scale.set(1+b*.4,1+b*.15,1+b);
    /* tvár */
    const blink=((T*.37)%1)<.035, cl=this.closed || blink; for(const e of this.eyes) e.visible=!cl; for(const l of this.lids) l.visible=cl;
    const br={panika:.5,strach:.4,plac:.55,zdesenie:.55,zmatok:.25,hnev:-.5,nervy:-.12,ulava:.12}[this.emo]||0, up={panika:.012,zdesenie:.014,strach:.008,zmatok:.006}[this.emo]||0;
    this.brows.forEach((b,i)=>{ const s=i ? 1 : -1; b.rotation.z=Math.PI/2-s*(this.closed ? 0 : br); b.position.y=.166+(this.closed ? -.004 : up); });
    const base={panika:.35,zdesenie:.45,plac:.3,strach:.18}[this.emo]||.05, op=this.talk>0 ? .25+.75*Math.abs(Math.sin(T*11)*Math.sin(T*4.3+1)) : this.closed ? (this.breath==='gasp' && this.gasping ? 1.1 : .22) : base*.6;
    this.mouth.scale.set(1-.15*op,.26+op*.62,.5); this.inner.scale.set(.95,.04+op*.62,.42);
  }
  tint(kind){ const c=this.base.clone(); let lip=this.lipBase.clone();
    if(kind==='modry'){ c.lerp(new THREE.Color(0x8FA3BE),.55); lip.setHex(0x5C6A9C); } else if(kind==='sivy'){ c.lerp(new THREE.Color(0xB9BDBE),.68); lip.setHex(0x8A7F96); } else if(kind==='bledy'){ c.lerp(new THREE.Color(0xF1E8E0),.62); lip.setHex(0xC9A79D); } else if(kind==='cerveny'){ c.lerp(new THREE.Color(0xE07A62),.42); } else if(kind==='?'){ c.lerp(new THREE.Color(0xC4CAD0),.55); lip=c.clone().multiplyScalar(.85); }
    this.skinT=c; this.lipT=lip; }
  tintStep(dt){ const k=Math.min(1,dt*1.6); if(this.skinT) this.skin.color.lerp(this.skinT,k); if(this.lipT) this.lips.color.lerp(this.lipT,k); }
  world(part,v){ return ({head:this.head,chest:this.spine,hand:this.hand.L,leg:this.shin.R}[part]||this.head).localToWorld(v.set(0,part==='chest' ? .25 : part==='head' ? .15 : 0,0)); }
}

/* ---------- prostredia ---------- */
const SEAT={gauc:[-1.05,-1.55,.05,.47],stolicka:[-.55,-.75,.35,.47],postel:[-1.2,-.62,0,.55],lavicka:[-.5,-1.25,.05,.47],stol:[-.6,-.7,0,.86],auto:[-1.15,-.55,.9,.52]};
/* postaví prostredie do Kitu; vráti, kde sedí alebo leží pacient */
function envBuild(env, variant, pose){
  const k=new Kit(), up=POSES[pose]&&POSES[pose].up; const spot={x:-.15,z:.1,r:-1.25,y:0};
  const W=0xEFE8DB, tree=(x,z,s=1,c=0x5E8F55)=>k.cyl(.07*s,.1*s,1.2*s,0x7A5B40,x,.6*s,z,null,8).ball(.62*s,c,x,1.65*s,z,[1,1.1,1],14).ball(.42*s,0x6E9D61,x+.35*s,1.4*s,z+.15*s,null,12);
  const pine=(x,z,s=1)=>{ k.cyl(.07*s,.1*s,.8*s,0x6E523A,x,.4*s,z,null,7); for(let i=0;i<4;i++) k.add(new THREE.ConeGeometry((.75-i*.15)*s,.85*s,9),i%2 ? 0x4F7B4A : 0x456E44,{p:[x,(.95+i*.45)*s,z]}); };
  const lamp=(x,z)=>k.cyl(.035,.05,3,0x59646F,x,1.5,z,null,8).box(.5,.05,.12,0x59646F,x+.2,3,z).box(.26,.04,.12,0xFFF0C4,x+.32,2.96,z);
  const chair=(x,z,r,c=0xB98B5C)=>{ const t=new Kit(); t.box(.46,.05,.46,c,0,.45,0).box(.46,.5,.05,c,0,.72,-.21); for(const a of [-.19,.19]) for(const b of [-.19,.19]) t.box(.045,.44,.045,c,a,.22,b); put(t,x,z,r); };
  const put=(t,x,z,r=0,y=0,s=1)=>{ const o=t.c.length; k.add(t.geo(),0xffffff,{p:[x,y,z],r:[0,r,0],s}); k.c.splice(k.c.length-o,o,...t.c); };
  const bench=(x,z,r=0)=>{ const t=new Kit(); for(let i=0;i<3;i++) t.box(1.7,.045,.12,0xA87B4C,0,.45,-.15+i*.15); for(let i=0;i<2;i++) t.box(1.7,.12,.04,0xA87B4C,0,.65+i*.18,-.26); for(const s of [-.7,.7]) t.box(.06,.45,.42,0x3E4852,s,.22,-.03).box(.05,.5,.05,0x3E4852,s,.65,-.29); put(t,x,z,r); };
  const room=(floor,wall,acc)=>{
    k.box(6.2,.12,5.2,floor,0,-.06,0); for(let i=0;i<13;i++) k.box(.012,.002,5.2,0x000000,-3+i*.5,.001,0); const o=13*24*3; for(let i=k.c.length-o;i<k.c.length;i+=3){ const c=new THREE.Color(floor).multiplyScalar(.88); k.c[i]=c.r;k.c[i+1]=c.g;k.c[i+2]=c.b; }
    k.box(6.2,2.75,.12,wall,0,1.375,-2.6).box(.12,2.75,5.2,wall,-3.06,1.375,0).box(6.2,.1,.03,0xffffff,0,.05,-2.53).box(.03,.1,5.2,0xffffff,-2.99,.05,0);
    k.box(1.7,1.35,.05,0xffffff,-1.2,1.65,-2.53).box(1.54,1.19,.055,0xBFE0F5,-1.2,1.65,-2.525).box(.05,1.19,.07,0xffffff,-1.2,1.65,-2.515).box(.34,1.7,.09,acc,-2.24,1.55,-2.48).box(.34,1.7,.09,acc,-.16,1.55,-2.48).cyl(.02,.02,2.6,0x8C7A5C,-1.2,2.42,-2.46,[0,0,Math.PI/2],8);
    k.box(.95,2.05,.08,0xC9B08A,2.2,1.02,-2.52).ball(.04,0xD9B24A,1.84,1,-2.45); };
  const plant=(x,z)=>{ k.cyl(.16,.12,.3,0xB4694A,x,.15,z,null,14); for(let i=0;i<9;i++){ const a=i*.7; k.add(new THREE.SphereGeometry(.13,8,6),i%2 ? 0x5E8F55 : 0x74A667,{p:[x+Math.cos(a)*.17,.5+(i%3)*.17,z+Math.sin(a)*.17],s:[.55,1.5,.55],r:[Math.sin(a)*.5,0,-Math.cos(a)*.5]}); } };
  if(env==='byt'){
    room(0xC79B6D,0xEFE7DA,0x7FA0B8); k.box(2.6,.02,1.9,0xAFC3D1,-.1,.012,.3).box(2.4,.022,1.7,0xC9D7E1,-.1,.013,.3);
    const S=0x5F7F95; k.box(2.1,.3,.85,S,-1.05,.3,-1.75).box(2.1,.55,.22,S,-1.05,.65,-2.1).box(.22,.32,.85,S,-2.05,.55,-1.75).box(.22,.32,.85,S,-.05,.55,-1.75).box(.86,.12,.66,0x7296AE,-1.5,.47,-1.68).box(.86,.12,.66,0x7296AE,-.6,.47,-1.68);
    k.box(1.3,.42,.4,0x8A6239,1.05,.21,-2.25).box(1.25,.72,.05,0x14181D,1.05,.85,-2.3).box(1.17,.64,.055,0x2F4A63,1.05,.85,-2.295); plant(-2.65,-2.15); plant(2.7,-1.6);
    k.cyl(.02,.02,1.5,0x3E4852,-2.6,.75,-.9,null,8).cyl(.14,.24,.3,0xFFE9B8,-2.6,1.6,-.9,null,18).cyl(.16,.16,.03,0x3E4852,-2.6,.02,-.9);
    k.box(.03,.62,.85,0xffffff,-2.98,1.7,.8).box(.035,.52,.75,0xD9A86A,-2.975,1.7,.8).ball(.13,0x5E8F55,-2.98,1.62,.7,[.15,1,1]).ball(.1,0xE4572E,-2.98,1.78,.98,[.15,1,1]);
    if(up==='stolicka') chair(-.55,-.75,.35,0x8A6239);
  } else if(env==='kuchyna'||env==='kupelna'){
    if(env==='kuchyna'){ room(0xD9D2C5,0xF3EBDD,0xD98F5C); k.box(2.7,.86,.62,0xF6F8FA,.3,.43,-2.2).box(2.76,.05,.66,0x8A6239,.3,.89,-2.2); for(let i=0;i<4;i++) k.box(.6,.68,.02,0xE2E8EC,-.72+i*.67,.45,-1.885).box(.02,.18,.03,0x8C97A3,-.5+i*.67,.6,-1.87); k.box(.6,.02,.45,0x23282E,.9,.925,-2.2).box(.75,1.9,.68,0xDDE4E9,-2.55,.95,-1.6).box(.02,.5,.03,0x8C97A3,-2.2,1.2,-1.25);
      k.box(1.25,.05,.85,0xB98B5C,.55,.74,-.65); for(const a of [-.54,.54]) for(const b of [-.36,.36]) k.box(.06,.72,.06,0xA87B4C,.55+a,.36,-.65+b); k.cyl(.13,.1,.03,0xffffff,.35,.78,-.6).cyl(.04,.035,.1,0x3E78B4,.8,.82,-.75); chair(1.45,-.5,-1.4); if(up==='stolicka') chair(-.55,-.75,.35); }
    else { room(0xC9D7E1,0xDCEBF2,0x6FA8C4); k.box(1.9,.55,.85,0xffffff,-1.9,.28,-2.05).box(1.7,.02,.66,0xC5E3F3,-1.9,.5,-2.05).cyl(.19,.15,.4,0xffffff,.6,.2,-2.15).cyl(.23,.2,.06,0xffffff,.6,.43,-2.12).box(.42,.4,.16,0xffffff,.6,.65,-2.42).box(.6,.12,.45,0xffffff,1.35,.85,-2.3).box(.5,.75,.03,0xBFE0F5,1.35,1.65,-2.52).box(.45,.7,.35,0xE8ECEF,2.65,1.75,-1.6).cyl(.05,.05,.7,0xC9D1D9,2.65,2.35,-1.6); if(up==='stolicka') chair(-.55,-.75,.35,0xffffff); }
  } else if(env==='spalna'||env==='detska'){
    const kid=env==='detska'; room(kid ? 0xD7B98E : 0xB98B67, kid ? 0xDCEBE4 : 0xE9E1EC, kid ? 0xE8A85C : 0x8E7FA8);
    if(up==='stol'){ k.box(1.1,.06,.7,0xffffff,-.6,.8,-.7).box(1,.06,.6,0xBFE0F5,-.6,.84,-.7); for(const a of [-.48,.48]) for(const b of [-.28,.28]) k.box(.05,.78,.05,0xE2E8EC,-.6+a,.39,-.7+b); }
    else { const w=kid ? 1.05 : 1.7, L=2.1, x=-1.2; k.box(w,.3,L,kid ? 0xffffff : 0x8A6239,x,.18,-1.42).box(w-.06,.2,L-.06,0xF6F8FA,x,.42,-1.42).box(w-.04,.06,L*.55,kid ? 0x7FB3DC : 0x9C8BB5,x,.53,-.98).box(w,.75,.08,kid ? 0xffffff : 0x8A6239,x,.55,-2.45); for(const s of kid ? [0] : [-.42,.42]) k.box(.6,.12,.38,0xffffff,x+s,.58,-2.12); }
    if(kid){ k.box(1.6,.02,1.3,0xF2C9A0,.8,.012,.2).ball(.14,0xE4572E,1.4,.14,.5).box(.22,.22,.22,0x3E78B4,.95,.11,-1.6,[0,.4,0]).box(.2,.2,.2,0xF2D21B,1.25,.1,-1.75,[0,.1,0]).box(.2,.2,.2,0x5E8F55,1.1,.31,-1.68,[0,.7,0]).box(1,.9,.35,0xffffff,.6,.45,-2.35); for(let i=0;i<6;i++) k.box(.1,.26,.2,[0xE4572E,0x3E78B4,0xF2D21B,0x5E8F55][i%4],.25+i*.13,1.03,-2.35); if(up==='stolicka') chair(-.1,-.6,.35,0xffffff); }
    else { k.box(.5,.5,.42,0x8A6239,.05,.25,-2.2).cyl(.02,.02,.25,0x3E4852,.05,.62,-2.2).cyl(.09,.15,.2,0xFFE9B8,.05,.83,-2.2,null,16).box(1.2,1.9,.55,0x9C7650,1.1,.95,-2.28); if(up==='stolicka') chair(-.1,-.6,.35); }
  } else if(env==='chodba'){
    k.box(6.2,.12,5.2,0xB9BEC3,0,-.06,0).box(6.2,2.75,.12,0xE6E1D3,0,1.375,-2.6).box(.12,2.75,5.2,0xE6E1D3,-3.06,1.375,0).box(6.2,1.1,.03,0x9DB8A6,0,.55,-2.53).box(.03,1.1,5.2,0x9DB8A6,-2.99,.55,0);
    for(const x of [-1.9,.2]) k.box(.95,2.05,.08,0x8A6239,x,1.02,-2.51).ball(.04,0xD9B24A,x+.36,1,-2.45).box(.2,.1,.02,0xF2D21B,x,1.55,-2.46);
    for(let i=0;i<7;i++) k.box(1.4,.17,.3,0xA4AAB0,2.2,.085+i*.17,-.3-i*.3); k.cyl(.02,.02,2.6,0x59646F,1.5,1.5,-1.2,[Math.PI/2+.52,0,0],8);
    k.box(.7,.02,.45,0x8D4A3A,-1.9,.012,-2.15);
  } else if(env==='balkon'){
    k.box(6.2,.14,2.6,0xC9CED3,0,-.07,.2).box(6.2,2.8,.14,0xE8D8BC,0,1.4,-1.15).box(1.7,2.1,.05,0xffffff,-1,1.05,-1.06).box(1.5,1.9,.055,0x9CC3DD,-1,1.05,-1.055); for(let i=0;i<20;i++) k.box(.03,.95,.03,0x59646F,-3+i*.315,.48,1.35); k.box(6.2,.06,.08,0x3E4852,0,.98,1.35); plant(2.4,-.6);
    spot.z=.75;
  } else if(env==='ulica'||env==='zastavka'||env==='park'||env==='tribuna'){
    if(env==='park'){ k.cyl(3.6,3.6,.12,0x9DBE83,0,-.06,0,null,48).box(7,.02,1.3,0xD9CBB0,0,.012,.9); bench(-.5,-1.25,.05); tree(-2.5,-1.3,1.2); tree(2.4,-1.7,1.35); tree(1.2,-2.6,1); lamp(1.9,-.3); for(let i=0;i<14;i++) k.ball(.06,[0xE4572E,0xF2D21B,0xffffff][i%3],-2.6+i*.38,.06,-2.1+Math.sin(i*2)*.3,null,6);
      if(variant==='pes'){ const c=0x7A5B40; k.add(new THREE.CapsuleGeometry(.15,.45,4,10),c,{p:[.4,.45,.6],r:[Math.PI/2,0,.5]}).ball(.14,c,.62,.62,.9).box(.09,.08,.16,c,.68,.58,1.02,[0,.5,0]); for(const [a,b] of [[.2,.4],[.35,.32],[.45,.86],[.6,.78]]) k.cyl(.03,.03,.4,c,a,.2,b,null,6); } }
    else if(env==='tribuna'){ k.box(6.4,.12,5.4,0xAEB6BD,0,-.06,0); for(let i=0;i<4;i++){ k.box(6.4,.4,.95,0xBFC6CC,0,.2+i*.4,-1.35-i*.95); for(let j=0;j<9;j++) k.box(.44,.08,.4,0x1D5FC2,-2.7+j*.67,.82+i*.4-.0,-1.3-i*.95).box(.44,.42,.06,0x2D6FD2,-2.7+j*.67,1.05+i*.4,-1.5-i*.95); }
      for(let j=0;j<5;j++) peep(k,-2.4+j*1.25,-2.25-(j%2)*.95,j%2 ? 'wave' : 'stoji',[0xC8102E,0xF2D21B,0x3E78B4,0xffffff,0x5E8F55][j],0,2); }
    else {
      k.box(7,.12,3.3,0xC7CDD3,0,-.06,-.55).box(7,.08,2.1,0x5F6871,0,-.1,2.05).box(7,.14,.14,0xE2E6EA,0,-.03,1.05); for(let i=0;i<5;i++) k.box(.7,.005,.08,0xffffff,-3+i*1.5,-.057,2.1);
      k.box(3.2,3,.5,0xE8CDB8,-1.75,1.5,-2.35).box(3.3,3.3,.5,0xD9DEE2,1.6,1.65,-2.4); for(let i=0;i<3;i++) k.box(.6,.85,.03,0x7F9DB5,-2.8+i*1.02,2.15,-2.09).box(.66,.05,.08,0xffffff,-2.8+i*1.02,1.7,-2.07); for(let i=0;i<3;i++) k.box(.6,.85,.03,0x7F9DB5,.6+i*1.02,2.35,-2.14);
      k.box(1.5,1.3,.04,0x9CC3DD,-2.2,.8,-2.09).box(.8,1.9,.04,0x5B4030,-.75,.95,-2.09);
      if(env==='zastavka'){ k.box(2.2,.06,1,0x3E4852,-1,2.25,-1.1); for(const x of [-2,0]) k.box(.06,2.25,.06,0x3E4852,x,1.12,-1.5); k.box(2,1.5,.03,0xBFE0F5,-1,1.3,-1.52); bench(-.95,-1.25,0); k.cyl(.03,.03,2.3,0x59646F,.6,1.15,-.3,null,8).cyl(.24,.24,.04,0xF2D21B,.6,2.3,-.3,[Math.PI/2,0,0],20); k.box(.9,.4,.05,0x15803D,1.9,2.6,-2.1).box(.1,.3,.06,0xffffff,1.6,2.6,-2.09).box(.3,.1,.06,0xffffff,1.6,2.6,-2.09); }
      else { k.box(1.6,.32,.06,0x8D2F3C,-2.2,1.62,-2.05); if(up==='lavicka') bench(-.5,-1.25,.05); }
      lamp(2.5,.55); tree(-3,.3,.85); }
  } else if(env==='cesta'){
    k.box(8,.1,6,0x9DBE83,0,-.07,0).box(8,.06,3.2,0x646E78,0,-.03,.35); for(let i=0;i<6;i++) k.box(.8,.004,.09,0xffffff,-3.6+i*1.45,.003,.4); for(const z of [-1.2,1.9]) k.box(8,.004,.07,0xffffff,0,.003,z);
    for(let i=0;i<7;i++) k.box(.06,.55,.06,0x8C97A3,-3.6+i*1.2,.27,-1.65); k.box(8,.2,.04,0xC9D1D9,0,.5,-1.61); pine(-2.8,-2.5,1); pine(2.6,-2.6,1.2); pine(.4,-2.9,.9); pine(-1.2,-2.8,1.15);
    const carAt=(x,z,r,c,crash,s=4.1)=>{ const t=new Kit(), P=V_PROF.car; t.prof(P.pts,P.w,c,.014).prof(P.glass,P.w+.008,0x22384E); for(const a of [-1,1]) for(const b of P.wz) t.cyl(.085,.085,.07,0x16191D,a*.18,.085,b,[0,0,Math.PI/2],16).cyl(.045,.045,.074,0xAEB8C2,a*.18,.085,b,[0,0,Math.PI/2],10); for(const a of [-1,1]) t.box(.07,.04,.02,0xFFF6D8,a*.14,.18,.515).box(.05,.06,.02,0xD11F1F,a*.16,.21,-.525); if(crash) t.box(.36,.04,.2,0x3E4852,.02,.27,.4,[-.5,.1,.12]).box(.4,.1,.05,0x59646F,.03,.13,.53,[0,.2,.1]); put(t,x,z,r,.0,s); };
    if(variant==='strom'){ k.cyl(.22,.3,5,0x7A5B40,.2,.35,.4,[0,.5,Math.PI/2-.04],12); for(let i=0;i<6;i++) k.ball(.55,i%2 ? 0x4F7B4A : 0x5E8F55,-1.4+(i%3)*.5-1,.7+(i%2)*.4,1+(i%3)*.5); }
    else if(variant==='moto'){ const t=new Kit(); for(const z of [-.65,.65]) t.add(new THREE.TorusGeometry(.28,.07,10,22),0x16191D,{p:[0,.32,z],r:[0,Math.PI/2,0]}); t.add(new THREE.CapsuleGeometry(.14,.5,4,10),0xC8102E,{p:[0,.62,.05],r:[Math.PI/2,0,0]}).box(.2,.1,.5,0x23282E,0,.72,-.4).cyl(.02,.02,.65,0x8C97A3,0,.92,.42,[0,0,Math.PI/2]).box(.24,.3,.4,0x59646F,0,.38,0); const o=t.c.length; k.add(t.geo(),0xffffff,{p:[1.6,.3,-.9],r:[0,.8,1.35]}); k.c.splice(k.c.length-o,o,...t.c); k.ball(.15,0xF6F8FA,.75,.14,.75,[1,1,1.1]); }
    else if(variant==='bus'){ k.box(2.3,2.3,4.6,0xE8ECEF,-2.7,1.5,-.6,[0,.35,0]).box(2.34,.8,4.4,0x2B3E50,-2.7,1.95,-.6,[0,.35,0]).box(2.36,.2,4.62,0xC8102E,-2.7,.95,-.6,[0,.35,0]); carAt(2.75,-1.0,-1.5,0x2D66A8,1); }
    else if(up==='auto'){ k.cyl(.24,.3,3,0x7A5B40,-1.15,1.5,-2.35,null,12).ball(1,0x5E8F55,-1.15,3,-2.35); const t=new Kit(); t.box(1.75,.5,1.5,0xB1402F,0,.55,0).box(1.7,.45,1,0xB1402F,0,.5,1.1,[.12,0,.05]).box(1.7,.5,1,0xB1402F,0,.55,-1.2).box(1.5,.06,1.3,0xB1402F,0,1.5,-.15); for(const a of [-.75,.75]) for(const b of [-.75,.45]) t.box(.07,.75,.07,0xB1402F,a,1.15,b); for(const a of [-1,1]) for(const b of [-1.15,1.1]) t.cyl(.34,.34,.2,0x16191D,a*.8,.34,b,[0,0,Math.PI/2],18); put(t,-1.15,-.55,.9+Math.PI,0,1); }
    else { carAt(2.7,-.95,-1.35,0xB1402F,1); if(pose!=='lezi') carAt(-2.35,.95,1.75,0x2D66A8,0); }
    k.add(new THREE.ConeGeometry(.32,.5,3),0xE4572E,{p:[2.9,.25,1.3],r:[0,.5,0],s:[1,1,.2]}); if(up==='stolicka') chair(-.55,-.75,.35,0x59646F);
  } else if(env==='voda'){
    k.box(8,.1,6,0x7FB9DD,0,-.12,0).box(8,.14,3.1,0xE3D3A4,0,-.07,1.4); for(let i=0;i<9;i++) k.box(1.5,.08,.24,i%2 ? 0xA87B4C : 0x9A7450,-2,.1,.4-i*.3); for(const z of [.2,-1.9]) for(const x of [-2.7,-1.3]) k.cyl(.06,.06,.9,0x7A5B40,x,.2,z,null,8); k.add(new THREE.TorusGeometry(.27,.08,10,22),0xE4572E,{p:[-1.3,.55,.27]}); k.box(1.1,.03,.6,0xC0674A,1.9,.02,1.3,[0,.4,0]); pine(-3.4,1.8,.9); tree(3.2,1.6,1.1); k.add(new THREE.ConeGeometry(2.2,1.6,7),0x8FAF93,{p:[1.5,.3,-6]}).add(new THREE.ConeGeometry(2.8,2.1,7),0x9DB9A0,{p:[-2.5,.3,-7]});
    spot.z=.75;
  } else if(env==='hory'){
    k.cyl(3.7,3.9,.4,0xA9B48F,0,-.2,0,null,9).box(1.1,.03,7,0xCFC3A6,.9,.01,0,[0,.5,0]); const R=(x,z,s,c=0x9AA3A9)=>k.add(new THREE.DodecahedronGeometry(s,0),c,{p:[x,s*.55,z],r:[x,z,0],s:[1.2,1,1]}); R(-2.3,-1.4,1); R(-1.2,-2.2,.7,0x89939A); R(2.6,.8,.35); R(-2.6,.9,.3,0x89939A); pine(2.2,-1.8,1.25); pine(2.9,-.7,.95); pine(-3,-.2,.9);
    for(const [x,z,s] of [[-3,-7,3.6],[1.5,-8,4.4],[5,-7,3.2]]) k.add(new THREE.ConeGeometry(s*.8,s,6),0x93A3AE,{p:[x,s*.3,z]}).add(new THREE.ConeGeometry(s*.27,s*.33,6),0xF6F8FA,{p:[x,s*.64,z]});
    k.cyl(.04,.04,1.7,0x7A5B40,1.7,.85,-.9,null,8).box(.6,.2,.03,0xF2D21B,1.9,1.5,-.9).box(.28,.42,.24,0xE4572E,-1.05,.21,.75,[0,.4,0]); if(up==='stolicka') R(-.55,-.85,.46);
  } else if(env==='stavba'){
    k.box(6.6,.12,5.4,0xCDBE9F,0,-.06,0).box(6,3.4,.25,0xB9724F,0,1.7,-2.5); for(let i=0;i<7;i++) k.box(6,.015,.26,0xD9CBB0,0,.45+i*.45,-2.5); for(const x of [-2.6,-.9,.8,2.5]) for(const z of [-2.1,-1.3]) k.cyl(.035,.035,3.5,0x8C97A3,x,1.75,z,null,8); for(const y of [1.1,2.2,3.3]) k.box(5.4,.06,.75,0xC49A5A,0,y,-1.7); k.cyl(.03,.03,2.2,0x8C97A3,-1.7,1.65,-1.28,[0,0,.95],6); for(let i=0;i<3;i++) k.box(.5,.13,.26,0xB9724F,1.9,.07+i*.13,.9+(i%2)*.05); k.add(new THREE.ConeGeometry(.6,.45,14),0xBFB08C,{p:[-2.2,.22,.8]}); k.ball(.15,0xF2D21B,.75,.1,.85,[1,.75,1.15]);
  } else {   // dvor pri dome
    k.cyl(3.7,3.7,.12,0x9DBE83,0,-.06,0,null,48).box(3.4,2.4,1.2,0xF1EADB,-1.6,1.2,-2.6).box(.95,2,.05,0x8A6239,-.6,1,-1.98).box(.9,.9,.05,0x9CC3DD,-2.3,1.45,-1.98); const t=new Kit(); t.prof([[-.9,0],[.9,0],[0,1.1]],3.8,0xB4553A); put(t,-1.6,-2.6,0,2.4); for(let i=0;i<8;i++) k.box(.09,.85,.05,0xffffff,.75+i*.32,.42,-2.3); k.box(2.6,.07,.04,0xffffff,1.85,.62,-2.3); tree(2.7,-1.2,1.15); for(let i=0;i<5;i++) k.cyl(.12,.12,.7,0xA87B4C,1.35+(i%3)*.25,.12+(i>2 ? .21 : 0),.95+0*i,[Math.PI/2,0,0],12); if(up==='stolicka') chair(-.55,-.75,.35,0xffffff);
  }
  if(up && SEAT[up]){ const s=SEAT[up]; spot.x=s[0]; spot.z=s[1]; spot.r=s[2]; spot.y=s[3]; if(up==='postel'){ spot.z=env==='detska' ? -1.3 : -1.35; spot.x=env==='detska' ? -1.2 : -.95; if(pose==='porod') spot.z=-1.25; } }
  if(pose==='stoji'||pose==='zuri'){ spot.x=-.7; spot.z=env==='balkon' ? .75 : -.5; spot.r=.3; }
  if(pose==='dusi'){ spot.x=-.35; spot.z=.15; spot.r=.35; }
  if(pose==='sedi_zem'){ spot.x=-.5; spot.z=-.25; spot.r=.35; }
  return {geo:k.geo(), spot, indoor:/byt|kuchyna|kupelna|spalna|detska|chodba/.test(env)};
}
/* ---------- scéna ---------- */
const Scena={
  ok:false, on:false, spec:null, ppl:{}, st:{},
  init(canvas){
    if(this.r || !window.THREE) return this.ok; this.cv=canvas;
    try{ this.r=new THREE.WebGLRenderer({canvas, antialias:true, alpha:false}); }catch(e){ return false; }
    const r=this.r; r.setPixelRatio(Math.min(window.innerWidth<700 ? 1.5 : 1.75, window.devicePixelRatio||1)); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap;
    const s=this.s=new THREE.Scene(); this.cam=new THREE.PerspectiveCamera(32,1,.1,60); s.background=new THREE.Color(0x202B38); s.fog=new THREE.Fog(0x202B38,11,24); this.bgA=new THREE.Color(0x202B38); this.bgB=new THREE.Color(0xD5E0EA); this.lum=0;
    this.hemi=new THREE.HemisphereLight(0xF4F8FF,0xB9A88F,.62); s.add(this.hemi);
    const d=this.sun=new THREE.DirectionalLight(0xFFF1DC,.78); d.position.set(4.5,7,5); d.castShadow=true; d.shadow.mapSize.set(1024,1024); Object.assign(d.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-3.5,near:1,far:20}); d.shadow.bias=-.0006; d.shadow.normalBias=.02; s.add(d);
    const kl=this.key1=new THREE.SpotLight(0xE4EEFF,1,9,.42,.8); kl.position.set(2.2,3.4,3.4); s.add(kl); s.add(kl.target);   // kým nevieme adresu, svieti len na volajúceho
    this.blue=new THREE.PointLight(0x2C5BFF,0,9); this.blue.position.set(2.5,2.2,1.5); s.add(this.blue);
    const fl=new THREE.Mesh(new THREE.CircleGeometry(14,48), new THREE.MeshLambertMaterial({color:0xC3CED8})); fl.rotation.x=-Math.PI/2; fl.position.y=-.125; fl.receiveShadow=true; s.add(fl);
    this.world=new THREE.Group(); s.add(this.world); this.envMat=new THREE.MeshLambertMaterial({vertexColors:true});
    this.look=new THREE.Vector3(0,.8,0); this.eye=new THREE.Vector3(5,3,7); this.shot='vsetko'; this.drag=0; this.v=new THREE.Vector3();
    let dn=null; canvas.addEventListener('pointerdown',e=>{ dn=[e.clientX,this.drag]; }); window.addEventListener('pointermove',e=>{ if(dn) this.drag=Math.max(-.9,Math.min(.9,dn[1]-(e.clientX-dn[0])/260)); }); window.addEventListener('pointerup',()=>{ dn=null; });
    this.ok=true; return true;
  },
  clear(){ this.calm=0; this.ob=0; for(const c of [...this.world.children]){ this.world.remove(c); c.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); } this.ppl={}; this.env=null; this.blood=null; this.aed=null; this.props=[]; },
  /* spec: {env, variant, pose, sex, age, self, cSex, cAge, h3, seed, fat, belly} */
  mount(key, spec){
    if(!this.ok || this.key===key) return; this.key=key; this.clear(); this.spec=spec; this.lum=0; this.cprT=null; this.crewT=0; this.st={}; this.drag=0; this.taps=[]; this.hold=0; this.behind=null; this.ph=null; this.blanket=null; this.padOn=0; this.zap=0; this.rate=0; this.lastTap=0; this.wasCpr=false; this.car=null; clearInterval(this.bt);
    const E=envBuild(spec.env, spec.variant, spec.pose); this.spot=E.spot; this.indoor=E.indoor;
    this.env=new THREE.Mesh(E.geo,this.envMat); this.env.castShadow=true; this.env.receiveShadow=true; this.world.add(this.env);
    const seed=spec.seed||7, pal=[0x3E78B4,0xC0674A,0x5E8F55,0x8E7FA8,0xD9A441,0x4A6C7C,0xB0506A];
    const mk=o=>{ const p=new Osoba(o); this.world.add(p.g); return p; };
    const patient={sex:spec.sex, age:spec.age, seed, top:pal[seed%7], pants:[0x33475B,0x59513F,0x4B5563][seed%3], fat:spec.fat, belly:spec.belly, shortSleeve:seed%2===0};
    if(spec.self){ this.ppl.c=mk({...patient, phone:true}); this.ppl.p=this.ppl.c; this.ppl.c.place(this.spot.x+.25,this.spot.z+.3,.35); this.ppl.c.pose('telefon',true); }
    else {
      this.ppl.c=mk({sex:spec.cSex, age:spec.cAge, seed:seed+3, top:pal[(seed+3)%7], pants:[0x4B5563,0x33475B,0x6B5B4B][(seed+1)%3], phone:true}); this.ppl.c.pose('telefon',true).place(1.15,.55,-.35); if(/^lavicka$|^postel$|^porod$/.test(spec.pose||'')) this.ppl.c.place(.75,.25,-.75);
      if(spec.pose){ this.ppl.p=mk(patient); this.ppl.p.pose(spec.pose,true); this.ppl.p.place(this.spot.x,this.spot.z,this.spot.r,this.spot.y); this.ppl.p.tint('?'); this.ppl.p.skin.color.copy(this.ppl.p.skinT); this.ppl.p.g.visible=false; this.ppl.p.breath='none'; this.ppl.p.emo='strach'; if(/lezi|postel|gauc|lavicka|krce|sedi_spi|dojca/.test(spec.pose)) this.ppl.p.closed=true; }
    }
  },
  /* čo už operátor vie: where, what, ved, dych, obeh, krv, uraz (texty odpovedí), emo, talk, h3 */
  know(k){
    const st=this.st, S=this.spec, P=this.ppl.p, C=this.ppl.c; if(!S || !C) return;
    if(k.where && !st.where) st.where=1;
    if(k.what && !st.what){ st.what=1; if(S.self){ const sit=POSES[S.pose]||{}; C.pose(S.pose && !/stoji|postel|porod/.test(S.pose) && sit.up ? S.pose : 'telefon'); if(sit.up && S.pose!=='postel'){ C.place(this.spot.x,this.spot.z,this.spot.r,this.spot.y); C.tpHold=1; } st.seat=1; } else if(P){ P.g.visible=true; st.seat=1; } }
    if(!P) return;
    const T=t=>(t||'').toLowerCase();
    if(k.ved && st.ved!==k.ved){ st.ved=k.ved; const t=T(k.ved); if(!S.self) P.closed=/nereag|neodpov|nedá sa|asi spí|neotvor/.test(t); if(/kričí|nadáva|zúri/.test(t)) P.emo='hnev'; if(/zmäten|spav|zaspáva/.test(t)) P.emo='zmatok'; }
    if(k.dych && st.dych!==k.dych){ st.dych=k.dych; const t=T(k.dych); P.breath = S.arrest ? (/nedých/.test(t) && !/lap|chrč|chrap/.test(t) ? 'none' : 'gasp') : /nedých/.test(t) ? 'none' : /nevie dýchať/.test(t) ? 'none' : /ťažk|píska|piští|lapá|zadých/.test(t) ? 'hard' : /rýchl/.test(t) ? 'fast' : /pomaly/.test(t) ? 'slow' : /neviem/.test(t) ? 'none' : 'normal'; }
    if(k.obeh && st.obeh!==k.obeh){ st.obeh=k.obeh; const t=T(k.obeh); P.tint(/modr|fialov/.test(t) ? 'modry' : /siv/.test(t) ? 'sivy' : /(^|[^n])(bled|biel)/.test(t) && !/nie som bled/.test(t) ? 'bledy' : /červen|ružov|horúc/.test(t) ? 'cerveny' : 'ok'); }
    if(k.krv && st.krv!==k.krv){ st.krv=k.krv; const t=T(k.krv+' '+(k.uraz||'')); if(!/^(nie|nevid|neviem|už nekr)/.test(T(k.krv))) this.bleed(/strieka|kaluž|silno|celé tričko|celú posteľ|pol litra|plný uterák/.test(t) ? 1 : .4, /hlav|obočie|nos|úst/.test(t) ? 'head' : /noh|steh|kolen/.test(t) ? 'leg' : 'chest'); }
    if(k.emo) C.emo=k.emo;
  },
  bleed(size, part){
    const P=this.ppl.p; if(!P || this.blood) return; this.world.updateMatrixWorld(true); const v=P.world(part,new THREE.Vector3());
    const m=new THREE.Mesh(new THREE.CircleGeometry(.42,26), new THREE.MeshStandardMaterial({color:0x8E1220, roughness:.25, transparent:true, opacity:.9})); m.rotation.x=-Math.PI/2; m.position.set(v.x+.1,(this.spot.y>.2 && part!=='leg' ? this.spot.y+.06 : .008),v.z+.08); m.scale.setScalar(.01); m.userData.to=size; m.renderOrder=2; this.world.add(m); this.blood=m;
    const w=new THREE.Mesh(new THREE.SphereGeometry(.06,12,10), new THREE.MeshStandardMaterial({color:0x8E1220, roughness:.3})); w.scale.set(1,.5,1.1); const J={head:P.head,chest:P.chest,leg:P.leg.R}[part]; w.position.set(part==='leg' ? 0 : .04, part==='head' ? .2 : part==='leg' ? -.2 : .12, part==='head' ? .06 : .1); J.add(w); this.wound=w;
  },
  /* pokyny a priebeh: pohyb postáv */
  act(what, o={}){
    const P=this.ppl.p, C=this.ppl.c, sp=this.spot; if(!C) return; const by=()=>{ const x=P ? P.g.position.x : 0, z=P ? P.g.position.z : 0; return [x,z]; };
    const beside=(pose,dx=.1,dz=.62)=>{ if(/lezi|krce/.test(P.pn) && P.g.position.y<.3) return this.kneelAt(pose); const [x,z]=by(); this.move(C,x+dx+.2,z+dz,Math.PI,pose); };
    if(what==='zem' && P){ P.pose('lezi'); P.closed=true; this.move(P,-.15,.1,-1.57,'lezi',0); this.move(C,-.05,.85,Math.PI,'telefon_klak'); this.shot='pacient'; }
    else if(what==='klak' && P && P.pn==='porod'){ const r=P.g.rotation.y; this.act('repro'); this.move(C,P.g.position.x+Math.sin(r)*1.42+Math.cos(r)*.3,P.g.position.z+Math.cos(r)*1.42-Math.sin(r)*.3,r+Math.PI+.15,'drzi'); }   // pri pôrode stojí v nohách postele
    else if(what==='klak' && P) beside('telefon_klak');
    else if(what==='repro' && C.phone && !this.ph){ C.phone.visible=false; const m=new THREE.Mesh(new THREE.BoxGeometry(.085,.015,.17), new THREE.MeshStandardMaterial({color:0x14181D, roughness:.3})); m.position.set(.75,.012,.75); this.world.add(m); this.ph=m; const sc=new THREE.Mesh(new THREE.PlaneGeometry(.075,.155), new THREE.MeshBasicMaterial({color:0x7FD6A0})); sc.rotation.x=-Math.PI/2; sc.position.y=.009; m.add(sc); if(C.pn==='telefon_klak') C.pose('klak'); }
    else if(what==='ruky' && P){ this.act('repro'); this.kneelAt('kpr'); this.shot='kpr'; }
    else if(what==='kpr' && P){ if(!this.cprT){ this.act('ruky'); this.cprT=performance.now(); } }
    else if(what==='kpr_stop'){ this.cprT=null; C.press=null; if(P) P.sink=0; }
    else if(what==='bok' && P){ this.move(P,P.g.position.x,P.g.position.z,-1.57,'lezi_bok',sp.y>.3 && P.g.position.y>.3 ? sp.y : 0); beside('telefon_klak'); }
    else if(what==='pomocnik' && !this.ppl.h){ const h=new Osoba({sex:o.sex||'z', age:o.age||32, seed:o.seed||12, top:0xD9A441, pants:0x33475B}); this.world.add(h.g); h.place(1.9,-.3,-.9); h.pose('stoji',true); h.emo='strach'; this.ppl.h=h; }
    else if(what==='po_aed'){ this.act('pomocnik',o); this.move(this.ppl.h,5.5,2.2,1.2,'bezi',0,2.6,()=>{ this.ppl.h.g.visible=false; }); }
    else if(what==='aed_tu'){ this.act('pomocnik',o); const h=this.ppl.h; h.g.visible=true; h.place(5,2,-1.8); this.move(h,1.25,.2,-1.75,'bezi',0,2.6,()=>{ h.pose('klak'); }); this.mkAed(); }
    else if(what==='aed_on') this.pads(true);
    else if(what==='dvere'){ if(this.ppl.h) this.move(this.ppl.h,2.3,-1.6,Math.PI,'mava'); }
    else if(what==='deka' && P && !this.blanket){ const m=new THREE.Mesh(new THREE.SphereGeometry(.5,22,12), new THREE.MeshStandardMaterial({color:0x7296AE, roughness:.95})); m.scale.set(.62,.34,1.25); m.position.set(P.g.position.x,P.g.position.y+.1,P.g.position.z); m.rotation.y=P.g.rotation.y+(/lezi|krce/.test(P.pn) ? 0 : 0); if(/sedi|hrud|brucho/.test(P.pn)){ m.scale.set(.55,.3,.6); m.position.y=P.g.position.y+.2; m.position.z+=.25; } else { m.position.x+=Math.sin(P.g.rotation.y)*.45; m.position.z+=Math.cos(P.g.rotation.y)*.45; } if(P.pn==='lezi_bok') m.scale.set(.7,.44,1.2); this.world.add(m); this.blanket=m; }
    else if(what==='tlak' && P) beside('klak',.35,.42);
    else if(what==='sadni' && P && /stoji|dusi|lezi/.test(P.pn)){ P.closed=false; this.move(P,P.g.position.x,P.g.position.z,.35,'sedi_zem',0); }
    else if(what==='udery' && P){ if(P.pn!=='predklon') P.pose('predklon'); this.stand(); this.beat(['udiera','drzi'],10); setTimeout(()=>{ if(this.ppl.p===P && P.pn==='predklon') P.pose('dusi'); },3900); }
    else if(what==='stlacbrucho' && P){ if(P.pn==='predklon') P.pose('dusi'); this.stand(); this.beat(['drzi2','drzi'],10); }
    else if(what==='padne' && P){ this.know({what:1}); P.breath='none'; P.tint('modry'); this.act('zem'); this.shot='vsetko'; }
    else if(what==='ozil' && P){ this.calm=1; this.act('kpr_stop'); P.tint('ok'); P.breath='fast'; P.closed=false; P.emo='plac'; if(/lezi/.test(P.pn)) this.act('sadni'); else P.pose('stoji'); C.emo='ulava'; if(C.pn==='kpr') C.pose('klak'); }
    else if(what==='lahni' && P){ if(this.st.ved==='nereaguje') P.closed=true; if(P.pn==='lezi') return; this.move(P,P.g.position.x,P.g.position.z,-1.57,'lezi',0); setTimeout(()=>{ if(this.ppl.p===P) this.kneelAt(/klak/.test(C.pn) ? C.pn : 'klak'); },700); }
    else if(what==='narodilo' && P && !this.ppl.b){ const b=new Osoba({sex:'z',age:0,seed:5,top:0xF3E3D6,pants:0xF3E3D6}); this.world.updateMatrixWorld(true); const v=P.world('hips',new THREE.Vector3()), r=P.g.rotation.y; this.world.add(b.g); b.pose('dojca',true); b.place(v.x+Math.sin(r)*.62,v.z+Math.cos(r)*.62,r+Math.PI,this.spot.y); b.tint('sivy'); b.breath='none'; b.closed=true; this.ppl.b=b; const w=new THREE.Mesh(new THREE.SphereGeometry(.5,20,12), new THREE.MeshStandardMaterial({color:0xF7F3EA, roughness:.95})); w.scale.set(.62,.46,1.02); w.position.set(0,.2,.12); w.castShadow=true; b.g.add(w); }   // novorodenec v uteráku
    else if(what==='place' && this.ppl.b){ const b=this.ppl.b; b.tint('cerveny'); b.breath='fast'; b.closed=false; b.emo='plac'; b.talk=4; }
    else if(what==='babo' && P && this.ppl.b){ this.world.updateMatrixWorld(true); const b=this.ppl.b, v=P.world('chest',new THREE.Vector3()), r=P.g.rotation.y; b.mv={x:v.x+Math.sin(r)*.12,z:v.z+Math.cos(r)*.12,y:v.y+.1,r:r+Math.PI,slide:1,pose:'dojca'}; b.place(b.g.position.x,b.g.position.z,b.g.rotation.y,b.g.position.y); P.emo='ulava'; }
    else if(what==='posadka') this.crew(o.kind||'RLP');
  },
  /* postaví sa tesne za pacienta (údery medzi lopatky, stláčanie brucha) */
  stand(){ const P=this.ppl.p, C=this.ppl.c, r=P.g.rotation.y; this.act('repro'); if(this.behind===P) return; this.behind=P; this.move(C,P.g.position.x-Math.sin(r)*.46+.16,P.g.position.z-Math.cos(r)*.46,r+.1,'drzi'); },
  beat(poses, n){ const C=this.ppl.c, k=this.key; let i=0; clearInterval(this.bt); this.bt=setInterval(()=>{ if(this.key!==k || i>=n || this.ppl.c!==C || /lezi/.test(this.ppl.p.pn)){ clearInterval(this.bt); return; } if(!(C.mv && !C.mv.slide)) { C.pose(poses[i%2]); i++; } },370); },
  /* kľakne si vedľa hrudníka; bod hrudníka sa ráta z cieľovej polohy ležiaceho */
  kneelAt(pose, who, near){ const P=this.ppl.p, C=who||this.ppl.c, m=P.mv||{x:P.g.position.x,z:P.g.position.z,r:P.g.rotation.y}; const L=.42*P.k, cx=m.x-Math.sin(m.r)*L, cz=m.z-Math.cos(m.r)*L; const nx=Math.cos(m.r), nz=-Math.sin(m.r), sg=(nz>=0 ? 1 : -1)*(near ? 1 : -1); const D=pose==='kpr' ? .5 : .55; this.move(C,cx+nx*sg*D,cz+nz*sg*D,Math.atan2(-nx*sg,-nz*sg),pose); },
  mkAed(){ if(this.aed) return; const k=new Kit(); k.box(.34,.12,.28,0xF2A71B,0,.06,0).box(.3,.02,.24,0x23282E,0,.125,0).box(.1,.012,.08,0xffffff,-.06,.137,0).ball(.02,0x35C46A,.08,.14,.04).box(.12,.03,.03,0x23282E,0,.14,-.16); const m=k.mesh(new THREE.MeshLambertMaterial({vertexColors:true})); m.position.set(.35,0,.62); m.rotation.y=.4; m.visible=false; this.world.add(m); this.aed=m; setTimeout(()=>{ m.visible=true; },1100); },
  pads(){ const P=this.ppl.p; if(!P || this.padOn) return; this.mkAed(); this.aed.visible=true; this.padOn=1; for(const [x,y] of [[-.09,.34],[.13,.14]]){ const m=new THREE.Mesh(new THREE.BoxGeometry(.09,.12,.012), new THREE.MeshStandardMaterial({color:0xffffff})); m.position.set(x,y,.125); P.chest.add(m); } this.zap=performance.now()+1800; },
  move(p,x,z,r,pose,y=0,v=1.7,done){ const run=pose==='bezi'; p.mv={x,z,y,r,v,done,pose,run}; const d=Math.hypot(p.g.position.x-x,p.g.position.z-z); if(d>.5 && !/lezi|krce|gauc|postel/.test(p.pn)) p.pose('bezi'); else { p.pose(pose); p.mv.slide=1; } },
  crew(kind){ if(this.crewT) return; this.crewT=performance.now(); this.act('kpr_stop'); const C=this.ppl.c, P=this.ppl.p; const px=P ? P.g.position.x : 0, pz=P ? P.g.position.z : 0;
    [[.35,.5,Math.PI,'klak',4.6],[.1,-.5,0,P && this.wasCpr ? 'kpr' : 'klak',5.4]].forEach(([dx,dz,r,ps,sx],i)=>{ const h=new Osoba({sex:i ? 'm' : 'z', age:34+i*6, seed:21+i*2, top:0xC8102E, pants:0xA40E24, vest:0xF2D21B}); this.world.add(h.g); h.emo='pokoj'; h.place(sx,1.6+i*.5,-1.2); this.ppl['z'+i]=h; this.move(h,px+dx,pz+dz,r,'bezi',0,2.4,()=>{ if(P && /lezi|krce/.test(P.pn) && P.g.position.y<.3) this.kneelAt(ps,h,!i); else h.pose(ps); }); });
    if(C!==P) this.move(C,1.75,-.2,-.9,'stoji'); C.emo='ulava'; this.shot='vsetko'; const k=new Kit(); k.box(.5,.32,.26,0xC8102E,0,.16,0).box(.52,.05,.28,0xF2D21B,0,.2,0); const b=k.mesh(new THREE.MeshLambertMaterial({vertexColors:true})); b.position.set(px+.85,0,pz-.2); b.visible=false; this.world.add(b); setTimeout(()=>{ b.visible=true; },1900); 
    if(!this.indoor){ const v=modelVehicle(kind); v.g.scale.setScalar(4.6); v.g.position.set(9,0,-3.4); v.g.rotation.y=-Math.PI/2; this.world.add(v.g); this.car={v,x:3.6}; } },
  resize(){ const w=this.cv.clientWidth, h=this.cv.clientHeight; if(!w || !h) return false; if(w!==this.w || h!==this.h){ this.w=w; this.h=h; this.r.setSize(w,h,false); this.cam.aspect=w/h; this.cam.updateProjectionMatrix(); } return true; },
  /* ťuknutie do tempa: telo klesne pri každom stlačení */
  tap(){ const n=performance.now(); this.taps.push(n); if(this.taps.length>12) this.taps.shift(); this.lastTap=n; const a=this.taps.slice(-7); if(a.length>=4){ const iv=(a[a.length-1]-a[0])/(a.length-1); if(iv<1600) this.rate=60000/iv; } },
  frame(now){
    if(!this.ok || !this.spec || !this.resize()) return; const dt=Math.min(.05,(now-(this.t0||now))/1000), t=now/1000; this.t0=now; const st=this.st, P=this.ppl.p, C=this.ppl.c;
    { this.lum=Math.min(1,this.lum+(st.where||st.seat ? dt*.9 : 0)); const l=this.lum*this.lum*(3-2*this.lum); this.sun.intensity=.05+.73*l; this.hemi.intensity=.24+.38*l; this.key1.intensity=3.4*(1-l); this.s.background.lerpColors(this.bgA,this.bgB,l); this.s.fog.color.copy(this.s.background); C.world('head',this.v); this.key1.target.position.set(this.v.x,this.v.y-.35,this.v.z); this.key1.position.set(this.v.x+1.6,3.3,this.v.z+2.8); }
    /* volajúci sa obzerá na pacienta; keď hovorí do telefónu, pozrie sa späť */
    if(P && P!==C && P.g.visible && /^telefon|stoji/.test(C.pn) && !C.mv){ const a=wrapA(Math.atan2(P.g.position.x-C.g.position.x,P.g.position.z-C.g.position.z)-C.g.rotation.y), on=C.talk>0 ? Math.sin(t*.9)>.35 : Math.sin(t*.6)>-.5; C.lyT=on ? Math.max(-1.05,Math.min(1.05,a)) : 0; C.lxT=on ? .2 : 0; } else C.lyT=C.lxT=0;
    if(!this.spec.self && !this.crewT) C.breath=/panika|zdesenie|plac/.test(C.emo) ? 'fast' : 'normal';
    if(this.blood){ const b=this.blood, k=b.userData.s=(b.userData.s||.05)+(b.userData.to-(b.userData.s||.05))*Math.min(1,dt*.35); b.scale.set(k*1.15,k,1); }
    /* stláčanie: kým hráč ťuká, ide jeho tempo, potom drží posledné zmerané */
    if(this.cprT){ const rate=this.rate||(this.cprRate||104), ph=((now-(this.lastTap||this.cprT))/(60000/rate))%1, q=ph<.32 ? Math.sin(ph/.32*Math.PI) : 0; const who=this.crewT ? this.ppl.z1 : C; if(who && who.pn==='kpr'){ who.press=q; if(P) P.sink=q; } }
    else if(this.crewT && this.wasCpr && this.ppl.z1 && this.ppl.z1.pn==='kpr'){ const q=Math.max(0,Math.sin(t*11.5)); this.ppl.z1.press=q; if(P) P.sink=q; }
    if(this.zap && now>this.zap){ this.zap=0; if(P) P.jolt=.5; }
    for(const p of new Set(Object.values(this.ppl))){
      if(p.mv){ const m=p.mv, g=p.g.position, dx=m.x-g.x, dz=m.z-g.z, d=Math.hypot(dx,dz); if(m.slide){ const k=Math.min(1,dt*3.2); g.x+=dx*k; g.z+=dz*k; g.y+=(m.y-g.y)*k; p.g.rotation.y+=wrapA(m.r-p.g.rotation.y)*k; if(d<.02 && Math.abs(m.y-g.y)<.02 && Math.abs(wrapA(m.r-p.g.rotation.y))<.03){ p.mv=null; m.done && m.done(); } }
        else { const s=Math.min(d,m.v*dt); if(d>.001){ g.x+=dx/d*s; g.z+=dz/d*s; } g.y+=(m.y-g.y)*Math.min(1,dt*6); p.g.rotation.y+=wrapA(Math.atan2(dx,dz)-p.g.rotation.y)*Math.min(1,dt*10); if(d<.06){ p.mv=null; p.g.rotation.y=p.g.rotation.y; if(m.done) m.done(); else p.pose(m.pose); p.mv={x:m.x,z:m.z,y:m.y,r:m.r,slide:1,pose:p.pn}; } } }
      if(p.jolt>0){ p.jolt-=dt; p.sink=-Math.max(0,p.jolt)*1.6; if(p.jolt<=0) p.sink=0; }
      if(p.talk>0) p.talk-=dt; p.tintStep(dt); p.step(dt,t);
    }
    if(this.car){ const g=this.car.v.g; g.position.x+=(this.car.x-g.position.x)*Math.min(1,dt*1.3); }
    const on=Math.floor(now/160)%2; this.blue.intensity=this.crewT ? (on ? 1.1 : .1) : 0; if(this.car) this.car.v.bar.forEach((b,i)=>b.material.emissive.setHex(on===i ? 0x2C5BFF : 0));
    /* kamera */
    this.world.updateMatrixWorld(true); const v=this.v, narrow=this.cam.aspect<1.15, asp=Math.max(.55,Math.min(1.9,this.cam.aspect)); let L=[0,.75,0], D=6.6, yaw=.52, pit=.3, sh=this.shot;
    if(!st.what && !st.where) sh='volajuci';
    if(sh==='volajuci'){ C.world('head',v); L=[v.x-(this.w>420 && !narrow ? .0 : 0),v.y-.14,v.z]; D=st.what ? 2.7 : 2.45; yaw=C.g.rotation.y*.4+.25; pit=.06; }
    else if(sh==='pacient' && P && P.g.visible){ P.world('chest',v); L=[v.x+.1,Math.max(.35,v.y),v.z+.1]; D=3.3*Math.max(.62,Math.min(1,P.k+.05)); yaw=.4; pit=.42; if(P.pn==='porod'){ D=3.5; yaw=-.22; pit=.36; } else if(/sedi|hrud|brucho|hlava|dusi|stoji|zuri|v_aute/.test(P.pn)){ pit=.1; yaw=-.12; } if(this.crewT){ D=5; L[1]=.6; pit=.3; } else if(this.calm){ D=4.5; pit=.16; } }
    else if(sh==='kpr' && P){ P.world('chest',v); L=[v.x,.5,v.z+.15]; D=3.5; yaw=.78; pit=.24; }
    else { L=[P && P.g.visible ? (P.g.position.x+C.g.position.x)/2 : .1, .82, 0]; D=narrow ? 7.4 : 6.4; }
    D*=Math.max(1,1.28/asp);
    /* keď niekto stojí pred pacientom, kamera obíde scénu z druhej strany */
    if(P && P!==C && P.g.visible && (sh==='vsetko' || sh==='pacient') && P.pn!=='porod'){ if(now>(this.obT||0)){ this.obT=now+500; this.ob=[0,.4,-.4,.75,-.75,1.05,-1.05].map(o=>[this.cover(yaw+o,pit,D,L)+Math.abs(o)*.12+Math.abs(o-(this.ob||0))*.05,o]).sort((a,b)=>a[0]-b[0])[0][1]; } yaw+=this.ob||0; } else this.ob=0;
    yaw+=this.drag+Math.sin(t*.13)*.07; const k=1-Math.exp(-dt*2.3), tx=L[0]+Math.sin(yaw)*Math.cos(pit)*D, ty=L[1]+Math.sin(pit)*D, tz=L[2]+Math.cos(yaw)*Math.cos(pit)*D;
    if(!this.camSet || this.camKey!==this.key){ this.camSet=1; this.camKey=this.key; this.eye.set(tx,ty,tz); this.look.set(...L); }
    this.eye.x+=(tx-this.eye.x)*k; this.eye.y+=(ty-this.eye.y)*k; this.eye.z+=(tz-this.eye.z)*k; this.look.x+=(L[0]-this.look.x)*k; this.look.y+=(L[1]-this.look.y)*k; this.look.z+=(L[2]-this.look.z)*k;
    this.cam.position.copy(this.eye); this.cam.lookAt(this.look); this.r.render(this.s,this.cam);
  },
  /* koľko postáv z daného uhla zakrýva pacientovi hlavu alebo hrudník */
  cover(yaw,pit,D,L){
    const P=this.ppl.p, ex=L[0]+Math.sin(yaw)*Math.cos(pit)*D, ey=L[1]+Math.sin(pit)*D, ez=L[2]+Math.cos(yaw)*Math.cos(pit)*D, a=this.cvA||(this.cvA=new THREE.Vector3()), b=this.cvB||(this.cvB=new THREE.Vector3()); let n=0;
    for(const part of ['head','chest']){ P.world(part,a); const dx=ex-a.x, dz=ez-a.z, dd=dx*dx+dz*dz; for(const q of new Set(Object.values(this.ppl))){ if(q===P || !q.g.visible) continue; q.world('chest',b); const u=((b.x-a.x)*dx+(b.z-a.z)*dz)/dd; if(u<=.02 || u>=1) continue; const off=Math.hypot(a.x+dx*u-b.x,a.z+dz*u-b.z); if(off<.36 && a.y+(ey-a.y)*u<b.y+.5) n+=1-off*.8; } }
    return n;
  },
  /* bod postavy na obrazovke (pre štítky) */
  pin(who, part){ const p=this.ppl[who]; if(!p || !p.g.visible) return null; const v=p.world(part,new THREE.Vector3()).project(this.cam); return v.z>1 ? null : [(v.x+1)/2*this.w,(1-v.y)/2*this.h]; },
  say(emo, len){ const C=this.ppl.c; if(!C) return; if(emo) C.emo=emo; C.talk=Math.min(6,.6+(len||20)*.055); }
};
const wrapA=a=>{ while(a>Math.PI) a-=Math.PI*2; while(a<-Math.PI) a+=Math.PI*2; return a; };
