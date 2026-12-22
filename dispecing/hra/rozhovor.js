/* Linka 155 – rozhovor vlastnými slovami v každom hovore: panel s 3D scénou, písanie, mikrofón a prevod viet na kroky príjmu. */
"use strict";
/* vlastná veta hráča nahradí v prepise pripravenú otázku; '' = ďalšia otázka z tej istej vety, do prepisu už nejde */
let OWN=null;
const opLog=(c, text)=>{ if(OWN!=='') c.log.push({who:'op', text:OWN||text}); };
const withOwn=(own, fn)=>{ OWN=own; try{ return fn(); } finally{ OWN=null; } };
/* reakcie volajúceho mimo pripravených otázok */
const SAY_R={calm:['Dobre… snažím sa.','Dobre, počúvam vás.','Ďakujem, že ste tam.'], unk:['Čo? Nerozumiem vám, čo mám povedať?','Prosím? Zopakujte to, nepočujem dobre.'], thanks:['Dobre, ďakujem. Čakáme.'], spk:['Držím telefón pri uchu, mám len jednu voľnú ruku!'], poloha:['Ešte neleží na zemi. Mám ho tam dať?'], ruky:['Kam presne mám dať ruky?'], here:['Veď vám vravím:']};
/* scéna sa riadi aj tým, čo volajúci naozaj povie: kto je pacient a kde leží */
const W_M=new Set('manžel manžela manželovi otec otca otcovi ocko oco dedko deda dedka syn syna synček synovi brat brata sused suseda muž muža mužovi pán pána kolega kolegu kamarát kamaráta chlapec chlapca chlap chlapa priateľ svokor strýko vnuk'.split(' ')), W_F=new Set('manželka manželku mama mamu mamka mamku matka matku babka babku babička babičku dcéra dcéru dcérka dcérku susedka susedku žena ženu pani sestra sestru kolegyňa kolegyňu kamarátka kamarátku dievča dievčatko priateľka priateľku svokra teta tetu vnučka vnučku'.split(' '));
const W_ENV=[[/záhrad|na dvore|dvore|pred domom|garáž/i,'dvor'],[/kuchyn/i,'kuchyna'],[/kúpeľn|vani|sprch|záchod/i,'kupelna'],[/v posteli|spáln|v postieľke/i,'spalna'],[/na schodoch|na chodbe|po schod/i,'chodba'],[/balkón/i,'balkon'],[/na ulici|chodník/i,'ulica']];
function specText(s, t, text){
  const w=(text||'').toLowerCase().split(/[^\p{L}]+/u), k=w.findIndex(x=>W_M.has(x)||W_F.has(x)); if(k>=0 && !s.self && !s.belly) s.sex=W_M.has(w[k]) ? 'm' : 'z';
  if(/^(byt|kuchyna|kupelna|spalna|chodba)$/.test(s.env)){ const e=W_ENV.find(([r])=>r.test(text||'')); if(e && (s.pose==='lezi' || !/postel|gauc|dojca|porod/.test(s.pose||''))){ s.env=e[1]; s.variant=''; } }
  return s;
}
const Rozhovor={
  note:null, q:[], key:'', el:null, un:[],
  init(){
    this.el=$('#scene'); if(!this.el) return;
    $('#sayForm').addEventListener('submit', e=>{ e.preventDefault(); audio(); const i=$('#say'), v=i.value.trim(); i.value=''; if(v) this.say([v]); });
    $('#micBtn').addEventListener('click', e=>{ e.preventDefault(); audio(); Hlas.toggle(); });
    $('#phonesBox').addEventListener('change', e=>{ PROG.phones=e.target.checked; saveProg(); });
    $('#phonesBox').checked=!!PROG.phones;
    Hlas.onText=a=>{ this.liveTxt(''); this.say(a); }; Hlas.onLive=t=>this.liveTxt(t); Hlas.onState=()=>this.mic();
    $('#scTap').addEventListener('pointerdown', e=>{ e.preventDefault(); ZH.tap(); });
    clipIndex(); this.mic();
  },
  liveTxt(t){ const el=$('#sayLive'); el.textContent=t ? '„'+t+'…“' : ''; el.hidden=!t; },
  mic(){
    const s=Hlas.state(), b=$('#micBtn'), why=Hlas.why(); b.dataset.s=s; b.setAttribute('aria-pressed', String(Hlas.want)); b.classList.toggle('na', !!why);
    const L={off:'Hovoriť', start:'Zapínam…', on:'Počúvam', wait:'Hovorí volajúci', err:'Hovoriť'}[s]; b.querySelector('span').textContent=L; b.title=why||'Hovor do mikrofónu, hra tvoje vety prepíše';
    $('#phonesLbl').hidden=!Hlas.want; if(Hlas.err) this.setNote(Hlas.err,'bad'); else if(s==='on' && !this.micInfo){ this.micInfo=true; this.setNote('Reč prepisuje prehliadač cez internet. Nehovor skutočné údaje pacientov.'); }
  },
  setNote(t, k){ this.note={t, k, at:performance.now()}; const el=$('#sayNote'); el.textContent=t||''; el.className='sc-note '+(k||''); el.hidden=!t; },
  talk(){ return G && G.mode==='play' ? G.calls.find(c=>c.state==='talk') : null; },
  inc(){ return G && G.mode==='play' ? G.incs.find(i=>i.intake) : null; },
  /* z mikrofónu prídu viaceré prepisy, vyberie sa ten, ktorému hra rozumie najlepšie */
  say(alts){
    if(ZH.S) return ZH.say(alts);
    const c=this.talk(), inc=this.inc(); if(!c && !inc) return;
    const run = t => c ? (c.kind==='repeat' ? this.planRepeat(c,t) : this.planCall(c,t)) : this.planInc(inc,t);
    let best=null; for(const t of alts){ const p=run(t); if(!best || p.length>0 && (!best.p.length || p.reduce((a,x)=>a+(x.s||0),0)>best.p.reduce((a,x)=>a+(x.s||0),0)+1)) best={t,p}; }
    const {t,p}=best, S=c||inc;
    if(!p.length){ this.un.push(t); S.log=S.log||[]; S.log.push({who:'op', text:t}); this.reply(S, pick1(SAY_R.unk), 'zmatok'); this.setNote('Tejto vete hra nerozumie. Skús ju povedať inak alebo použi tlačidlá.','bad'); dirty(); return; }
    this.setNote('Rozumiem: '+p.map(x=>x.l).join(' + '), p.some(x=>x.bad) ? 'bad' : 'ok');
    p.forEach((x,i)=>{ x.own = i ? '' : t; x.key=S.id; }); this.q=this.q.concat(p).slice(-5); this.pump();
  },
  reply(S, text, emo){ const m={who:'c', text, t:performance.now()}; S.log=S.log||[]; S.log.push(m); if(S.fa) S.fa.last=text; speak(S.state ? S : incVoice(S), text, text, emo||'strach'); Scena.say(emo||'strach', text.length); dirty(); },
  /* kroky z jednej vety idú po sebe, ďalší až keď volajúci odpovie */
  pump(){
    let g=0; while(this.q.length && g++<6){ const x=this.q[0], c=this.talk(), inc=this.inc(), S=c||inc; if(!S || S.id!==x.key){ this.q.shift(); continue; }
      if(S.pend || (S.fa && S.fa.busy && G.t<S.fa.busy) || x.wait && performance.now()<x.wait) return;
      this.q.shift(); withOwn(x.own, ()=>x.f()); if(x.own && !S.log.some(m=>m.who==='op' && m.text===x.own)) S.log.push({who:'op', text:x.own}); dirty(); }
  },
  /* ---- rozhovor pred určením naliehavosti ---- */
  planCall(c, raw){
    const out=[], seen=new Set(), add=(l,f,s,bad)=>{ if(!seen.has(l) && out.length<3){ seen.add(l); out.push({l,f,s:s||5,bad}); } };
    if(c.rada){ const L=radaList(c.tpl); for(const cl of [raw].concat(raw.split(/[.!;]|, a | a /))){ const m=optMatch(cl, L.map(x=>x.t)); if(m) add(clip(L[m.i].t,40), ()=>{ if(!c.rada.sel.includes(m.i)) radaToggle(c,m.i); }, m.s*10); }
      if(!out.length && rankIntents(raw,[INT_P]).some(x=>x.id==='bye'||x.id==='calm')) add('Koniec hovoru', ()=>radaDone(c)); return out; }
    if(isLeading(raw)){
      const tr=(CQ_TRAP[c.cat]||[]), i=tr.findIndex((x,k)=>!c.traps.includes(k));
      if(cqOpen(c) && i>=0) add('sugestívna otázka', ()=>askTrap(c,i), 8, true);
      else add('sugestívna otázka', ()=>{ opLog(c, raw); c.pend={own:'Asi áno… neviem.', emo:'zmatok', at:G.t+ASK_SEC.cq/60}; if(!c.prank){ G.score-=5; dec('sug'); say('Sugestívna otázka: volajúci v strese prikývne a odpoveď je nespoľahlivá. −5','bad'); } }, 8, true);
      return out;
    }
    /* ďalšie otázky z ponuky, keď sú povedané takmer rovnako */
    if(fqOpen(c)){ const m=optMatch(raw, c.fq.map((x,i)=>c.fqAsked.includes(i) ? null : x[0]), .8); if(m) { add(clip(c.fq[m.i][0],40), ()=>askFq(c,m.i), 9); return out; } }
    const cats=new Set(CQ_CAT[c.cat]||[]), bonus=id=>QS[id] ? (c.asked.includes(id) ? -1 : 1) : cats.has(id) ? 3 : 0;
    for(const cl of clauses(raw)){
      const r=rankIntents(cl, [INT_Q, INT_CQ, INT_P], bonus); if(!r.length) continue;
      let id=r[0].id; const s=r[0].score;
      /* presnejšia otázka najprv vyžaduje základnú */
      const base={dych2:'dych', odkial:'krv', kolko:'krv', mech:'what', rychlost:'what', odpadol:'ved', kdeje:'where', poranil:'uraz'}[id]; if(base && !c.asked.includes(base)) id=base;
      if(QS[id] && c.asked.includes(id) && !(c.pend && c.pend.q===id)){ const alt=r.find(x=>INT_CQ[x.id] && !c.cqAsked.includes(x.id) && x.score>=r[0].score-3); if(alt) id=alt.id; }
      if(QS[id]) add(INT_L[id], ()=> c.asked.includes(id) ? this.again(c, c.ans[id] || (id==='what' ? c.text : null)) : id==='ved' && c.hMark===1 ? this.reply(c,'Áno, veď sa s vami rozprávam.') : ask(c,id), s);
      else if(INT_CQ[id]) add(clip(cqText(c,id),44), ()=>{ if(!cqOpen(c)){ opLog(c, raw); this.setNote('Najprv zisti, čo sa stalo.','bad'); return; } c.cqAsked.includes(id) ? this.again(c, c.ans['cq:'+id]) : askCq(c,id); }, s);
      else if(id==='kontakt') add(INT_L[id], ()=> contactOpen(c) ? askContact(c) : this.reply(c,'Netreba, som priamo pri ňom.'), s);
      else if(id==='cb') add(INT_L[id], ()=> c.contact ? callBack(c) : this.setNote('Najprv zisti číslo na niekoho pri pacientovi.','bad'), s);
      else if(id==='interp') add(INT_L[id], ()=>interp(c), s);
      else if(id==='calm') add(INT_L[id], ()=>{ opLog(c, raw); this.reply(c, pick1(SAY_R.calm), 'ulava'); }, s);
      else if(id==='dispatch') add(INT_L[id], ()=>{ opLog(c, raw); this.setNote('Posádku vyšleš, keď určíš kategóriu a naliehavosť.','bad'); }, s);
      else if(id==='bye') add(INT_L[id], ()=>{ opLog(c, raw); this.setNote('Hovor uzavrieš určením naliehavosti. Pri O vyber riešenie bez výjazdu.','bad'); }, s);
      else add(INT_L[id]||'Pokyn', ()=>{ opLog(c, raw); this.setNote('Pokyny dáš hneď po určení kategórie a naliehavosti.','bad'); }, s);
    }
    return out;
  },
  again(c, a){ opLog(c,''); if(a) this.reply(c, SAY_R.here[0]+' '+a[0].toLowerCase()+a.slice(1), 'nervy'); },
  /* ---- po založení udalosti: TANR, AED a pokyny ---- */
  planInc(inc, raw){
    const out=[], seen=new Set(), add=(l,f,s,bad)=>{ if(!seen.has(l) && out.length<4){ seen.add(l); out.push({l,f,s:s||5,bad}); } };
    const log=()=>{ if(OWN) (inc.log=inc.log||[]).push({who:'op', text:OWN}); }, p=()=>inc.cpr, TAN=['spk','poloha','ruky','stlac'];
    const tanrOk = inc.lvl==='K' && inc.atPatient!==false && !inc.metAt && !(inc.cpr && inc.cpr.skip) && (inc.cpr || inc.cat==='nzo');
    for(const cl of clauses(raw)){
      const r=rankIntents(cl, [INT_P, INT_Q]), id=r[0] && r[0].id, s=r[0] ? r[0].score : 0;
      const breathe=/vdych|z ust do ust/.test(norm(cl));
      if(tanrOk && (!p() || p().step<=p().n) && (TAN.includes(id) || breathe || ['bad_pulse','bad_sit','bad_water'].includes(id))){
        const st=p() ? p().step : 0, want=breathe ? 3 : TAN.indexOf(id), opts=p() && p().step<p().n ? tanrSteps(inc)[st] : null;
        if(want>=0){ add(INT_L[id]||'Vdychy', ()=>this.tanrTo(inc, want, breathe, raw), s); continue; }
        if(opts){ const m=optMatch(cl, opts.map(o=>o[0]), .4); const bi=opts.findIndex(o=>!o[1]); if(m && !opts[m.i][1] || id==='bad_pulse' && st===2 && bi>=0 || id==='bad_sit' && st===1 && bi>=0){ add(INT_L[id], ()=>{ log(); tanrChoose(inc, bi); }, s, true); continue; } }
      }
      if((id==='aed_send' || id==='aed_use') && inc.cpr && !inc.cpr.skip && aedOf(inc) && !inc.aed){ add(INT_L.aed_send, ()=>{ log(); aedSend(inc); if(inc.aed && inc.aed.state==='fetch') this.reply(inc,'Dobre, posielam po neho niekoho!','ulava'); else this.reply(inc,'Nikto iný tu nie je, kto by poň išiel!','panika'); }, s); continue; }
      if(id==='aed_send' || id==='aed_use'){ add(INT_L.aed_send, ()=>{ log(); this.reply(inc, inc.aed && inc.aed.state==='fetch' ? 'Už poň beží, ešte tu nie je.' : 'O žiadnom defibrilátore tu nablízku neviem.','strach'); }, s); continue; }
      const fa=inc.fa && faOf(inc), m=fa && optMatch(cl, fa.map(x=>x[0]));
      if(m){ const it=fa[m.i]; add(clip(it[0],44), ()=>{ log(); if(inc.fa.given.includes(m.i)) this.reply(inc,'Áno, to už robíme.','strach'); else if(tanrPending(inc) && inc.cat==='nzo') this.setNote('Pri zástave začni najprv stláčaním hrudníka.','bad'); else { giveAid(inc,m.i); inc.log.push({who:'c', text:it[2], t:performance.now()}); } }, m.s*10, !it[1]); continue; }
      if(!id) continue;
      if(id==='calm'){ add(INT_L.calm, ()=>{ log(); this.reply(inc, pick1(SAY_R.calm),'ulava'); }, s); continue; }
      if(id==='dispatch'){ add(INT_L.dispatch, ()=>{ log(); if(inc.dispAt) this.reply(inc, SAY_R.thanks[0],'ulava'); else this.setNote('Posádku ešte treba vyslať tlačidlom Vyslať pri vozidle.','bad'); }, s); continue; }
      if(id==='bye'){ add(INT_L.bye, ()=>{ log(); endIntakeBtn(inc); }, s); continue; }
      if(QS[id] && inc.src){ add(INT_L[id], ()=>{ log(); this.reply(inc, answerFor(inc.src,id),'strach'); }, s); continue; }
    }
    if(!out.length && inc.fa){ const fa=faOf(inc), m=optMatch(raw, fa.map(x=>x[0]), .4); if(m && !inc.fa.given.includes(m.i)) add(clip(fa[m.i][0],44), ()=>{ log(); giveAid(inc,m.i); inc.log.push({who:'c', text:fa[m.i][2], t:performance.now()}); }, m.s*10, !fa[m.i][1]); }
    return out;
  },
  /* TANR hlasom: pokyn posunie správny krok, preskočený krok si volajúci vypýta */
  tanrTo(inc, want, breathe, raw){
    if(OWN) (inc.log=inc.log||[]).push({who:'op', text:OWN}); if(!inc.cpr) tanrStart(inc); const p=inc.cpr; if(!p || p.skip) return;
    if(p.step>=p.n){ this.reply(inc, p.at ? 'Stláčam, stláčam…' : 'Ako rýchlo mám stláčať?', 'panika'); if(!p.at) this.setNote('Udávaj tempo: ťukaj na červené tlačidlo alebo kláves S.','ok'); return; }
    const st=tanrSteps(inc)[p.step], good=st.findIndex(o=>o[1]), bad=st.findIndex(o=>!o[1]);
    if(want<p.step){ this.reply(inc,'Áno, to už mám. Čo ďalej?','panika'); return; }
    if(want>p.step){ this.reply(inc, pick1(SAY_R[['spk','poloha','ruky'][p.step]]), 'panika'); return; }
    const child=inc.tpl && inc.tpl.cpr;   // pri dojčati a utopenom sú vdychy správne, pri dospelom laik len stláča
    if(p.step===3 && breathe && !child){ tanrChoose(inc, bad); return; }
    if(p.step===2 && child==='infant' && /dlan|vahou/.test(norm(raw))){ tanrChoose(inc, bad); return; }
    tanrChoose(inc, good); this.reply(inc, ['Mám vás nahlas, telefón je vedľa mňa.','Leží na chrbte na tvrdom. Čo teraz?','Mám ruky na hrudníku… a teraz?','Stláčam! Ako rýchlo?'][p.step-1], 'panika');
  },
  planRepeat(c, raw){
    const out=[], qs=repeatQs(c), m=optMatch(raw, qs.map(q=>q[0]), .5), fa=repeatFa(c)||[], f=optMatch(raw, fa.map(x=>x[0]));
    if(m && !c.asked.includes(m.i)) out.push({l:clip(qs[m.i][0],40), f:()=>askRepeat(c,m.i), s:6});
    else if(/zmenil|deje|stalo|robi/.test(norm(raw)) && !c.asked.includes(0)) out.push({l:'Čo sa zmenilo', f:()=>askRepeat(c,0), s:5});
    else if(f) out.push({l:clip(fa[f.i][0],40), f:()=>repeatAid(c,f.i), s:6, bad:!fa[f.i][1]});
    else if(rankIntents(raw,[INT_P]).some(x=>['calm','dispatch','bye'].includes(x.id))) out.push({l:'Upokojenie', f:()=>calmCaller(c), s:4});
    return out;
  },

  /* ---- scéna k hovoru ---- */
  specOf(c){
    const t=c.tpl, sd=hashStr(c.id+(t ? t.title : 'x')); if(!t) return {env:'park', pose:null, sex:'m', age:12, cSex:'m', cAge:12, seed:sd, self:false};
    const s=scSpec(t), g=CALLER_G[t.title]; let cs=g==='M' ? 'm' : g==='Ž' ? 'z' : sd%2 ? 'm' : 'z'; const kid=s.age<18;
    if(s.self && g) s.sex=cs; const far=hTrue(t)===3 && !c.cb;
    if(c.cb===1) s.self=true; if(hTrue(t)===3 && s.self && !c.cb) s.self=false;
    specText(s, t, c.text);
    return {...s, cSex:cs, cAge:kid ? 34 : s.age>70 ? 48 : 24+sd%30, seed:sd%97, fat:/Ťažký pacient/.test(t.title) ? 1.35 : 1, belly:/orod|tehoten|Kontrakcie|Tretie dieťa/.test(t.title), arrest:!!t.arrest, far};
  },
  frame(now){
    if(!this.el) return; if(ZH.S) return ZH.frame(now);
    const c=this.talk(), inc=this.inc(), S=c&&c.kind!=='repeat' ? c : !c&&inc ? inc : c, app=$('#app'), show=!!S && G.mode==='play', k=!show ? '' : c ? (c.kind==='repeat' ? 'rep' : 'call') : 'inc';
    if(app.dataset.sc!==k){ app.dataset.sc=k; if(!k){ this.liveTxt(''); this.q=[]; } if(this.note && this.note.k!=='bad') this.setNote(''); this.key2=''; }
    if(this.el.hidden===show){ this.el.hidden=!show; if(show && Hlas.want) this.setNote(''); }
    Hlas.hold(VOICE); if(!show) return; this.pump();
    const src=c||inc.src; if(!src || c && c.kind==='repeat'){ this.cap(S); return; }
    if(Scena.init($('#scv'))){
      Scena.mount(src.id+(src.cb||''), this.specOf(src));
      const st=src.sc=src.sc||{}, a=src.asked, w=id=>a.includes(id) && !(src.pend && src.pend.q===id) ? src.ans[id]||1 : null, foreign=src.lang!=='sk' && !src.interp, T=id=>{ const v=w(id); return v && v!==1 && !foreign ? v : null; };
      if(!src.pend || src.pend.q!=='cb') Scena.know({where:w('where'), what:w('what'), ved:T('ved'), dych:T('dych'), obeh:T('obeh'), uraz:T('uraz'), krv:T('krv'), emo:src.mood});
      if(Scena.spec.far && w('pri') && Scena.ppl.p) Scena.ppl.p.g.visible=false;
      if(!c && !Scena.spec.self && !Scena.spec.far) this.acts(inc, st);
      const shot = c ? (!w('what') ? 'volajuci' : /ved|dych|obeh|krv|uraz/.test((a[a.length-1]||'')) && now-(st.t||0)<9000 ? 'pacient' : 'vsetko') : inc.cpr && inc.cpr.step>=3 && !inc.cpr.skip ? 'kpr' : 'vsetko'; if(a.length!==st.n){ st.n=a.length; st.t=now; } Scena.shot=shot;
      if(!(k==='inc' && now-(this.lf||0)<30)){ this.lf=now; Scena.frame(now); }
    }
    this.cap(S);
  },
  acts(inc, st){
    const p=inc.cpr, one=(k,f)=>{ if(!st[k]){ st[k]=1; f(); } };
    if(p && !p.skip && Scena.ppl.p){ if(p.step>=1) one('r',()=>Scena.act('repro')); if(p.step>=2) one('z',()=>Scena.act('zem')); if(p.step>=3) one('h',()=>Scena.act('ruky')); if(p.at) one('c',()=>{ Scena.wasCpr=true; Scena.act('kpr'); }); if(p.taps && p.taps.length!==st.tp){ st.tp=p.taps.length; if(p.at) Scena.tap(); } }
    if(inc.aed && inc.aed.state==='fetch') one('a',()=>Scena.act('po_aed')); if(inc.aed && inc.aed.state==='used') one('u',()=>{ Scena.act('aed_tu'); setTimeout(()=>Scena.act('aed_on'),2600); });
    if(inc.fa) for(const i of inc.fa.given) one('f'+i,()=>{ const it=faOf(inc)[i], t=norm(it[0]); if(!it[1] || p && !p.skip) return; const a=/ na bok|boku/.test(t) ? 'bok' : /prikryt|deku|dekou/.test(t) ? 'deka' : /tlac.* ran|ranu stlac|na ranu/.test(t) ? 'tlak' : /dver/.test(t) ? 'dvere' : /sadn|sedi/.test(t) ? 'sadni' : ''; if(a) Scena.act(a); });
    if(inc.metAt) one('m',()=>Scena.act('posadka'));
  },
  /* titulok s poslednou vetou volajúceho a zistené údaje */
  cap(S){
    const L=(S.log||[]).filter(m=>m.who==='c'), m=L[L.length-1], k=(m ? m.text : '')+(S.pend ? '…' : '')+S.id+(S.asked||[]).length; if(k===this.key2) return; this.key2=k;
    if(m && m!==this.lm){ this.lm=m; Scena.say(S.mood, m.text.length); }
    $('#scCap').textContent=S.pend ? '…' : m ? m.text : '';
    const a=(S.src||S).ans||{}, ch=[['ved','Vedomie'],['dych','Dýchanie'],['obeh','Koža'],['krv','Krvácanie']].filter(([q])=>a[q]); setHTML($('#scChips'), ch.map(([q,l])=>`<span class="sc-chip"><b>${l}</b> ${esc(clip(a[q],34))}</span>`).join(''));
  },
};
const pick1 = a => a[Math.floor(Math.random()*a.length)];
const incVoice = inc => ({id:'I'+inc.id, lang:'sk', vp:inc.vp, vr:inc.vr, vi:inc.vi, voiceSfx:inc.voiceSfx, textKey:inc.tpl && inc.tpl.texts && canonText(inc.tpl.texts[0]), tpl:inc.tpl});
