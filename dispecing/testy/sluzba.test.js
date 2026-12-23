/* Voľná služba: všetky posádky slúžia od začiatku a body za zrušené odomykanie sa vrátia.  node testy/sluzba.test.js */
const {otvor,over,koniec}=require('./spolu.js');
(async()=>{
  const {b,p,chyby}=await otvor({width:1366,height:768});
  const a=await p.evaluate(()=>({u:G.units.length, d:UNITS_DEF.length, lzs:G.units.some(u=>u.kind==='LZS'), hzs:G.units.filter(u=>u.kind==='HZS').length, zle:G.units.filter(u=>!NODES[u.home] || !u.name || !KINDS[u.kind]).map(u=>u.id)}));
  over('všetky posádky v novej hre', a.u===a.d && a.u===57 && a.lzs && a.hzs===2 && !a.zle.length, a);
  over('odomykanie posádok je preč', await p.evaluate(()=>!SKILLS.some(s=>/^z_|^s_raj|^s_kras/.test(s.id)) && SKILLS.every(s=>s.req.every(r=>SKILLS.some(x=>x.id===r)) && BRANCHES.some(x=>x.id===s.b))));
  /* starší postup: kúpené posádky z_ke (1) a z_lzs (3) sa zmenia na body, ostatné schopnosti ostanú */
  await p.evaluate(()=>localStorage.setItem(PKEY, JSON.stringify({v:1,xp:0,level:6,points:1,skills:['z_ke','z_lzs','d_calm'],best:0,voiceV:2})));
  const m=await p.evaluate(()=>{ const q=loadProg(); return [q.points,q.skills.join()]; }); over('vrátené body', m[0]===5 && m[1]==='d_calm', m);
  /* služba beží so všetkými posádkami a odporúčanie nájde blízku */
  await p.evaluate(()=>{ PROG=loadProg(); showSkills(); }); over('obrazovka schopností', await p.evaluate(()=>document.querySelectorAll('.sk').length===SKILLS.length));
  await p.evaluate(()=>{ closeSkills(); startScript('course',1); G.script.queue=[TPL.find(x=>x.title==='Zástava srdca')]; }); over('služba má všetky posádky', await p.evaluate(()=>G.units.length===UNITS_DEF.length));
  over('bez chýb na stránke', !chyby.length, chyby); await b.close(); koniec();
})();
