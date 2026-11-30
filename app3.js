const $ = s=>document.querySelector(s);
const esc = s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = n=>(n==null||isNaN(n))?"–":(+n).toLocaleString("de-DE",{maximumFractionDigits:2});
const num = v=>{ if(v==null||v==="") return null; const n=parseFloat(String(v).replace(",",".")); return isNaN(n)?null:n; };
const todayKey = ()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
const dShort = k=>{const [y,m,d]=k.split("-");return d+"."+m+".";};
const dLong = k=>{const [y,m,d]=k.split("-");return new Date(+y,+m-1,+d).toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"short",year:"2-digit"});};
const unitOf = ex=>ex.kind==="zeit"?"s":"Wdh";
let plan = {over:{},custom:[],order:[],days:null};
let sessions = {};
let recs = {};
let db=null, uid=null, coll=null, sample=null, downloads=null;
let storeState = "laden";
const openEx = new Set();
let tab = "training";
function exercises(){
const list = DEF_EX.map(e=>Object.assign({},e,plan.over[e.id]||{}));
(plan.custom||[]).forEach(c=>list.push(Object.assign({pic:"eigen",steps:[],tips:[]},c,plan.over[c.id]||{})));
const ord=plan.order||[], base={}; list.forEach((e,i)=>base[e.id]=i);
const pos=id=>{const i=ord.indexOf(id); return i<0?1e6+base[id]:i;};
return list.sort((a,b)=>pos(a.id)-pos(b.id));
}
const exById = id=>exercises().find(e=>e.id===id);
const getDays = ()=>plan.days||DEFAULT_DAYS;
function ensureDays(){ if(!plan.days) plan.days=JSON.parse(JSON.stringify(DEFAULT_DAYS)); return plan.days; }
let day = (()=>{ try{ return localStorage.getItem("tb_day")||"alle"; }catch(e){ return "alle"; } })();
function setDay(d){ day=d; try{ localStorage.setItem("tb_day",d); }catch(e){} }
function lsSave(){ try{ localStorage.setItem("trainingsbuch_v1",JSON.stringify({plan,sessions,recs})); }catch(e){} }
function lsLoad(){ try{ const d=JSON.parse(localStorage.getItem("trainingsbuch_v1")||"null"); if(d){plan=Object.assign({over:{},custom:[],order:[],days:null},d.plan||{});sessions=d.sessions||{};recs=d.recs||{};} }catch(e){} }
const pend={}, busy={};
function saveDoc(id,data){
lsSave();
if(!coll) return;
pend[id]=JSON.parse(JSON.stringify(data));
if(!busy[id]) flush(id);
}
async function flush(id){
busy[id]=true;
while(pend[id]){
const d=pend[id]; pend[id]=null;
try{ await coll.doc(id).set(d); }
catch(e){
if(e&&e.code==="unavailable"){ await new Promise(r=>setTimeout(r,800+Math.random()*800)); try{await coll.doc(id).set(d);}catch(e2){showErr(e2);} }
else showErr(e);
}
}
busy[id]=false;
}
function showErr(e){
storeState = (e&&e.code==="quota_exceeded")?"voll":"fehler";
renderHeader();
}
let saveTimer=null;
function saveSession(key){
clearTimeout(saveTimer);
lsSave();
saveTimer=setTimeout(()=>{ if(sessions[key]) saveDoc("s_"+key,sessions[key]); else if(coll) coll.doc("s_"+key).delete().catch(()=>{}); },700);
}
async function initStore(){
if(!window.claude){
storeState="handy"; lsLoad(); render();
try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist(); }catch(e){}
downloads={save:async({filename,data})=>{
const blob=new Blob([data],{type:filename.endsWith(".json")?"application/json":"text/csv"});
const file=new File([blob],filename,{type:blob.type});
if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:filename}); }
else { const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); }
if(filename.endsWith(".json")) try{ localStorage.setItem("tb_lastBackup",String(Date.now())); }catch(e){}
}};
return;
}
lsLoad(); render();
try{
const user = await claude.use("user");
db = await claude.use("db");
uid = user ? await user.id() : null;
}catch(e){}
try{ sample = await claude.use("sample"); }catch(e){}
try{ downloads = await claude.use("downloads"); }catch(e){}
if(!db||!uid){ storeState="lokal"; render(); return; }
coll = db.collection("data/users/"+uid);
const t = setTimeout(()=>{ if(storeState==="laden"){storeState="langsam";renderHeader();} },10000);
coll.onSnapshot(snap=>{
if(!snap.metadata.fromCache){ clearTimeout(t); storeState="online"; }
const remoteSessions={};
snap.docs.forEach(d=>{
const v=d.data(); if(!v) return;
if(d.id==="plan"){ plan={over:v.over||{},custom:v.custom||[],order:v.order||[],days:v.days||null}; }
else if(d.id==="recs"){ recs=v.recs||{}; }
else if(d.id.startsWith("s_")){ remoteSessions[d.id.slice(2)]=v; }
});
if(!initStore.synced && !snap.metadata.fromCache){
initStore.synced=true;
Object.keys(sessions).forEach(k=>{ if(!remoteSessions[k]){ remoteSessions[k]=sessions[k]; saveDoc("s_"+k,sessions[k]); } });
}
const tk=todayKey();
if((busy["s_"+tk]||pend["s_"+tk]||saveTimer) && sessions[tk]) remoteSessions[tk]=sessions[tk];
sessions=remoteSessions;
lsSave();
softRender();
},err=>{ clearTimeout(t); storeState="fehler"; renderHeader(); });
}
let deferred=false;
function softRender(){
if(drag){ deferred=true; return; }
const a=document.activeElement;
if(a && (a.tagName==="INPUT"||a.tagName==="TEXTAREA"||a.tagName==="SELECT") && $("#main").contains(a)){ deferred=true; renderHeader(); return; }
render();
}
document.addEventListener("focusout",()=>{ setTimeout(()=>{ if(deferred && !drag){ const a=document.activeElement; if(!(a&&$("#main").contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))){deferred=false;render();} } },50); });
function history(exId){
return Object.keys(sessions).sort().map(k=>{
const e=sessions[k].entries&&sessions[k].entries[exId];
if(!e) return null;
const sets=(e.sets||[]).filter(s=>s.done && (num(s.r)!=null||num(s.t)!=null));
if(!sets.length) return null;
return {date:k,sets,feel:e.feel};
}).filter(Boolean);
}
function lastEntry(exId, before){
const h=history(exId).filter(x=>!before||x.date<before);
return h[h.length-1]||null;
}
function summary(ex,sets){
if(!sets||!sets.length) return "";
if(ex.kind==="cardio"){ const c=sets[0]; return `${fmt(num(c.t))} min · ${fmt(num(c.v))} km/h · ${fmt(num(c.g))} %`; }
const rs=sets.map(s=>fmt(num(s.r))).join("/");
if(ex.kind==="kg"){ const ws=[...new Set(sets.map(s=>num(s.w)).filter(v=>v!=null))]; return rs+" Wdh"+(ws.length?" · "+ws.map(fmt).join("/")+" kg":""); }
return rs+(ex.kind==="zeit"?" s":" Wdh");
}
function targetText(ex){
if(ex.kind==="cardio") return `${fmt(ex.min)} min · ${fmt(ex.kmh)} km/h · Steigung ${fmt(ex.pct)} %`+(ex.iv?` · Intervall ${ex.iv} min`:"");
const rng = ex.lo===ex.hi?fmt(ex.hi):fmt(ex.lo)+"–"+fmt(ex.hi);
let t = ex.sets+" × "+rng+(ex.kind==="zeit"?" s":"");
if(ex.kind==="kg" && ex.w!=null) t+=" · "+fmt(ex.w)+" kg"+(ex.unit?" "+ex.unit:"");
else if(ex.unit) t+=" · "+ex.unit;
return t;
}
function ruleRec(ex,entry){
const today=todayKey();
if(ex.kind==="cardio"){
const c=(entry.sets||[]).find(s=>s.done); if(!c) return null;
const t=num(c.t)??ex.min, v=num(c.v)??ex.kmh, g=num(c.g)??ex.pct;
if(entry.feel==="leicht") return {t,v:+(v+0.3).toFixed(1),g,text:`War leicht – nächstes Mal ${fmt(+(v+0.3).toFixed(1))} km/h bei gleicher Zeit.`,src:"Regel",date:today};
if(entry.feel==="schwer") return {t,v,g,text:`Werte halten (${fmt(v)} km/h, ${fmt(g)} %), bis es sich leichter anfühlt.`,src:"Regel",date:today};
return {t,v,g,text:`Gleiche Werte noch einmal. Fühlt es sich leicht an, +0,3 km/h.`,src:"Regel",date:today};
}
const sets=(entry.sets||[]).filter(s=>s.done&&num(s.r)!=null);
if(!sets.length) return null;
const reps=sets.map(s=>num(s.r)), hard=entry.feel==="schwer", easy=entry.feel==="leicht";
const allHi=reps.length>=ex.sets && reps.every(r=>r>=ex.hi), anyLow=reps.some(r=>r<ex.lo);
if(ex.kind==="kg"){
const w=Math.max(...sets.map(s=>num(s.w)??0)) || ex.w;
if(w==null||!w) return {w:null,r:ex.hi,text:"Trag beim nächsten Mal das Gewicht ein, dann kann ich Steigerungen vorschlagen.",src:"Regel",date:today};
const inc=ex.inc||2.5;
if(allHi && !hard) return {w:+(w+inc).toFixed(2),r:ex.lo,text:`Alle Sätze geschafft – nächstes Mal ${fmt(w+inc)} kg und wieder bei ${ex.lo} Wdh. starten.`,src:"Regel",date:today};
if(anyLow && hard) return {w:Math.max(0,+(w-inc).toFixed(2)),r:ex.lo,text:`War zu schwer – nächstes Mal ${fmt(Math.max(0,w-inc))} kg, saubere Technik zuerst.`,src:"Regel",date:today};
return {w:w,r:ex.hi,text:`Gewicht halten (${fmt(w)} kg) und auf ${ex.hi} Wdh. in allen Sätzen hinarbeiten.`,src:"Regel",date:today};
}
if(ex.kind==="zeit"){
if(allHi && !hard) return {w:null,r:ex.hi+5,text:`Gut gehalten – nächstes Mal ${ex.hi+5} s anpeilen.`,src:"Regel",date:today};
return {w:null,r:ex.hi,text:`Bei ${ex.hi} s bleiben, bis es sich sicher anfühlt.`,src:"Regel",date:today};
}
if(allHi && easy) return {w:null,r:ex.hi+2,text:`War leicht – nächstes Mal ${ex.hi+2} Wdh. oder langsameres Tempo.`,src:"Regel",date:today};
if(allHi && !hard) return {w:null,r:ex.hi,text:`Geschafft – Wiederholungen halten, Tempo und Kontrolle verbessern. Wenn es leicht wird: +2 Wdh.`,src:"Regel",date:today};
return {w:null,r:ex.hi,text:`Ziel bleibt ${ex.hi} Wdh. pro Satz.`,src:"Regel",date:today};
}
function getEntry(exId,create){
const k=todayKey();
if(!sessions[k]){ if(!create) return null; sessions[k]={date:k,entries:{}}; }
const s=sessions[k];
if(!s.entries[exId] && create){
const ex=exById(exId), last=lastEntry(exId,k), rec=recs[exId];
if(ex.kind==="cardio"){
const l=last?last.sets[0]:{};
s.entries[exId]={sets:[{t:rec&&rec.t!=null?rec.t:(num(l.t)??ex.min),v:rec&&rec.v!=null?rec.v:(num(l.v)??ex.kmh),g:rec&&rec.g!=null?rec.g:(num(l.g)??ex.pct),done:false}],feel:null};
return s.entries[exId];
}
const w = ex.kind==="kg" ? (rec&&rec.w!=null?rec.w:(last?num(last.sets[last.sets.length-1].w):ex.w)) : null;
const r = rec&&rec.r!=null?rec.r:ex.hi;
s.entries[exId]={sets:Array.from({length:ex.sets},()=>({w:w,r:r,done:false})),feel:null};
}
return s.entries[exId]||null;
}
function doneCount(exId){ const e=getEntry(exId,false); return e?e.sets.filter(s=>s.done).length:0; }
