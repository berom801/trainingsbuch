function csv(){
const rows=[["Datum","Übung","Satz","Gewicht (kg)","Wdh/Sek","Gefühl"]];
Object.keys(sessions).sort().forEach(k=>Object.entries(sessions[k].entries||{}).forEach(([id,e])=>{
const ex=exById(id); (e.sets||[]).filter(s=>s.done).forEach((s,i)=>rows.push([k,ex?ex.name:id,i+1,s.w==null?"":String(s.w).replace(".",","),s.r==null?"":String(s.r).replace(".",","),e.feel||""]));
}));
return rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(";")).join("\n");
}
function renderHeader(){
const st={handy:"Gespeichert auf diesem Handy",laden:"Daten werden geladen …",online:"Gespeichert in deiner App",lokal:"Nur auf diesem Gerät gespeichert",langsam:"Speicher noch nicht erreichbar – Einträge werden nachgereicht",fehler:"Speichern gerade gestört – Einträge bleiben auf dem Gerät",voll:"Speicher voll"}[storeState]||"";
$("#hdrSub").textContent=dLong(todayKey())+" · "+st;
}
function render(){
renderHeader();
if(tab==="training") renderTraining(); else if(tab==="verlauf") renderVerlauf(); else renderPlan();
}
function syncTabs(){ document.querySelectorAll("nav.tabs button").forEach(x=>x.setAttribute("aria-selected",x.dataset.tab===tab)); }
document.querySelectorAll("nav.tabs button").forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; syncTabs(); render(); window.scrollTo(0,0); });
$("#main").addEventListener("click",ev=>{
if(suppressClick){ ev.preventDefault(); ev.stopPropagation(); return; }
const t=ev.target.closest("button"); if(!t) return;
if(!actx){ try{ actx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
const d=t.dataset, k=todayKey();
if(d.info){ showInfo(d.info); return; }
if(d.toggle){ openEx.has(d.toggle)?openEx.delete(d.toggle):openEx.add(d.toggle); render(); return; }
if(d.done!=null && d.ex){
const e=getEntry(d.ex,true), s=e.sets[+d.done]; s.done=!s.done;
const exk=exById(d.ex).kind;
if(s.done && exk!=="cardio" && num(s.r)==null) s.r=exById(d.ex).hi;
saveSession(k); render();
if(s.done && exk!=="cardio"){ const ex=exById(d.ex); startTimer(ex.kind==="kg"?90:45); }
return;
}
if(d.del!=null && d.ex){ const e=getEntry(d.ex,true); e.sets.splice(+d.del,1); if(!e.sets.length){ delete sessions[k].entries[d.ex]; if(!Object.keys(sessions[k].entries).length) delete sessions[k]; } saveSession(k); render(); return; }
if(d.add){ const e=getEntry(d.add,true), l=e.sets[e.sets.length-1]||{}; e.sets.push({w:l.w??null,r:l.r??null,done:false}); saveSession(k); render(); return; }
if(d.feel){ const e=getEntry(d.ex,true); e.feel=e.feel===d.feel?null:d.feel; saveSession(k); render(); return; }
if(t.id==="finishBtn"){ finishTraining(); return; }
if(d.day){ setDay(d.day); render(); return; }
if(d.newday){ openDayEditor(null); return; }
if(d.editday){ openDayEditor(d.editday); return; }
if(d.iv){ startInterval(exById(d.iv)); return; }
if(t.id==="backupBtn"){
const msg=$("#exportMsg"), data=JSON.stringify({app:"trainingsbuch",version:1,saved:new Date().toISOString(),plan,sessions,recs});
if(downloads) downloads.save({filename:"Trainingsbuch_Sicherung_"+todayKey()+".json",data}).then(()=>msg.textContent="Sicherung gespeichert.").catch(()=>msg.textContent="Nicht gespeichert.");
else navigator.clipboard.writeText(data).then(()=>msg.textContent="Herunterladen geht hier nicht – Sicherung wurde in die Zwischenablage kopiert.").catch(()=>msg.textContent="Sicherung hier nicht möglich.");
return;
}
if(t.id==="restoreBtn"){ $("#restoreFile").click(); return; }
if(d.metric){ vMetric=d.metric; render(); return; }
if(d.edit){ editId=editId===d.edit?null:d.edit; render(); return; }
if(d.remove){ plan.custom=plan.custom.filter(c=>c.id!==d.remove); delete plan.over[d.remove]; editId=null; saveDoc("plan",plan); render(); return; }
if(t.id==="exportBtn"){
const msg=$("#exportMsg");
if(downloads){ downloads.save({filename:"Trainingsbuch_"+todayKey()+".csv",data:"﻿"+csv()}).then(()=>msg.textContent="Gespeichert.").catch(()=>msg.textContent="Nicht gespeichert – du kannst stattdessen kopieren."); }
else msg.textContent="Herunterladen ist hier nicht möglich – nutze „In Zwischenablage kopieren“.";
return;
}
if(t.id==="copyBtn"){ navigator.clipboard.writeText(csv()).then(()=>$("#exportMsg").textContent="Kopiert – zum Beispiel in Excel einfügen.").catch(()=>$("#exportMsg").textContent="Kopieren wurde vom Browser abgelehnt."); return; }
});
$("#main").addEventListener("input",ev=>{
const i=ev.target; if(!i.dataset.f) return;
const e=getEntry(i.dataset.ex,true); e.sets[+i.dataset.i][i.dataset.f]=num(i.value); saveSession(todayKey());
});
$("#main").addEventListener("change",ev=>{
if(ev.target.id==="restoreFile"){ const f=ev.target.files[0]; if(f) f.text().then(restoreBackup).catch(()=>$("#exportMsg").textContent="Datei konnte nicht gelesen werden."); return; }
if(ev.target.id==="vSel"){ vEx=ev.target.value; vMetric=null; render(); } });
$("#main").addEventListener("submit",ev=>{
ev.preventDefault(); const f=ev.target, fd=new FormData(f);
if(f.id==="newEx"){
const name=(fd.get("name")||"").trim(); if(!name) return;
const kind=fd.get("kind"), nid="c_"+Date.now().toString(36);
plan.custom=plan.custom||[];
if(kind==="cardio") plan.custom.push({id:nid,custom:true,name,sec:+fd.get("sec"),kind,sets:1,min:10,kmh:8,pct:1,iv:"",notes:fd.get("notes")||"",pic:"laufband"});
else plan.custom.push({id:nid,custom:true,name,sec:+fd.get("sec"),kind,sets:num(fd.get("sets"))||3,lo:num(fd.get("lo"))||10,hi:num(fd.get("hi"))||num(fd.get("lo"))||12,w:kind==="kg"?num(fd.get("w")):null,inc:kind==="kg"?2.5:null,notes:fd.get("notes")||"",pic:"eigen"});
const td=fd.get("toDay"); if(td){ const dd=ensureDays().find(x=>x.id===td); if(dd) dd.ids.push(nid); }
saveDoc("plan",plan); render(); return;
}
if(f.id==="dayForm"){
const name=(fd.get("name")||"").trim()||"Trainingstag", ids=fd.getAll("ex"), days=ensureDays();
let d=days.find(x=>x.id===f.dataset.day);
if(!d){ d={id:"d_"+Date.now().toString(36),name,ids:[]}; days.push(d); }
d.name=name; d.ids=d.ids.filter(id=>ids.includes(id)).concat(ids.filter(id=>!d.ids.includes(id)));
setDay(d.id); saveDoc("plan",plan); closeSheet(); tab="training"; syncTabs(); render(); return;
}
const id=f.dataset.form; if(!id) return;
const ex=exById(id), o={sets:num(fd.get("sets"))||ex.sets,lo:num(fd.get("lo"))??ex.lo,hi:num(fd.get("hi"))??ex.hi,set:fd.get("set")||"",notes:fd.get("notes")||"",hidden:!!fd.get("hidden")};
if(o.hi<o.lo) o.hi=o.lo;
if(ex.kind==="kg"){ o.w=num(fd.get("w")); o.inc=num(fd.get("inc"))||ex.inc; }
if(ex.kind==="cardio"){ delete o.sets; delete o.lo; delete o.hi; o.min=num(fd.get("min"))??ex.min; o.kmh=num(fd.get("kmh"))??ex.kmh; o.pct=num(fd.get("pct"))??ex.pct; o.iv=(fd.get("iv")||"").trim(); }
if(ex.custom){ const c=plan.custom.find(c=>c.id===id); Object.assign(c,o); } else plan.over[id]=Object.assign({},plan.over[id]||{},o);
editId=null; saveDoc("plan",plan); render();
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeSheet(); });
function openDayEditor(id){
const d=getDays().find(x=>x.id===id), exs=exercises();
openSheet(`<h3>${d?"Trainingstag bearbeiten":"Neuer Trainingstag"}</h3>
<form class="form" id="dayForm" data-day="${d?d.id:""}">
<label class="full">Name<input name="name" value="${esc(d?d.name:"")}" placeholder="z. B. Leg Day, Rumpftag" required></label>
<div class="full daypick">${secList().map(([s,i])=>{const l=exs.filter(e=>e.sec===i); return l.length?`<h2>${esc(s)}</h2>`+l.map(e=>`<label><input type="checkbox" name="ex" value="${e.id}" ${d&&d.ids.includes(e.id)?"checked":""}> ${esc(e.name)}</label>`).join(""):"";}).join("")}</div>
<div class="full row"><button class="btn primary" type="submit">Speichern</button>${d?`<button class="btn" type="button" id="delDay">Tag löschen</button>`:""}</div>
</form><p class="ex-last">Die Reihenfolge änderst du danach im Training durch Gedrückthalten und Ziehen.</p>`);
$("#dayForm").addEventListener("submit",ev=>{ ev.preventDefault(); const f=ev.target, fd=new FormData(f);
const name=(fd.get("name")||"").trim()||"Trainingstag", ids=fd.getAll("ex"), days=ensureDays();
let dd=days.find(x=>x.id===f.dataset.day);
if(!dd){ dd={id:"d_"+Date.now().toString(36),name,ids:[]}; days.push(dd); }
dd.name=name; dd.ids=dd.ids.filter(x=>ids.includes(x)).concat(exercises().map(e=>e.id).filter(x=>ids.includes(x)&&!dd.ids.includes(x)));
setDay(dd.id); saveDoc("plan",plan); closeSheet(); tab="training"; syncTabs(); render(); window.scrollTo(0,0);
});
const del=$("#delDay"); if(del) del.onclick=()=>{
if(del.dataset.sure!=="1"){ del.dataset.sure="1"; del.textContent="Wirklich löschen?"; return; }
plan.days=ensureDays().filter(x=>x.id!==d.id); if(day===d.id) setDay("alle"); saveDoc("plan",plan); closeSheet(); render(); };
}
