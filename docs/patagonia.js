{
// Cuestionario corto de Patagonia: ordena las 5 salidas según las respuestas y arma el link para votarlas.
// Puntajes 1–5 por salida, tomados de los PDF de cada salida (diciembre 2026).
const D = [
  { id: "bariloche", n: "Bariloche", sub: "Salida 1 · PN Nahuel Huapi",
    d: "Refugios de montaña como el Frey y el Jakob, lagos alrededor de la ciudad y el Tronador con sus glaciares. La base más cómoda: casi todo se hace en bus y a pie.",
    f: [["4–6 días", "rutas de 5 días"], ["Bus", "alcanza"], ["Dic–Mar", "temporada"]],
    v: { montana: 5, lagos: 4, epico: 4, tranquilo: 2, sinauto: 5, mochila: 5, pueblo: 5, termas: 1 }, cerca: true },
  { id: "bolson", n: "El Bolsón", sub: "Salida 2 · Comarca Andina",
    d: "La red de refugios de montaña más grande de Sudamérica, ríos de deshielo, chacras y el Lago Puelo. Más templado y tranquilo que Bariloche, a 2 h en bus.",
    f: [["3–5 días", "por ruta"], ["Bus", "2 h desde Bariloche"], ["Oct–Abr", "para caminar"]],
    v: { montana: 5, lagos: 3, epico: 2, tranquilo: 4, sinauto: 4, mochila: 5, pueblo: 4, termas: 1 }, cerca: true },
  { id: "sma", n: "San Martín de los Andes", sub: "Salida 3 · incluye Junín y el Lanín",
    d: "Playas del Lago Lácar, termas escondidas camino a Chile y lagos al pie del volcán Lanín entre araucarias. Para varias rutas conviene tener auto.",
    f: [["3–5 días", "por ruta"], ["Auto", "recomendado"], ["Dic–Mar", "temporada"]],
    v: { montana: 3, lagos: 5, epico: 3, tranquilo: 4, sinauto: 2, mochila: 2, pueblo: 4, termas: 5 }, cerca: true },
  { id: "vla", n: "Villa La Angostura", sub: "Salida 4 · Ruta de los Siete Lagos",
    d: "Lagos de agua transparente, el Bosque de Arrayanes y campings sobre las playas de los Siete Lagos. La más tranquila y lacustre de todas.",
    f: [["3–5 días", "por ruta"], ["Auto o bus", "según la ruta"], ["Dic–Abr", "la más lluviosa"]],
    v: { montana: 2, lagos: 5, epico: 1, tranquilo: 4, sinauto: 3, mochila: 2, pueblo: 3, termas: 1 }, cerca: true },
  { id: "chalten", n: "El Chaltén", sub: "Salida 5 · Patagonia austral",
    d: "Campamentos al pie del Fitz Roy y del Cerro Torre, lagunas de glaciar y el Lago del Desierto. Todo sale a pie del pueblo, pero es un viaje aparte: se llega volando a El Calafate.",
    f: [["4–7 días", "más el viaje"], ["Avión", "+ 3 h de bus"], ["Nov–Mar", "mucho viento"]],
    v: { montana: 5, lagos: 2, epico: 5, tranquilo: 3, sinauto: 5, mochila: 4, pueblo: 3, termas: 1 }, cerca: false },
];
const TL = { montana: "montaña y refugios", lagos: "lagos y playas", epico: "glaciares y volcanes", tranquilo: "poca gente",
  sinauto: "se hace sin auto", mochila: "travesías con mochila", pueblo: "pueblo con cervecerías", termas: "termas naturales" };
const $ = s => document.getElementById(s);
const val = n => document.querySelector(`input[name=${n}]:checked`)?.value;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function score() {
  const dias = val("dias"), auto = val("auto"), paisaje = val("paisaje"), caminar = val("caminar");
  const xs = [...document.querySelectorAll("input[name=x]:checked")].map(e => e.value);
  return D.map(o => {
    let s = 50; const why = [], v = o.v;
    const suma = (k, peso) => { s += (v[k] - 3) * peso; if (v[k] >= 4 && !why.includes(TL[k])) why.push(TL[k]); };
    if (!o.cerca) {
      if (xs.includes("lejos")) { s += 10; why.push("vale el viaje en avión"); } else s -= 10;
      if (dias === "corto") s -= 20;
      if (dias === "largo") s += 5;
    }
    if (dias === "largo" && o.cerca && xs.includes("encadenar")) { s += 8; why.push("se encadena con otra salida"); }
    if (auto === "no") suma("sinauto", 6);
    else if (o.v.sinauto <= 3) { s += 6; why.push("aprovecha el auto"); }
    suma(paisaje, 9);
    if (caminar === "mochila") suma("mochila", 7);
    if (caminar === "corto") { s -= (v.mochila - 3) * 4; if (v.mochila <= 2) why.push("caminatas cortas"); }
    if (xs.includes("termas")) suma("termas", 6);
    if (xs.includes("pueblo")) suma("pueblo", 4);
    return { ...o, s: Math.max(0, Math.min(100, Math.round(s))), why };
  });
}
function tags(o) {
  return Object.keys(TL).filter(k => o.v[k] >= 4).map(k => `<span class="${o.why.includes(TL[k]) ? "ok" : ""}">${esc(TL[k])}</span>`).join("");
}
const MOV = window.MOV || { contar: (el, v, s) => { el.textContent = v + s; }, reordenar() {} };
const foto = id => `img/p-${id}.webp`;
function card(o, i) {
  return `<article class="card nueva${i === 0 ? " first" : ""}" data-id="${o.id}" style="--d:${i * 0.08}s">
  <div class="ci"><img src="${foto(o.id)}" alt="" decoding="async"><span class="medalla">${i + 1}</span><h3>${esc(o.n)}</h3><span class="pct" data-v="${o.s}">${o.s}%</span></div>
  <div class="cb"><div class="where">${esc(o.sub)}</div><p>${esc(o.d)}</p>
  <div class="facts">${o.f.map(([a, b]) => `<div><b>${esc(a)}</b>${esc(b)}</div>`).join("")}</div>
  <div class="tags">${tags(o)}</div></div></article>`;
}
let top3 = [];
function draw() {
  const all = score();
  const orden = [...all].sort((a, b) => b.s - a.s);
  const antes = top3.map(o => o.id).join();
  top3 = orden.slice(0, 3);
  $("sum").textContent = `Con tus respuestas, ${top3[0].n} es la que mejor te queda. Así quedan las tres primeras:`;
  // Si cambian las tres primeras se vuelven a armar; si no, solo cuentan los porcentajes y se encienden las etiquetas.
  if (top3.map(o => o.id).join() !== antes) $("res").innerHTML = top3.map(card).join("");
  else top3.forEach(o => {
    const c = $("res").querySelector(`[data-id="${o.id}"]`);
    MOV.contar(c.querySelector(".pct"), o.s, "%");
    c.querySelector(".tags").innerHTML = tags(o);
  });
  // La lista de las cinco se arma una vez y después se reordena deslizando.
  const list = $("list");
  if (!list.children.length) list.innerHTML = D.map(o => `<div class="row" data-id="${o.id}"><div class="nm"><img src="${foto(o.id)}" alt="" loading="lazy"><span>${esc(o.n)}<small>${esc(o.sub)}</small></span></div><div class="bar"><i></i><em></em></div></div>`).join("");
  const win = new Set(top3.map(o => o.id));
  orden.forEach(o => {
    const r = list.querySelector(`[data-id="${o.id}"]`);
    r.classList.toggle("win", win.has(o.id));
    r.querySelector(".bar i").style.width = o.s + "%";
    MOV.contar(r.querySelector(".bar em"), o.s, "%");
  });
  MOV.reordenar(list, orden.map(o => o.id));
}
const K = "patagonia-respuestas";
function guardar() {
  try { localStorage.setItem(K, JSON.stringify({ in: [...document.querySelectorAll("#f input:checked")].map(e => e.id) })); } catch (e) {}
  $("ir").href = "index.html#pat=" + top3.map(o => o.id).join(",");
}
try {
  const s = JSON.parse(localStorage.getItem(K) || "null");
  if (s && Array.isArray(s.in)) document.querySelectorAll("#f input").forEach(e => { e.checked = s.in.includes(e.id); });
} catch (e) {}
$("f").addEventListener("change", () => { draw(); guardar(); });
$("reset").addEventListener("click", () => { $("f").reset(); draw(); guardar(); });
draw(); guardar();
}
