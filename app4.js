function renderTraining(){
const exs=exercises().filter(e=>!e.hidden);
const k=todayKey(), sess=sessions[k];
let h="";
if(storeState==="handy"){ let lb=0; try{ lb=+localStorage.getItem("tb_lastBackup")||0; }catch(e){}
if(Object.keys(sessions).length>2 && Date.now()-lb>14*864e5) h+=`<div class="banner">Tipp: Seit über zwei Wochen keine Sicherung. Unter „Übungen“ → „Komplette Sicherung“ kannst du sie z. B. in Google Drive ablegen.</div>`; }
if(storeState==="lokal") h+=`<div class="banner warn">Die Online-Speicherung ist in dieser Ansicht nicht verfügbar. Deine Einträge liegen gerade nur auf diesem Gerät.</div>`;
const doneEx=sess?Object.keys(sess.entries).filter(id=>doneCount(id)>0).length:0;
const days=getDays(); if(day!=="alle" && !days.find(d=>d.id===day)) setDay("alle");
h+=`<div class="chips" role="group" aria-label="Trainingstag"><button data-day="alle" aria-pressed="${day==="alle"}">Alle Übungen</button>${days.map(d=>`<button data-day="${d.id}" aria-pressed="${day===d.id}">${esc(d.name)}</button>`).join("")}<button data-newday="1">+ Tag</button></div>`;
const cur=days.find(d=>d.id===day);
const shown=cur?cur.ids.map(id=>exs.find(e=>e.id===id)).filter(Boolean):exs;
const doneShown=shown.filter(e=>doneCount(e.id)>0).length;
h+=`<div class="note">Bild = Anleitung, Name = eintragen. <b>Gedrückt halten und ziehen</b> ändert die Reihenfolge. ${doneShown?`Erledigt: <b>${doneShown}</b> von ${shown.length}.`:""}</div>`;
if(cur){
h+=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">${esc(cur.name)}</h2><button class="btn small" data-editday="${cur.id}">Übungen wählen</button></div>`;
h+= shown.length?`<div class="list" data-list="day:${cur.id}">${shown.map(exCard).join("")}</div>`:`<div class="empty">Noch keine Übungen an diesem Tag. Tippe auf „Übungen wählen“.</div>`;
} else secList().forEach(([sec,i])=>{
const list=exs.filter(e=>e.sec===i); if(!list.length) return;
h+=`<h2>${esc(sec)}</h2><div class="list" data-list="sec:${i}">${list.map(exCard).join("")}</div>`;
});
if(doneEx) h+=`<div class="finish"><button class="btn primary" id="finishBtn">Training abschließen &amp; Empfehlungen holen</button></div>`;
$("#main").innerHTML=h;
}
function exCard(ex){
const isOpen=openEx.has(ex.id), dc=doneCount(ex.id), last=lastEntry(ex.id,todayKey()), rec=recs[ex.id];
let recTxt="";
if(rec && ex.kind==="cardio") recTxt=`Nächstes Ziel: ${fmt(rec.t)} min · ${fmt(rec.v)} km/h · ${fmt(rec.g)} %`;
else if(rec){ recTxt = ex.kind==="kg"&&rec.w!=null ? `Nächstes Ziel: ${fmt(rec.w)} kg × ${fmt(rec.r)}` : `Nächstes Ziel: ${fmt(rec.r)} ${unitOf(ex)}`; }
let h=`<div class="card ${isOpen?"open":""}" data-ex="${ex.id}">
<div class="ex-head">
<button class="pic" data-info="${ex.id}" aria-label="Anleitung: ${esc(ex.name)}">${picSVG(ex.pic)}</button>
<button class="ex-main" data-toggle="${ex.id}" aria-expanded="${isOpen}">
<div class="ex-name">${esc(ex.name)} ${dc?`<span class="chip done">✓ ${dc}/${ex.sets}</span>`:""}</div>
<div class="ex-meta">${esc(targetText(ex))}${ex.set?" · "+esc(ex.set):""}</div>
${last?`<div class="ex-last">Zuletzt ${dShort(last.date)}: ${esc(summary(ex,last.sets))}</div>`:""}
${recTxt?`<div class="rec">${esc(recTxt)}</div>`:""}
</button>
<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
</div>`;
if(isOpen){
const e=getEntry(ex.id,true);
h+=`<div class="ex-body">`;
if(rec&&rec.text) h+=`<div class="note">${esc(rec.text)} <span class="chip">${esc(rec.src)}</span></div>`;
if(ex.kind==="cardio"){ const c=e.sets[0];
h+=`<div class="setrow cardio">
<div class="field"><input inputmode="decimal" aria-label="Minuten" data-f="t" data-i="0" data-ex="${ex.id}" value="${c.t==null?"":fmt(c.t)}"><span>min</span></div>
<div class="field"><input inputmode="decimal" aria-label="Geschwindigkeit" data-f="v" data-i="0" data-ex="${ex.id}" value="${c.v==null?"":fmt(c.v)}"><span>km/h</span></div>
<div class="field"><input inputmode="decimal" aria-label="Steigung" data-f="g" data-i="0" data-ex="${ex.id}" value="${c.g==null?"":fmt(c.g)}"><span>%</span></div>
<button class="tick" data-done="0" data-ex="${ex.id}" aria-pressed="${!!c.done}" aria-label="Erledigt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></button></div>
<div class="row">${ex.iv?`<button class="btn small primary" data-iv="${ex.id}">Intervall-Timer ${esc(ex.iv)} min</button>`:""}<button class="btn small" data-info="${ex.id}">Anleitung</button></div>`;
} else {
e.sets.forEach((s,i)=>{
h+=`<div class="setrow ${ex.kind==="kg"?"":"nokg"}">
<div class="n">Satz ${i+1}</div>
${ex.kind==="kg"?`<div class="field"><input inputmode="decimal" aria-label="Gewicht Satz ${i+1}" data-f="w" data-i="${i}" data-ex="${ex.id}" value="${s.w==null?"":fmt(s.w)}"><span>kg</span></div>`:""}
<div class="field"><input inputmode="numeric" aria-label="${ex.kind==="zeit"?"Sekunden":"Wiederholungen"} Satz ${i+1}" data-f="r" data-i="${i}" data-ex="${ex.id}" value="${s.r==null?"":fmt(s.r)}"><span>${ex.kind==="zeit"?"s":"Wdh"}</span></div>
<button class="tick" data-done="${i}" data-ex="${ex.id}" aria-pressed="${!!s.done}" aria-label="Satz ${i+1} erledigt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></button>
<button class="del" data-del="${i}" data-ex="${ex.id}" aria-label="Satz ${i+1} löschen">×</button>
</div>`;
});
h+=`<div class="row"><button class="btn small" data-add="${ex.id}">+ Satz</button><button class="btn small" data-info="${ex.id}">Anleitung</button></div>`; }
h+=`<div class="lbl">Wie hat es sich angefühlt?</div>
<div class="seg" role="group" aria-label="Anstrengung">
${["leicht","passend","schwer"].map(f=>`<button data-feel="${f}" data-ex="${ex.id}" aria-pressed="${e.feel===f}">${f[0].toUpperCase()+f.slice(1)}</button>`).join("")}
</div></div>`;
}
return h+`</div>`;
}
let tEnd=0, tInt=null;
function startTimer(sec){
iv=null; $("#tMinus").hidden=false; $("#tPlus").hidden=false;
tEnd=Date.now()+sec*1000; $("#timer").classList.add("on"); $("#timer").classList.remove("end");
clearInterval(tInt); tInt=setInterval(tickTimer,250); tickTimer();
}
function tickTimer(){
const left=Math.max(0,Math.round((tEnd-Date.now())/1000));
$("#timerT").innerHTML=`${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}<small>${left?"Pause":"Weiter geht's"}</small>`;
if(!left && !$("#timer").classList.contains("end")){
$("#timer").classList.add("end");
try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}
beep();
setTimeout(()=>{ if(Date.now()>=tEnd){ $("#timer").classList.remove("on"); clearInterval(tInt);} },6000);
}
}
let actx=null;
function beep(){ try{ if(!actx) return; const o=actx.createOscillator(),g=actx.createGain(); o.frequency.value=880; g.gain.value=.15; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime+.35);}catch(e){} }
$("#tMinus").onclick=()=>{tEnd-=15000;tickTimer();};
$("#tPlus").onclick=()=>{tEnd+=15000;$("#timer").classList.remove("end");tickTimer();};
$("#tStop").onclick=()=>{iv=null;clearInterval(tInt);$("#timer").classList.remove("on");};
function openSheet(html){ $("#sheet").innerHTML=`<button class="close" id="sheetClose" aria-label="Schließen">×</button>`+html; $("#sheet").classList.add("on"); $("#sheetBg").classList.add("on"); $("#sheetClose").onclick=closeSheet; }
function closeSheet(){ $("#sheet").classList.remove("on"); $("#sheetBg").classList.remove("on"); }
$("#sheetBg").onclick=closeSheet;
function showInfo(id){
const ex=exById(id);
openSheet(`<div class="bigpic">${picSVG(ex.pic)}</div>
<h3>${esc(ex.name)}</h3>
<div class="ex-meta">${esc(targetText(ex))}${ex.set?" · "+esc(ex.set):""}</div>
${ex.plan?`<div class="note" style="margin-top:12px"><b>Aus deinem Plan:</b> ${esc(ex.plan)}</div>`:""}
${ex.steps&&ex.steps.length?`<h2>So geht's</h2><ol>${ex.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>`:""}
${ex.tips&&ex.tips.length?`<h2>Darauf achten</h2><ul>${ex.tips.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}
${ex.notes?`<h2>Notizen</h2><p>${esc(ex.notes)}</p>`:""}
<p class="ex-last">Bei Schmerzen abbrechen und mit deinem Trainer abklären.</p>`);
}
async function finishTraining(){
const k=todayKey(), sess=sessions[k]; if(!sess) return;
const ids=Object.keys(sess.entries).filter(id=>doneCount(id)>0);
const out={};
ids.forEach(id=>{ const ex=exById(id); if(ex){ const r=ruleRec(ex,sess.entries[id]); if(r) out[id]=r; }});
openSheet(`<h3>Empfehlungen</h3><p class="ex-meta" id="recStatus">Empfehlungen nach der Steigerungsregel.</p><ul class="recs" id="recList"></ul>`);
$("#recList").innerHTML=ids.map(id=>{const ex=exById(id),r=out[id]; if(!ex||!r) return ""; return `<li><b>${esc(ex.name)}</b>: ${esc(r.text)} <span class="chip">${esc(r.src)}</span></li>`;}).join("");
Object.assign(recs,out);
saveDoc("recs",{recs});
render();
}
