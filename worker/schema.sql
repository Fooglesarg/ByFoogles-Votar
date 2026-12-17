CREATE TABLE IF NOT EXISTS links (
  hash TEXT PRIMARY KEY,           -- SHA-256 del código del link (el código no se guarda)
  rol  TEXT NOT NULL DEFAULT 'votante' CHECK (rol IN ('votante', 'admin'))
);
CREATE TABLE IF NOT EXISTS votos (
  hash        TEXT PRIMARY KEY REFERENCES links(hash),
  nombre      TEXT NOT NULL,
  patagonia   TEXT NOT NULL,       -- JSON: las 3 salidas favoritas, en orden
  termas      TEXT NOT NULL,       -- JSON: las 3 termas favoritas, en orden
  fechas      TEXT NOT NULL,       -- JSON: períodos en los que puede viajar
  auto        TEXT NOT NULL,
  actualizado TEXT NOT NULL
);
