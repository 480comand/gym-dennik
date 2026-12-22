/* Živý hovor: každý príbeh prejde celý zrýchlene, dobre aj zle, a musí skončiť očakávaným osudom.  node testy/pribehy.test.js */
const {otvor,over,koniec}=require('./spolu.js');
/* príbeh → [čas v sekundách, veta operátora]; TAP = od tejto chvíle ťuká tempo 120 za minútu */
const R={
 milan_dobre:['milan',[[4,'Kde presne ste?'],[9,'Čo sa stalo?'],[16,'Reaguje, keď ho oslovíte?'],[22,'Dýcha normálne?'],[28,'Posielam k vám záchranku, idú k vám.'],[34,'Zapnite si reproduktor.'],[38,'Stiahnite ho na zem na chrbát.'],[44,'Dajte dlane do stredu hrudníka.'],[50,'Stláčajte silno a rýchlo.'],[52,'TAP'],[60,'Je tam ešte niekto?'],[66,'Nech dcéra beží po defibrilátor.'],[225,'Zapnite defibrilátor a robte, čo hovorí.'],[232,'Nech niekto otvorí dvere']]],
 milan_nic:['milan',[]],
 milan_zle:['milan',[[5,'Dýcha, však?'],[12,'Dajte mu napiť vody'],[20,'Nahmatajte mu pulz'],[30,'Posaďte ho'],[40,'Nedávajte mu nič piť'],[50,'blabla hruska'],[60,'Kde ste?'],[70,'Kde ste?'],[80,'Posielam sanitku']]],
 kubko_dobre:['kubko',[[4,'Kašle, alebo vydá hlas?'],[9,'Predkloňte ho a udrite ho päťkrát medzi lopatky.'],[15,'Teraz päťkrát zatlačte na brucho pod rebrami.'],[20,'Posielam k vám záchranku.'],[24,'Striedajte údery a stláčanie brucha.'],[32,'Aká je adresa?'],[40,'Nechajte ho sedieť a nič mu nedávajte.']]],
 kubko_kpr:['kubko',[[5,'Kde ste?'],[15,'Posielam záchranku'],[25,'Dajte mu piť vodu'],[35,'Vyberte mu to prstom'],[110,'Položte ho na zem na chrbát'],[118,'Päťkrát mu vdýchnite do úst'],[126,'Stláčajte stred hrudníka, rýchlo.'],[128,'TAP']]],
 pila_dobre:['pila',[[4,'Zatlačte na ranu uterákom.'],[10,'Posielam k vám záchranku.'],[14,'Kde presne ste?'],[20,'Zaškrťte nohu opaskom nad ranou.'],[28,'Utiahnite ho ešte viac.'],[34,'Nech si ľahne.'],[40,'Zapíšte si čas, kedy ste to zaškrtili.'],[46,'Prikryte ho dekou.'],[60,'Opasok nepovoľujte']]],
 pila_zle:['pila',[[10,'Kde ste?'],[20,'Opláchnite to vodou z hadice'],[30,'Dajte mu napiť'],[45,'Ako sa to stalo?']]],
 porod_dobre:['porod',[[4,'Kde presne ste?'],[9,'V ktorom je týždni?'],[15,'Posielam k vám záchranku.'],[20,'Nech si ľahne a pokrčí nohy.'],[28,'Pripravte čisté uteráky a deku.'],[40,'Koľké dieťa to bude?'],[66,'Hlavičku len podopierajte, neťahajte.'],[131,'Osušte ju a šúchajte jej chrbátik.'],[140,'Položte ju mame na hruď a prikryte ich.'],[150,'Pupočník nestrihajte.'],[190,'Neťahajte, placenta vyjde sama.']]],
 porod_zle:['porod',[[20,'Odvezte ju do pôrodnice autom'],[40,'Nech drží nohy pri sebe'],[108,'Potiahnite hlavičku'],[135,'Plesnite ju po zadku'],[145,'Prestrihnite pupočník']]],
};
const CAKAM={ milan_dobre:['good',3], milan_nic:['bad',0], milan_zle:['bad',1], kubko_dobre:['good',3], kubko_kpr:['mid',1], pila_dobre:['good',3], pila_zle:['bad',0], porod_dobre:['good',3], porod_zle:['mid',0] };
(async()=>{ const {b,p,chyby}=await otvor({width:1000,height:700});
  for(const [k,[id,L]] of Object.entries(R)){
    const r=await p.evaluate(([id,L])=>{ const sf=Scena.frame; Scena.frame=()=>{}; ZH.start(id); const S=ZH.S, q=[...L]; let n=performance.now(), tap=0, g=0; ZH.pn=n;
      while(!S.over && g++<6000){ n+=100; if(q.length && S.t>=q[0][0]){ const x=q.shift()[1]; if(x==='TAP') tap=1; else ZH.say([x]); } if(tap && g%5===0 && S.st.tapOn(S) && !S.ending){ const o=performance.now; performance.now=()=>n; ZH.tap(); performance.now=o; } ZH.frame(n); }
      Scena.frame=sf; const f=S.st.finish(S), chyba=S.st.L[S.st.end] && S.log.some(m=>m.text===undefined); ZH.quit(); return {tone:f.tone, stars:f.stars.filter(x=>x[1]).length, over:S.over, un:S.un, chyba}; },[id,L]);
    over(k, r.over && !r.chyba && r.tone===CAKAM[k][0] && r.stars===CAKAM[k][1] && r.un.length===(k==='milan_zle' ? 1 : 0), r); }
  /* každá otázka, pokyn aj návrh vety musí ukazovať na existujúcu vetu volajúceho a rozpoznávač ju musí poznať */
  const z=await p.evaluate(()=>{ const out=[]; for(const st of PRIB){ for(const m of JSON.stringify(Object.values(st.on).map(String)).matchAll(/'([hdkp]\d\d)'/g)) if(!st.L[m[1]]) out.push(st.id+' '+m[1]); for(const x of [st.open,st.un,st.uz,st.hold,st.end,...st.nudge,...st.calmN]) if(!st.L[x]) out.push(st.id+' '+x);
      for(const m of String(st.sugg).matchAll(/'([A-ZÁÉÍÓÚČŠŽĽŤ][^']{5,})'/g)){ ZH.S={st, asked:{}}; if(!ZH.understand(m[1]).out.length) out.push(st.id+': '+m[1]); } } ZH.S=null; return out; });
  over('vety a návrhy príbehov', !z.length, z); over('bez chýb na stránke', !chyby.length, chyby); await b.close(); koniec(); })();
