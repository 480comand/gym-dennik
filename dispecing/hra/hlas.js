/* Linka 155 – hlasový režim: mikrofón prepisuje, čo operátor hovorí (Web Speech API, slovenčina).
   Prepis robí prehliadač; Chrome naň posiela zvuk službe Googlu, preto treba internet. Brave má túto službu vypnutú a hlási chybu siete. Hra zvuk nikam neukladá. */
"use strict";
const Hlas={
  want:false, on:false, rec:null, live:'', err:'', busy:false, onText:null, onLive:null, onState:null, fails:0,
  SR:() => window.SpeechRecognition||window.webkitSpeechRecognition||null,
  /* stránka vložená v inej (napríklad na claude.ai) k mikrofónu prístup nedostane */
  why(){
    if(navigator.brave) return 'Brave prepis reči nepodporuje. Otvor túto stránku v prehliadači Chrome, tu môžeš písať.';
    if(!this.SR()) return 'Hlas funguje v prehliadači Chrome. Tu môžeš písať.';
    let framed=false; try{ framed=window.self!==window.top; }catch(e){ framed=true; }
    if(framed) return 'Táto stránka nemá prístup k mikrofónu. Hlas funguje v hre otvorenej priamo v prehliadači Chrome.';
    if(!window.isSecureContext) return 'Mikrofón ide len na zabezpečenej stránke (https) alebo na localhoste.';
    return '';
  },
  state(){ return !this.want ? 'off' : this.err ? 'err' : this.busy ? 'wait' : this.on ? 'on' : 'start'; },
  emit(){ if(this.onState) this.onState(this.state()); },
  toggle(){ if(this.want) return this.stop(); const w=this.why(); if(w){ this.err=w; this.emit(); return; } this.want=true; this.err=''; this.fails=this.net=0; this.open(); this.emit(); },
  stop(){ this.want=false; this.err=''; this.live=''; this.shut(); this.emit(); },
  shut(){ const r=this.rec; this.rec=null; this.on=false; if(r){ r.onend=r.onresult=r.onerror=r.onstart=null; try{ r.abort(); }catch(e){} } },
  /* kým hovorí volajúci z reproduktora, mikrofón čaká, aby neprepisoval jeho; so slúchadlami počúva stále */
  hold(playing){ const b=!!playing && !PROG.phones; if(b===this.busy) return; this.busy=b; if(!this.want || this.err) return this.emit(); if(b) this.shut(); else setTimeout(()=>{ if(this.want && !this.busy) this.open(); }, 180); this.emit(); },
  open(){
    if(this.rec || !this.want || this.busy) return; const SR=this.SR(); if(!SR) return;
    const r=new SR(); r.lang='sk-SK'; r.continuous=true; r.interimResults=true; r.maxAlternatives=4;
    r.onstart=()=>{ this.on=true; this.emit(); };
    r.onresult=e=>{ this.fails=this.net=0;
      let live=''; for(let i=e.resultIndex;i<e.results.length;i++){ const R=e.results[i];
        if(R.isFinal){ const alts=[]; for(let k=0;k<R.length;k++) if(R[k].transcript.trim()) alts.push(R[k].transcript.trim()); this.live=''; if(alts.length && this.onText) this.onText(alts); }
        else live+=R[0].transcript; }
      this.live=live.trim(); if(this.onLive) this.onLive(this.live);
    };
    r.onerror=e=>{ if(e.error==='network' && (this.net=(this.net||0)+1)<3) return;   // krátky výpadok: onend mikrofón zapne znova
      const M={'not-allowed':'Prehliadač nedovolil mikrofón. Povoľ ho pri adrese stránky (ikona zámku) a skús znova.','service-not-allowed':'Prehliadač nedovolil prepis reči. Skús Chrome.','audio-capture':'Nenašiel sa mikrofón. Skontroluj, či je zapojený.','network':'Prehliadač sa nespojil so službou na prepis reči. Skontroluj internet, a ak ide, otvor hru v prehliadači Chrome.','language-not-supported':'Tento prehliadač nevie prepisovať slovenčinu. Skús Chrome.'}[e.error];
      if(M){ this.err=M; this.want=false; this.shut(); this.emit(); } };
    r.onend=()=>{ if(this.rec===r){ this.rec=null; this.on=false; } if(!this.want || this.busy) return this.emit(); if(++this.fails>12){ this.err='Mikrofón sa stále odpája. Skús ho zapnúť znova.'; this.want=false; return this.emit(); } setTimeout(()=>this.open(), 120); };
    this.rec=r; try{ r.start(); }catch(e){ this.rec=null; }
  },
};
