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
$("#main").addEventListener("pointerdown",ev=>{
const card=ev.target.closest(".list > .card");
if(!card || ev.button>0 || ev.target.closest("input,textarea,select,.ex-body")) return;
const sx=ev.clientX, sy=ev.clientY;
lp={sx,sy,t:setTimeout(()=>{ lp=null; const r=card.getBoundingClientRect(); drag={card,list:card.parentElement,off:sy-r.top,y:sy};
card.classList.add("dragging"); try{navigator.vibrate&&navigator.vibrate(30);}catch(e){} },450)};
});
function dragMove(y){
const {card,list,off}=drag; drag.y=y;
card.style.transform="";
let before=null;
for(const c of list.children){ if(c===card) continue; const r=c.getBoundingClientRect(); if(y<r.top+r.height/2){ before=c; break; } }
if(card.nextElementSibling!==before) list.insertBefore(card,before);
const r=card.getBoundingClientRect(); card.style.transform=`translateY(${y-off-r.top}px)`;
if(y<90) window.scrollBy(0,-12); else if(y>innerHeight-150) window.scrollBy(0,12);
}
document.addEventListener("pointermove",ev=>{
if(lp){ if(Math.hypot(ev.clientX-lp.sx,ev.clientY-lp.sy)>10){ clearTimeout(lp.t); lp=null; } return; }
if(drag){ ev.preventDefault(); dragMove(ev.clientY); }
},{passive:false});
document.addEventListener("touchmove",ev=>{ if(drag) ev.preventDefault(); },{passive:false});
function dragEnd(){
if(lp){ clearTimeout(lp.t); lp=null; }
if(!drag) return;
const {card,list}=drag; drag=null;
card.style.transform=""; card.classList.remove("dragging");
suppressClick=true; setTimeout(()=>suppressClick=false,400);
applyOrder(list.dataset.list,[...list.children].map(c=>c.dataset.ex).filter(Boolean));
}
document.addEventListener("pointerup",dragEnd);
document.addEventListener("pointercancel",dragEnd);
document.addEventListener("contextmenu",e=>{ if(e.target.closest(".list .card")) e.preventDefault(); });
function applyOrder(key,ids){
const merge=(all)=>{ const set=new Set(ids); let k=0; return all.map(id=>set.has(id)?ids[k++]:id); };
if(key&&key.startsWith("day:")){ const d=ensureDays().find(x=>x.id===key.slice(4)); if(d) d.ids=merge(d.ids); }
else plan.order=merge(exercises().map(e=>e.id));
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
