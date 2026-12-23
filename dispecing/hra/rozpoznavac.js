/* Linka 155 – rozpoznávač viet operátora. Beží v prehliadači, bez internetu a bez AI.
   Veta sa rozdelí na časti, každá dostane zámer podľa kmeňov slov (bez diakritiky, s tolerovaným preklepom).
   Pokyny a rady sa porovnávajú so zoznamom možností podľa spoločných slov a záporu. */
"use strict";
const norm = s => (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9?.,!\s]/g,' ').replace(/\s+/g,' ').trim();
/* otázky základného formulára */
const INT_Q={
  where:['kde ste','kde byvate','kde sa nachadz','kde to je','kde ste presne','adres','odkial volate','odkial ste','ulic','ktore mest','ktorej obc','ktora obec','ake mest','kam mame prist','kam ma prist','kam prist','kam mam poslat','kde vas najd','kde sa to stal','cislo dom'],
  what:['co sa stal','co sa dej','co sa prihod','o co ide','co je s nim','co je s nou','co je s manzel','co mu je','co jej je','co vam je','popiste','povedzte co','s cim volate','s cim vam pomoz','ako vam pomoz','ako mozem pomoc','co sa robi','co mate za problem','aky mate problem','co potrebuj'],
  pri:['ste pri','ste s nim','ste s nou','ste u neho','ste u nej','ste vedla','vidite ho','vidite ju','ste priamo','ste tam s nim','ste tam s nou','ste na mieste'],
  ved:['vedom','bezvedom','reagu','odpoved','vnim','preber','prebr','prebud','zobud','otvar oci','otvori oci','oslov','zatras','pri sebe','da sa s nim','da sa s nou','komunik','pohne sa','hovori s vami','rozprava s vami','stipn'],
  dych:['dych','dysi','nadych','zdvih hrudnik','hybe sa hrudnik'],
  obeh:['farb','bled','siv','modr','fialov','pery','spoten','koz','poti sa','ako vyzera'],
  uraz:['uraz','spadol','spadla','padol','padla','udrel','zranil','zranen','narazil'],
  krv:['krv','krvac'],
  miesto:['pristup','dostat k vam','k vam dostat','dostanem','dostane k vam','hroz','bezpec','pes ','psa','zamknut','poschod','vytah','nebezpec','otvoren dver','zvonc','da sa k nemu dostat'],
};
const INT_CQ={
  kedy:['kedy','odkedy','ako dlho','pred kolk','nahl','od kedy','ako dlho uz'], lieky:['ake liek','ber liek','lieky ber','uziva','bral liek','vzal liek','berie niec','bere liek'],
  riedenie:['na ried krv','ried krv','riedeni','na ried','warfar','proti zrazan'], choroby:['choro','liec sa','lieci s','zdravotn problem','diagnoz','s niecim liec','je chor'],
  vek:['kolko rok','kolko ma rok','kolko mate rok','vek','aky star','aka star','ake star','ako star'], predtym:['uz niekedy','stalo sa uz','uz mal','prvy krat','prvykrat','stalo to uz','opakovan'],
  pomoc:['ste sam','ste tam sam','je tam niekto','je tam este niek','niekto iny','kto je s vami','kto je tam','kto este','je s vami niek','je pri vas niek','mate tam niek','niekto pomoc','niekto nablizk','este niekto'],
  dych2:['dych normal','normal dych','dych pravidel','pravidel dych','zalap','lapa','chrap','chrc','dych poriad','dych dobre','ako dych','ako sa dych','dych v poriad'],
  kpr:['stlac niekto','stlaca mu','stlaca niekto','masiru niekto','robi niekto masaz','niekto ozivu','ozivuje','stlaca hrud'], aed:['defibril','aed'],
  znamky:['studen','stuhnut','skvrn','tuhy','posmrt'], cukor:['cukrovk','diabet','ma cukor'], glukomer:['glukomer','kolko cukor','hladin cukr','zmeral cukor','namera cukor','aky ma cukor','kolko ma cukor'],
  hlava:['udrel hlav','hlav udrel','narazil hlav','udrela hlav','buchol hlav','do hlav'], srdcebol:['predtym bol','bolel hrud','busen srdc','pred tym bol','stazoval hrud'],
  veta:['cel vet','povedat vet','rozprava vet','hovorit vet','dokaz rozprav','moze rozprav','vie rozprav','vie hovorit'], astma:['astm','choroba pluc','pluc'], inhal:['inhal','kyslik','sprej','ventolin'],
  hrud:['bol hrud','hrud bol','bolest hrud','tlak na hrud','hrudi','hrudnik bol'], teplota:['teplot','horuck'], cudzie:['vdychol','prehltol','prehltn','zaskocil','cudz teles','co jedol','jedol niec','v krku','hral s'],
  odkial:['odkial krvac','kde krvac','odkial tec','z coho krvac','z ktorej','odkial to krvac'], kolko:['kolko krv','vela krv','ako vela krvac','stratil krv','ako silno krvac','strieka','krvac vela','krvac silno'],
  tlak:['kolko tlak','tlakomer','aky tlak','aky ma tlak','aky mate tlak','zmeral tlak','namera tlak','kolko ma tlak'], zaludok:['zaludo','vred'],
  kde:['kde bol','kde presne bol','vystrel','kam bol','co vas bol','co ho bol','co ju bol','kde to bol','kde vas bol','aka je bolest'], zvracia:['zvrac','vracal','dava','vracia'], moc:['udrz moc','moc','stolic','cik'],
  cit:['rozkrok','cit noh','cit dotyk','necit','brni','mravc'], rytmus:['nepravidel','arytm','pravidel pulz','choroba srdc'], mocKrv:['krv v moc','moc krv','krvav moc'],
  srdce:['infarkt','stent','liec srdc','choroba srdc','problem srdc','srdc'], ine:['ine tazkost','este nieco','okrem toho','dalsie tazkost'], odpadol:['odpad','stratil vedom','omdlel','omdlela','bol v bezvedom','kolabov'],
  pulz:['pulz','tep ','bije srdc','srdce bije'], fast:['kutik','ovisn','ovisl','slab ruk','poruch rec','usmej','usmiat','usmeje','zdvihn ruk','zdvihne ob','artikul','rozprava normal','hovori normal','rozumiet mu','rec','tvar krivi','kriv ust'],
  epi:['epilep'], trvanie:['dlho krc','ako dlho krc','dlho trv','trv','preb medzi','kolko minut','ako dlho sa tras'], poranil:['poran','zranil pri','nezranil','ublizil pri'],
  ublizit:['ubliz','samovraz','zabit','skonc zo zivot','nieco si urob','si nieco urob','zomriet'], alkohol:['alkohol','pil ','drog','opil','opit','pili'], zbran:['zbran','noz ','ohroz','ozbroj'], liecba:['psychiat','psycholog'],
  spustac:['na co reag','spust','bodl','ustipl','po com','stipl','na co je to','z coho'], opuch:['opuch','opuchn','napuch','jazyk'], pero:['adrenal','epipen','pero','alergi'], inzulin:['inzul','pichal','pichla'],
  prehlta:['prehlt','napije','napit','vie pit'], smad:['smad'], zranenych:['kolko zranen','kolko ludi','kolko osob','kolko je tam','dalsi zranen'], zakl:['zaklies','zasek','uvazn','dostane von','zaklin','vystup'],
  hori:['hori','poziar','dym','vytek','benzin','horiet'], rychlost:['rychlost','ako rychlo','ako sa to stal','v akej rych'], hybe:['hybe ruk','hybe noh','hybat','pohne ruk','pohne noh','cit ruk','hybe'],
  kdeje:['v aute','na ceste je','kde presne je','mimo cest','kde lezi'], vodic:['vodic','sofer'], mech:['ako sa to stal','z akej vysk','z vysk','ako spadol','ako spadla','cim sa','na co spadol','z kolk metr'],
  kdezr:['kde zran','kde je zran','co ma zran','kde ma ran','aka je to ran','kde presne zran','kde je ran'], co:['co uzil','co zjed','co vypil','co presne uzil','kolko uzil','kolko tablet','ake tablet','ake lieky uzil','co bral','co pozil','kolko vypil','kolko zjed','co to bolo'],
  obal:['obal','krabic','blister','flas'], vaha:['vazi','kolko vazi','hmotnost','kil'], umysel:['umyseln','schval','naschval','chcel sa','chcela sa'], viac:['viac ludi','niek zle','aj vam zle','ostatn','je zle aj','vsetkym zle'],
  pije:['pije','moci','plienk','prijima tekut'], varovne:['vyraz','stuhnut krk','krk','flak','bodk','spav','ohnut hlav'], tyzden:['tyzd','ktorom mesiac','kolke diet','kolkat','prve diet'],
  voda:['plodov','odtiekl','praskla vod','odisla vod','voda'], kontrakcie:['kontrakc','stah','bolesti kazd','ako cast'], tlacit:['nutkan','hlavick','vidno','vidite hlav','tlaci','chce tlac'], pohyby:['pohyb','kope','hybe diet','hybe sa diet'],
  komplik:['komplik','priebeh tehot','rizikov'], tehotna:['tehotn','mesk','period','menstr'],
};
/* pokyny a spoločné zámery */
const INT_P={
  kontakt:['cislo na','telefonn cislo','mate na neho cislo','mate cislo','telefon na pac','telefon na niek','kontakt na','jeho cislo','jej cislo'], cb:['zavolam tam','zavolam mu','zavolam jej','zavolam na','prepojim vas','volam na to','zavolam pac'],
  interp:['tlmoc','preklad','po slovensky','english','magyar'],
  calm:['upokoj','nebojte','zvladne','som s vami','som tu s vami','pomozem vam','dychajte pokojne','spolu to','nezavesim','ostanem s vami','ste sikov','robite to dobre','dobre to robite','vyborne'],
  dispatch:['posiel','vysiel','zachrank ide','zachrank je na','zachrank uz','uz idu','uz ide','idu k vam','ide k vam','sanitk','posadk','lekar ide','pomoc ide','zavolam zachrank','pomoc je na cest','poslem','vrtulnik'],
  spk:['reprodukt','hlasit','odposluch','handsfree','hands free','telefon vedla','telefon na zem','polozte telefon','polozte mobil','mobil vedla','mobil na zem'],
  poloha:['na zem','na chrbat','na podlah','stiahn','z gauc','zo sedack','z postel','tvrd podlozk','na tvrd','dajte ho dole','polozte ho','ulozte ho','lahnite ho','na stol'],
  ruky:['dlan','ruky na hrud','ruku na hrud','ruky do stred','stred hrud','klakn','jednu na druh','ruku na ruk','preplet','hrudnu kost','spojnic','dva prsty'],
  stlac:['stlacajte','stlacat','stlacte hrud','stlacanie','tlacte','masaz','kpr','resusci','ozivo','pumpuj','raz dva','pocitaj','do rytm','rychlo a silno','silno a rychlo','dvakrat za sekund','za minut','neprestav','pokracuj'],
  aed_send:['po defibril','po aed','pre defibril','pre aed','defibril prines','defibril dones','aed prines','aed dones','defibril bez','aed bez','prineste defibril','doneste defibril','prines defibril','dones defibril','dones aed','prines aed'],
  aed_use:['zapnite pristroj','zapnite defib','zapnite aed','elektrod','nalepte','nalepit','robte co hovor','robte to co hovor','pocuvajte pristroj','postupujte podla','podla pokynov','stlacte tlacidl','vyboj'],
  dvere:['otvor dver','odomkn','otvorit dver','nech otvor','caka pred','pockaj na zachrank','mavat','navigu','ukaz cest','vchod'],
  striedanie:['strieda','vystried','vymen sa','vymente sa'], bad_water:['vod','napi','pit','napoj'], bad_sit:['posad','podoprit','opri','do sedu'], bad_pulse:['pulz','tep ','nahmat'],
  breaths:['z ust do ust','dych do ust','vdych','vdychn','umele dych','dychajte mu'], bad_wait:['nech spi','nechajte ho spat','nechajte ho tak','nerobte nic','pockajte co sa stane','nech si oddych'],
  bye:['dovid','zlozim','mozete zlozit','mozete zavesit','zavesim','koncim hovor','ukoncim','zbohom'],
};
const INT_L={where:'Adresa',what:'Čo sa stalo',pri:'Kto je pri pacientovi',ved:'Vedomie',dych:'Dýchanie',obeh:'Koža a obeh',uraz:'Úraz',krv:'Krvácanie',miesto:'Prístup',
  kontakt:'Kontakt na pacienta',cb:'Zavolanie späť',interp:'Tlmočník',calm:'Upokojenie',dispatch:'Vyslanie posádky',spk:'Reproduktor',poloha:'Na zem, na chrbát',ruky:'Ruky na hrudník',stlac:'Stláčanie hrudníka',aed_send:'Po defibrilátor',aed_use:'Zapnúť defibrilátor',dvere:'Otvoriť dvere',striedanie:'Striedanie',
  bad_water:'Dať napiť',bad_sit:'Posadiť',bad_pulse:'Hľadať pulz',breaths:'Vdychy z úst do úst',bad_wait:'Čakať',bye:'Koniec hovoru',dych2:'Dýcha normálne?',neg_ok:'Správny zákaz'};
/* škodlivý pokyn neplatí, keď je sloveso v zápore („nedávajte mu vodu“) */
const NEG_OK=new Set(['bad_water','bad_sit','bad_pulse','bad_wait']);
const FALSE_NE=/^(nech|nechaj\w*|nechat|neviem|nejak\w*|niek\w*|nemocnic\w*|nesk\w*|nepretrz\w*|neust\w*|nez|nervo\w*|neurol\w*|nesi\w*|nesie)$/;
const isNe = w => /^ne[a-z]{3,}$/.test(w) && !FALSE_NE.test(w);

function lev(a, b){   // vzdialenosť s prehodením dvoch susedných písmen ako jednou chybou
  const m=a.length, n=b.length, d=Array.from({length:m+1},(_,i)=>[i]);
  for(let j=1;j<=n;j++) d[0][j]=j;
  for(let i=1;i<=m;i++) for(let j=1;j<=n;j++){
    d[i][j]=Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j], d[i-2][j-2]+1);
  }
  return d[m][n];
}
/* kmeň sa zhoduje so slovom, ak ním slovo začína (aj po zápore ne-); kmeň od 5 písmen znesie jeden preklep, s nižšou váhou */
function stemHit(stem, words, from){
  let fz=-1;
  for(let i=from;i<words.length;i++){
    const w=words[i];
    if(w.startsWith(stem)) return {i, fuzzy:false};
    if(w.startsWith('ne') && w.slice(2).startsWith(stem) && stem.length>=3) return {i, fuzzy:false};
    if(fz<0 && stem.length>=5 && w[0]===stem[0] && w.length>=stem.length-1 &&
       (lev(stem, w.slice(0, stem.length))<=1 || lev(stem, w.slice(0, stem.length+1))<=1)) fz=i;
  }
  return fz>=0 ? {i:fz, fuzzy:true} : null;
}
/* vzor sú kmene za sebou v tomto poradí (nie nutne hneď vedľa seba); medzera na konci = celé slovo */
function patternScore(pat, words){
  const whole=pat.endsWith(' '), stems=pat.split(' ').filter(Boolean); let pos=0, score=0;
  for(let k=0;k<stems.length;k++){
    const st=stems[k], h = whole && k===stems.length-1 ? (i=>i>=0 ? {i, fuzzy:false} : null)(words.indexOf(st, pos)) : stemHit(st, words, pos);
    if(!h) return 0;
    score+=st.length-(h.fuzzy ? 2 : 0); pos=h.i+1;
  }
  return score+(stems.length-1)*2;
}
const wordsOf = t => norm(t).replace(/[?.,!]/g,' ').split(' ').filter(Boolean);
const clauses = raw => norm(raw).split(/[?.!]|,| a (?=\S)| aj | potom | najprv /).map(s=>s.trim()).filter(Boolean);
/* zoradené zámery vety; sets = [{id:[vzory]}…], bonus(id) pridá body podľa situácie */
function rankIntents(text, sets, bonus){
  const words=wordsOf(text), out=[]; if(!words.length) return out;
  for(const set of sets) for(const id in set){ let s=0; for(const p of set[id]) s=Math.max(s, patternScore(p, words)); if(s>0){ s+=bonus ? bonus(id) : 0; if(s>=3) out.push({id, score:s}); } }
  out.sort((a,b)=>b.score-a.score);
  if(out[0] && NEG_OK.has(out[0].id) && words.some(isNe)) out.unshift({id:'neg_ok', score:out[0].score});
  return out;
}
/* sugestívna otázka: „…, však?“, „…, že?“, „určite…“ */
function isLeading(raw){
  const t=norm(raw);
  return /(^|\s)(vsak|vsakze|ze|ze ano|ze nie|vsak ano)\s*\??\s*$/.test(t) || /(^|\s)(urcite|predpokladam|hadam)\s.*\?/.test(t) || /\bnie je to (nic|az take) (vazn|zl)/.test(t);
}

/* ---------- porovnanie vety so zoznamom možností (pokyny, rady) ---------- */
const STOP=new Set('a aj ale ak by bude budem da dat ho ju jej mu jeho im ich ne nie sa si to ten ta na do z zo v vo s so k ku pri po od pod nad o u i nech hned je su ste som sme vas vam vami mi my vy on ona ono potom teraz este uz tak co ako kym kde prosim pani pane mozte mozete skuste musite treba trochu velmi radsej len iba asi cez az tam tu ked keby ktory ktora ktore ktoru vsak no ani alebo ci pre aby sam sama svoj svojho urobte najprv este nim nou nho neho nej ho niekto niekoho niekde niekam viac'.split(' '));
const CANON=[[/^(stried|vystried|vymen)/,'stried'],[/^(napi|napoj|pit|pite|pije|vypi|vod[auyo]|vodo|dusk|tekutin|nalej|nalie)/,'pit'],[/^(bok|boku|bokom|stabiliz)/,'bok'],[/^(lah|lez|ulozt|ulozi|poloz|polozi)/,'lah'],[/^(sadn|sed|posad|polosed|sadat)/,'sed'],[/^(vsta|postav|nohy$)/,'vsta'],
  [/^(prejd|prejs|rozchod|poprech|prechad)/,'chodit'],[/^(dvih|zdvih|zodvih|nadvih)/,'dvih'],[/^(hyb|hnut|pohn|pohyb)/,'hyb'],[/^(zatlac|pritlac|tlac|stlac)/,'tlac'],[/^(latk|uterak|handr|obvaz|vreckov|trick|satk|textil|gaz)/,'latka'],
  [/^(prikry|zakry|dek[aouy]|prikri)/,'prikry'],[/^(dver|odomk|odomyk|brank|vchod)/,'dver'],[/^(liek|tablet|pras[ko])/,'liek'],[/^(doklad|dokument|karti|preukaz)/,'doklad'],[/^(svetl|vystraz|trojuh|blikac)/,'vystr'],
  [/^(dych|nadych|vydych)/,'dych'],[/^(sleduj|pozoruj|kontrol)/,'sled'],[/^(ostan|zostan|budte)/,'ostan'],[/^(cukor|cukr|sladk|dzus|caj|kofol|malinov)/,'sladk'],[/^(pichn|pichaj)/,'pichn'],[/^(pero|perom|pera|epipen|adrenal|autoinj)$/,'pero'],[/^(epipen|adrenal|autoinj)/,'pero'],
  [/^(aspir|acylp|anopyr)/,'aspir'],[/^(prilb|helm)/,'prilb'],[/^(zvrac|vyvrac|vracal|vracan)/,'zvrac'],[/^(kasl|kasel|odkas)/,'kasl'],[/^(opas|remen|turniket|zaskrt|skrtid|podviaz)/,'opas'],[/^(glukom|zmeraj|odmeraj|premer|meraj)/,'mer'],
  [/^(krc|zachvat|tras|tres)/,'krc'],[/^(udri|udrit|buch|tresn|capn|udery|uder)/,'udri'],[/^(lopat|chrbt|chrbat)/,'chrb'],[/^(obkl|chladi|chladn|lad|studen)/,'stud'],[/^(defib|aed)/,'aed'],[/^(zachran|sanit|posad)/,'zachr'],[/^(polozk|podloz|vankus)/,'podl'],
  [/^(inhal|sprej|ventol|kyslik)/,'inhal'],[/^(kav)/,'kava'],[/^(rozprav|hovor|upokoj|komunik)/,'hovor'],[/^(vonk|von|vzduch|vyvetr|vetraj)/,'von'],[/^(vytiah|vyber|povytah|vytah)/,'vytiah'],[/^(pustit|pustaj|povol|prestan|prestav)/,'pust'],[/^(mlie)/,'mliek'],[/^(jed|jes|zjed|jest)/,'jest'],[/^(hodink|cas|kedy|zapamat|zapis|poznac)/,'cas']];
const FALSE_POS=/^(posadk)/;
function toks(text){
  const out=[];
  for(const cl of clauses(text)){
    const ws=cl.split(' ').filter(Boolean), neg=ws.some(w=>isNe(w) || w==='nic' || w==='nikdy') || (/\b(nechaj|ponechaj)/.test(cl) && /\b(prilb|helm)/.test(cl));   // „prilbu mu nechajte“ = nesnímajte
    for(let w of ws){
      if(isNe(w)) w=w.slice(2); if(STOP.has(w) || w.length<2 || /^nech/.test(w) || w==='nic' || w==='nikdy') continue;
      if(/^(daj|dav|podaj|pod[aá]vaj)/.test(w)){ out.push({s:'daj', neg}); continue; }
      let s=null; if(!FALSE_POS.test(w)) for(const [re,c] of CANON) if(re.test(w)){ s=c; break; }
      out.push({s:s || (w.length>=7 ? w.slice(0,5) : w.length>=5 ? w.slice(0,4) : w), neg});
    }
  }
  return out;
}
const sameStem = (a,b) => a===b || (a.length>=4 && b.length>=4 && a[0]===b[0] && (a.startsWith(b) || b.startsWith(a) || (a.length>=5 && b.length>=5 && lev(a,b)<=1)));
/* najlepšia možnosť zo zoznamu textov alebo null; min = prah zhody 0–1 */
function optMatch(text, options, min=.46){
  const T=toks(text); if(!T.length) return null;
  const O=options.map(o=>o==null ? [] : toks(o)), N=O.length, df=s=>O.filter(o=>o.some(t=>sameStem(t.s,s))).length;
  const w=s=>{ const n=df(s); return (s==='daj' ? .25 : 1)*(n ? Math.log(1+N/n)+.3 : .55); };
  const res=O.map((o,i)=>{ if(!o.length) return {i, s:0};
    let hit=0, tot=0, ot=0, oh=0; const anySame=T.some(t=>t.s!=='daj' && o.some(u=>sameStem(u.s,t.s) && u.neg===t.neg)); for(const t of T){ const x=w(t.s); tot+=x; const same=o.filter(u=>sameStem(u.s,t.s)); if(same.length) hit += same.some(u=>u.neg===t.neg) ? x : anySame ? x*.4 : -x*.7; }
    for(const u of o){ const x=w(u.s); ot+=x; if(T.some(t=>sameStem(t.s,u.s) && t.neg===u.neg)) oh+=x; }
    return {i, s:.78*hit/tot+.22*oh/ot}; }).sort((a,b)=>b.s-a.s);
  const a=res[0], b=res[1]; if(!a || a.s<min || (b && a.s-b.s<.03)) return null; return a;
}
if(typeof module!=='undefined') module.exports={norm, clauses, rankIntents, isLeading, optMatch, toks, INT_Q, INT_CQ, INT_P, INT_L};
