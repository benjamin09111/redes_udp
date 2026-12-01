# Ruteo resiliente de UAV para muestreo atmosférico en Quintero–Puchuncaví

CIT3435 Algoritmos de Ruteo y Redes Resilientes · UDP · Grupo 09

Plataforma SIG que planifica misiones de un UAV (DJI Matrice 350 RTK) desde el Aeródromo de Quintero hacia las 8 estaciones SINCA de la bahía. Usa metadata territorial y amenazas reales para elegir rutas resilientes, y compara cuatro técnicas de ruteo con una métrica de resiliencia analítica validada por Monte Carlo.

---

## Ejecución rápida

| Qué | Comando | Requiere |
|---|---|---|
| Abrir el simulador | `npm start` (o `python -m http.server 8000`) y abrir <http://localhost:8000/sitio_web/> | Node o Python |
| Pipeline completo (APIs → BD → ruteo → sitio) | `python main.py` | Docker |
| Reproducir los resultados del paper sin volver a descargar | `python main.py --sin-descarga` | Docker |
| Pruebas del motor (26) | `npm test` | Node ≥ 18 |
| Equivalencia simulador = `pgr_dijkstra` | `npm run test:pgrouting` | Node, BD generada |
| Verificación de entregables de la fase 2 | `python tests/verificar.py` | Python |
| Experimentos (4 técnicas × 8 estaciones × 3 escenarios) | `npm run experimentos` | Node |
| Ablación y comparación justa con eventos zonales | `node experimentos/ablacion_t4.cjs` | Node |
| Descargar SINCA horario 2024–2025 | `npm run datos:sinca` | Python, internet |
| Análisis atmosférico (ejes X y Z) | `npm run atmosfera` | Node |

El simulador abre con el **caso de demostración**: la base hacia La Greda, con un incendio simulado en el istmo de Quintero.

Parámetros de URL útiles para la demo y para regenerar figuras:

| Parámetro | Efecto |
|---|---|
| `?demo=montecarlo` | Corre la simulación Monte Carlo al cargar |
| `?demo=fallas` | Sortea un escenario de fallas al cargar |
| `?escenario=nominal\|observado\|contingencia` | Elige el escenario |
| `?destino=<código>` | Elige el destino |
| `?capas=pluma,pfalla` | Activa la capa de pluma o la de P_falla |
| `?figura=1` | Mapa a pantalla completa con leyenda, para exportar figuras |
| `?rutas=0` | Oculta las rutas (útil con `?figura=1`) |

---

## Qué hace

1. **Grafo SIG:** 273 nodos y 718 aristas (`infraestructura/`), cargados en PostgreSQL 16 + PostGIS 3.5 + pgRouting 3.8.
2. **Metadata (6 capas):** calidad del aire SINCA, relieve SRTM, manzanas INE, antenas C2 (OSM), obstáculos verticales y chimeneas (OSM), traza urbana.
3. **Amenazas (5 capas que entran al ruteo):** incendios NASA FIRMS (más un foco de contingencia simulado), viento, niebla y humedad (Open-Meteo), y lluvia (MET Norway). Los NOTAM de la DGAC son sólo una referencia visual.
4. **Modelo de falla:**
   - λ(e) = λ_base + Σ λ_f · (fracción del tramo expuesta al factor f)
   - P_falla(e) = 1 − exp(−λ·L_km)
   - Restricciones duras: foco de incendio, ráfaga sobre 12 m/s, visibilidad bajo 1000 m, lluvia sobre 0,1 mm/h y obstáculos más altos que la cota de vuelo.
5. **Costo con riesgo:** W(e) = L + β·λ·L_km − R(e), donde R(e) es la recompensa de muestreo a sotavento de las chimeneas. Por defecto β = 20 000 m.
6. **Cuatro técnicas:**
   - **T1 · Dijkstra por distancia, k = 2:** el peor caso. Es equivalente a `pgr_dijkstra`.
   - **T2 · MILP exacto:** resuelto con HiGHS, con restricción de autonomía y eliminación de subciclos MTZ.
   - **T3 · Dijkstra multicriterio:** Dijkstra sobre el costo W(e).
   - **T4 · Rutas disímiles:** penalización iterativa (Akgün et al., 2000). P₂ maximiza R(P₁, P₂).
7. **Resiliencia:**
   - De una ruta: R(P) = exp(−Σλ·L_km).
   - De un par: R(P₁, P₂) = S(E_C)·[1 − (1 − S(E₁))(1 − S(E₂))].
   - Diferencial: ΔR = R(T4) − R(T1).
   - Validación con Monte Carlo (u ∈ [0, 100) por arista) y con eventos zonales aleatorios.
8. **Muestreo atmosférico:** perfil vertical de 4 niveles en el destino. Usa un modelo de pluma gaussiana (Briggs/Pasquill) con reflexión en el suelo y en la capa de mezcla, y se ancla a la medición SINCA de superficie.

---

## Estructura

```
config/parametros.json      ÚNICA fuente de parámetros (λ, β, UAV, umbrales, escenarios, pluma)
infraestructura/ metadata/ amenazas/   ETL: <capa>.py descarga, cargar_<capa>.py carga a la BD, <capa>.md documenta
bd/schema.sql               Modelo de datos (PostGIS + pgRouting)
ruteo/ruta_dijkstra.py      T1 en la BD con pgr_dijkstra (k = 1 y k = 2) → sitio_web/data/ruta_dijkstra.geojson
sitio_web/motor.js          Motor de ruteo, fallas, Monte Carlo y pluma (sin DOM; lo usan la web y los experimentos)
sitio_web/mision.js         Ejecución de misiones y panel de resultados
sitio_web/app.js            Mapa, capas y módulos de exploración
sitio_web/vendor/           HiGHS 1.16 (WebAssembly, licencia MIT): el MILP corre sin internet
experimentos/               Experimentos, ablación, análisis atmosférico y descarga SINCA
tests/                      Pruebas del motor, equivalencia con pgRouting y verificación de la fase 2
datos/                      SINCA horario 2024–2025 y ERA5 (snapshot usado en el paper)
IEEE_paper/                 Paper, resultados (CSV/JSON/MD), figuras y respuestas al feedback
```

---

## Cumplimiento de la pauta

| Ítem | Dónde está |
|---|---|
| 1. Docker con PostgreSQL, PostGIS y pgRouting | `docker-compose.yml`, `main.py` |
| 2. Modelo de BD y su SQL | `bd/schema.sql`, `bd/GUIA_BD.md` |
| 3.1 / 3.2 Obtener y cargar metadata | `metadata/<capa>.py` y `metadata/cargar_<capa>.py` |
| 4.1 / 4.2 Obtener y cargar amenazas | `amenazas/<capa>.py` y `amenazas/cargar_<capa>.py`; el foco simulado se guarda en `threat_event` con `simulated = true` |
| 5.1 Modelo de fallas | `motor.js` (`construirGrafo`), `sitio_web/data/probabilidad_fallas.json(.md)` |
| 5.2 Pesos de enlaces | W(e) y λ(e) en `motor.js`, parámetros en `config/parametros.json` |
| 6.1 Metadata convertida en restricciones y preferencias | Panel «Escenario y preferencias»: factores, L_max y β |
| 6.2 Preferencias por defecto | Botón «Valores por defecto»; el texto en el panel las lista |
| 7.1 / 7.2 Algoritmo y paper de origen | T4: Akgün, Erkut y Batta (2000), *EJOR* 121(2) 232–246. Idea base: Kosior et al. (2024) |
| 8. k ≥ 2 rutas con `pgr_dijkstra` por distancia | `ruteo/ruta_dijkstra.py`; T1 en la web, verificada con `npm run test:pgrouting` |
| 9. k ≥ 2 rutas con el algoritmo propuesto | T4 (P₁ y P₂) |
| 10. Métrica de resiliencia de k rutas | R(P₁, P₂) exacta, validada con Monte Carlo |
| 11.1 Plataforma con (inicio, objetivo) y restricciones | `sitio_web/` |
| 11.2 Diferencial de resiliencia | Banner ΔR en la web; `delta_R_vs_t1` en `resultados.csv` y `resumen_fase3.json` |

Las respuestas al feedback del profesor, con cifras y su procedencia, están en `IEEE_paper/respuestas_feedback.md`.

---

## Reproducibilidad y snapshot de datos

Los resultados del paper se calcularon con los GeoJSON versionados en el repositorio. Ejecutar `python main.py` **sin** `--sin-descarga` vuelve a consultar las APIs y cambia los datos.

| Capa | Fecha de descarga (UTC) |
|---|---|
| Red (nodos y aristas) | 2026-11-03 |
| SINCA (instantánea), FIRMS, MET Norway | 2026-10-18 |
| Open-Meteo (viento, niebla), obstáculos OSM | 2026-10-23 |
| SINCA horario y ERA5 (análisis atmosférico) | 2024-01-01 a 2025-12-31 |

- **Semillas:** todas las simulaciones usan semilla fija (2026, mulberry32).
- **Tiempos de cómputo:** son la mediana de 5 repeticiones en Node.

---

## Limitaciones conocidas

- **Red de vuelo:** es un grafo de corredores, no el espacio aéreo continuo. Algunos cuellos de botella, como el istmo, son propios de la red.
- **Tasas λ_f:** son supuestos calibrados. Por eso se informa la sensibilidad a β (`sensibilidad_beta.csv`).
- **Datos SINCA:** para estas estaciones SINCA publica sólo datos «no validados».
- **Modelo de pluma:**
  - Usa una emisión relativa igual para cada chimenea, terreno plano y sin brisa marina.
  - Entrega forma y ubicación de la pluma, no niveles absolutos.
  - Su correlación con el SO₂ de superficie es débil (Spearman ≤ 0,27).
- **Fuentes de emisión:** se excluye la ex-fundición Codelco, cerrada en 2023. El estado operativo de las demás chimeneas debe confirmarse.
