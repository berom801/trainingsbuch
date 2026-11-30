let vEx=null, vMetric=null;
const METRICS={
kg:[["max","Höchstgewicht","kg"],["vol","Volumen","kg"],["e1rm","Geschätzte Maximalkraft","kg"]],
wdh:[["sum","Wiederholungen gesamt","Wdh"],["best","Bester Satz","Wdh"]],
zeit:[["sum","Haltezeit gesamt","s"],["best","Längster Satz","s"]],
cardio:[["dist","Strecke (ca.)","km"],["kmh","Geschwindigkeit","km/h"],["min","Dauer","min"],["pct","Steigung","%"]]
};
function metricVal(m,sets){
const W=s=>num(s.w)||0, R=s=>num(s.r)||0;
if(m==="dist") return Math.round((num(sets[0].t)||0)/60*(num(sets[0].v)||0)*100)/100;
if(m==="kmh") return num(sets[0].v)||0;
if(m==="min") return num(sets[0].t)||0;
if(m==="pct") return num(sets[0].g)||0;
if(m==="max") return Math.max(...sets.map(W));
if(m==="vol") return sets.reduce((a,s)=>a+W(s)*R(s),0);
if(m==="e1rm") return Math.round(Math.max(...sets.map(s=>W(s)*(1+R(s)/30)))*10)/10;
if(m==="sum") return sets.reduce((a,s)=>a+R(s),0);
if(m==="best") return Math.max(...sets.map(R));
}
function renderVerlauf(){
const exs=exercises();
const days=Object.keys(sessions).filter(k=>Object.values(sessions[k].entries||{}).some(e=>(e.sets||[]).some(s=>s.done))).sort();
const now=new Date(), mKey=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0");
const wk=days.filter(k=>(now-new Date(k))/864e5<7).length;
let h=`<div class="stats"><div class="stat"><b>${days.length}</b><span>Trainings gesamt</span></div><div class="stat"><b>${days.filter(k=>k.startsWith(mKey)).length}</b><span>diesen Monat</span></div><div class="stat"><b>${wk}</b><span>letzte 7 Tage</span></div></div>`;
if(!vEx||!exById(vEx)) vEx=(exs.find(e=>history(e.id).length)||exs[0]).id;
const ex=exById(vEx);
const ms=METRICS[ex.kind]; if(!vMetric||!ms.find(m=>m[0]===vMetric)) vMetric=ms[0][0];
h+=`<label class="lbl" for="vSel">Übung</label><select id="vSel">`;
secList().forEach(([s,i])=>{ const l=exs.filter(e=>e.sec===i); if(l.length) h+=`<optgroup label="${esc(s)}">${l.map(e=>`<option value="${e.id}" ${e.id===vEx?"selected":""}>${esc(e.name)}${history(e.id).length?"":" (noch leer)"}</option>`).join("")}</optgroup>`; });
h+=`</select><div class="seg" role="group" aria-label="Kennzahl">${ms.map(m=>`<button data-metric="${m[0]}" aria-pressed="${m[0]===vMetric}">${m[1]}</button>`).join("")}</div>`;
const hist=history(vEx), m=ms.find(x=>x[0]===vMetric);
if(!hist.length){ h+=`<div class="empty">Für diese Übung gibt es noch keine Einträge.<br>Nach dem ersten Training erscheint hier die Kurve.</div>`; $("#main").innerHTML=h; return; }
const pts=hist.map(x=>({d:x.date,v:metricVal(vMetric,x.sets),x}));
h+=`<div class="chart"><div class="ex-meta" style="margin-bottom:4px"><b>${esc(m[1])}</b> in ${m[2]} – ${esc(ex.name)}</div>${chartSVG(pts,m[2])}<div class="tip" id="tip"></div></div>`;
h+=`<table><thead><tr><th>Datum</th><th>Sätze</th><th>${esc(m[1])}</th></tr></thead><tbody>${pts.slice().reverse().map(p=>`<tr><td>${dShort(p.d)}${p.x.feel?`<br><span class="ex-last">${esc(p.x.feel)}</span>`:""}</td><td>${esc(summary(ex,p.x.sets))}</td><td class="num">${fmt(p.v)} ${m[2]}</td></tr>`).join("")}</tbody></table>`;
$("#main").innerHTML=h;
bindChart(pts,m[2]);
}
function niceTicks(lo,hi){
if(lo===hi){lo=lo*0.9;hi=hi*1.1||1;}
const span=hi-lo, step0=span/4, mag=Math.pow(10,Math.floor(Math.log10(step0))), st=[1,2,2.5,5,10].map(x=>x*mag).find(x=>x>=step0);
const a=Math.floor(lo/st)*st, b=Math.ceil(hi/st)*st, t=[]; for(let v=a;v<=b+1e-9;v+=st) t.push(+v.toFixed(4)); return t;
}
const CW=340,CH=200,PL=40,PR=14,PT=26,PB=28;
function chartSVG(pts,unit){
const vs=pts.map(p=>p.v), ticks=niceTicks(Math.min(...vs),Math.max(...vs)), y0=ticks[0], y1=ticks[ticks.length-1];
const X=i=>pts.length===1?(PL+CW-PR)/2:PL+i*(CW-PL-PR)/(pts.length-1), Y=v=>PT+(CH-PT-PB)*(1-(v-y0)/((y1-y0)||1));
chartSVG.X=X; chartSVG.Y=Y;
let s=`<svg viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Verlauf"><g font-size="11" fill="var(--muted)">`;
ticks.forEach(t=>{ s+=`<line x1="${PL}" x2="${CW-PR}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)" stroke-width="1"/><text x="${PL-6}" y="${Y(t)+4}" text-anchor="end">${fmt(t)}</text>`; });
const lbl=pts.length<=6?pts.map((p,i)=>i):[0,Math.floor((pts.length-1)/2),pts.length-1];
lbl.forEach(i=>{ s+=`<text x="${X(i)}" y="${CH-8}" text-anchor="${pts.length>1&&i===pts.length-1?"end":(i===0&&pts.length>1?"start":"middle")}">${dShort(pts[i].d)}</text>`; });
s+=`</g>`;
if(pts.length>1) s+=`<polyline fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.map((p,i)=>X(i)+","+Y(p.v)).join(" ")}"/>`;
s+=`<line id="xh" x1="0" x2="0" y1="${PT}" y2="${CH-PB}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3" style="display:none"/>`;
pts.forEach((p,i)=>{ s+=`<circle cx="${X(i)}" cy="${Y(p.v)}" r="4.5" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/>`; });
const lp=pts[pts.length-1]; s+=`<text x="${X(pts.length-1)}" y="${Y(lp.v)-10}" text-anchor="end" font-size="12" font-weight="600" fill="var(--ink)">${fmt(lp.v)} ${unit}</text>`;
s+=`<rect id="hit" x="${PL}" y="0" width="${CW-PL}" height="${CH}" fill="transparent"/></svg>`;
return s;
}
function bindChart(pts,unit){
const svg=$(".chart svg"), tip=$("#tip"), xh=$("#xh"), hit=$("#hit"); if(!svg) return;
const move=ev=>{
const r=svg.getBoundingClientRect(), cx=(ev.clientX-r.left)*CW/r.width;
let bi=0,bd=1e9; pts.forEach((p,i)=>{const d=Math.abs(chartSVG.X(i)-cx); if(d<bd){bd=d;bi=i;}});
const p=pts[bi], px=chartSVG.X(bi), py=chartSVG.Y(p.v);
xh.setAttribute("x1",px); xh.setAttribute("x2",px); xh.style.display="";
tip.style.display="block"; tip.textContent=`${dShort(p.d)}: ${fmt(p.v)} ${unit}`;
tip.style.left=(12+px*r.width/CW)+"px"; tip.style.top=(12+py*r.height/CH+20)+"px";
};
hit.addEventListener("pointermove",move); hit.addEventListener("pointerdown",move);
hit.addEventListener("pointerleave",()=>{tip.style.display="none";xh.style.display="none";});
}
let editId=null;
function renderPlan(){
const exs=exercises();
let h=`<div class="note">Hier passt du Ziele und Gewichte an, blendest Übungen aus oder legst eigene an. Deine Einträge werden ${storeState==="lokal"?"nur auf diesem Gerät":"dauerhaft in der App"} gespeichert.</div>`;
secList().forEach(([s,i])=>{
const l=exs.filter(e=>e.sec===i); if(!l.length) return;
h+=`<h2>${esc(s)}</h2><div class="list" data-list="sec:${i}">`;
l.forEach(ex=>{
h+=`<div class="card ${editId===ex.id?"open":""}" data-ex="${ex.id}"><div class="ex-head"><button class="pic" data-info="${ex.id}" aria-label="Anleitung: ${esc(ex.name)}">${picSVG(ex.pic)}</button>
<button class="ex-main" data-edit="${ex.id}" aria-expanded="${editId===ex.id}"><div class="ex-name">${esc(ex.name)} ${ex.hidden?`<span class="chip">ausgeblendet</span>`:""}</div><div class="ex-meta">${esc(targetText(ex))}${ex.set?" · "+esc(ex.set):""}</div></button>
<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></div>`;
if(editId===ex.id){
if(ex.kind==="cardio") h+=`<div class="ex-body"><form class="form" data-form="${ex.id}">
<label>Minuten<input name="min" inputmode="decimal" value="${fmt(ex.min)}"></label>
<label>km/h<input name="kmh" inputmode="decimal" value="${fmt(ex.kmh)}"></label>
<label>Steigung (%)<input name="pct" inputmode="decimal" value="${fmt(ex.pct)}"></label>
<label>Intervall (z. B. 2:1)<input name="iv" value="${esc(ex.iv||"")}"></label>
<label class="full">Notizen<textarea name="notes" rows="2">${esc(ex.notes||"")}</textarea></label>
<label class="full" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="hidden" ${ex.hidden?"checked":""} style="width:24px;min-height:24px"> Im Training ausblenden</label>
<div class="full row"><button class="btn primary" type="submit">Speichern</button>${ex.custom?`<button class="btn" type="button" data-remove="${ex.id}">Übung löschen</button>`:""}</div></form></div>`;
else h+=`<div class="ex-body"><form class="form" data-form="${ex.id}">
<label>Sätze<input name="sets" inputmode="numeric" value="${ex.sets}"></label>
${ex.kind==="kg"?`<label>Gewicht (kg)<input name="w" inputmode="decimal" value="${ex.w==null?"":fmt(ex.w)}"></label>`:"<span></span>"}
<label>${ex.kind==="zeit"?"Sekunden":"Wdh."} von<input name="lo" inputmode="numeric" value="${ex.lo}"></label>
<label>bis<input name="hi" inputmode="numeric" value="${ex.hi}"></label>
${ex.kind==="kg"?`<label>Steigerung (kg)<input name="inc" inputmode="decimal" value="${ex.inc==null?"":fmt(ex.inc)}"></label>`:""}
<label class="${ex.kind==="kg"?"":"full"}">Einstellung<input name="set" value="${esc(ex.set||"")}"></label>
<label class="full">Notizen<textarea name="notes" rows="2">${esc(ex.notes||"")}</textarea></label>
<label class="full" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="hidden" ${ex.hidden?"checked":""} style="width:24px;min-height:24px"> Im Training ausblenden</label>
<div class="full row"><button class="btn primary" type="submit">Speichern</button>${ex.custom?`<button class="btn" type="button" data-remove="${ex.id}">Übung löschen</button>`:""}</div>
</form></div>`;
}
h+=`</div>`;
});
h+=`</div>`;
});
h+=`<h2>Eigene Übung anlegen</h2><div class="card"><div class="ex-body" style="display:block"><form class="form" id="newEx">
<label class="full">Name<input name="name" required></label>
<label>Bereich<select name="sec">${secList().map(([s,i])=>`<option value="${i}" ${i===3?"selected":""}>${esc(s)}</option>`).join("")}</select></label>
<label>Art<select name="kind"><option value="kg">Gewicht + Wdh.</option><option value="wdh">Nur Wdh.</option><option value="zeit">Haltezeit</option><option value="cardio">Ausdauer (Zeit, km/h, Steigung)</option></select></label>
<label>Sätze<input name="sets" inputmode="numeric" value="3"></label>
<label>Gewicht (kg)<input name="w" inputmode="decimal"></label>
<label>Wdh./Sek. von<input name="lo" inputmode="numeric" value="10"></label>
<label>bis<input name="hi" inputmode="numeric" value="12"></label>
<label class="full">Anleitung / Notizen<textarea name="notes" rows="2"></textarea></label>
<label class="full">Auch zu Trainingstag hinzufügen<select name="toDay"><option value="">– keinem –</option>${getDays().map(d=>`<option value="${d.id}" ${d.id===day?"selected":""}>${esc(d.name)}</option>`).join("")}</select></label>
<div class="full"><button class="btn primary" type="submit">Übung hinzufügen</button></div></form></div></div>`;
h+=`<h2>Trainingstage</h2>${getDays().map(d=>`<div class="card"><div class="ex-head" style="padding:8px 12px"><button class="ex-main" data-editday="${d.id}"><div class="ex-name">${esc(d.name)}</div><div class="ex-meta">${d.ids.map(id=>exById(id)).filter(Boolean).length} Übungen</div></button></div></div>`).join("")}<button class="btn" data-newday="1">+ Neuer Trainingstag</button>`;
h+=`<h2>Daten sichern</h2><p class="ex-last">Deine Einträge liegen im Speicher der App und bleiben bei Updates erhalten. Eine Sicherung zusätzlich schadet nicht.</p>
<div class="row"><button class="btn" id="backupBtn">Komplette Sicherung (Datei)</button><button class="btn" id="restoreBtn">Sicherung einspielen</button><input type="file" id="restoreFile" accept=".json,application/json" hidden></div>
<div class="row" style="margin-top:8px"><button class="btn" id="exportBtn">Als Tabelle (CSV)</button><button class="btn" id="copyBtn">In Zwischenablage kopieren</button></div><p class="ex-last" id="exportMsg"></p>`;
$("#main").innerHTML=h;
}
