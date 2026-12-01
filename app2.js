const P = {
laufband:{h:[47,13],face:{},s:[46,25],p:[43,51],a:[[[37,36],[33,46]],[[54,35],[60,27]]],l:[[[36,65],[27,78]],[[55,62],[53,82]]],
m:[["l",47,55,53,60,7]],x:`<rect x="10" y="84" width="78" height="7" rx="3" fill="#a9b3bf"/><path d="M84 84L78 34H68" stroke="#a9b3bf" stroke-width="4" fill="none" stroke-linecap="round"/>`},
schulterkreisen:{front:1,h:[50,16],s:[50,28],p:[50,55],a:[[[39,18],[35,6]],[[61,18],[65,6]]],l:[[[45,73],[44,90]],[[55,73],[56,90]]],
m:[["c",43,31,5],["c",57,31,5]],x:`<path d="M33 6H67" stroke="#3aa564" stroke-width="3" stroke-linecap="round"/>`,xf:`<path d="M20 30A10 10 0 1 1 26 40" fill="none" stroke="#e0a030" stroke-width="2" stroke-dasharray="3 3"/>`},
katzekuh:{h:[18,60],face:{flip:1,rot:-40},s:[30,52],c:[50,34],p:[70,52],a:[[[30,66],[30,82]]],l:[[[70,72],[71,84]],[[71,84],[89,85]]],legsSimple:1,
m:[["q","M34 46 Q50 30 66 46",6]]},
bearhold:{h:[17,50],face:{flip:1,rot:-40},s:[29,50],p:[67,50],a:[[[29,64],[29,80]]],l:[[[73,66],[88,80]],[[73,66],[88,80]]],
m:[["l",33,55,63,55,6]],xf:`<circle cx="72" cy="64" r="4.5" fill="#f08c3a"/><path d="M50 32v-9m-4 4l4-4 4 4" stroke="#3aa564" stroke-width="2.2" fill="none" stroke-linecap="round"/>`},
flieger:{h:[15,74],face:{rot:90},s:[27,78],p:[64,80],a:[[[16,78],[6,80]],[[17,70],[7,62]]],l:[[[78,81],[93,83]],[[78,75],[93,69]]],
m:[["l",32,76,60,77,6],["c",64,78,4.5]]},
brustanheben:{h:[22,57],face:{flip:1,rot:-50},s:[32,66],p:[64,82],a:[[[28,78],[16,82]]],l:[[[80,84],[95,85]]],
m:[["l",36,67,59,79,6]],x:`<circle cx="11" cy="81" r="5.5" fill="#f08c3a"/>`},
schulterbruecke:{h:[13,77],face:{rot:-90},s:[25,80],p:[56,61],a:[[[38,86],[51,88]]],l:[[[72,55],[76,86]]],
m:[["c",56,63,6.5],["l",60,60,69,57,6]],xf:`<circle cx="72" cy="50" r="4.5" fill="#f08c3a"/>`},
deadbug:{h:[13,78],face:{rot:-90},s:[25,80],p:[58,80],a:[[[30,67],[33,53]],[[28,66],[42,56]]],l:[[[76,75],[93,77]],[[60,62],[75,62]]],
m:[["l",29,75,55,75,7]]},
situps:{h:[29,51],face:{rot:-35},s:[36,60],p:[58,84],a:[[[46,63],[57,62]]],l:[[[72,66],[84,86]]],
m:[["l",41,64,54,79,6]]},
splitsquat:{h:[48,18],face:{},s:[48,30],p:[48,56],a:[[[41,22],[46,11]],[[57,22],[52,11]]],l:[[[40,82],[25,86]],[[67,57],[67,86]]],
m:[["l",52,57,63,57,7],["c",46,58,5]],x:`<circle cx="49" cy="6" r="5" fill="#3d4a5c"/><path d="M46 3a3 3 0 0 1 6 0" stroke="#3d4a5c" stroke-width="1.5" fill="none"/>`},
stepper:{h:[50,11],face:{},s:[50,22],p:[51,47],a:[[[46,34],[46,45]],[[56,34],[59,44]]],l:[[[57,59],[61,69]],[[43,65],[41,88]]],
m:[["l",53,49,57,58,7]],x:`<rect x="54" y="72" width="36" height="18" rx="3" fill="#a9b3bf"/>`},
seitheben:{front:1,h:[50,15],s:[50,27],p:[50,54],a:[[[36,30],[22,30]],[[64,30],[78,30]]],l:[[[45,72],[44,90]],[[55,72],[56,90]]],
m:[["c",43,29,5.5],["c",57,29,5.5]],xf:`<rect x="16" y="25" width="7" height="10" rx="2" fill="#3d4a5c"/><rect x="77" y="25" width="7" height="10" rx="2" fill="#3d4a5c"/>`},
squathold:{h:[47,26],face:{},s:[45,38],p:[36,62],a:[[[58,42],[70,44]]],l:[[[58,62],[58,88]],[[56,63],[56,88]]],
m:[["l",40,61,54,61,7],["c",35,62,5]],x:`<path d="M86 6V92M94 6V92M86 24H94M86 44H94M86 64H94M86 84H94" stroke="#a9b3bf" stroke-width="2.5"/><path d="M70 44L88 44" stroke="#3aa564" stroke-width="3" stroke-linecap="round"/>`},
latzug:{front:1,h:[50,31],s:[50,42],p:[50,66],a:[[[38,34],[34,20]],[[62,34],[66,20]]],l:[[[43,76],[43,90]],[[57,76],[57,90]]],
m:[["l",44,46,43,60,6],["l",56,46,57,60,6]],x:`<path d="M50 20V3" stroke="#a9b3bf" stroke-width="2"/><path d="M36 74H64" stroke="#a9b3bf" stroke-width="5" stroke-linecap="round"/>`,xf:`<path d="M24 20H76" stroke="#5c6878" stroke-width="3.5" stroke-linecap="round"/>`},
rudern:{h:[30,35],face:{},s:[33,47],p:[35,71],a:[[[25,56],[42,56]],[[26,57],[42,57]]],l:[[[56,64],[69,80]],[[55,66],[68,82]]],
m:[["l",29,50,31,66,7]],x:`<path d="M24 77H50" stroke="#a9b3bf" stroke-width="5" stroke-linecap="round"/><path d="M72 76V88" stroke="#a9b3bf" stroke-width="4" stroke-linecap="round"/>`,xf:`<path d="M44 56.5H94" stroke="#5c6878" stroke-width="1.8"/>`},
bizeps:{front:1,h:[50,15],s:[50,27],p:[50,54],a:[[[43,42],[40,31]],[[57,42],[60,31]]],l:[[[45,72],[44,90]],[[55,72],[56,90]]],
m:[["l",43,31,43,40,6],["l",57,31,57,40,6]],x:`<path d="M50 31V92" stroke="#a9b3bf" stroke-width="1.8"/>`,xf:`<path d="M36 31H64" stroke="#5c6878" stroke-width="3" stroke-linecap="round"/>`},
trizeps:{h:[50,14],face:{},s:[50,26],p:[50,54],a:[[[47,40],[56,52]],[[51,40],[60,52]]],l:[[[48,72],[47,90]],[[53,72],[55,90]]],
m:[["l",48,29,47,38,6]],x:`<path d="M62 3V50" stroke="#a9b3bf" stroke-width="1.8"/>`,xf:`<path d="M56 52H64" stroke="#5c6878" stroke-width="3" stroke-linecap="round"/>`},
squatreck:{front:1,h:[50,19],s:[50,31],p:[50,56],a:[[[38,35],[32,27]],[[62,35],[68,27]]],l:[[[36,67],[39,90]],[[64,67],[61,90]]],
m:[["l",44,59,38,65,7],["l",56,59,62,65,7]],x:`<path d="M10 27H90" stroke="#5c6878" stroke-width="3" stroke-linecap="round"/><rect x="8" y="18" width="7" height="18" rx="2" fill="#5c6878"/><rect x="85" y="18" width="7" height="18" rx="2" fill="#5c6878"/>`},
legcurl:{h:[29,24],face:{},s:[32,36],p:[38,62],a:[[[43,48],[50,58]]],l:[[[62,63],[56,84]]],
m:[["l",42,66,59,66,6]],x:`<path d="M24 69H66M26 69L21 30M46 70V90" stroke="#a9b3bf" stroke-width="5" stroke-linecap="round"/>`,xf:`<circle cx="61" cy="82" r="5" fill="#f08c3a"/>`},
legext:{h:[29,24],face:{},s:[32,36],p:[38,62],a:[[[43,48],[50,58]]],l:[[[62,63],[83,54]]],
m:[["l",42,59,59,59,6]],x:`<path d="M24 69H66M26 69L21 30M46 70V90" stroke="#a9b3bf" stroke-width="5" stroke-linecap="round"/>`,xf:`<circle cx="84" cy="60" r="5" fill="#f08c3a"/>`},
waden:{h:[64,20],face:{},s:[59,31],p:[45,55],a:[[[72,30],[84,26]],[[72,34],[84,34]]],l:[[[35,72],[24,88]],[[59,70],[64,88]]],
m:[["l",32,76,27,84,6]],x:`<path d="M86 6V92M94 6V92M86 24H94M86 44H94M86 64H94M86 84H94" stroke="#a9b3bf" stroke-width="2.5"/>`},
wackelbrett:{front:1,h:[50,13],s:[50,25],p:[50,51],a:[[[40,36],[29,44]],[[60,36],[71,44]]],l:[[[44,66],[42,77]],[[56,66],[58,77]]],
m:[["c",43,71,4],["c",57,71,4]],x:`<path d="M37 82A13 10 0 0 0 63 82" fill="#a9b3bf"/><path d="M22 81H78" stroke="#8a6a4a" stroke-width="5" stroke-linecap="round"/>`,xf:`<path d="M14 66q-4 6 0 12M86 66q4 6 0 12" stroke="#e0a030" stroke-width="2" fill="none" stroke-linecap="round"/>`},
eigen:{front:1,h:[50,15],s:[50,27],p:[50,54],a:[[[42,40],[39,53]],[[58,40],[61,53]]],l:[[[45,72],[44,90]],[[55,72],[56,90]]],m:[]}
};
const C = {skin:"#f2c3a0",skin2:"#dca986",shirt:"#2a9d8f",shirt2:"#238478",shorts:"#3d4a5c",shorts2:"#2e3846",hair:"#5a3a2a",mus:"#e0453a",fib:"#9e2a22"};
function picSVG(key){
const f=P[key]||P.eigen, L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], pt=q=>q[0].toFixed(1)+" "+q[1].toFixed(1);
const line=(a,b,w,c)=>`<path d="M${pt(a)} L${pt(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const fr=!!f.front;
const armO=i=>fr?[f.s[0]+(i?7:-7),f.s[1]+2]:f.s, legO=i=>fr?[f.p[0]+(i?5:-5),f.p[1]]:f.p;
const arm=(i,back)=>{const [e,h]=f.a[i],o=armO(i);return line(o,e,6.5,back?C.skin2:C.skin)+line(e,h,5.5,back?C.skin2:C.skin)+`<circle cx="${h[0]}" cy="${h[1]}" r="3" fill="${back?C.skin2:C.skin}"/>`+line(o,L(o,e,.4),8.5,back?C.shirt2:C.shirt);};
const leg=(i,back)=>{const [k,ft]=f.l[i],o=legO(i);
if(f.legsSimple&&i===1) return line(k,ft,8,back?C.skin2:C.skin);
let s=line(o,k,11,back?C.skin2:C.skin)+line(L(o,k,.15),L(o,k,.55),12.5,back?C.shorts2:C.shorts);
if(!(f.legsSimple)) s+=line(k,ft,8,back?C.skin2:C.skin)+`<ellipse cx="${ft[0]+(fr?0:2)}" cy="${ft[1]+1}" rx="${fr?4:5.5}" ry="3" fill="#fff" stroke="${C.shorts}" stroke-width="1.3"/>`;
return s;};
let s=`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M4 93H96" stroke="#c9c2b6" stroke-width="2" stroke-linecap="round"/>`+(f.x||"");
const nl=f.l.length, na=f.a.length;
if(!fr && nl>1) s+=leg(0,1);
if(!fr && na>1) s+=arm(0,1);
s+= f.c ? `<path d="M${pt(f.s)} Q${pt(f.c)} ${pt(f.p)}" stroke="${C.shirt}" stroke-width="15" stroke-linecap="round" fill="none"/>` : line(f.s,f.p,fr?17:15,C.shirt);
if(fr){ s+=leg(0,0)+leg(1,0); }
s+=`<circle cx="${f.p[0]}" cy="${f.p[1]}" r="${fr?8:7.5}" fill="${C.shorts}"/>`;
if(!fr) s+=leg(nl-1,0);
s+=line(f.s,L(f.s,f.h,.6),6,C.skin);
const [hx,hy]=f.h;
if(fr){
s+=`<g transform="translate(${hx} ${hy})"><circle r="9.5" fill="${C.skin}"/><path d="M-9.5 -1C-10 -12 10 -12 9.5 -1C7 -6 -7 -6 -9.5 -1Z" fill="${C.hair}"/><circle cx="-3.3" cy="1" r="1.3" fill="#26303d"/><circle cx="3.3" cy="1" r="1.3" fill="#26303d"/><path d="M-3 4.6C-1.2 6.4 1.2 6.4 3 4.6" stroke="#26303d" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
} else {
const fc=f.face||{};
s+=`<g transform="translate(${hx} ${hy}) rotate(${fc.rot||0}) scale(${fc.flip?-1:1} 1)"><circle r="9.5" fill="${C.skin}"/><path d="M-9.6 3C-11 -8 -2 -12.5 6 -8.5C2 -7 -2 -6 -4 -3C-5 0 -5.5 3 -6.5 6Z" fill="${C.hair}"/><circle cx="4" cy="-1" r="1.3" fill="#26303d"/><path d="M3.5 4C5 5.4 6.6 5.2 7.8 3.8" stroke="#26303d" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
}
if(fr){ s+=arm(0,0)+arm(1,0); } else s+=arm(na-1,0);
(f.m||[]).forEach(m=>{
if(m[0]==="c") s+=`<circle cx="${m[1]}" cy="${m[2]}" r="${m[3]}" fill="${C.mus}" opacity=".9"/><path d="M${m[1]-m[3]*.5} ${m[2]-m[3]*.3}l${m[3]*.6} ${m[3]*.6}M${m[1]-m[3]*.1} ${m[2]-m[3]*.6}l${m[3]*.6} ${m[3]*.6}" stroke="${C.fib}" stroke-width=".8"/>`;
else if(m[0]==="l") s+=`<path d="M${m[1]} ${m[2]}L${m[3]} ${m[4]}" stroke="${C.mus}" stroke-width="${m[5]}" stroke-linecap="round" opacity=".9"/><path d="M${m[1]} ${m[2]}L${m[3]} ${m[4]}" stroke="${C.fib}" stroke-width=".8" stroke-dasharray="2 2"/>`;
else if(m[0]==="q") s+=`<path d="${m[1]}" stroke="${C.mus}" stroke-width="${m[2]}" stroke-linecap="round" fill="none" opacity=".9"/><path d="${m[1]}" stroke="${C.fib}" stroke-width=".8" stroke-dasharray="2 2" fill="none"/>`;
});
return s+(f.xf||"")+`</svg>`;
}
