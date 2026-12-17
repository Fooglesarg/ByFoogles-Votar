// Worker de votación de salidas (votar.byfoogles.app).
// Solo acepta links personales: cada link trae un código aleatorio de 128 bits y acá se guarda únicamente su SHA-256.
// Defensas: origen exacto, Turnstile en cada voto, límite de pedidos por IP, cuerpo chico, validación estricta y fecha de cierre.

const OPCIONES = {
  patagonia: ["bariloche", "bolson", "sma", "vla", "chalten"],
  termas: ["dolores", "guaychu", "tapalque", "concepcion", "colon", "marinas", "victoria", "villaelisa",
    "concordia", "federacion", "chajari", "epecuen", "montecaseros", "lapaz"],
};
const FECHAS = ["feb1", "carnaval", "feb2", "marzo", "santa", "abril", "mayo"];
const AUTO = ["manejo", "auto", "no"];
const MAX_CUERPO = 4096;

export default {
  async fetch(req, env) {
    const origen = req.headers.get("Origin") || "";
    const permitido = env.ORIGENES.split(",").map(s => s.trim()).includes(origen);
    const cors = permitido ? { "Access-Control-Allow-Origin": origen, "Vary": "Origin" } : {};
    const json = (data, status = 200) => new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...cors },
    });

    const url = new URL(req.url);
    if (req.method === "OPTIONS") {
      if (!permitido) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } });
    }
    if (req.method !== "POST" || !["/api/estado", "/api/votar"].includes(url.pathname)) return json({ error: "no_encontrado" }, 404);
    if (!permitido) return json({ error: "origen" }, 403);

    const ip = req.headers.get("CF-Connecting-IP") || "local";
    if (env.RL) {
      const { success } = await env.RL.limit({ key: ip });
      if (!success) return json({ error: "demasiados_pedidos" }, 429);
    }

    const largo = Number(req.headers.get("Content-Length") || 0);
    if (largo > MAX_CUERPO) return json({ error: "cuerpo" }, 413);
    let body;
    try {
      const txt = await req.text();
      if (txt.length > MAX_CUERPO) return json({ error: "cuerpo" }, 413);
      body = JSON.parse(txt);
    } catch { return json({ error: "json" }, 400); }

    const t = typeof body.t === "string" && /^[A-Za-z0-9_-]{22}$/.test(body.t) ? body.t : null;
    if (!t) return json({ error: "link" }, 401);
    const hash = await sha256(t);
    const link = await env.DB.prepare("SELECT rol FROM links WHERE hash = ?").bind(hash).first();
    if (!link) return json({ error: "link" }, 401);

    const cerrado = Date.now() > Date.parse(env.CIERRE);

    if (url.pathname === "/api/estado") {
      const voto = await env.DB.prepare("SELECT * FROM votos WHERE hash = ?").bind(hash).first();
      const out = { rol: link.rol, cierre: env.CIERRE, cerrado, voto: voto ? publico(voto) : null };
      if (voto || link.rol === "admin" || cerrado) out.resultados = await resultados(env);
      return json(out);
    }

    // /api/votar
    if (link.rol !== "votante") return json({ error: "rol" }, 403);
    if (cerrado) return json({ error: "cerrado" }, 403);
    if (!(await turnstile(body.cf, ip, env))) return json({ error: "turnstile" }, 403);

    const nombre = limpiarNombre(body.nombre);
    const patagonia = ranking(body.patagonia, OPCIONES.patagonia);
    const termas = ranking(body.termas, OPCIONES.termas);
    const fechas = Array.isArray(body.fechas) && body.fechas.length <= FECHAS.length && body.fechas.every(f => FECHAS.includes(f))
      ? [...new Set(body.fechas)] : null;
    const auto = AUTO.includes(body.auto) ? body.auto : null;
    if (!nombre || !patagonia || !termas || !fechas || !auto) return json({ error: "datos" }, 400);

    await env.DB.prepare(`INSERT INTO votos (hash, nombre, patagonia, termas, fechas, auto, actualizado) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(hash) DO UPDATE SET nombre = excluded.nombre, patagonia = excluded.patagonia, termas = excluded.termas,
      fechas = excluded.fechas, auto = excluded.auto, actualizado = excluded.actualizado`)
      .bind(hash, nombre, JSON.stringify(patagonia), JSON.stringify(termas), JSON.stringify(fechas), auto, new Date().toISOString()).run();
    return json({ ok: true, resultados: await resultados(env) });
  },
};

async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function limpiarNombre(n) {
  if (typeof n !== "string") return null;
  const s = n.normalize("NFC").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim();
  return s.length >= 1 && s.length <= 30 ? s : null;
}

// Las tres favoritas, en orden y sin repetir.
function ranking(v, validas) {
  if (!Array.isArray(v) || v.length !== 3) return null;
  if (!v.every(x => validas.includes(x)) || new Set(v).size !== 3) return null;
  return v;
}

async function turnstile(token, ip, env) {
  if (typeof token !== "string" || token.length > 2048) return false;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", token);
  if (ip !== "local") form.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const d = await r.json();
    return d.success === true;
  } catch { return false; }
}

function publico(v) {
  return { nombre: v.nombre, patagonia: JSON.parse(v.patagonia), termas: JSON.parse(v.termas), fechas: JSON.parse(v.fechas), auto: v.auto, actualizado: v.actualizado };
}

// Puntos: 3 a la primera, 2 a la segunda, 1 a la tercera. El voto no es anónimo: se devuelve quién votó qué.
async function resultados(env) {
  const { results } = await env.DB.prepare("SELECT nombre, patagonia, termas, fechas, auto, actualizado FROM votos ORDER BY actualizado").all();
  const votos = results.map(publico);
  const puntos = {};
  for (const k of Object.keys(OPCIONES)) {
    puntos[k] = Object.fromEntries(OPCIONES[k].map(o => [o, 0]));
    for (const v of votos) v[k].forEach((o, i) => { puntos[k][o] += 3 - i; });
  }
  const total = (await env.DB.prepare("SELECT COUNT(*) AS n FROM links WHERE rol = 'votante'").first()).n;
  return { votos, puntos, faltan: total - votos.length };
}
