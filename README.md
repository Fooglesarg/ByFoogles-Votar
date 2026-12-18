# ByFoogles-Votar (temporal)

Votación privada para elegir salida (Patagonia) y termas. **Cierra el 31/01/2027 23:59 (ART). Después hay que borrar todo** (checklist al final).

- `docs/`: la página, servida por GitHub Pages en `votar.byfoogles.app` (`termas.html` es el cuestionario público del QR).
- `worker/`: Cloudflare Worker `byfoogles-votar` + base D1 `byfoogles-votar` + Turnstile (widget `votar`).
  API: `https://byfoogles-votar.dalequeva-pagos.workers.dev` (`POST /api/estado`, `POST /api/votar`).
- `herramientas/generar-links.mjs`: genera los links personales. Los links quedan FUERA del repo, en `C:\Users\fdelg\ByFoogles-Votar-privado\links.txt`; en la base solo se guarda su hash.
- `herramientas/prueba.mjs`: pruebas de la API contra `wrangler dev` local.
- `herramientas/fotos.py`: arma las fotos WebP de `docs/img` y la página `docs/creditos.html` desde las fotos de los PDF y slides (Wikimedia Commons, con sus créditos). Diseño compartido en `docs/estilo.css` y `docs/movimiento.js`.

## Publicación (hecha el 17/12/2026 salvo lo marcado)

1. `npx wrangler login` (en `worker/`).
2. Widget Turnstile `votar` para `votar.byfoogles.app`; sitekey en `docs/config.js`.
3. `npx wrangler d1 create byfoogles-votar` → id en `wrangler.toml`; `npx wrangler d1 execute byfoogles-votar --remote --file=schema.sql`; `npx wrangler deploy`.
4. `node herramientas/generar-links.mjs 4` → `npx wrangler d1 execute byfoogles-votar --remote --file=<privado>/semilla.sql` (luego se borra semilla.sql).
5. Secreto, lo carga la dueña de la cuenta (no pasa por nadie más): `npx wrangler secret put TURNSTILE_SECRET`.
6. Repo público `Fooglesarg/ByFoogles-Votar`, Pages desde `main` `/docs`, dominio `votar.byfoogles.app`, Enforce HTTPS.
7. Hostinger (DNS de byfoogles.app): registro CNAME `votar` → `fooglesarg.github.io`.

## Borrado después del 31/01/2027

- [ ] Anotar el resultado final (link de administradora).
- [ ] `npx wrangler delete byfoogles-votar` (Worker y su secreto).
- [ ] `npx wrangler d1 delete byfoogles-votar` (votos y links).
- [ ] Cloudflare → Turnstile → borrar el widget `votar`.
- [ ] GitHub: borrar el repo `Fooglesarg/ByFoogles-Votar` (se va también Pages).
- [ ] Hostinger → DNS de byfoogles.app → borrar el CNAME `votar`.
- [ ] `npx wrangler logout` (el permiso de Wrangler es muy amplio; no dejarlo guardado).
- [ ] Borrar las carpetas locales `C:\Users\fdelg\ByFoogles-Votar` y `C:\Users\fdelg\ByFoogles-Votar-privado`.
