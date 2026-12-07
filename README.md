# Rutas de UAV para muestreo atmosférico en Quintero–Puchuncaví, Chile

Código, datos y resultados del paper **«Rutas de UAV para muestreo atmosférico bajo amenazas al vuelo y a la muestra: información de bloqueos y redundancia en Quintero–Puchuncaví, Chile»**.

Benjamín Morales, Benjamín Polanco, Benjamín Aceituno y Aldo Morales. Facultad de Ingeniería y Ciencias, Universidad Diego Portales, Santiago, Chile.

📄 Paper: [`IEEE_paper/main.pdf`](IEEE_paper/main.pdf) · fuente LaTeX: [`IEEE_paper/main.tex`](IEEE_paper/main.tex)

---

## Resumen

La red oficial (SINCA) mide el SO₂ a ras de suelo en ocho puntos de la bahía de Quintero–Puchuncaví, mientras las plumas industriales viajan en altura y entre estaciones. Un UAV multirrotor puede tomar esa muestra, pero solo sirve si llega al punto, mide el perfil vertical sin que la muestra quede sesgada y regresa.

Este repositorio contiene:

- **Pipeline de datos SIG chilenos:** APIs abiertas → GeoJSON documentado → PostgreSQL/PostGIS/pgRouting.
- **Grafo de vuelo:** 273 nodos y 718 aristas.
- **Modelo de falla:** separa las amenazas que *impiden* la muestra de las que la *sesgan*.
- **Cuatro técnicas de ruteo:**
  - T1: Dijkstra por distancia.
  - T2: MILP con HiGHS.
  - T3: Dijkstra multicriterio.
  - T4: rutas disímiles con selección por confiabilidad.
- **Experimentos de Monte Carlo** que reproducen cada tabla y figura del paper.
- **Simulador web interactivo.**

**Resultado principal:** en una red de vuelo poco mallada, conocer los bloqueos y tener una ruta de respaldo determinan el éxito de la misión; el criterio con que se elige el respaldo importa poco.

---

## Inicio rápido

Requisitos: **Node.js ≥ 18**. Python 3 y Docker solo son necesarios para el pipeline de datos.

```bash
git clone https://github.com/benjamin09111/redes_udp.git
cd redes_udp
npm ci
npm start                 # abre http://localhost:8000/sitio_web/
npm test                  # pruebas del motor (32)
npm run auditar:paper     # recalcula cada cifra del paper desde los resultados
```

Sin Node, el simulador también funciona con `python -m http.server 8000` y abriendo <http://localhost:8000/sitio_web/>.

El simulador abre con el **caso de demostración**: la base (Aeródromo de Quintero) hacia la estación La Greda, con un incendio simulado en el istmo. En él se pueden:

- elegir el origen y el destino;
- activar o desactivar amenazas;
- ajustar L_max y β;
- comparar las cuatro técnicas con su confiabilidad, su éxito simulado y el perfil vertical.

---

## Reproducir el paper

Todas las simulaciones usan semilla fija (2026, mulberry32). Los resultados quedan en [`IEEE_paper/resultados/`](IEEE_paper/resultados/) en CSV, JSON y Markdown.

Las cifras de los experimentos aleatorios entran al texto mediante macros generadas en `IEEE_paper/cifras_aleatorias.tex`, así que no se copian a mano. `npm run auditar:paper` verifica que el texto coincida con los archivos de resultados.

| Elemento del paper | Comando | Salida |
|---|---|---|
| Tablas III y IV (T1–T4), verificación numérica, amenazas a la muestra, sensibilidad a β | `npm run experimentos` | `resultados.csv`, `resumen.{json,md}`, `sensibilidad_beta.csv` |
| Líneas base T1h y T3k2 (Tablas III y IV), diseño factorial, criterio de Akgün | `npm run ablacion` | `ablacion_t4.{csv,json,md}` |
| Tabla V y Fig. 3: 1000 incendios aleatorios (≈20 min) | `npm run aleatorios` | `contingencias_aleatorias.*`, `focos_mapa.csv`, `cifras_aleatorias.tex` |
| Sensibilidad a k = 3, 5, 6 (≈40 min; resumida en el texto de la Sección VI-E) | `npm run sensibilidad:k` | `contingencias_aleatorias_k{3,5,6}.*` |
| Comparación con el paper base: respaldo preparado frente al replanteo en vuelo de Kosior et al. (Sección VI-D) | `npm run kosior` | `comparacion_kosior.{json,md}` |
| Geometría de la pluma: alcance vertical (sensibilidad a la elevación de la pluma) y ancho frente a la distancia entre estaciones | `npm run pluma` | `pluma_geometria.{json,md}` |
| Sensibilidad a la frecuencia de eventos zonales (`--media-eventos 0\|0.5\|2`, sufijos `_ev0`, `_ev05`, `_ev2`), a la bonificación b (`--b 0\|0.25\|0.75`, `_b0`, `_b025`, `_b075`) y a la regla conservadora de no retorno (`--regla lmax`, `_lmax`); todas con `--solo-fijos` | `node experimentos/comparacion_kosior.cjs --solo-fijos --media-eventos 0 --sufijo _ev0` | `comparacion_kosior_{ev0,ev05,ev2,b0,b025,b075,lmax}.json` |
| Peso de las amenazas a la muestra frente a las tasas supuestas (λ_m ×0,5 y ×2) | `node experimentos/sensibilidad_muestra.cjs` | `sensibilidad_muestra.{json,md}` |
| Sensibilidad a los radios supuestos (eventos zonales e incendio ×0,5 y ×2) | `node experimentos/comparacion_kosior.cjs --solo-fijos --escala-zonal 2 --sufijo _z2` (ídem `0.5`/`_z05`, `--escala-incendio`/`_i05`,`_i2`) | `comparacion_kosior_{z05,z2,i05,i2}.json` |
| Sensibilidad a λ_f y a los parámetros sin fuente | `npm run sensibilidad` | `sensibilidad_lambda.*`, `sensibilidad_auxiliar.*` |
| Sensibilidad a L_max | `npm run sensibilidad:lmax` | `sensibilidad_lmax.*` |
| Niveles del perfil vertical (modelo de pluma) | `npm run tradeoff` | `tradeoff_altura.*`, `tradeoff_relieve.csv` |
| Problemática: correlación espacial del SO₂ y capa de mezcla | `npm run atmosfera` | `atmosfera.{json,md}`, `correlacion_distancia.csv` |
| Equivalencia de T1 con `pgr_dijkstra` | `npm run test:pgrouting` | consola (requiere la BD del pipeline) |

Para regenerar las figuras:

- **Fig. 3:** `node experimentos/cifras_paper.cjs`, luego `cd IEEE_paper/figuras` y `pdflatex fig_focos.tex`.
- **Fig. 2 (mapa):** abrir `sitio_web/?figura=1` y exportar.

Para compilar el paper con pdfLaTeX, dentro de `IEEE_paper/`:

```bash
pdflatex main && bibtex main && pdflatex main && pdflatex main
```

---

## Pipeline de datos (opcional)

Los GeoJSON usados en el paper están versionados, así que **no hace falta descargar nada** para reproducir los resultados. El pipeline completo corre en Docker con PostgreSQL 16, PostGIS 3.5 y pgRouting 3.8:

```bash
python main.py --sin-descarga   # carga los GeoJSON versionados en la BD y calcula T1 con pgr_dijkstra
python main.py                  # vuelve a consultar las APIs (los datos cambian)
```

`main.py` hace lo siguiente, en orden:

1. Levanta la base de datos.
2. Ejecuta cada `<capa>.py`, que descarga la capa y la transforma a GeoJSON.
3. Crea el esquema [`bd/schema.sql`](bd/schema.sql).
4. Ejecuta cada `cargar_<capa>.py`, que carga la capa en su tabla.
5. Calcula la ruta base con `pgr_dijkstra` ([`ruteo/ruta_dijkstra.py`](ruteo/ruta_dijkstra.py)).

El modelo de datos se describe en [`bd/GUIA_BD.md`](bd/GUIA_BD.md).

### Datos

Cada capa tiene tres archivos: un script que la descarga (`<capa>.py`), un archivo `<capa>.md` que documenta cada campo, su fuente y la fecha de descarga, y un cargador a la BD (`cargar_<capa>.py`).

| Capa | Archivo | Fuente | Descarga (UTC) |
|---|---|---|---|
| Nodos, aristas, zonas urbanas | `infraestructura/*.geojson` | OSM/Overpass, SINCA, BCN (dataset maestro en `public/data/`, construido con `scripts/`) | 2026-11-03 |
| Calidad del aire | `metadata/sinca_calidad_aire.geojson` | SINCA, Ministerio del Medio Ambiente | 2026-10-18 |
| Relieve por arista | `metadata/srtm_relieve.geojson` | SRTM 30 m (NASA/USGS) | 2026-10-18 |
| Población por manzana | `metadata/ine_manzanas.geojson` | Censo 2017, INE | 2026-10-18 |
| Antenas (enlace C2) | `metadata/osm_antenas.geojson` | OpenStreetMap | 2026-10-18 |
| Obstáculos y chimeneas | `metadata/osm_obstaculos.geojson` | OpenStreetMap | 2026-10-23 |
| Línea de costa (focos sobre tierra) | `datos/costa/osm_coastline.json` | OpenStreetMap (consulta en `datos/costa/consulta.txt`) | 2026-12-06 |
| Incendios activos | `amenazas/firms_incendios.geojson` | NASA FIRMS (VIIRS 375 m) | 2026-10-18 |
| Viento, niebla, humedad | `amenazas/openmeteo_*.geojson` | Open-Meteo | 2026-10-23 |
| Lluvia | `amenazas/metno_lluvia.geojson` | MET Norway | 2026-10-18 |
| SO₂ y MP horarios 2024–2025 | `datos/sinca_historico/` | SINCA (`npm run datos:sinca`) | 2024-01-01 a 2025-12-31 |
| Capa de mezcla horaria 2024–2025 | `datos/openmeteo_era5_ventanas_2024_2025.json` | ERA5 vía Open-Meteo | 2024-01-01 a 2025-12-31 |

`amenazas/` también contiene capas de referencia que no entran al ruteo: NOTAM de la DGAC, tráfico aéreo de OpenSky y sismos del CSN.

---

## Estructura

```
config/parametros.json     Única fuente de parámetros (λ, β, UAV, umbrales, escenarios, pluma)
sitio_web/                 Simulador web
  motor.js                   Motor de ruteo, fallas, Monte Carlo y pluma (sin DOM: lo usan la web y los experimentos)
  mision.js, app.js          Ejecución de misiones, mapa y capas
  vendor/                    HiGHS 1.16 en WebAssembly (MIT): el MILP corre sin internet
infraestructura/           Grafo de vuelo (nodos, aristas, zonas urbanas)
metadata/                  Capas territoriales (SINCA, SRTM, INE, antenas, obstáculos)
amenazas/                  Capas de amenazas (incendios, viento, niebla, lluvia)
public/data/, scripts/     Dataset maestro de la red y scripts con que se construyó (fase 1)
bd/                        Esquema PostGIS/pgRouting y guía del modelo de datos
ruteo/                     Ruta base con pgr_dijkstra (k = 1 y k = 2)
experimentos/              Experimentos del paper y generador de cifras (cifras_paper.cjs)
tests/                     Pruebas del motor, equivalencia con pgRouting y auditoría de cifras
datos/                     Series horarias SINCA y ERA5 usadas en la problemática
IEEE_paper/                Paper (main.tex, main.pdf, referencias.bib), figuras y resultados
docs/                      Correspondencia con la pauta del curso CIT3435
main.py, docker-compose.yml, Dockerfile   Pipeline de datos en Docker
```

---

## Modelo en breve

- **Tasa de falla por arista:** λ(e) = λ_base + Σ_f λ_f · φ_f(e), donde φ_f(e) es la fracción del tramo expuesta al factor f.
- **Probabilidad de falla:** P_falla(e) = 1 − exp(−λ(e) · L_km(e)).
- **Restricciones duras**, que bloquean la arista: foco de incendio, ráfaga sobre 12 m/s, visibilidad bajo 1000 m, lluvia sobre 0,1 mm/h y obstáculos sobre la cota.
- **Restricciones blandas**, que encarecen la arista: humo, viento en contra, llovizna, humedad sobre 85 %, densidad urbana y falta de enlace.
- **Costo:** W(e) = max{L(e) + β·λ(e)·L_km(e) − B(e), 0,1·L(e)}, con β = 20 000 m.
- **Confiabilidad de una ruta:** R(P) = Π S(e).
- **Confiabilidad de un par:** R(P₁,P₂) = S(E_C)·[1 − (1 − S(E₁))(1 − S(E₂))], verificada con Monte Carlo independiente y zonal.
- **Conmutación:** ideal, o reactiva con punto de no retorno L(P₂) + 2x ≤ L_max.

### Parámetros de URL del simulador

| Parámetro | Efecto |
|---|---|
| `?escenario=nominal\|observado\|contingencia` | Elige el escenario |
| `?destino=<código>` | Elige el destino |
| `?demo=montecarlo` / `?demo=fallas` | Corre Monte Carlo o sortea un escenario de fallas al cargar |
| `?capas=pluma,pfalla` | Activa la capa de pluma o la de P_falla |
| `?figura=1`, `?rutas=0` | Mapa a pantalla completa para exportar figuras, con o sin rutas |

---

## Limitaciones

Las cifras son probabilidades condicionales al modelo, no predicciones operacionales. En particular:

- Las tasas λ_f son supuestas y están ordenadas por severidad.
- La red es un grafo de corredores, no el espacio aéreo continuo.
- SINCA publica datos «no validados» para estas estaciones.
- El modelo de pluma usa una emisión relativa igual para cada chimenea y terreno plano.
- Las rutas no son un plan de vuelo autorizado.

El detalle está en la Sección VI-G del paper.

---

## Licencia y cita

El código se distribuye bajo licencia [MIT](LICENSE). Los datos derivados conservan la licencia de su fuente:

- OpenStreetMap: ODbL, © colaboradores de OpenStreetMap.
- Open-Meteo y MET Norway: CC BY 4.0.
- SINCA, INE y NASA FIRMS/SRTM: datos públicos con atribución.

Para citar, ver [`CITATION.cff`](CITATION.cff).
