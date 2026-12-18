# Arma las fotos livianas (WebP) de docs/img, la lista docs/fotos.js y la página docs/creditos.html.
# Las fotos salen de las fuentes de los PDF y slides (Wikimedia Commons, con créditos):
#   C:\Users\fdelg\Camping-Patagonia\fuentes\slides\img  (P)
#   C:\Users\fdelg\Termas\fuentes\slides\img             (T)
# Uso: py herramientas/fotos.py   (desde la raíz del repo)
import html
import json
from pathlib import Path

from PIL import Image, ImageOps

P = Path(r"C:\Users\fdelg\Camping-Patagonia\fuentes\slides\img")
T = Path(r"C:\Users\fdelg\Termas\fuentes\slides\img")
DOCS = Path(__file__).resolve().parent.parent / "docs"
OUT = DOCS / "img"

# Fotos de cada opción, en el orden en que pasan. La primera es la principal (podio, resultados, cuestionarios).
OPCIONES = {
    "patagonia": {
        "bariloche": [(P, "jakob_a", "Laguna Jakob"), (P, "frey_camp", "Camping del Refugio Frey"), (P, "gutierrez_b", "Lago Gutiérrez"),
                      (P, "tronador_negro", "Ventisquero Negro, Tronador"), (P, "meiling_camp", "Camping del Refugio Otto Meiling")],
        "bolson": [(P, "eb_rio_azul", "Valle del Río Azul"), (P, "eb_puelo_muelle", "Lago Puelo"), (P, "eb_epuyen", "Lago Epuyén, Puerto Patriada"),
                   (P, "eb_piltri", "Cerro Piltriquitrón"), (P, "eb_lagoverde", "Lago Verde, PN Los Alerces")],
        "sma": [(P, "sma_lacar2", "Lago Lácar"), (P, "sma_quila_playa", "Playa de Quila Quina"), (P, "sma_lanin_otono", "Volcán Lanín y araucarias"),
                (P, "sma_paimun", "Lago Paimún"), (P, "sma_huechu2", "Lago Huechulafquen")],
        "vla": [(P, "vla_espejochico1", "Lago Espejo Chico"), (P, "vla_corr_verde", "Río Correntoso"), (P, "vla_arr1", "Bosque de Arrayanes"),
                (P, "vla_vista", "Villa La Angostura y el Nahuel Huapi"), (P, "vla_falkner", "Lago Falkner")],
        "chalten": [(P, "ch_tres", "Laguna de los Tres y el Fitz Roy"), (P, "ch_torre_reflejo", "Laguna Torre"), (P, "ch_capri", "Laguna Capri"),
                    (P, "ch_desierto", "Lago del Desierto")],
    },
    "termas": {
        "dolores": [(T, "dolores", "Dolores")],
        "guaychu": [(T, "guaychu", "Costanera de Gualeguaychú"), (T, "guaychu_playa", "Playa sobre el río"), (T, "guaychu_camping", "Camping en Ñandubaysal")],
        "tapalque": [(T, "tapalque", "Balneario de Tapalqué"), (T, "tapalque_b", "Arroyo Tapalqué"), (T, "tapalque_c", "Tapalqué")],
        "concepcion": [(T, "cdu_isla", "Isla del Puerto"), (T, "cdu_pelay", "Playa Banco Pelay"), (T, "cdu_itape", "Balneario Itapé"), (T, "cdu", "Plaza Ramírez")],
        "colon": [(T, "colon", "Termas de Colón"), (T, "palmar1", "PN El Palmar"), (T, "palmar2", "Arroyo en El Palmar")],
        "marinas": [(T, "sclem2", "Playa de San Clemente"), (T, "sclem1", "Punta Rasa")],
        "victoria": [(T, "victoria_atardecer", "Atardecer en el riacho"), (T, "victoria_balneario", "Balneario de Victoria"), (T, "victoria", "Casco histórico")],
        "villaelisa": [(T, "velisa_t", "Termas Villa Elisa")],
        "concordia": [(T, "conc_t", "Termas de Concordia"), (T, "salto_carp", "Carpinchos en el lago de Salto Grande"), (T, "conc_cost", "Costanera de Concordia")],
        "federacion": [(T, "fed1", "Termas de Federación"), (T, "fed2", "Parque termal"), (T, "fed3", "Costa del lago")],
        "chajari": [(T, "chaj1", "Termas de Chajarí"), (T, "chaj5", "Cascada de la pileta"), (T, "chaj2", "Parque termal")],
        "epecuen": [(T, "epec1", "Ruinas de Epecuén"), (T, "epec_lag1", "Laguna Epecuén"), (T, "epec2", "Villa Epecuén")],
        "montecaseros": [(T, "montecaseros", "Termas de Monte Caseros"), (T, "montecaseros_rio", "El río Uruguay"), (T, "montecaseros_islote", "Islote de arena")],
        "lapaz": [(T, "lapaz_t2", "Atardecer sobre el Paraná"), (T, "lapaz_t1", "Termas de La Paz"), (T, "lapaz", "Barranca del Paraná")],
    },
}
PREFIJO = {"patagonia": "p", "termas": "t"}

# Portadas (carrusel de arriba)
PORTADAS = {
    "h-gutierrez": (P, "hero_gutierrez_pano"), "h-torre": (P, "ch_torre_reflejo"), "h-lanin": (P, "sma_lanin_otono"),
    "h-correntoso": (P, "vla_corr_verde"), "h-frey": (P, "frey_b"), "h-federacion": (T, "fed1"),
    "h-lapaz": (T, "lapaz_t2"), "h-epecuen": (T, "epec1"), "h-palmar": (T, "palmar1"),
}

OUT.mkdir(exist_ok=True)
for viejo in OUT.glob("*.webp"):
    viejo.unlink()
creditos = {P: json.loads((P / "credits.json").read_text("utf-8")), T: json.loads((T / "credits.json").read_text("utf-8"))}
filas, vistos = [], set()


def guardar(carpeta, clave, nombre, ancho, calidad):
    im = ImageOps.exif_transpose(Image.open(carpeta / f"{clave}.jpg")).convert("RGB")
    if im.width > ancho:
        im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    destino = OUT / f"{nombre}.webp"
    im.save(destino, "WEBP", quality=calidad, method=6)
    c = creditos[carpeta][clave]
    if c["page"] not in vistos:
        vistos.add(c["page"])
        filas.append(c)
    return destino.stat().st_size


lista, total = {}, 0
for grupo, opciones in OPCIONES.items():
    lista[grupo] = {}
    for id_, fotos in opciones.items():
        lista[grupo][id_] = []
        for n, (carpeta, clave, lugar) in enumerate(fotos, 1):
            # La principal un poco más grande; las demás, más livianas.
            nombre = f"{PREFIJO[grupo]}-{id_}" + ("" if n == 1 else f"-{n}")
            total += guardar(carpeta, clave, nombre, 720 if n == 1 else 640, 70 if n == 1 else 66)
            lista[grupo][id_].append([f"img/{nombre}.webp", lugar])
for nombre, (carpeta, clave) in PORTADAS.items():
    total += guardar(carpeta, clave, nombre, 1440, 58)

(DOCS / "fotos.js").write_text(
    "// Generado por herramientas/fotos.py: fotos de cada opción (ruta, lugar). La primera es la principal.\n"
    "window.FOTOS = " + json.dumps(lista, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")

e = html.escape
items = "\n".join(
    f'  <li><a href="{e(c["page"])}">{e(c["title"].rsplit(".", 1)[0])}</a> · {e(c["author"] or "autor sin dato")} · {e(c["license"])}</li>'
    for c in sorted(filas, key=lambda c: c["title"].lower())
)
(DOCS / "creditos.html").write_text(f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Créditos de las fotos</title>
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'">
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="estilo.css">
</head>
<body class="simple">
<div class="fluido" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<main class="band"><div class="wrap vidrio creditos">
  <p class="kicker"><a href="index.html">Votación</a> · Créditos</p>
  <h1>Fotos</h1>
  <p>Todas las fotos son de <a href="https://commons.wikimedia.org/">Wikimedia Commons</a> y se usan según su licencia (CC BY, CC BY-SA o CC0). Acá se muestran reducidas y recortadas. El título lleva a la página original de cada una, con el detalle de la licencia.</p>
  <ul>
{items}
  </ul>
</div></main>
</body>
</html>
""", "utf-8")
n = sum(len(f) for g in OPCIONES.values() for f in g.values())
print(f"{n} fotos de opciones + {len(PORTADAS)} portadas · {total // 1024} KB · créditos: {len(filas)}")
