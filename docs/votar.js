{
const O = {
  patagonia: [
    ["bariloche", "Bariloche", "Salida 1"], ["bolson", "El Bolsón", "Salida 2"],
    ["sma", "San Martín de los Andes", "Salida 3 · incluye Junín"], ["vla", "Villa La Angostura", "Salida 4"],
    ["chalten", "El Chaltén", "Salida 5 · Patagonia austral, se llega volando"],
  ],
  termas: [
    ["dolores", "Dolores", "205 km"], ["guaychu", "Gualeguaychú", "240 km"], ["tapalque", "Tapalqué", "280 km"],
    ["concepcion", "Concepción del Uruguay", "310 km"], ["colon", "Colón", "320 km"], ["marinas", "Termas Marinas, San Clemente", "320 km"],
    ["victoria", "Victoria", "340 km"], ["villaelisa", "Villa Elisa", "355 km · camping adentro"], ["concordia", "Concordia y Ayuí", "430 km"],
    ["federacion", "Federación", "470 km"], ["chajari", "Chajarí", "495 km · camping adentro"], ["epecuen", "Carhué – Epecuén", "520 km"],
    ["montecaseros", "Monte Caseros", "570 km"], ["lapaz", "La Paz", "650 km"],
  ],
  fechas: [["feb1", "Febrero, 1.ª quincena"], ["carnaval", "Carnaval (6 al 9 de feb.)"], ["feb2", "Febrero, 2.ª quincena"],
    ["marzo", "Marzo"], ["santa", "Semana Santa (25 al 28 de mar.)"], ["abril", "Abril"], ["mayo", "Mayo"]],
  auto: [["manejo", "Tengo auto y manejo"], ["auto", "Manejo, pero no tengo auto"], ["no", "No tengo auto ni manejo"]],
};
const nombreDe = (k, id) => (O[k].find(o => o[0] === id) || [, id])[1];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KT = "votar-link", KB = "votar-borrador";
const sel = { patagonia: [], termas: [] };
let cfToken = null, cfId = null;

// El link personal llega como #t=CODIGO: se guarda en este teléfono y se borra de la barra de direcciones.
let t = null;
const h = new URLSearchParams(location.hash.slice(1));
try {
  if (h.get("t")) localStorage.setItem(KT, h.get("t"));
  t = localStorage.getItem(KT);
} catch (e) { t = h.get("t"); }
const pre = (h.get("pre") || "").split(",").filter(id => O.termas.some(o => o[0] === id)).slice(0, 3);
const prePat = (h.get("pat") || "").split(",").filter(id => O.patagonia.some(o => o[0] === id)).slice(0, 3);
if (location.hash) history.replaceState(null, "", location.pathname);

async function api(ruta, datos) {
  const r = await fetch(VOTAR.api + ruta, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t, ...datos }) });
  let d = {};
  try { d = await r.json(); } catch (e) {}
  return { status: r.status, ...d };
}

function pintarRanking(k) {
  $(k).innerHTML = O[k].map(([id, n, s]) => {
    const i = sel[k].indexOf(id);
    return `<button type="button" class="opt" data-k="${k}" data-id="${id}" aria-pressed="${i >= 0}"><span class="n">${i >= 0 ? i + 1 : ""}</span><span>${esc(n)}<small>${esc(s)}</small></span></button>`;
  }).join("");
}
function pintarChecks(k, tipo) {
  $(k).innerHTML = O[k].map(([id, n]) => `<label class="chk"><input type="${tipo}" name="${k}" id="${k}-${id}" value="${id}"><span>${esc(n)}</span></label>`).join("");
}

function borrador() {
  const b = { nombre: $("nombre").value, patagonia: sel.patagonia, termas: sel.termas,
    fechas: [...document.querySelectorAll("input[name=fechas]:checked")].map(e => e.value),
    auto: (document.querySelector("input[name=auto]:checked") || {}).value || "" };
  try { localStorage.setItem(KB, JSON.stringify(b)); } catch (e) {}
  return b;
}
function cargar(b) {
  if (!b) return;
  $("nombre").value = b.nombre || "";
  for (const k of ["patagonia", "termas"]) if (Array.isArray(b[k])) sel[k] = b[k].filter(id => O[k].some(o => o[0] === id)).slice(0, 3);
  document.querySelectorAll("input[name=fechas]").forEach(e => { e.checked = (b.fechas || []).includes(e.value); });
  document.querySelectorAll("input[name=auto]").forEach(e => { e.checked = b.auto === e.value; });
}

function barras(k, puntos) {
  const lista = O[k].map(([id, n]) => [n, puntos[id] || 0]).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0);
  if (!lista.length) return `<p class="hint">Todavía sin votos.</p>`;
  const max = Math.max(1, ...lista.map(x => x[1]));
  return lista.map(([n, p], i) => `<div class="row${i === 0 && p > 0 ? " top" : ""}"><span>${esc(n)}</span><div class="bar"><i style="width:${(p / max) * 100}%"></i><em>${p} pts</em></div></div>`).join("");
}
function resultados(r, titulo) {
  const fila = v => `<tr><td><b>${esc(v.nombre)}</b></td><td>${v.patagonia.map(id => esc(nombreDe("patagonia", id))).join(" › ")}</td><td>${v.termas.map(id => esc(nombreDe("termas", id))).join(" › ")}</td><td>${v.fechas.map(id => esc(nombreDe("fechas", id))).join(", ") || "—"}</td><td>${esc(nombreDe("auto", v.auto))}</td></tr>`;
  $("res").innerHTML = `<h2>${esc(titulo)}</h2>
    <p class="hint">${r.votos.length} voto${r.votos.length === 1 ? "" : "s"}${r.faltan > 0 ? ` · faltan ${r.faltan}` : " · votaron todas"}. Puntos: 3 a la primera, 2 a la segunda, 1 a la tercera.</p>
    <h2>Patagonia</h2>${barras("patagonia", r.puntos.patagonia)}
    <h2>Termas</h2>${barras("termas", r.puntos.termas)}
    <h2>Quién votó qué</h2>
    <div class="scroll"><table class="quien"><thead><tr><th>Quién</th><th>Patagonia</th><th>Termas</th><th>Fechas</th><th>Auto</th></tr></thead><tbody>${r.votos.map(fila).join("")}</tbody></table></div>`;
  $("res").hidden = false;
}

const ERR = { link: "Este link no es válido. Pedí uno nuevo.", cerrado: "La votación ya cerró.", turnstile: "No pudimos verificar que no sos un robot. Probá de nuevo.",
  datos: "Completá tu nombre, tres salidas, tres termas, al menos una fecha y lo del auto.", demasiados_pedidos: "Demasiados intentos seguidos. Esperá un minuto.", origen: "Pedido no permitido." };

function cargarTurnstile() {
  window.alCargarTurnstile = () => {
    cfId = turnstile.render("#cf", { sitekey: VOTAR.sitekey, language: "es", callback: tk => { cfToken = tk; }, "expired-callback": () => { cfToken = null; } });
  };
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=alCargarTurnstile&render=explicit";
  s.async = true;
  document.head.appendChild(s);
}

async function iniciar() {
  if (!t) { $("cargando").hidden = true; $("sinlink").hidden = false; return; }
  let e;
  try { e = await api("/api/estado", {}); } catch (x) { $("cargando").textContent = "No hay conexión con la votación. Probá en un rato."; return; }
  $("cargando").hidden = true;
  if (e.status !== 200) {
    if (e.error === "link") { try { localStorage.removeItem(KT); } catch (x) {} $("sinlink").hidden = false; $("sinlink").querySelector("h2").textContent = "Este link no es válido"; return; }
    $("cargando").hidden = false; $("cargando").textContent = ERR[e.error] || "Algo salió mal."; return;
  }
  const f = new Date(e.cierre), tz = { timeZone: "America/Argentina/Buenos_Aires" };
  const cierre = `${f.toLocaleDateString("es-AR", { day: "numeric", month: "long", ...tz })} a las ${f.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...tz })}`;
  $("sub").textContent = e.cerrado ? "La votación cerró. Estos son los resultados."
    : e.rol === "admin" ? `Vista de administradora: solo resultados. La votación cierra el ${cierre}.`
    : `Podés votar y cambiar tu voto hasta el ${cierre}.`;
  if (e.rol === "admin" || e.cerrado) { resultados(e.resultados, "Resultados"); return; }

  pintarChecks("fechas", "checkbox");
  pintarChecks("auto", "radio");
  let b = null;
  try { b = JSON.parse(localStorage.getItem(KB) || "null"); } catch (x) {}
  cargar(b || e.voto);
  if (pre.length === 3) sel.termas = pre;
  if (prePat.length === 3) sel.patagonia = prePat;
  pintarRanking("patagonia");
  pintarRanking("termas");
  $("f").hidden = false;
  if (e.voto) { $("enviar").textContent = "Cambiar mi voto"; resultados(e.resultados, "Así va la votación"); }
  borrador();
  cargarTurnstile();
}

document.addEventListener("click", ev => {
  const b = ev.target.closest(".opt");
  if (!b) return;
  const k = b.dataset.k, id = b.dataset.id, i = sel[k].indexOf(id);
  if (i >= 0) sel[k].splice(i, 1);
  else if (sel[k].length < 3) sel[k].push(id);
  pintarRanking(k);
  borrador();
});
$("f").addEventListener("change", borrador);
$("f").addEventListener("input", borrador);
$("f").addEventListener("submit", async ev => {
  ev.preventDefault();
  const b = borrador();
  const est = $("estado");
  est.className = "";
  if (!b.nombre.trim() || sel.patagonia.length !== 3 || sel.termas.length !== 3 || !b.fechas.length || !b.auto) { est.className = "err"; est.textContent = ERR.datos; return; }
  if (!cfToken) { est.textContent = "Esperá a que termine la verificación de abajo y volvé a tocar Votar."; return; }
  $("enviar").disabled = true;
  est.textContent = "Enviando…";
  let r;
  try { r = await api("/api/votar", { cf: cfToken, ...b }); } catch (x) { r = { status: 0 }; }
  $("enviar").disabled = false;
  cfToken = null;
  try { turnstile.reset(cfId); } catch (x) {}
  if (r.status === 200 && r.ok) {
    est.textContent = "¡Listo! Tu voto quedó guardado. Podés cambiarlo hasta el cierre.";
    $("enviar").textContent = "Cambiar mi voto";
    resultados(r.resultados, "Así va la votación");
  } else { est.className = "err"; est.textContent = ERR[r.error] || "No se pudo guardar. Probá de nuevo."; }
});

iniciar();
}
