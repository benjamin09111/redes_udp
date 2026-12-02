# Scripts de la fase 1: construcción del dataset maestro de la red

Estos scripts construyeron el dataset maestro de nodos y zonas urbanas que está en `public/data/`. Para hacerlo consultaron Overpass/OSM, Nominatim, SINCA, BCN y Open-Elevation, y luego se curó el resultado a mano.

A partir de ese dataset, `infraestructura/extraer_infraestructura.py` genera el grafo de vuelo que usa el paper: `infraestructura/nodos.geojson` y `aristas.geojson`.

Para reproducir el paper **no es necesario ejecutarlos**. Se conservan por trazabilidad. Los `.json` de esta carpeta son resultados intermedios de esas consultas.
