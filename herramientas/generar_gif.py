"""Genera docs/demo.gif capturando cada cuadro de prototipo/index.html?cuadro=N.

Requiere Pillow y Chrome o Edge. Ruta alternativa del navegador: variable NAVEGADOR.
"""
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PAGINA = (RAIZ / "prototipo" / "index.html").as_uri()
DESTINO = RAIZ / "docs" / "demo.gif"
ANCHO, ALTO = 1120, 720


def buscar_navegador():
    candidatos = [
        os.environ.get("NAVEGADOR"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        shutil.which("google-chrome"),
        shutil.which("chromium"),
    ]
    for ruta in candidatos:
        if ruta and Path(ruta).exists():
            return ruta
    raise SystemExit("No se encontró Chrome ni Edge. Define la variable NAVEGADOR.")


def main():
    navegador = buscar_navegador()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        # La ventana es más alta que la página porque Chrome descuenta su propia barra.
        base = [navegador, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
                "--force-device-scale-factor=1", f"--user-data-dir={tmp}/perfil", f"--window-size={ANCHO},{ALTO + 200}"]
        dom = subprocess.run([*base, "--dump-dom", f"{PAGINA}?cuadro=0"], capture_output=True, timeout=60, check=True)
        hallado = re.search(r'data-duraciones="([\d,]+)"', dom.stdout.decode("utf-8"))
        if not hallado:
            raise SystemExit("El prototipo no terminó de cargar: revisa errores de JavaScript.")
        duraciones = [int(d) for d in hallado.group(1).split(",")]

        cuadros = []
        for n in range(len(duraciones)):
            png = Path(tmp) / f"{n:02}.png"
            subprocess.run([*base, f"--screenshot={png}", f"{PAGINA}?cuadro={n}"], capture_output=True, timeout=60, check=True)
            with Image.open(png) as imagen:
                cuadros.append(imagen.convert("RGB").crop((0, 0, ANCHO, ALTO)))

    # Una sola paleta para todos los cuadros evita cambios de color entre ellos.
    tira = Image.new("RGB", (ANCHO, ALTO * len(cuadros)))
    for i, cuadro in enumerate(cuadros):
        tira.paste(cuadro, (0, ALTO * i))
    paleta = tira.quantize(128)
    # La reducción de colores tiñe el blanco: se restaura en la entrada más clara.
    colores = paleta.getpalette()
    claro = max(range(0, len(colores), 3), key=lambda i: sum(colores[i:i + 3]))
    colores[claro:claro + 3] = [255, 255, 255]
    paleta.putpalette(colores)
    cuadros = [c.quantize(palette=paleta, dither=Image.Dither.NONE) for c in cuadros]
    cuadros[0].save(DESTINO, save_all=True, append_images=cuadros[1:], duration=duraciones, loop=0, optimize=True)
    print(f"{DESTINO}: {len(cuadros)} cuadros, {sum(duraciones) / 1000:.0f} s, {DESTINO.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
