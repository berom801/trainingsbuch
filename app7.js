function restoreBackup(txt){
const msg=$("#exportMsg");
try{
const d=JSON.parse(txt); if(!d||d.app!=="trainingsbuch") throw 0;
let n=0;
Object.entries(d.sessions||{}).forEach(([k,v])=>{ if(!sessions[k]&&/^\d{4}-\d\d-\d\d$/.test(k)){ sessions[k]=v; saveDoc("s_"+k,v); n++; } });
if(d.plan){ plan=Object.assign({over:{},custom:[],order:[],days:null},d.plan); saveDoc("plan",plan); }
if(d.recs){ recs=Object.assign({},d.recs,recs); saveDoc("recs",{recs}); }
render(); $("#exportMsg").textContent=`Sicherung eingespielt: ${n} Trainingstage ergänzt.`;
}catch(e){ msg.textContent="Das ist keine gültige Trainingsbuch-Sicherung."; }
}
let drag=null, lp=null, suppressClick=false;
function canDrag(t){ const card=t.closest(".list > .card"); if(!card || t.closest("input,textarea,select,.ex-body")) return null; return card; }
function startLP(card,x,y){
if(lp) clearTimeout(lp.t);
lp={sx:x,sy:y,t:setTimeout(()=>{ lp=null; const r=card.getBoundingClientRect(); drag={card,list:card.parentElement,from:card.parentElement.dataset.list,off:y-r.top,y};
card.classList.add("dragging"); try{navigator.vibrate&&navigator.vibrate(30);}catch(e){} },400)};
}
function lpMove(x,y){ if(lp && Math.hypot(x-lp.sx,y-lp.sy)>10){ clearTimeout(lp.t); lp=null; } }
const main=$("#main");
main.addEventListener("touchstart",ev=>{ if(ev.touches.length!==1) return; const card=canDrag(ev.target); if(!card) return; const p=ev.touches[0]; startLP(card,p.clientX,p.clientY); },{passive:true});
document.addEventListener("touchmove",ev=>{ const p=ev.touches[0]; if(!p) return;
if(drag){ ev.preventDefault(); dragMove(p.clientY); return; }
lpMove(p.clientX,p.clientY);
},{passive:false});
document.addEventListener("touchend",dragEnd);
document.addEventListener("touchcancel",dragEnd);
main.addEventListener("pointerdown",ev=>{ if(ev.pointerType!=="mouse"||ev.button>0) return; const card=canDrag(ev.target); if(card) startLP(card,ev.clientX,ev.clientY); });
document.addEventListener("pointermove",ev=>{ if(ev.pointerType!=="mouse") return; if(drag){ ev.preventDefault(); dragMove(ev.clientY); } else lpMove(ev.clientX,ev.clientY); });
document.addEventListener("pointerup",ev=>{ if(ev.pointerType==="mouse") dragEnd(); });
function listAt(y){
const ls=[...main.querySelectorAll(".list")]; let best=drag.list, bd=1e9;
for(const l of ls){ const r=l.getBoundingClientRect(); const d=y<r.top?r.top-y:(y>r.bottom?y-r.bottom:0); if(d<bd){bd=d;best=l;} }
return best;
}
function dragMove(y){
const {card,off}=drag; drag.y=y;
card.style.transform="";
const list=listAt(y); drag.list=list;
let before=null;
for(const c of list.children){ if(c===card) continue; const r=c.getBoundingClientRect(); if(y<r.top+r.height/2){ before=c; break; } }
if(card.parentElement!==list || card.nextElementSibling!==before) list.insertBefore(card,before);
const r=card.getBoundingClientRect(); card.style.transform=`translateY(${y-off-r.top}px)`;
if(y<90) window.scrollBy(0,-12); else if(y>innerHeight-150) window.scrollBy(0,12);
}
function dragEnd(){
if(lp){ clearTimeout(lp.t); lp=null; }
if(!drag) return;
const {card,from}=drag; drag=null;
card.style.transform=""; card.classList.remove("dragging");
suppressClick=true; setTimeout(()=>suppressClick=false,400);
applyOrder(card.parentElement.dataset.list, from, card.dataset.ex);
}
document.addEventListener("contextmenu",e=>{ if(e.target.closest(".list .card")) e.preventDefault(); });
function applyOrder(key,from,moved){
const ids=[...main.querySelectorAll(".list > .card")].map(c=>c.dataset.ex).filter(Boolean);
const merge=(all)=>{ const set=new Set(ids); let k=0; return all.map(id=>set.has(id)?ids[k++]:id); };
if(key&&key.startsWith("day:")){ const d=ensureDays().find(x=>x.id===key.slice(4)); if(d) d.ids=merge(d.ids); }
else {
if(key!==from && key&&key.startsWith("sec:") && moved){ plan.over[moved]=Object.assign({},plan.over[moved]||{},{sec:+key.slice(4)}); }
plan.order=merge(exercises().map(e=>e.id));
}
saveDoc("plan",plan); render();
}
let iv=null;
function startInterval(ex){
const e=getEntry(ex.id,true), parts=String(ex.iv||"2:1").split(":").map(x=>num(x));
const work=(parts[0]||2)*60, rest=(parts[1]||1)*60, total=Math.round((num(e.sets[0].t)||ex.min||10)*60);
clearInterval(tInt); iv={start:Date.now(),work,rest,total,phase:null};
$("#timer").classList.add("on"); $("#timer").classList.remove("end"); $("#tMinus").hidden=true; $("#tPlus").hidden=true;
tInt=setInterval(tickIv,250); tickIv();
}
function tickIv(){
const el=(Date.now()-iv.start)/1000, mm=x=>`${Math.floor(x/60)}:${String(Math.floor(x%60)).padStart(2,"0")}`;
if(el>=iv.total){ $("#timerT").innerHTML=`Fertig<small>${mm(iv.total)} geschafft</small>`; $("#timer").classList.add("end"); beep(); try{navigator.vibrate&&navigator.vibrate([300,100,300]);}catch(e){} clearInterval(tInt); iv=null; return; }
const cyc=iv.work+iv.rest, pos=el%cyc, fast=pos<iv.work, left=fast?iv.work-pos:cyc-pos, ph=fast?"Zügig":"Locker";
if(iv.phase!==ph){ if(iv.phase){ beep(); try{navigator.vibrate&&navigator.vibrate(200);}catch(e){} } iv.phase=ph; }
$("#timerT").innerHTML=`${mm(Math.ceil(left))}<small>${ph} · noch ${mm(Math.ceil(iv.total-el))}</small>`;
}
initStore();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
let installEvt=null;
window.addEventListener("beforeinstallprompt",e=>{ installEvt=e; $("#installBtn").hidden=false; });
$("#installBtn").onclick=async()=>{ if(!installEvt) return; installEvt.prompt(); try{ await installEvt.userChoice; }catch(e){} installEvt=null; $("#installBtn").hidden=true; };
window.addEventListener("appinstalled",()=>{ $("#installBtn").hidden=true; });
const THEMES=[["aubergine","Aubergine","#4a2c6b"],["lagune","Lagune","#00796b"],["navy","Navy + Gold","#1a2a4f"],["kirsche","Kirschrot","#b3261e"],["schiefer","Schiefer + Limette","#37474f"],["lavendel","Lavendel","#5e4b9c"],["mint","Mint","#00695c"],["kaffee","Kaffee","#5d4037"],["kontrast","Schwarz-Weiß","#111111"],["nachtviolett","Nacht Violett","#211a3a"],["terrakotta","Terrakotta","#a8482a"],["nacht","Nacht","#0b2e2d"],["blau","Blau","#1f4e8c"],["ozean","Ozean","#1565c0"],["petrol","Petrol","#0f6b6e"],["wald","Wald","#2f5d3a"],["beere","Beere","#7a2e5d"],["graphit","Graphit","#2b2f36"]];
function applyTheme(t){ const th=THEMES.find(x=>x[0]===t)||THEMES[0]; document.documentElement.dataset.theme=th[0]; const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content=th[2]; try{ localStorage.setItem("tb_theme2",th[0]); }catch(e){} }
(()=>{ let t="aubergine"; try{ t=localStorage.getItem("tb_theme2")||"aubergine"; }catch(e){} applyTheme(t); })();
const _renderPlan=renderPlan;
renderPlan=function(){ _renderPlan(); const t=document.documentElement.dataset.theme||"aubergine";
main.insertAdjacentHTML("beforeend",`<h2>Farbe</h2><div class="themes">${THEMES.map(x=>`<button data-theme-pick="${x[0]}" aria-pressed="${x[0]===t}"><span style="background:${x[2]}"></span>${x[1]}</button>`).join("")}</div>`); };
main.addEventListener("click",ev=>{ const b=ev.target.closest("[data-theme-pick]"); if(b){ applyTheme(b.dataset.themePick); render(); } });
function toast(t){ const d=document.createElement("div"); d.textContent=t; d.setAttribute("role","status"); d.style.cssText="position:fixed;left:50%;top:calc(76px + env(safe-area-inset-top));transform:translateX(-50%);z-index:30;background:var(--good);color:#fff;padding:10px 16px;border-radius:12px;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:90vw;text-align:center"; document.body.appendChild(d); setTimeout(()=>d.remove(),3500); }
main.addEventListener("click",ev=>{ const b=ev.target.closest("[data-feel]"); if(!b||b.dataset.feel!=="leicht") return;
const id=b.dataset.ex, ex=exById(id); if(!ex||ex.kind!=="kg") return; const e=getEntry(id,true); if(e.feel!=="leicht") return;
const done=e.sets.filter(s=>s.done), base=Math.max(0,...(done.length?done:e.sets).map(s=>num(s.w)||0)); if(!base) return;
const nw=+(base+(ex.inc||2.5)).toFixed(2); let n=0; e.sets.forEach(s=>{ if(!s.done){ s.w=nw; n++; } });
if(n){ saveSession(todayKey()); render(); toast(`War leicht – offene Sätze jetzt mit ${fmt(nw)} kg`); }
else toast(`War leicht – nächstes Training mit ${fmt(nw)} kg`);
});
const _ruleRec=ruleRec;
ruleRec=function(ex,entry){ const r=_ruleRec(ex,entry);
if(ex.kind==="kg" && entry.feel==="leicht" && r){ const w=Math.max(0,...(entry.sets||[]).filter(s=>s.done).map(s=>num(s.w)||0)); if(w && (r.w==null || r.w<=w)){ const nw=+(w+(ex.inc||2.5)).toFixed(2); return Object.assign({},r,{w:nw,r:ex.lo,text:`War leicht – nächstes Mal ${fmt(nw)} kg und bei ${ex.lo} Wdh. starten.`}); } }
return r; };
