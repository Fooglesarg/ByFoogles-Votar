// Prueba la API local: casos válidos y ataques. Uso: node herramientas/prueba.mjs
import { readFileSync } from "node:fs";
const L = readFileSync("C:/Users/fdelg/ByFoogles-Votar-privado/links.txt", "utf8").trim().split("\n").map(l => l.split("#t=")[1]);
const [v1, v2, , , admin] = L;
const API = "http://127.0.0.1:8787", O = "http://127.0.0.1:5500", CF = "XXXX.DUMMY.TOKEN.XXXX";
const req = async (ruta, body, origin = O, extra = {}) => {
  const r = await fetch(API + ruta, { method: "POST", headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}) }, body: typeof body === "string" ? body : JSON.stringify(body), ...extra });
  return [r.status, await r.json().catch(() => ({})), r.headers.get("access-control-allow-origin")];
};
const voto = { nombre: "Facu", patagonia: ["sma", "vla", "bariloche"], termas: ["villaelisa", "chajari", "colon"], fechas: ["feb2", "marzo"], auto: "manejo" };
const casos = [
  ["sin origen", () => req("/api/estado", { t: v1 }, null), 403],
  ["origen ajeno", () => req("/api/estado", { t: v1 }, "https://malo.com"), 403],
  ["link inventado", () => req("/api/estado", { t: "AAAAAAAAAAAAAAAAAAAAAA" }), 401],
  ["link con formato raro", () => req("/api/estado", { t: "' OR 1=1 --" }), 401],
  ["JSON roto", () => req("/api/estado", "{no"), 400],
  ["cuerpo enorme", () => req("/api/votar", { t: v1, x: "a".repeat(5000) }), 413],
  ["estado antes de votar (sin resultados)", () => req("/api/estado", { t: v1 }), 200, r => !("resultados" in r)],
  ["votar sin Turnstile", () => req("/api/votar", { t: v1, ...voto }), 403],
  ["opción inexistente", () => req("/api/votar", { t: v1, cf: CF, ...voto, termas: ["hack", "colon", "chajari"] }), 400],
  ["termas repetidas", () => req("/api/votar", { t: v1, cf: CF, ...voto, termas: ["colon", "colon", "chajari"] }), 400],
  ["nombre con HTML se limpia", () => req("/api/votar", { t: v1, cf: CF, ...voto, nombre: "<script>Facu</script>" }), 200, r => r.resultados.votos[0].nombre === "scriptFacu/script"],
  ["admin no puede votar", () => req("/api/votar", { t: admin, cf: CF, ...voto }), 403],
  ["voto válido", () => req("/api/votar", { t: v1, cf: CF, ...voto }), 200, r => r.resultados.puntos.patagonia.sma === 3],
  ["cambiar el voto no duplica", () => req("/api/votar", { t: v1, cf: CF, ...voto, patagonia: ["bolson", "sma", "vla"] }), 200, r => r.resultados.votos.length === 1 && r.resultados.puntos.patagonia.bolson === 3],
  ["segunda votante", () => req("/api/votar", { t: v2, cf: CF, ...voto, nombre: "Sol" }), 200, r => r.resultados.votos.length === 2 && r.resultados.faltan === 2],
  ["admin ve resultados", () => req("/api/estado", { t: admin }), 200, r => r.rol === "admin" && r.resultados.votos.length === 2],
  ["ruta inexistente", () => req("/api/borrar", { t: admin }), 404],
  ["GET bloqueado", () => fetch(API + "/api/estado").then(r => [r.status, {}]), 404],
];
let ok = 0;
for (const [n, f, esp, chk] of casos) {
  const [s, d] = await f();
  const bien = s === esp && (!chk || chk(d));
  ok += bien;
  console.log(`${bien ? "OK " : "MAL"} ${n}: ${s}${d.error ? " " + d.error : ""}`);
}
// límite por IP: 20 por minuto
let r429 = 0;
for (let i = 0; i < 25; i++) { const [s] = await req("/api/estado", { t: "AAAAAAAAAAAAAAAAAAAAAA" }); if (s === 429) r429++; }
console.log(`${r429 ? "OK " : "MAL"} límite por IP: ${r429} pedidos frenados con 429`);
console.log(`${ok + (r429 ? 1 : 0)}/${casos.length + 1}`);
