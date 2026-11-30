# Números clave del paper — fuente única

Toda cifra que aparezca en `main.tex` debe estar aquí con su origen. Estado:
**✔ verificado** contra código/salida · **◐ del informe viejo, sin re-verificar** · **✖ inconsistente**
(ver `diagnostico-informe-viejo.md`) · **○ pendiente** (aún no existe el resultado).

Cuando la corrida final esté lista, reemplazar todo ◐ por ✔ o corregir el valor.

## Contexto (sec. 1, cifras citadas)

| Dato | Valor | Cita | Estado |
|---|---|---|---|
| Zona saturada / latente | MP2,5 anual saturada; MP2,5 diario y MP10 anual latentes | `mma2015ds10` | ✔ (fecha exacta del decreto discrepa: solo año) |
| PPDA | D.S. 105/2018, publicado 30-03-2019 | `mma2018ppda` | ✔ |
| Modificación art. 47 | D.S. 39/2023, publicado 18-03-2024 | `mma2023ds39` | ✔ |
| Atendidos crisis 2018 | > 1.500 (ago–nov 2018) | `terram2018` | ◐ fuente ONG; buscar Oficio 1753 SEREMI |
| Compuestos 2018 | nitrobenceno, tolueno, isobutano, metilcloroformo | `emol2018gases` | ✔ (prensa citando a la SEREMI) |
| Fallo Corte Suprema | Rol 5888-2019, 28-05-2019 | `cortesuprema2019` | ✔ |
| Cierre Fundición Ventanas | 31-05-2023, tras 58 años; la refinería sigue | `codelco2023cierre`, `reporteminero2023` | ✔ |
| Termoeléctrica | Ventanas 3 (267 MW) y 4 (270 MW); venta a Quintero Energía SpA anunciada 11-12-2024 | `aes2024ventanas` | ✔ (estado a nov-2026 sin revisar) |
| Red pública 2025 | 14 estaciones; Supersitio Quintero mide benceno | `elmostrador2025red`, `reporteminero2025benceno` | ✔ |

## Red de vuelo

| Magnitud | Valor | Origen | Estado |
|---|---|---|---|
| Nodos | 237 | `infra_node`, `infraestructura/extraer_infraestructura.py` | ◐ |
| Aristas | 633 | `infra_edge` | ◐ |
| Vecinos por nodo | K = 4 (Haversine) | extractor de infraestructura | ◐ |
| Aristas puente (Union-Find) | 2 | extractor de infraestructura | ◐ |
| Componentes conexas | 1 | `pgr_connectedComponents` | ◐ |
| Puentes (aristas de corte) | ? | `pgr_bridges` | ○ |
| Puntos de articulación | ? | `pgr_articulationPoints` | ○ |
| Zonas urbanas | 8 | `urban_zone` | ◐ |
| Error Haversine vs. WGS84 | medio 0,465 m (0,157 %); máx. 6,220 m | comparación con `ST_Length(geography)` | ◐ |
| Roles de nodos | 32 fuentes, 41 receptores, 8 SINCA, 156 paso | `infra_node.category` | ◐ (suma 237 sin contar control) |

## Metadata y amenazas (corrida de referencia 18-10-2026 22:35 UTC → 19-10-2026 02:11 UTC)

| Capa | Filas | Activas | Estado |
|---|---|---|---|
| `meta_census_block` (INE 2017) | 703 | — | ◐ |
| `meta_obstacle` (OSM) | 12 | — | ◐ |
| `meta_edge_terrain` (SRTM) | 633 | — | ◐ |
| `meta_telecom_antenna` (OSM) | 25 | — | ◐ |
| `meta_air_quality` (SINCA) | 52 | — | ◐ |
| `threat_event` total | 34 | — | ◐ |
| Incendios FIRMS | 1 | 1 | ◐ |
| ADS-B OpenSky | 1 | 1 (sintético, "CC-SCER1") | ◐ |
| Viento Open-Meteo (grilla 4×4) | 16 | 0 | ◐ |
| Niebla Open-Meteo (grilla 4×4) | 16 | 8 | ◐ |

## Aeronave y alcance (supuesto S6)

| Magnitud | Valor | Origen | Estado |
|---|---|---|---|
| Velocidad de crucero | 15 m/s | supuesto del equipo | ◐ |
| Autonomía fabricante | 55 min (sin carga) | ficha DJI M350 RTK | ◐ verificar con carga |
| Autonomía operativa (−20 %) | 44 min = 39,6 km | cálculo | ◐ |
| Muestreo estacionario | 20 min = 18 km equiv. | supuesto | ◐ |
| Longitud máx. de ida | (39,6 − 18)/2 = 10,8 → 10,5 km | cálculo + margen | ✔ aritmética |
| Penalización viento en contra 6 m/s | +19 % | cálculo | ✔ aritmética |
| Límite de viento | 12 m/s | ficha DJI | ◐ |

## Ruta base Dijkstra desde `base_scer` (Tabla 15 del informe viejo)

| Destino | L (km) | Saltos | Tv (min) | Δz (m) | Sobre manzanas densas | Sin C2 | Estado |
|---|---|---|---|---|---|---|---|
| Centro Quintero | 1,69 | 6 | 1,9 | −6 | 0,39 km (23,1 %) | 0 | ◐ |
| Loncura | 2,35 | 4 | 2,6 | −13 | 0,09 km (3,8 %) | 0 | ◐ |
| Quintero Super-Sitio | 2,35 | 9 | 2,6 | −10 | 1,06 km (45,1 %) | 0 | ◐ |
| Sur | 3,74 | 5 | 4,2 | −3 | 0,13 km (3,5 %) | 0 | ◐ |
| La Greda | 6,71 | 11 | 7,5 | +7 | 0,39 km (5,8 %) | 3,33 km (49,6 %) | ✖ Tabla 7 dice 9,8 |
| Ventanas Super-Sitio | 7,80 | 14 | 8,7 | −16 | 0,70 km (9,0 %) | 4,41 km (56,5 %) | ✖ Tabla 7 dice 7,6 |
| Campiche | 9,53 | 16 | 10,6 | +2 | 0,39 km (4,1 %) | 6,15 km (64,5 %) | ✖ ¿existe la estación? |
| Puchuncaví Centro | 14,41 | 22 | 16,0 | +67 | 0,79 km (5,5 %) | 7,58 km (52,6 %) | ◐ fuera de alcance |

## Resultados finales (aún no existen)

| Magnitud | Línea base (Dijkstra k=2) | Propuesto (k=2) | Diferencial | Estado |
|---|---|---|---|---|
| Métrica de resiliencia del par de rutas | | | | ○ |
| Disimilitud entre ruta 1 y ruta 2 | | | | ○ |
| km sobre zonas densas | | | | ○ |
| km sin C2 | | | | ○ |
| Longitud / energía | | | | ○ |
| Tasa de misiones completadas ante fallas | | | | ○ |
| Tiempo de cómputo | | | | ○ |
