{
const D=[
 {id:"dolores",n:"Termas Dolores",p:"Dolores, Buenos Aires",km:205,t:["acuatico","grande"],c:"zona",$:2,d:"Parque termal con parque acuático, a dos horas y media de CABA. La opción más cerca para ir y volver en el día."},
 {id:"guaychu",n:"Termas del Guaychú",p:"Gualeguaychú, Entre Ríos",km:240,t:["agua","ciudad","natural"],c:"zona",$:1,d:"Cerca de la ciudad, con playas sobre el río Gualeguaychú y mucha oferta de camping en la zona.",pr:"Referencia: $2.500 de lunes a jueves (nota sin fecha clara)."},
 {id:"tapalque",n:"Termas de Tapalqué",p:"Tapalqué, Buenos Aires",km:280,t:["tranquilo"],c:"zona",$:1,d:"Pueblo chico de la llanura, el destino termal bonaerense que más creció en los últimos años."},
 {id:"concepcion",n:"Termas Concepción",p:"Concepción del Uruguay, Entre Ríos",km:310,t:["agua","ciudad","grande"],c:"zona",$:2,d:"Ciudad histórica sobre el río Uruguay, con playas y vida nocturna."},
 {id:"colon",n:"Termas Colón",p:"Colón, Entre Ríos",km:320,t:["agua","ciudad","natural"],c:"zona",$:2,d:"Playas del río Uruguay, pueblo lindo y el Parque Nacional El Palmar a unos 50 km.",pr:"Referencia 2026: jubilados $8.000 (60% de descuento sobre la general)."},
 {id:"marinas",n:"Termas Marinas",p:"San Clemente del Tuyú, Buenos Aires",km:320,t:["salada","agua","spa"],c:"zona",$:3,d:"Piletas con agua de mar caliente, a pasos de la playa. Ideal para combinar costa y termas."},
 {id:"victoria",n:"Termas Victoria",p:"Victoria, Entre Ríos",km:340,t:["agua","tranquilo"],c:"zona",$:2,d:"Frente a las islas del Paraná, cruzando desde Rosario. Datos sin verificar: confirmar todo antes de ir."},
 {id:"villaelisa",n:"Termas Villa Elisa",p:"Villa Elisa, Entre Ríos",km:355,t:["natural","tranquilo","grande"],c:"en",$:3,d:"41 hectáreas de parque con camping, cabañas y hotel dentro del complejo. A 30 km de Colón.",pr:"Referencia: $23.000 la general desde abril de 2026."},
 {id:"concordia",n:"Termas de Concordia y del Ayuí",p:"Concordia, Entre Ríos",km:430,t:["natural","agua","ciudad","spa"],c:"zona",$:2,d:"Seis piletas entre pinos y eucaliptos, el lago de Salto Grande y bodegas para hacer enoturismo."},
 {id:"federacion",n:"Termas de Federación",p:"Federación, Entre Ríos",km:470,t:["grande","acuatico","agua"],c:"zona",$:3,d:"El parque termal más conocido de la provincia, sobre el lago de Salto Grande, con parque acuático aparte.",pr:"Referencia 2026: general $22.000 · niños $11.000 · jubilados $14.500."},
 {id:"chajari",n:"Termas de Chajarí",p:"Chajarí, Entre Ríos",km:495,t:["tranquilo","natural"],c:"en",$:1,d:"40 hectáreas en el centro del pueblo, con camping para carpas y motorhomes, parrillas y duchas.",pr:"Referencia 2026: jubilados desde $5.000 (otra nota dice $1.200)."},
 {id:"epecuen",n:"Carhué – Mar de Epecuén",p:"Carhué, Buenos Aires",km:520,t:["salada","tranquilo","natural"],c:"zona",$:2,d:"Agua tan salada como la del Mar Muerto: se flota sin esfuerzo. Al lado están las ruinas de Villa Epecuén.",pr:"Referencia de marzo de 2026: general $17.500 · jubilados $14.400."},
 {id:"montecaseros",n:"Termas de Monte Caseros",p:"Monte Caseros, Corrientes",km:570,t:["tranquilo","agua"],c:"zona",$:1,d:"El primer complejo termal de Corrientes: cuatro piletas, una cubierta, sobre la costanera del río Uruguay. Poco masivo.",pr:"Referencia: $6.000 la general (puede haber cambiado)."},
 {id:"lapaz",n:"Termas de La Paz",p:"La Paz, Entre Ríos",km:650,t:["tranquilo","agua","natural"],c:"zona",$:2,d:"Barrio termal sobre las barrancas del Paraná, lejos del circuito turístico de la costa del Uruguay."}
];
const TL={acuatico:"parque acuático",grande:"complejo grande",agua:"río o playa",ciudad:"pueblo con movida",natural:"naturaleza",tranquilo:"tranquilo",salada:"agua salada",spa:"spa"};
const CL={en:"Camping en el complejo",zona:"Camping en la zona (a confirmar)"};
const $=s=>document.getElementById(s);
const val=n=>document.querySelector(`input[name=${n}]:checked`)?.value;
const hrs=km=>{const h=km/85;return h<1.5?"~1 h y media":"~"+Math.round(h)+" h"};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function score(){
  const max=+val("km"),dias=val("dias"),dormir=val("dormir"),amb=val("amb"),plata=val("plata");
  const xs=[...document.querySelectorAll("input[name=x]:checked")].map(e=>e.value);
  return D.map(o=>{
    let s=50;const why=[];
    if(dias==="dia"){if(o.km<=250){s+=15;why.push("se va y vuelve en el día")}else s-=35}
    if(dias==="finde"&&o.km>520)s-=15;
    if(dias==="largo"&&o.km>=400)s+=5;
    if(dormir==="carpa"){if(o.c==="en"){s+=25;why.push("camping en el complejo")}else s+=5}
    if(o.t.includes(amb)){s+=25;why.push(TL[amb])}
    if(plata==="bajo"){if(o.$===1){s+=15;why.push("económica")}else if(o.$===3)s-=10}
    xs.forEach(x=>{if(o.t.includes(x)){s+=8;if(!why.includes(TL[x]))why.push(TL[x])}});
    return{...o,s:Math.max(0,Math.min(100,s)),why,out:o.km>max};
  });
}
const MOV=window.MOV||{contar:(el,v,s)=>{el.textContent=v+s}};
const foto=id=>`img/t-${id}.webp`;
const tagsDe=o=>o.t.map(t=>`<span class="${o.why.includes(TL[t])?"ok":""}">${esc(TL[t])}</span>`).join("");
function card(o,i){
  return `<article class="card nueva${i===0?" first":""}" data-id="${o.id}" style="--d:${i*0.08}s">
  <div class="ci"><img src="${foto(o.id)}" alt="" decoding="async"><span class="medalla">${i+1}</span><h3>${esc(o.n)}</h3><span class="pct" data-v="${o.s}">${o.s}%</span></div>
  <div class="cb"><div class="where">${esc(o.p)}</div><p>${esc(o.d)}</p>
  <div class="facts"><div><b>${o.km} km</b>${hrs(o.km)} de auto</div><div><b>${"$".repeat(o.$)}</b>entrada</div><div><b>${o.c==="en"?"Sí":"Cerca"}</b>${esc(CL[o.c].replace(" (a confirmar)",""))}</div></div>
  ${o.pr?`<p class="warn">${esc(o.pr)}</p>`:""}
  <div class="tags">${tagsDe(o)}</div></div></article>`;
}
let top3=[];
function draw(){
  const max=+val("km"),all=score(),ok=all.filter(o=>!o.out).sort((a,b)=>b.s-a.s||a.km-b.km);
  const antes=top3.map(o=>o.id).join();
  top3=ok.slice(0,3);
  $("sum").textContent=ok.length?`${ok.length} de ${D.length} opciones entran en el límite de ${max} km. Así quedan las tres primeras:`:"Ninguna entra en ese límite: probá con más kilómetros.";
  // Si cambian las tres primeras se vuelven a armar; si no, solo cuentan los porcentajes y se encienden las etiquetas.
  if(top3.map(o=>o.id).join()!==antes)$("res").innerHTML=top3.map(card).join("");
  else top3.forEach(o=>{const c=$("res").querySelector(`[data-id="${o.id}"]`);MOV.contar(c.querySelector(".pct"),o.s,"%");c.querySelector(".tags").innerHTML=tagsDe(o)});
  // La lista va por distancia y se arma una sola vez; cambian el límite, las ganadoras y los porcentajes.
  const list=$("list");
  if(!list.children.length)list.innerHTML=[...D].sort((a,b)=>a.km-b.km).map(o=>`<div class="row" data-id="${o.id}">
   <div class="nm"><img src="${foto(o.id)}" alt="" loading="lazy"><span>${esc(o.n)}<small></small></span></div>
   <div class="bar"><i style="width:${o.km/10}%"></i><em>${o.km} km</em><span class="lim"></span></div></div>`).join("");
  const win=new Set(top3.map(o=>o.id));
  all.forEach(o=>{
    const r=list.querySelector(`[data-id="${o.id}"]`);
    r.classList.toggle("out",o.out);r.classList.toggle("win",win.has(o.id));
    r.querySelector("small").textContent=`${o.p}${o.out?" · fuera del límite":` · ${o.s}%`}`;
    r.querySelector(".lim").style.left=`${max/10}%`;
  });
}
const K="termas-respuestas";
function guardar(){
  try{localStorage.setItem(K,JSON.stringify({in:[...document.querySelectorAll("#f input:checked")].map(e=>e.id)}))}catch(e){}
  $("ir").href="index.html#pre="+top3.map(o=>o.id).join(",");
}
try{
  const s=JSON.parse(localStorage.getItem(K)||"null");
  if(s&&Array.isArray(s.in))document.querySelectorAll("#f input").forEach(e=>{e.checked=s.in.includes(e.id)});
}catch(e){}
$("f").addEventListener("change",()=>{draw();guardar()});
$("reset").addEventListener("click",()=>{$("f").reset();draw();guardar()});
draw();guardar();
}
