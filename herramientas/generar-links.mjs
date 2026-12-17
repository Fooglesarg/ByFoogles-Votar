// Genera los links personales. Uso: node herramientas/generar-links.mjs <votantes> [base]
// Escribe, FUERA del repo (C:\Users\fdelg\ByFoogles-Votar-privado):
//   links.txt  -> los links para mandar (uno por amiga + uno de administradora)
//   semilla.sql -> solo los hashes, para cargar en D1
import { randomBytes, createHash } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";

const n = Number(process.argv[2] || 4);
const base = process.argv[3] || "https://votar.byfoogles.app/";
const dir = "C:/Users/fdelg/ByFoogles-Votar-privado";
mkdirSync(dir, { recursive: true });

const filas = [], links = [];
const nuevo = (rol, etiqueta) => {
  const t = randomBytes(16).toString("base64url");
  const h = createHash("sha256").update(t).digest("hex");
  filas.push(`INSERT INTO links (hash, rol) VALUES ('${h}', '${rol}');`);
  links.push(`${etiqueta}: ${base}#t=${t}`);
};
for (let i = 1; i <= n; i++) nuevo("votante", `Votante ${i}`);
nuevo("admin", "Administradora (solo ve resultados)");

writeFileSync(`${dir}/semilla.sql`, filas.join("\n") + "\n");
writeFileSync(`${dir}/links.txt`, links.join("\n") + "\n");
console.log(`${n} links de votante + 1 de administradora en ${dir}`);
