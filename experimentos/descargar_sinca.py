"""Descarga series horarias históricas de SINCA para las estaciones de la bahía de Quintero–Puchuncaví.

Fuente: Sistema de Información Nacional de Calidad del Aire (SINCA, Ministerio del Medio Ambiente),
servicio público apub.tsindico2.cgi (el mismo que usa el botón "Descargar" de cada estación).

Para cada estación se lee su página pública, se obtiene la ruta (macropath) de cada contaminante
y se descarga la serie horaria en CSV. Los archivos se guardan sin modificar en
datos/sinca_historico/<clave>_<contaminante>.csv para que el análisis sea auditable.

Uso:
    python experimentos/descargar_sinca.py              # 2024-01-01 a 2025-12-31
    python experimentos/descargar_sinca.py 230101 231231
"""
import re
import sys
import time
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "datos" / "sinca_historico"

# Claves SINCA de las 10 estaciones del área de estudio (listadomapa2k19).
ESTACIONES = {
    "501": "Campiche", "503": "La Greda", "504": "Los Maitenes", "505": "Puchuncaví",
    "506": "Sur", "507": "Valle Alegre", "539": "Centro Quintero", "540": "Quintero",
    "547": "Loncura", "548": "Ventanas",
}
# Código de contaminante en SINCA -> nombre normalizado.
CONTAMINANTES = {"0001": "SO2", "PM25": "PM2.5", "PM10": "PM10"}

URL_ESTACION = "https://sinca.mma.gob.cl/index.php/estacion/index/key/{clave}"
URL_SERIE = ("https://sinca.mma.gob.cl/cgi-bin/APUB-MMA/apub.tsindico2.cgi?outtype=xcl"
             "&macro={macropath}//{codigo}.horario.horario.ic&from={desde}&to={hasta}"
             "&path=/usr/airviro/data/CONAMA/&lang=esp&rsrc=&macropath=")
AGENTE = {"User-Agent": "ruteo-uav-investigacion/1.0 (uso academico)"}


def leer(url, intentos=3):
    for k in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=90) as r:
                return r.read().decode("latin-1")
        except Exception as e:  # noqa: BLE001 - se reintenta cualquier error de red
            if k == intentos - 1:
                raise
            print(f"    reintento ({e})")
            time.sleep(3)


def macropaths(clave):
    """Devuelve {codigo_contaminante: macropath} a partir de la página pública de la estación."""
    html = leer(URL_ESTACION.format(clave=clave))
    rutas = {}
    for m in re.finditer(r"macropath=(\./[A-Z0-9]+/\d+/[A-Za-z]+/([A-Z0-9]{4}))&amp;macro=\2\.horario\.horario", html):
        rutas.setdefault(m.group(2), m.group(1))
    return rutas


def main():
    desde, hasta = (sys.argv[1], sys.argv[2]) if len(sys.argv) == 3 else ("240101", "251231")
    DESTINO.mkdir(parents=True, exist_ok=True)
    for clave, nombre in ESTACIONES.items():
        rutas = macropaths(clave)
        print(f"{clave} {nombre}: {', '.join(rutas) or 'sin rutas'}")
        for codigo, contaminante in CONTAMINANTES.items():
            if codigo not in rutas:
                continue
            texto = leer(URL_SERIE.format(macropath=rutas[codigo], codigo=codigo, desde=desde, hasta=hasta))
            archivo = DESTINO / f"{clave}_{contaminante.replace('.', '')}.csv"
            archivo.write_text(texto, encoding="utf-8")
            filas = [l for l in texto.splitlines()[1:] if any(c.strip() for c in l.split(";")[2:5])]
            print(f"    {contaminante:6s} {len(filas):6d} horas con dato -> {archivo.relative_to(RAIZ)}")
            time.sleep(1)


if __name__ == "__main__":
    main()
