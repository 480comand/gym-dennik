/* Zapíše vety volajúcich zo živého hovoru do audio/volajuci/scenar-zivy-hovor.csv.  node testy/vety-zivy-hovor.js */
const fs=require('fs'), path=require('path'), src=fs.readFileSync(path.join(__dirname,'../hra/zivyhovor.js'),'utf8');
const PRIB=new Function('"use strict"; const Scena={}, ZH={}; '+src.slice(src.indexOf('const INFO='), src.indexOf('/* dusenie: po úderoch'))+' return PRIB;')();
const E={panika:['panika','kričí, hovorí rýchlo, zajakáva sa a lapá po dychu'],strach:['strach','vystrašený, trasúci sa hlas, rýchlejšie tempo'],plac:['plač','plače, hlas sa láme, vzlyká medzi slovami'],zdesenie:['zdesenie','vykríkne od hrôzy, hlas preskakuje'],zmatok:['zmätenosť','neistý hlas, váha, hľadá slová'],nervy:['nervozita','podráždene, netrpezlivo, rýchlo'],ulava:['úľava','vydýchne si, hlas sa trasie od úľavy']};
const kto={milan:'žena',kubko:'muž',pila:'žena',porod:'muž'}, q=x=>/[;"\n]/.test(x) ? '"'+x.replace(/"/g,'""')+'"' : x, out=['subor;emocia;ako_zahrat;udalost;situacia;text;hovori;hlas']; let n=0;
for(const st of PRIB) for(const [id,[t,e]] of Object.entries(st.L)){ n++; out.push([id+'.mp3',...E[e],'Živý hovor: '+st.title,st.sub,t,st.title,kto[st.id]].map(q).join(';')); }
fs.writeFileSync(path.join(__dirname,'../audio/volajuci/scenar-zivy-hovor.csv'),'\ufeff'+out.join('\r\n')+'\r\n'); console.log(n+' viet');
