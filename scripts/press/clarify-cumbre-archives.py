"""Add an idempotent editorial preface to historical Cumbre releases; refresh their ZIP copies."""
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
import subprocess

MARKER = "ACLARACIÓN EDITORIAL · DOCUMENTO HISTÓRICO"
FONT = subprocess.check_output(["fc-match", "-f", "%{file}", "Liberation Sans"], text=True).strip()
pdfmetrics.registerFont(TTFont("ArchiveSans", FONT))
STYLE = ParagraphStyle("archive", fontName="ArchiveSans", fontSize=11, leading=16)
FILES = ["Podcast_en_la_Cumbre_NOTA_DE_PRENSA.pdf", "Nota_de_Prensa_Vacilate_Esto_conquista_la_cima.pdf"]

BOILERPLATE_HEAD = (
    "VACÍLATE ESTO — PRESS KIT 2026\n\nBOILERPLATE (ESPAÑOL)\n"
    "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela, creada en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) y producida por El Patio Content Studio. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías. El podcast es uno de sus formatos, junto a cuentos, documentales, deportes y experiencias como Podcast en la Cumbre, la Ruta del Ramen y Pelotica de Goma. 1,86 millones de seguidores entre TikTok, Instagram, Facebook, YouTube y Threads (Metricool, 30 de noviembre de 2026).\n\n"
    "BOILERPLATE CORTO\n"
    "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020, creada por JuanSofa y JhonSnacks y producida por El Patio Content Studio en Caracas.\n\n"
    "BOILERPLATE (ENGLISH)\n"
    "Vacílate Esto is an entertainment and culture brand made in Venezuela, created in Caracas in 2020 by Juan Carlos Martínez (JuanSofa) and Jhon Da Silva (JhonSnacks) and produced by El Patio Content Studio. Juan and Jhon tell stories about Venezuela and the world (marketing, pop culture, history, food, travel and sports) with humor, anecdotes and theories. The podcast is one of its formats, alongside stories, documentaries, sports and experiences such as Podcast en la Cumbre, Ruta del Ramen and Pelotica de Goma.\n\n"
)
CUMBRE_CRITERION = (
    "\nCRITERIO EDITORIAL DE CUMBRE\n"
    "Pico Bolívar (aproximadamente 4.978 m): cumbre alcanzada el 21 de noviembre de 2026. En la cima se grabó una bienvenida de menos de dos minutos; la conversación del episodio se hizo en el Campamento Albornoz. No se presenta como récord. La nota de prensa y el media kit del Pico Bolívar incluidos son anteriores a la expedición y describen el plan original. Roraima: duración del episodio editado 1 h 01 min 29 s, incluida introducción desde Santa Elena. En Naiguatá y Roraima, duración editada no equivale a tiempo grabado en cumbre.\n"
)

def clarify(path):
    original = PdfReader(BytesIO(path.read_bytes()))
    pages = list(original.pages)
    if MARKER in (pages[0].extract_text() or ""):
        pages = pages[1:]
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    c.setFillColor(HexColor("#E91E63"))
    c.rect(36, 735, 540, 4, fill=1, stroke=0)
    c.setFillColor(HexColor("#0A0A0A"))
    c.setFont("ArchiveSans", 12)
    c.drawString(36, 710, MARKER)
    y = 674
    for text in [
        "Podcast en la Cumbre · Revisión editorial del 20 de diciembre de 2026.",
        "Las páginas siguientes se conservan como documento histórico, con su redacción original y sus citas atribuidas intactas. No constituyen confirmación actual de primicias mundiales, récords, categorías aceptadas, homologaciones o certificaciones.",
        "Pico Bolívar: la cumbre se alcanzó el 21 de noviembre de 2026. En la cima se grabó una bienvenida de menos de dos minutos y la conversación del episodio se hizo en el Campamento Albornoz. La montaña alcanza aproximadamente 4.978 m. Los textos anteriores a esa fecha describen el plan original.",
        "Cualquier posible reconocimiento como récord queda sujeto a verificación y a los criterios del organismo correspondiente. No se acredita una solicitud introducida ante Guinness por la sola redacción de estos documentos históricos.",
        "Roraima: duración del episodio editado, 1 h 01 min (1 h 01 min 29 s en el archivo). Incluye una introducción desde Santa Elena; no mide el tiempo íntegro grabado en la cima. Las referencias históricas a un primer podcast o primer streaming no se presentan como primicias comprobadas.",
        "Naiguatá: episodio 1 de la serie, no una primicia mundial. La duración del video editado no equivale al tiempo de grabación en cumbre; no se afirma que se grabara íntegramente allí sin evidencia.",
        "Las opiniones o citas históricas no son certificaciones. Los anexos de métricas se mantienen sin cambios. Redacción vigente: https://www.vacilateesto.com/podcast-en-la-cumbre",
    ]:
        paragraph = Paragraph(text, STYLE)
        _, height = paragraph.wrap(540, 700)
        paragraph.drawOn(c, 36, y-height)
        y -= height + 16
    if y < 40:
        raise RuntimeError("Editorial preface exceeds safe page margins")
    c.save()
    writer = PdfWriter()
    writer.append(PdfReader(buffer))
    for page in pages:
        writer.add_page(page)
    writer.add_metadata(dict(original.metadata or {}))
    with path.open("wb") as output:
        writer.write(output)

def refresh_zip():
    path = Path("public/press/VacilateEsto-PressKit-2026.zip")
    buffer = BytesIO()
    with ZipFile(path) as source, ZipFile(buffer, "w") as target:
        for entry in source.infolist():
            data = source.read(entry.filename)
            if entry.filename in ["documentos/Nota_de_Prensa_Pico_Bolivar_2026.pdf", "documentos/PodcastEnLaCumbre-PicoBolivar-MediaKit-2026.pdf", "documentos/VacilateEsto-MediaKit-2026.pdf", "documentos/VacilateElFutbol-MediaKit-2026.pdf"]:
                folder = "press" if "Nota_de_Prensa" in entry.filename else "downloads"
                data = (Path("public") / folder / Path(entry.filename).name).read_bytes()
            elif entry.filename == "BOILERPLATE.txt":
                text = data.decode("utf8")
                text = BOILERPLATE_HEAD + "USO CORRECTO DE LA MARCA" + text.split("USO CORRECTO DE LA MARCA", 1)[1]
                text = text.split("\nCRITERIO EDITORIAL DE CUMBRE", 1)[0].rstrip("\n") + "\n" + CUMBRE_CRITERION
                data = text.encode("utf8")
            target.writestr(entry, data)
    path.write_bytes(buffer.getvalue())

if __name__ == "__main__":
    for name in FILES:
        clarify(Path("public/press") / name)
    refresh_zip()