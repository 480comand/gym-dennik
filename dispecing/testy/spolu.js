/* spoločné pre testy v prehliadači; treba Playwright a spustený server v priečinku repozitára:
   python3 -m http.server 8765   (inú adresu nastav v premennej HRA_URL) */
const {chromium}=require('playwright');
const URL_=process.env.HRA_URL||'http://localhost:8765/dispecing/hra.html';
exports.otvor=async(vp)=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}), c=await b.newContext({viewport:vp, serviceWorkers:'block'}), p=await c.newPage(), chyby=[];
  p.on('pageerror',e=>chyby.push(e.message)); await p.goto(URL_); await p.waitForFunction(()=>typeof ZH!=='undefined' && !!Rozhovor.el, null, {timeout:30000});
  await p.evaluate(()=>{ R3=null; });   // mapa sa v testoch nekreslí, inak je softvérové WebGL príliš pomalé
  return {b,p,chyby};
};
let zle=0; exports.over=(co,ok,info)=>{ if(!ok) zle++; console.log((ok ? 'ok    ' : 'CHYBA ')+co+(ok || info===undefined ? '' : ' → '+JSON.stringify(info))); };
exports.koniec=()=>{ console.log(zle ? zle+' chýb' : 'všetko v poriadku'); process.exit(zle ? 1 : 0); };
