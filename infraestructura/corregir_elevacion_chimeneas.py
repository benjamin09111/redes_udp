"""Corrige la elevación del terreno de los nodos de chimenea en nodos.geojson.

Problema detectado: los 6 nodos ``ind_chimney_*`` tenían en ``elevation_msnm`` la ALTURA de la torre
(75–152 m) en lugar de la elevación del terreno. Eso inflaba el desnivel de cualquier ruta que pasara
por el complejo industrial (se contaba como si el terreno subiera 110–152 m).

Corrección: a cada nodo de chimenea se le asigna la elevación del nodo vecino más cercano que NO sea
chimenea (la planta o el punto de referencia contiguo). La altura de la torre sigue disponible en
metadata/osm_obstaculos.geojson (``height_m``). Se agrega ``elevation_corregida`` para trazabilidad.

Uso:  python infraestructura/corregir_elevacion_chimeneas.py
Es idempotente: si el nodo ya está corregido, no cambia nada.
"""
import json
import math
from pathlib import Path

RUTA = Path(__file__).resolve().parent / "nodos.geojson"


def haversine_m(a, b):
    r = 6371008.8
    f1, f2 = math.radians(a[1]), math.radians(b[1])
    df, dl = f2 - f1, math.radians(b[0] - a[0])
    h = math.sin(df / 2) ** 2 + math.cos(f1) * math.cos(f2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def main():
    fc = json.loads(RUTA.read_text(encoding="utf-8"))
    feats = fc["features"]
    es_chimenea = lambda f: f["properties"]["code"].startswith("ind_chimney_")
    referencias = [f for f in feats if not es_chimenea(f) and f["properties"].get("elevation_msnm") is not None]
    cambios = 0
    for f in feats:
        if not es_chimenea(f) or f["properties"].get("elevation_corregida"):
            continue
        p = f["properties"]
        vecino = min(referencias, key=lambda g: haversine_m(f["geometry"]["coordinates"], g["geometry"]["coordinates"]))
        print(f"{p['code']:<28} {p['elevation_msnm']:>4} m -> {vecino['properties']['elevation_msnm']:>3} m  (vecino: {vecino['properties']['code']})")
        p["elevation_original_msnm"] = p["elevation_msnm"]
        p["elevation_msnm"] = vecino["properties"]["elevation_msnm"]
        p["elevation_corregida"] = True
        cambios += 1
    # indent=1 conserva el formato del archivo original y mantiene pequeño el diff de git.
    RUTA.write_text(json.dumps(fc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{cambios} nodo(s) corregido(s) en {RUTA.name}")


if __name__ == "__main__":
    main()
