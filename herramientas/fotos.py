# Arma las fotos livianas (WebP) de docs/img y la página docs/creditos.html.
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

# nombre en docs/img → (carpeta, clave de la foto, ancho máximo)
TARJETA, PORTADA = 720, 1440
FOTOS = {
    # Salidas de Patagonia (tarjetas de la votación y del cuestionario)
    "p-bariloche": (P, "jakob_a", TARJETA),
    "p-bolson": (P, "eb_rio_azul", TARJETA),
    "p-sma": (P, "sma_lacar2", TARJETA),
    "p-vla": (P, "vla_espejochico1", TARJETA),
    "p-chalten": (P, "ch_tres", TARJETA),
    # Termas
    "t-dolores": (T, "dolores", TARJETA),
    "t-guaychu": (T, "guaychu", TARJETA),
    "t-tapalque": (T, "tapalque", TARJETA),
    "t-concepcion": (T, "cdu", TARJETA),
    "t-colon": (T, "colon", TARJETA),
    "t-marinas": (T, "sclem2", TARJETA),
    "t-victoria": (T, "victoria_atardecer", TARJETA),
    "t-villaelisa": (T, "velisa_t", TARJETA),
    "t-concordia": (T, "conc_t", TARJETA),
    "t-federacion": (T, "fed1", TARJETA),
    "t-chajari": (T, "chaj1", TARJETA),
    "t-epecuen": (T, "epec1", TARJETA),
    "t-montecaseros": (T, "montecaseros", TARJETA),
    "t-lapaz": (T, "lapaz_t2", TARJETA),
    # Portadas (carrusel de arriba)
    "h-gutierrez": (P, "hero_gutierrez_pano", PORTADA),
    "h-torre": (P, "ch_torre_reflejo", PORTADA),
    "h-lanin": (P, "sma_lanin_otono", PORTADA),
    "h-correntoso": (P, "vla_corr_verde", PORTADA),
    "h-frey": (P, "frey_b", PORTADA),
    "h-federacion": (T, "fed1", PORTADA),
    "h-lapaz": (T, "lapaz_t2", PORTADA),
    "h-epecuen": (T, "epec1", PORTADA),
    "h-palmar": (T, "palmar1", PORTADA),
}

OUT.mkdir(exist_ok=True)
creditos = {P: json.loads((P / "credits.json").read_text("utf-8")), T: json.loads((T / "credits.json").read_text("utf-8"))}
filas, vistos = [], set()
for nombre, (carpeta, clave, ancho) in FOTOS.items():
    im = ImageOps.exif_transpose(Image.open(carpeta / f"{clave}.jpg")).convert("RGB")
    if im.width > ancho:
        im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    destino = OUT / f"{nombre}.webp"
    im.save(destino, "WEBP", quality=70 if ancho == TARJETA else 58, method=6)
    print(f"{destino.name:22} {im.width}x{im.height} {destino.stat().st_size // 1024} KB")
    c = creditos[carpeta][clave]
    if c["page"] not in vistos:
        vistos.add(c["page"])
        filas.append(c)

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
print(f"creditos.html: {len(filas)} fotos")
