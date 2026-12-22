/* Linka 155 – 3D modely na mape: vozidlá, vrtuľník, nemocnice, stanice, domy, stromy, premávka a miesta udalostí.
   Všetko sa skladá v kóde z jednoduchých telies, žiadne stiahnuté modely. Predok vozidla je v smere +z. */
"use strict";
/* stavebnica: telesá sa zlejú do jednej geometrie s farbami vo vrcholoch, aby mal model jedno vykreslenie */
class Kit{
  constructor(){ this.p=[]; this.n=[]; this.c=[]; this.i=[]; }
  add(geo, color, o={}){
    const g=geo.clone(), m=new THREE.Matrix4(), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r||[0,0,0])));
    const s=o.s==null ? [1,1,1] : Array.isArray(o.s) ? o.s : [o.s,o.s,o.s];
    m.compose(new THREE.Vector3(...(o.p||[0,0,0])), q, new THREE.Vector3(...s)); g.applyMatrix4(m);
    const base=this.p.length/3, P=g.attributes.position, N=g.attributes.normal, col=new THREE.Color(color);
    for(let k=0;k<P.count;k++){ this.p.push(P.getX(k),P.getY(k),P.getZ(k)); this.n.push(N.getX(k),N.getY(k),N.getZ(k)); this.c.push(col.r,col.g,col.b); }
    if(g.index) for(const k of g.index.array) this.i.push(base+k); else for(let k=0;k<P.count;k++) this.i.push(base+k);
    g.dispose(); return this;
  }
  box(w,h,l,color,x=0,y=0,z=0,r){ return this.add(new THREE.BoxGeometry(w,h,l), color, {p:[x,y,z], r}); }
  cyl(rt,rb,h,color,x=0,y=0,z=0,r,seg=12){ return this.add(new THREE.CylinderGeometry(rt,rb,h,seg), color, {p:[x,y,z], r}); }
  ball(rad,color,x=0,y=0,z=0,s,seg=12){ return this.add(new THREE.SphereGeometry(rad,seg,Math.max(6,seg*.75|0)), color, {p:[x,y,z], s}); }
  /* bočný obrys [z,y] vytiahnutý do šírky w */
  prof(pts,w,color,bevel=0,x=0){
    const sh=new THREE.Shape(); pts.forEach(([a,b],k)=>k ? sh.lineTo(a,b) : sh.moveTo(a,b)); sh.closePath();
    const d=w-2*bevel, g=new THREE.ExtrudeGeometry(sh,{depth:d, bevelEnabled:bevel>0, bevelSize:bevel, bevelThickness:bevel, bevelSegments:2, steps:1, curveSegments:4});
    g.translate(0,0,-d/2); g.rotateY(-Math.PI/2); return this.add(g, color, {p:[x,0,0]});
  }
  geo(){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3)); g.setIndex(this.i); return g; }
  mesh(mat){ const m=new THREE.Mesh(this.geo(), mat||Kit.mat()); m.castShadow=true; m.receiveShadow=true; return m; }
}
Kit.mat=()=>Kit._m||(Kit._m=new THREE.MeshLambertMaterial({vertexColors:true}));

const MCOL={yellow:0xF4D01E, white:0xF6F8FA, red:0xC9152A, blue:0x1D5FC2, dark:0x1A222C, glass:0x22384E, tire:0x16191D, rim:0xAEB8C2, grey:0x8C97A3, silver:0xC9D1D9, lamp:0xFFF6D8, tail:0xD11F1F};
/* obrysy karosérií [z,y] */
const V_PROF={
  van:{pts:[[-.6,.1],[-.6,.5],[-.55,.55],[.14,.55],[.24,.51],[.42,.32],[.56,.28],[.6,.22],[.6,.1]], glass:[[.05,.34],[.05,.48],[.215,.48],[.262,.496],[.424,.334],[.4,.31],[.16,.34]], L:1.2, w:.44, wz:[-.36,.38], wr:.095},
  suv:{pts:[[-.52,.1],[-.53,.27],[-.47,.4],[-.36,.44],[.02,.44],[.1,.42],[.25,.29],[.46,.25],[.52,.2],[.52,.1]], glass:[[-.44,.29],[-.4,.395],[-.34,.405],[.02,.405],[.105,.425],[.262,.294],[.2,.28]], L:1.04, w:.42, wz:[-.31,.33], wr:.092},
  car:{pts:[[-.52,.09],[-.53,.24],[-.47,.34],[-.34,.375],[0,.375],[.07,.36],[.23,.245],[.45,.21],[.52,.17],[.52,.09]], glass:[[-.45,.25],[-.38,.34],[-.32,.35],[0,.35],[.077,.367],[.242,.249],[.18,.235]], L:1.04, w:.4, wz:[-.32,.33], wr:.085},
};
function vDecal(kind){
  /* textúra: hore bok vozidla, dole strecha */
  const c=document.createElement('canvas'); c.width=512; c.height=256; const x=c.getContext('2d');
  const T={RZP:['RZP','155','#0F8A3C'], RLP:['RLP','155','#C8102E'], RV:['RV','155','#1D5FC2'], PZ:['POLÍCIA','158','#1E7A3E'], MSP:['MESTSKÁ POLÍCIA','159','#0E7C86'], HAS:['HASIČI','150','#C8102E'], CBRN:['HASIČI','150','#C8102E'], HZS:['HORSKÁ SLUŽBA','18 300','#0B2B52']}[kind];
  const amb=kind==='RZP'||kind==='RLP'||kind==='RV', font=(s,w=800)=>`${w} ${s}px "IBM Plex Sans Condensed","Arial Narrow",Arial,sans-serif`;
  x.textBaseline='middle'; x.textAlign='center';
  if(amb){ const a=T[2]; for(let i=0;i<14;i++) for(let j=0;j<2;j++){ x.fillStyle=(i+j)%2 ? a : '#F6F8FA'; x.fillRect(10+i*35, 74+j*22, 35, 22); } x.fillStyle=a; x.font=font(60); x.fillText(T[0], 150, 38); x.font=font(44); x.fillText('155', 330, 40); star(x, 240, 38, 27); }
  else if(kind==='PZ'||kind==='MSP'){ x.fillStyle=T[2]; x.fillRect(10,70,492,24); x.font=font(kind==='PZ' ? 48 : 40); x.fillText(T[0], 220, 40); x.fillStyle='#F2D21B'; x.fillRect(10,96,492,7); }
  else { x.fillStyle='#fff'; x.fillRect(10,82,492,16); x.font=font(kind==='HZS' ? 40 : 48); x.fillText(T[0], 220, 44); x.fillStyle='#F2D21B'; x.fillRect(10,100,492,8); }
  x.save(); x.translate(256,192); x.fillStyle=amb ? T[2] : kind==='PZ'||kind==='MSP' ? '#14202E' : '#fff'; x.font=font(amb ? 96 : 64); x.fillText(amb ? T[0] : T[1], amb ? -60 : 0, 4); if(amb) star(x, 120, 0, 44); x.restore();
  function star(x,cx,cy,r){ x.save(); x.translate(cx,cy); x.fillStyle='#1D5FC2'; for(let i=0;i<3;i++){ x.rotate(Math.PI/3); x.fillRect(-r*.24,-r,r*.48,r*2); } x.restore(); }
  const t=new THREE.CanvasTexture(c); t.anisotropy=4; return t;
}
/* obdĺžnik s výrezom textúry: 4 rohy, u0..v1 */
function quadGeo(list){
  const p=[],uv=[],n=[],ix=[]; for(const [a,b,c,d,nn,[u0,v0,u1,v1]] of list){ const o=p.length/3; p.push(...a,...b,...c,...d); uv.push(u0,v0,u1,v0,u1,v1,u0,v1); for(let k=0;k<4;k++) n.push(...nn); ix.push(o,o+1,o+2,o,o+2,o+3); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); return g;
}
const V_CACHE={};
/* vráti {geo, decalGeo, decalMat, bars, h, L} pre druh vozidla; posádky rovnakého druhu geometriu zdieľajú */
function vehicleParts(kind){
  if(V_CACHE[kind]) return V_CACHE[kind];
  const k=new Kit(), C=MCOL; let h=.55, w=.44, bars=[[0,.2]], side=null, roof=null, L=1.2;
  const wheels=(zs,r,ww)=>{ for(const sx of [-1,1]) for(const z of zs){ k.cyl(r,r,.07,C.tire, sx*(ww/2-.012), r, z, [0,0,Math.PI/2], 14); k.cyl(r*.55,r*.55,.074,C.rim, sx*(ww/2-.008), r, z, [0,0,Math.PI/2], 10); } };
  const lamps=(L,w,y,yb)=>{ for(const s of [-1,1]){ k.box(.08,.045,.02,C.lamp, s*(w/2-.07), y, L/2+.002); k.box(.05,.09,.02,C.tail, s*(w/2-.045), yb, -L/2-.002); } };
  if(kind==='HAS'||kind==='CBRN'){
    L=kind==='HAS' ? 1.55 : 1.35; w=.46; h=.58; const b=-L/2, f=L/2;
    k.prof([[f-.44,.14],[f-.44,.56],[f-.1,.56],[f-.01,.36],[f,.14]], w, C.red, .012).prof([[f-.36,.36],[f-.36,.51],[f-.105,.51],[f-.012,.37]], w+.012, C.glass);
    k.box(w,.42,L-.5,C.red, 0,.35,b+(L-.5)/2).box(w+.02,.05,L,0x2B3138, 0,.13,0);
    for(let i=0;i<4;i++) k.box(w+.012,.24,(L-.62)/4-.03,C.silver, 0,.36,b+.06+(i+.5)*(L-.62)/4);
    if(kind==='HAS'){ for(const s of [-1,1]) k.box(.025,.03,L-.35,C.silver, s*.09,.61,-.08); for(let i=0;i<9;i++) k.box(.2,.016,.02,C.silver, 0,.61,-L/2+.18+i*.125); k.cyl(.05,.05,.12,C.grey,0,.62,f-.62); }
    k.box(w+.02,.06,.03,C.white,0,.17,f+.005); lamps(L,w,.22,.24); wheels([b+.22,b+.42,f-.24],.115,w); bars=[[0,f-.26]];
    side={y0:.19,y1:.5,z0:b+.05,z1:f-.5,w:w+.03}; roof=null;
  } else {
    const type={RZP:'van',RLP:'van',RV:'suv',HZS:'suv'}[kind]||'car', P=V_PROF[type], base={RZP:C.yellow,RLP:C.yellow,RV:C.yellow,HZS:C.red}[kind]||C.white; L=P.L; w=P.w; h=Math.max(...P.pts.map(p=>p[1]));
    k.prof(P.pts, w, base, .014).prof(P.glass, w+.01, C.glass);
    k.box(w+.012,.05,L*.98,0x2B3138, 0,.105,0);   // prahy a nárazníky
    if(type==='van'){ k.box(.3,.2,.02,C.glass, 0,.4,-L/2-.012); k.box(w-.1,.02,.6,C.white, 0,.558,-.22); k.box(.012,.38,.012,0x2B3138, w/2+.002,.32,-.06); k.box(.012,.38,.012,0x2B3138, -w/2-.002,.32,-.06); }
    else { k.box(w-.12,.012,.34,base, 0,h+.002,-.16); if(kind==='HZS'){ for(const s of [-1,1]) k.box(.02,.03,.55,C.dark, s*.15,h+.02,-.16); k.box(.36,.05,.4,C.dark,0,h+.05,-.18); } }
    for(const s of [-1,1]) k.box(.05,.045,.03,C.dark, s*(w/2+.03),h*.62,type==='van' ? .33 : .16);   // zrkadlá
    lamps(L-.02,w,type==='van' ? .24 : .2,type==='van' ? .3 : .24); wheels(P.wz,P.wr,w+.02);
    bars=[[0,type==='van' ? .1 : -.02]]; h+=.005;
    side=type==='van' ? {y0:.13,y1:.44,z0:-.58,z1:.02,w:w+.014} : {y0:.115,y1:h*.63,z0:-.45,z1:.4,w:w+.014};
    roof=type==='van' ? {y:.572,z0:-.52,z1:.04,w:.34} : kind==='HZS' ? null : {y:h+.012,z0:-.33,z1:-.06,w:.3};
  }
  const q=[], uvS=[.02,.5+.09,.98,1-.02], uvR=[.1,.06,.9,.44];
  if(side){ const {y0,y1,z0,z1}=side, x=side.w/2;
    q.push([[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1],[1,0,0],uvS]); q.push([[-x,y0,z0],[-x,y0,z1],[-x,y1,z1],[-x,y1,z0],[-1,0,0],uvS]); }
  if(roof){ const {y,z0,z1}=roof, x=roof.w/2; q.push([[-x,y,z0],[-x,y,z1],[x,y,z1],[x,y,z0],[0,1,0],uvR]); }
  return V_CACHE[kind]={geo:k.geo(), decalGeo:quadGeo(q), decalMat:new THREE.MeshLambertMaterial({map:vDecal(kind), transparent:true, polygonOffset:true, polygonOffsetFactor:-2, side:THREE.DoubleSide}), bar:bars[0], h, w, L};
}
/* hotové vozidlo: {g, bar:[ľavý, pravý maják]} */
function modelVehicle(kind){
  const P=vehicleParts(kind), g=new THREE.Group(), b=new THREE.Mesh(P.geo, Kit.mat()); b.castShadow=true; b.receiveShadow=true; g.add(b);
  const d=new THREE.Mesh(P.decalGeo, P.decalMat); g.add(d);
  const bar=[]; for(const s of [-1,1]){ const m=new THREE.Mesh(new THREE.BoxGeometry(P.w*.34,.05,.075), new THREE.MeshLambertMaterial({color:0x2458C8, emissive:0x000000})); m.position.set(s*P.w*.2, P.h+.045, P.bar[1]); g.add(m); bar.push(m); }
  return {g, bar, h:P.h, L:P.L};
}
function modelHeli(){
  if(!V_CACHE.LZS){
    const k=new Kit(), C=MCOL;
    k.ball(.3,C.red,0,.36,.1,[.86,.86,1.55],18).ball(.27,C.glass,0,.39,.27,[.82,.78,1.25],16).box(.42,.16,.62,C.white,0,.2,.02);
    k.cyl(.05,.13,.95,C.red,0,.44,-.72,[Math.PI/2+.05,0,0],10).box(.03,.34,.2,C.white,0,.6,-1.2,[-.35,0,0]).box(.42,.02,.12,C.red,0,.47,-1.06);
    k.box(.2,.1,.42,C.white,0,.64,-.02).cyl(.03,.03,.14,C.grey,0,.73,0);
    for(const s of [-1,1]){ k.cyl(.018,.018,.95,C.dark,s*.25,.035,.06,[Math.PI/2,0,0],8); for(const z of [-.18,.3]) k.cyl(.014,.014,.2,C.dark,s*.21,.12,z,[0,0,s*.45],6); k.box(.012,.2,.26,C.glass,s*.255,.4,.02); }
    V_CACHE.LZS={geo:k.geo()};
  }
  const g=new THREE.Group(), b=new THREE.Mesh(V_CACHE.LZS.geo, Kit.mat()); b.castShadow=true; g.add(b);
  const dark=new THREE.MeshLambertMaterial({color:0x20262E}), blade=new THREE.Group();
  for(let i=0;i<4;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(.07,.014,1.05), dark); m.position.z=.55; const a=new THREE.Group(); a.rotation.y=i*Math.PI/2; a.add(m); blade.add(a); }
  blade.position.y=.8; g.add(blade);
  const rotor=new THREE.Mesh(new THREE.CircleGeometry(1.08,32), new THREE.MeshBasicMaterial({color:0x20262E, transparent:true, opacity:.14, depthWrite:false, side:THREE.DoubleSide})); rotor.rotation.x=-Math.PI/2; rotor.position.y=.8; g.add(rotor);
  const tail=new THREE.Group(); for(let i=0;i<2;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(.012,.36,.04), dark); m.rotation.x=i*Math.PI/2; tail.add(m); } tail.position.set(.05,.62,-1.2); g.add(tail);
  return {g, blade, rotor, tail};
}
/* ---------- krajina: domy so strechami, paneláky, stromy, nemocnice, stanice, premávka ---------- */
function windowsTex(){ const c=document.createElement('canvas'); c.width=64; c.height=64; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,64,64); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ x.fillStyle=(i*3+j*5)%7===0 ? '#F3DFA2' : '#7F95AB'; x.fillRect(4+i*15, 5+j*15, 9, 8); } const t=new THREE.CanvasTexture(c); t.anisotropy=4; return t; }
function modelTowns(towns, R){
  const list=[]; const col=new THREE.Color();
  const wall=[0xE9E3D6,0xF1EADB,0xE3DCCB,0xDCE1E4,0xEAD9C4], roof=[0xB4553A,0xA44A33,0x8D4A3A,0x6D5A50,0xC0674A], block=[0xD7DEE3,0xE6D9C3,0xCFD9C9,0xE8CDB8,0xD5D3E3];
  for(const n of towns){
    const k=Math.round(clamp(Math.sqrt(n.pop)/2.1, 8, 240)), big=n.pop>20000;
    for(let j=0;j<k;j++){ const a=R()*Math.PI*2, d=Math.pow(R(),.7)*n.r, panel=big && R()<.42 && d>n.r*.28;
      list.push({x:n.x+Math.cos(a)*d, z:n.z+Math.sin(a)*d, panel, w:panel ? .2+R()*.1 : .17+R()*.13, l:panel ? .55+R()*.55 : .18+R()*.17, h:panel ? .45+R()*.6 : (big && d<n.r*.3 ? .2+R()*.22 : .11+R()*.09), r:Math.round(R()*6)*Math.PI/6+R()*.2, a:R(), b:R()}); }
  }
  const houses=list.filter(o=>!o.panel), panels=list.filter(o=>o.panel);
  const unit=new THREE.BoxGeometry(1,1,1); unit.translate(0,.5,0);
  const pr=new THREE.BufferGeometry(); const v=[[-.56,0,-.54],[.56,0,-.54],[.56,0,.54],[-.56,0,.54],[0,.62,-.54],[0,.62,.54]];
  const tri=[0,4,1, 2,5,3, 0,3,5, 0,5,4, 1,4,5, 1,5,2], pp=[]; for(const t of tri) pp.push(...v[t]); pr.setAttribute('position',new THREE.Float32BufferAttribute(pp,3)); pr.computeVertexNormals();
  const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), Y=new THREE.Vector3(0,1,0);
  const inst=(geo,mat,arr,fn)=>{ const im=new THREE.InstancedMesh(geo,mat,Math.max(1,arr.length)); arr.forEach((o,i)=>{ fn(o); M.compose(P,Q,S); im.setMatrixAt(i,M); im.setColorAt(i,col); }); im.count=arr.length; im.castShadow=true; im.receiveShadow=true; return im; };
  const tex=windowsTex(), sides=new THREE.MeshLambertMaterial({map:tex}), top=new THREE.MeshLambertMaterial({color:0xDDE2E6});
  const out=[
    inst(unit,new THREE.MeshLambertMaterial(),houses,o=>{ o.y=groundY(o.x,o.z)-.03; Q.setFromAxisAngle(Y,o.r); P.set(o.x,o.y,o.z); S.set(o.w,o.h+.03,o.l); col.setHex(wall[o.a*wall.length|0]); }),
    inst(pr,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),houses,o=>{ Q.setFromAxisAngle(Y,o.r); P.set(o.x,o.y+o.h+.03,o.z); S.set(o.w,o.w*.9,o.l); col.setHex(roof[o.b*roof.length|0]); }),
    inst(unit,[sides,sides,top,top,sides,sides],panels,o=>{ Q.setFromAxisAngle(Y,o.r); P.set(o.x,groundY(o.x,o.z)-.03,o.z); S.set(o.w,o.h,o.l); col.setHex(block[o.a*block.length|0]); })];
  return out;
}
function modelTrees(R, count, towns){
  const k=new Kit(); k.cyl(.05,.07,.3,0x7A5B40,0,.15,0,null,5).cyl(0,.32,.7,0x4F7B4A,0,.6,0,null,6).cyl(0,.24,.6,0x5C8A55,0,.95,0,null,6);
  const k2=new Kit(); k2.cyl(.05,.07,.35,0x7A5B40,0,.17,0,null,5).ball(.34,0x7FA462,0,.62,0,[1,.95,1],6);
  const A=[],B=[]; let guard=0;
  while(A.length+B.length<count && guard++<count*30){
    const x=-90+R()*185, z=-55+R()*105; if(!inRegion(x,z)) continue;
    const h=heightKm(x,z); if(R()>clamp((h-.16)*1.9,.05,.95) || h>1.55) continue;
    if(towns.some(n=>Math.hypot(n.x-x,n.z-z)<n.r*1.05+.3) || riverDist(x,z)<.7) continue;
    if(LAKES_XZ.some(l=>Math.hypot((x-l.x)/(l.rx+.5),(z-l.z)/(l.rz+.5))<1.15)) continue;
    (h>.42 ? A : B).push([x,z,.55+R()*.55,R()*6.28]);
  }
  const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), Y=new THREE.Vector3(0,1,0), col=new THREE.Color();
  return [[k,A],[k2,B]].map(([kit,arr])=>{ const im=new THREE.InstancedMesh(kit.geo(), Kit.mat(), Math.max(1,arr.length)); arr.forEach(([x,z,s,r],i)=>{ Q.setFromAxisAngle(Y,r); M.compose(new THREE.Vector3(x,groundY(x,z)-.05,z),Q,new THREE.Vector3(s,s,s)); im.setMatrixAt(i,M); im.setColorAt(i,col.setHSL(.29,.12,.78+R()*.22)); }); im.count=arr.length; im.castShadow=true; return im; });
}
function modelHospital(){
  if(!V_CACHE.hosp){ const k=new Kit(), W=0xF7F9FB, win=0x7FA3C4;
    k.box(3,.06,2.4,0xD5DBE1,0,.03,0).box(1.5,1.1,.55,W,-.35,.6,-.55).box(.55,.75,1.5,W,-1,.42,.1).box(.7,.45,.5,W,.05,.27,.05);
    for(let i=0;i<4;i++){ k.box(1.4,.09,.56,win,-.35,.26+i*.24,-.545); if(i<3) k.box(.56,.08,1.4,win,-1,.22+i*.22,.1); }
    k.box(.5,.16,.52,win,.05,.24,.06).box(.42,.04,.3,0xC8102E,.05,.45,.42);
    k.box(.1,.34,.05,0xC8102E,.18,.98,-.25).box(.34,.1,.05,0xC8102E,.18,.98,-.25);
    k.cyl(.46,.46,.05,0x59646F,.98,.09,.5,null,24).cyl(.4,.4,.055,0x3E78B4,.98,.09,.5,null,24).box(.06,.02,.36,0xffffff,.86,.125,.5).box(.06,.02,.36,0xffffff,1.1,.125,.5).box(.2,.02,.06,0xffffff,.98,.125,.5);
    V_CACHE.hosp=k.geo(); }
  const m=new THREE.Mesh(V_CACHE.hosp, Kit.mat()); m.castShadow=true; m.receiveShadow=true; return m;
}
function modelStation(){
  if(!V_CACHE.stat){ const k=new Kit();
    k.box(1.5,.05,1.1,0xD5DBE1,0,.025,0).box(1.2,.42,.55,0xF6F1E3,0,.25,-.2).box(1.26,.06,.62,0xC8102E,0,.49,-.2).box(.34,.62,.5,0xF6F1E3,-.55,.33,-.2);
    for(const x of [-.15,.3]) k.box(.36,.3,.02,0xE3B91A,x,.2,.085).box(.36,.02,.025,0x8C7313,x,.24,.086).box(.36,.02,.025,0x8C7313,x,.14,.086);
    k.cyl(.012,.012,.9,0x8C97A3,.68,.45,.3,null,6).box(.26,.16,.01,0x1D5FC2,.81,.8,.3);
    V_CACHE.stat=k.geo(); }
  const m=new THREE.Mesh(V_CACHE.stat, Kit.mat()); m.castShadow=true; m.receiveShadow=true; return m;
}
/* známe miesta kraja, voľne podľa skutočných siluet */
function modelLandmarks(){
  const out=[], at=(id,dx,dz,kit,s=1)=>{ const n=NODES[id]; if(!n) return; const m=kit.mesh(); m.position.set(n.x+dx, groundY(n.x+dx,n.z+dz)-.03, n.z+dz); m.scale.setScalar(s); out.push(m); };
  const dom=new Kit(), st=0xD9CBB0, rf=0x9C5B3C;   // katedrála v Košiciach
  dom.box(.6,.55,1.3,st,0,.28,0).add(new THREE.ConeGeometry(.55,.55,4),rf,{p:[0,.82,.2],r:[0,Math.PI/4,0],s:[1,1,1.5]}).box(1.1,.5,.4,st,0,.25,-.1);
  dom.box(.24,1.15,.24,st,-.3,.58,.68).cyl(0,.17,.6,0x5E7F6E,-.3,1.45,.68,null,8).box(.22,.85,.22,st,.3,.43,.68).ball(.15,0x5E7F6E,.3,.92,.68,[1,1.2,1],8);
  for(let i=0;i<4;i++) for(const s of [-1,1]) dom.box(.05,.4,.05,st,s*.35,.25,-.55+i*.3);
  at('ke',0,0,dom,1.15);
  const hut=new Kit();   // oceliarne pri Šaci
  hut.box(2.2,.4,.6,0xAAB4BD,0,.2,0).box(1.4,.55,.5,0x93A0AB,-.2,.28,.7).box(.5,.8,.5,0x7C8894,1,.4,.6);
  for(const [x,z] of [[-.8,-.5],[-.3,-.55],[.2,-.5],[1.2,-.2]]) hut.cyl(.05,.08,1.5,0xD9DEE2,x,.75,z,null,10).cyl(.052,.055,.14,0xC8102E,x,1.38,z,null,10).cyl(.05,.052,.1,0xF6F8FA,x,1.27,z,null,10);
  at('ke_sa',-1.6,1.4,hut,1.05);
  return out;
}
/* bežná premávka na cestách: autíčka idú po hranách cestnej siete tam a späť */
function modelTraffic(count){
  const k=new Kit(), P=V_PROF.car; k.prof(P.pts,P.w,0xffffff,.014).prof(P.glass,P.w+.01,0x2B3E50); for(const s of [-1,1]) for(const z of P.wz) k.cyl(.08,.08,.06,0x16191D,s*.19,.08,z,[0,0,Math.PI/2],8);
  const E=EDGES.filter(e=>e.t==='M'||e.t==='R'), im=new THREE.InstancedMesh(k.geo(), Kit.mat(), count), col=new THREE.Color(), pal=[0xE8ECEF,0x9AA5B1,0x3E5266,0xB1402F,0x2D66A8,0xD8C9A3,0x4E6B52];
  im.castShadow=true; const cars=[]; for(let i=0;i<count;i++){ const e=E[Math.random()*E.length|0]; cars.push({e, t:Math.random(), d:Math.random()<.5 ? 1 : -1, v:.35+Math.random()*.35}); im.setColorAt(i,col.setHex(pal[i%pal.length])); }
  im.frustumCulled=false;
  const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), Y=new THREE.Vector3(0,1,0), S=new THREE.Vector3(.85,.85,.85), V=new THREE.Vector3();
  im.userData.step=dt=>{
    cars.forEach((c,i)=>{ let a=NODES[c.e.a], b=NODES[c.e.b]; if(c.d<0) [a,b]=[b,a]; const L=Math.hypot(b.x-a.x,b.z-a.z)||1; c.t+=dt*c.v/L;
      if(c.t>=1){ const end=c.d>0 ? c.e.b : c.e.a, nx=E.filter(e=>e!==c.e && (e.a===end||e.b===end)); if(nx.length){ c.e=nx[Math.random()*nx.length|0]; c.d=c.e.a===end ? 1 : -1; } else c.d*=-1; c.t=0; return; }
      const dx=(b.x-a.x)/L, dz=(b.z-a.z)/L, x=lerp(a.x,b.x,c.t)-dz*.16, z=lerp(a.z,b.z,c.t)+dx*.16;
      V.set(x, groundY(x,z)+.2, z); Q.setFromAxisAngle(Y, Math.atan2(dx,dz)); M.compose(V,Q,S); im.setMatrixAt(i,M); });
    im.instanceMatrix.needsUpdate=true; };
  im.userData.step(0); return im;
}
/* plachetnice na jazerách */
function modelBoats(){
  const k=new Kit(); k.ball(.3,0xF6F8FA,0,.08,0,[.5,.35,1.2],10).cyl(.015,.015,.8,0x8C97A3,0,.5,0,null,5).add(new THREE.ConeGeometry(.28,.65,3),0xffffff,{p:[0,.52,-.12],s:[.12,1,1]});
  const out=[]; LAKES_XZ.slice(0,3).forEach((l,j)=>{ for(let i=0;i<3;i++){ const m=k.mesh(); m.scale.setScalar(.8); m.userData={l,a:i*2.1+j,r:.35+i*.15}; out.push(m); } });
  return out;
}
function stepBoats(list, now){ for(const m of list){ const {l,a,r}=m.userData, t=a+now/42000; m.position.set(l.x+Math.cos(t)*l.rx*r, groundY(l.x,l.z)+.1, l.z+Math.sin(t)*l.rz*r); m.rotation.y=-t; m.rotation.z=Math.sin(now/900+a)*.06; } }

/* ---------- miesto udalosti na mape ---------- */
/* malá postava: stojí, leží alebo kľačí */
function peep(k, x, z, pose, top, r=0, s=1, pants=0x33475B){
  const sk=0xE8B995, c=Math.cos(r), sn=Math.sin(r), P=(dx,y,dz)=>[x+(dx*c+dz*sn)*s, y*s, z+(-dx*sn+dz*c)*s];
  const cap=(rad,len,col,p,rot)=>k.add(new THREE.CapsuleGeometry(rad*s,len*s,3,8), col, {p, r:rot});
  if(pose==='lie'){ cap(.075,.24,top,P(0,.09,0),[Math.PI/2,0,r]); cap(.05,.3,pants,P(.045,.06,-.32),[Math.PI/2,0,r]); cap(.05,.3,pants,P(-.045,.06,-.32),[Math.PI/2,0,r]); k.ball(.075*s,sk,...P(0,.09,.26)); }
  else { const y=pose==='kneel' ? -.17 : 0; cap(.075,.22,top,P(0,.52+y,pose==='kneel' ? .05 : 0),[pose==='kneel' ? .4 : 0,0,0]); k.ball(.078*s,sk,...P(0,.78+y,pose==='kneel' ? .13 : 0));
    if(pose==='kneel') cap(.055,.24,pants,P(0,.08,-.08),[Math.PI/2,0,r]); else for(const q of [-.045,.045]) cap(.045,.28,pants,P(q,.2,0));
    cap(.03,.2,top,P(-.11,.5+y,pose==='wave' ? 0 : .06),[pose==='kneel' ? -1 : -.3,0,0]); if(pose==='wave') cap(.03,.2,top,P(.13,.78,0),[0,0,-.4]); else cap(.03,.2,top,P(.11,.5+y,.06),[pose==='kneel' ? -1 : -.3,0,0]); }
}
const DIO={};
function modelDiorama(type){
  if(!DIO[type]){
    const k=new Kit(), C=MCOL;
    const disc=(c,r=1.5)=>k.cyl(r,r,.06,c,0,.03,0,null,28);
    const car=(x,z,r,col,crash)=>{ const t=new Kit(), P=V_PROF.car; t.prof(P.pts,P.w,col,.014).prof(P.glass,P.w+.01,C.glass); for(const s of [-1,1]) for(const zz of P.wz) t.cyl(.085,.085,.07,C.tire,s*.19,.085,zz,[0,0,Math.PI/2],10); if(crash) t.box(.38,.1,.14,0x59646F,0,.2,.5,[.5,0,.2]); k.add(t.geo(),0xffffff,{p:[x,.06,z],r:[0,r,crash===2 ? .5 : 0]}); const o=t.c.length; k.c.splice(k.c.length-o,o,...t.c); };
    const tree=(x,z,s)=>k.cyl(.04*s,.05*s,.3*s,0x7A5B40,x,.15*s,z,null,5).cyl(0,.26*s,.6*s,0x4F7B4A,x,.55*s,z,null,7).cyl(0,.2*s,.5*s,0x5C8A55,x,.85*s,z,null,7);
    if(type==='cesta'){ disc(0x9CB58A,1.6); k.box(1,.02,3,0x6A747E,0,.07,0); for(let i=0;i<4;i++) k.box(.04,.022,.35,0xffffff,0,.075,-1.1+i*.75); car(-.12,-.45,.35,0xB1402F,1); car(.5,.55,2.2,0x2D66A8,2); k.add(new THREE.ConeGeometry(.15,.22,3),0xE4572E,{p:[-.3,.18,1.25],s:[1,1,.3]}); tree(-1.1,.6,1); tree(-1.2,-.4,.8); peep(k,-.55,.35,'lie',0xE2B13C,.5); peep(k,-.75,.75,'wave',0x3E78B4,2.6); }
    else if(type==='voda'){ disc(0x7FB3DC,1.6); k.add(new THREE.CylinderGeometry(1.6,1.6,.1,28,1,false,0,Math.PI),0xE3D3A4,{p:[0,.06,0]}); k.box(.4,.05,1.2,0x9A7450,-.7,.14,.1).cyl(.03,.03,.7,0x7A5B40,-.52,.35,.65,null,6); k.add(new THREE.TorusGeometry(.14,.045,8,16),0xE4572E,{p:[-.52,.5,.72]}); peep(k,.55,.1,'lie',0x3E78B4,1.2); peep(k,.95,-.2,'wave',0xC0674A,-1.4); tree(1.1,.7,.8); }
    else if(type==='hory'){ disc(0xA9B79A,1.5); k.add(new THREE.DodecahedronGeometry(.5,0),0x9AA3A9,{p:[-.7,.25,-.5],s:[1.2,1,1]}).add(new THREE.DodecahedronGeometry(.3,0),0x89939A,{p:[-.1,.15,-.9]}); tree(.9,-.6,1.2); tree(1.1,.4,1); k.cyl(.02,.02,.8,0x7A5B40,.35,.4,-.7,null,5).box(.3,.1,.02,0xF2D21B,.42,.72,-.7); peep(k,-.1,.3,'lie',0xE4572E,1.4); peep(k,.45,.5,'wave',0x3E78B4,-1.8); }
    else if(type==='stavba'){ disc(0xCDBE9F); for(const x of [-.9,0,.9]) for(const z of [-.75,-.45]) k.cyl(.02,.02,1.7,0x8C97A3,x,.85,z,null,5); for(const y of [.55,1.1,1.65]) k.box(1.9,.04,.36,0xC49A5A,0,y,-.6); k.box(1.8,1.5,.1,0xB9724F,0,.75,-.95); peep(k,.1,.35,'lie',0xF2A71B,1.2); k.ball(.07,0xF2D21B,.55,.1,.6); peep(k,-.55,.55,'wave',0xF2A71B,.6); }
    else if(type==='ulica'){ disc(0xC7CDD3); k.box(.9,.9,.5,0xE6D9C3,-.55,.5,-.85).box(.96,.08,.56,0xA44A33,-.55,.98,-.85).box(.8,.12,.02,0x7F95AB,-.55,.62,-.59).box(.7,.25,.02,0x59748C,-.55,.24,-.59).cyl(.02,.03,1.1,0x59646F,.8,.55,-.5,null,6).ball(.07,0xFFE7A8,.8,1.12,-.5); k.box(.55,.04,.16,0x9A7450,.6,.22,.75).box(.04,.2,.14,0x59646F,.4,.11,.75).box(.04,.2,.14,0x59646F,.8,.11,.75); peep(k,0,.25,'lie',0x3E78B4,1.3); peep(k,-.35,.62,'wave',0xC0674A,.5); }
    else { disc(0xB9CDA6); k.box(1.25,.62,.85,0xF1EADB,-.15,.35,-.5); const t=new Kit(); t.prof([[-.5,0],[.5,0],[0,.45]],1.4,0xB4553A); k.add(t.geo(),0xB4553A,{p:[-.15,.66,-.5]}); k.box(.2,.36,.03,0x7A5B40,.15,.22,-.06).box(.24,.2,.03,0xFFE7A8,-.4,.38,-.06); k.box(.24,.02,.8,0xD5DBE1,.15,.07,.35); tree(1.05,-.55,.9); peep(k,.6,.45,'wave',0xC0674A,.4); }
    DIO[type]=k.geo();
  }
  const m=new THREE.Mesh(DIO[type], Kit.mat()); m.castShadow=true; m.receiveShadow=true; return m;
}
/* zásah na mieste: dvaja záchranári pri nosidlách */
function modelCrew(){
  if(!DIO.crew){ const k=new Kit(); k.box(.3,.03,.85,0xF2A71B,0,.2,0); for(const s of [-1,1]) k.cyl(.012,.012,.9,0x59646F,s*.15,.22,0,[Math.PI/2,0,0],6); peep(k,0,0,'lie',0xE8ECEF,0); for(const s of [-1,1]) peep(k,s*.34,.1,'kneel',s<0 ? 0xC8102E : 0xF2D21B,-s*Math.PI/2,1,0xC8102E); k.box(.2,.16,.14,0xC8102E,.35,.08,-.42); DIO.crew=k.geo(); }
  const m=new THREE.Mesh(DIO.crew, Kit.mat()); m.castShadow=true; return m;
}
