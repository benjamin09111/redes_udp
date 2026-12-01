# Plan: cerrar el feedback y dejar listo el simulador

Fecha: 2026-12-01. Fuente: `feedback_proyecto.md` + revisión de `sitio_web/`, `ruteo/` y `MASTER_SPEC_FASE3.md`.

## 0. Diagnóstico del software actual

Antes de agregar cosas hay que corregir brechas entre lo que dice la spec (y dirá el paper) y lo que hace el código:

| # | Problema encontrado | Dónde |
|---|---|---|
| D1 | Las amenazas son **solo visuales** (`AMENAZAS_SOLO_VISUALES = true`): el ruteo en el navegador no las usa | `sitio_web/app.js:148`, `:282-302` |
| D2 | La web **no calcula rutas**: pinta rutas precalculadas en Python (`rutas_comparativas.geojson`) | `app.js:577-700` |
| D3 | Hay 2 técnicas, no 4: falta **MILP** y falta **Dijkstra multicriterio** como ruta única | `index.html:83-86` |
| D4 | El "Akgün" es una sola iteración de penalización, no `M=30` iteraciones + filtro +30 % + selección por buffer/Jaccard | `ruteo/ruteo_resiliente.py:393` |
| D5 | No existe **Monte Carlo** (u ∈ [0,100]) ni `probabilidad_fallas.json` | — |
| D6 | Valores **inventados en código**: `14,41 km`, `cantSaltos = 11`, tramos de `250 m`, altitud fija `100 m` | `app.js:563-575`, `:680`, `:708-719` |
| D7 | Inconsistencias: velocidad 10 vs 15 m/s; sigue `sismo` (la spec lo eliminó); altura fija vs `min(120, 0,8·h_mix)` | `app.js:135`, `config/parametros.json` |

Si no se corrigen, el profesor puede preguntar "¿esto lo calcula el software?" y la respuesta sería no.

## 1. Fase A: Motor de ruteo único y honesto (base para todo lo demás) ✅ HECHA (2026-12-01)

Resultado:
- `sitio_web/motor.js`: motor sin DOM (grafo con amenazas, Dijkstra, evaluación de rutas, P_falla). Corre en navegador y en Node.
- `sitio_web/mision.js`: ejecución en vivo, escenario de amenazas, tabla de técnicas, pie/HUD, CSV real, modal de alcance dinámico.
- `config/parametros.json`: única fuente de parámetros (λ, β, UAV, umbrales, contingencia). Se eliminó `sismo`.
- `tests/test_motor.cjs`: 8 pruebas (fórmulas, Dijkstra, caso demo, control negativo). `node tests/test_motor.cjs`.
- Eliminados: rutas precalculadas en la web, valores fijos (14,41 km, 11 saltos, 250 m, 100 m), clima inventado, código muerto de auditoría.

Decisiones de modelado que deben ir al paper:
1. **Exposición fraccional:** λ_f se pondera por la fracción del tramo dentro de la zona (sub-tramos de 50 m). λ(e) es una tasa efectiva.
2. **Obstáculos vs. eje Z:** sólo bloquean si `altura + 20 m > z_misión`. Radio de colisión 50 m (spec). Si el obstáculo es un nodo extremo del tramo (nodo-chimenea), no se bloquea: se suma un arco de evasión (π−2)·r al largo.
3. **Incendio de contingencia:** exclusión dura 180 m + zona de humo 300 m con λ=5/km. Con 600 m el istmo completo quedaba cubierto y ninguna ruta podía evitarlo.
4. **W(e) ≥ 0,1·L(e):** cota inferior para que la recompensa R(e) no produzca costos negativos (requisito de Dijkstra).
5. **Viento dirigido:** λ_viento sólo en el sentido con componente en contra ≥ 5 m/s (grafo con costos asimétricos).
6. **Escenarios:** nominal / observado (APIs) / contingencia (demo por defecto).

Pendiente que pasa a la Fase C: `ruteo/ruteo_resiliente.py` y `sitio_web/data/*.json` quedaron desactualizados; se reemplazan por un script de experimentos sobre `motor.js`.

Plan original:

1. Mover el cálculo al navegador (o a un `ruteo/motor.py` que exporte todo). **Recomendado: JS en el navegador**, así la demo es interactiva y no depende de Docker.
2. Activar amenazas en el costo: `λ(e) = λ_base + Σ λ_f`, `W(e) = L + β·λ·L_km − R(e)`, restricciones duras (incendio, viento > 12 m/s, visibilidad < 1000 m, chimeneas 50 m).
3. Leer **todos** los parámetros de `config/parametros.json` (una sola fuente de verdad); quitar `sismo`, unificar velocidad.
4. Eliminar los valores fijos de D6 y calcular distancia, saltos, tiempo y batería reales.

## Fases B y C ✅ HECHAS (2026-12-01)

- **T2 MILP:** HiGHS 1.16 (WebAssembly, `sitio_web/vendor/`, sin red). Formulación: flujo unitario + ≤1 salida por nodo + autonomía + poda de bloqueadas + MTZ. 1436 binarias, 273 continuas, ~1979 restricciones, ~100 ms. Coincide con T3 cuando T3 es factible; declara infactible Puchuncaví; con L_max = 8 km encuentra una ruta distinta de T3 (prueba automática).
- **T4 Akgün:** 30 iteraciones IPM (p = 4) sobre W; filtro L ≤ L_max y W ≤ 1,3·W*; P1 = menor W; P2 = máxima D_buf (Jaccard de buffers de 200 m, grilla de 25 m). R(P1,P2) exacta con tramo común.
- **Monte Carlo:** u ∈ [0,100) por arista, bloqueadas fallan siempre, variables aleatorias comunes entre técnicas, semilla fija (mulberry32), IC de Wilson. Converge a R analítica (verificado con 8 semillas). Política de conmutación de T4 en el nodo de divergencia (responde en parte a F5).
- **Experimentos:** `npm run experimentos` → `IEEE_paper/resultados/{resultados.csv, resumen.json, resumen.md}` y `sitio_web/data/probabilidad_fallas.json`.
- **Pruebas:** 19 (`npm test`).
- Eliminados: `ruteo/ruteo_resiliente.py`, `sitio_web/data/rutas_comparativas.*`, `resumen_resiliencia.*`. `main.py` ahora corre los experimentos.
- **Caso demo:** base → La Greda con incendio en el istmo (Ventanas sólo tiene una ruta factible con el incendio).

**Decisión (2026-12-01): β = 20 000** (antes 1000). Con 1000 el riesgo casi no pesaba y en nominal T3 quedaba con menos R que T1. `sensibilidad_beta.csv` muestra que 20 000 es el codo: R media nominal 0,8821 → 0,8975 con L ≈ igual; con β mayor, L crece sin ganar R. Va al paper como figura de sensibilidad.

## Fase E ✅ HECHA (2026-12-01): verificación contra la pauta oficial (`docs_fases_anteriores/pauta.md`)

- **Ítem 8:** T1 = k = 2 por distancia con el mismo método que `ruteo/ruta_dijkstra.py` (`pgr_dijkstra`, P₂ con ×4). `npm run test:pgrouting` verifica la equivalencia arista por arista. **Pendiente del equipo:** `python main.py --sin-descarga` (Docker), porque `ruta_dijkstra.geojson` es de la red anterior (237 nodos).
- **Ítem 11.2:** banner ΔR = R(par T4) − R(par T1) y `delta_R_vs_t1` en los resultados. ΔR no se calcula si una de las misiones excede L_max.
- **Ítems 6.1 / 6.2:** preferencias del usuario (L_max, β, factores) y botón «Valores por defecto».
- **Ítems 3 y 4:** `main.py` ahora descarga y carga obstáculos (OSM) y lluvia (MET Norway). `tests/verificar.py` los incluye (65/65).
- **Comparación justa:** Monte Carlo zonal con eventos aleatorios de 180, 450 y 1000 m (`experimentos/ablacion_t4.cjs`).
  - **Hallazgo:** T4 gana claramente sólo cuando hay amenazas en el corredor más corto (contingencia: éxito de misión 0,48 → 0,68). En nominal y observado hay empate (|ΔR| ≤ 0,04).
- **Criterio de P₂:** `rpar` (máxima R del par), elegido por la ablación frente a `dbuf`.
- **Corrección:** la R del par de T1 contaba alternativas que excedían L_max.
- **Figuras** en `IEEE_paper/figuras/` (modo `?figura=1`). Raíz con `README.md`. `sitio_web/data/resumen_fase3.json` según las instrucciones del equipo.
- **Pruebas:** `npm test` 26/26 y `tests/verificar.py` 65/65. Prueba de humo de la interfaz sin errores de JavaScript.

## Fase D ✅ HECHA (2026-12-01): feedback del profesor

Respuestas completas con cifras en `IEEE_paper/respuestas_feedback.md`.
- **Datos nuevos:** SINCA horario 2024–2025 (9 estaciones con SO₂, `experimentos/descargar_sinca.py`) y ERA5 horario (viento, h_mix, radiación).
- **Modelo de pluma gaussiana** en `motor.js` (Briggs/Pasquill, reflexión en suelo y capa de mezcla). Se excluye la ex-fundición Codelco (cerrada en 2023).
- **Perfil vertical** de 4 niveles en el destino, con costo de batería. Panel con gráficos de los ejes Z y X, anclaje con SINCA y capa de pluma en el mapa. Meteorología típica (ERA5: desde 225°, 4,05 m/s, clase C, h_mix 245 m), observada o personalizada.
- **T4:** nodo de divergencia en el mapa, peor caso de conmutación tardía y punto de no retorno.
- **Análisis:** `npm run atmosfera` → `atmosfera.{json,md}`, `correlacion_distancia.csv`, `cono_sotavento.csv`, `perfil_vertical.csv`.
- **Pruebas:** 26.
- **Limitaciones para el paper:** SINCA sólo publica datos «no validados» para estas estaciones; emisión relativa igual por chimenea; modelo plano sin brisa marina; correlación modelo–superficie débil (Spearman ≤ 0,27).

## 2. Fase B: Las 4 técnicas completas

| Técnica | Qué implementar |
|---|---|
| T1 Dijkstra distancia | Ya existe; conectarla al motor nuevo |
| T2 MILP exacto | Flujo unitario + autonomía ≤ 10,5 km + aristas bloqueadas. En Python con PuLP (CBC, gratis), exportado a JSON para todos los destinos; opcional: solver JS (`javascript-lp-solver`) para que corra en vivo |
| T3 Dijkstra multicriterio | Dijkstra sobre `W(e)` con aristas bloqueadas filtradas |
| T4 Akgün disímil | `M=30` iteraciones IPM (p=4), filtro L ≤ 10,5 km y costo ≤ +30 %, elegir el par con mayor disimilitud por buffer 200 m (Jaccard de áreas, con Turf.js) |

UI: checkboxes independientes por técnica + tiempo de cómputo (ms) + `R(P)` analítica + marca "más resiliente".

## 3. Fase C: Fallas y resiliencia (lo que el paper debe demostrar)

1. Generar `data/probabilidad_fallas.json` con `P_falla(e) = 1 − exp(−λ·L_km)` por arista y nodo.
2. Botón **"Simular escenario de fallas"** (una tirada, aristas caídas en rojo) y **"Monte Carlo N=10.000"** (tasa empírica de éxito por técnica).
3. Validar: tasa empírica de Monte Carlo ≈ `R` analítica (esto es una figura/tabla fuerte para el paper).
4. Script `scripts/experimentos.py` que corra todos los destinos × técnicas × escenarios y escriba CSV para las tablas del paper (reproducible).

## 4. Fase D: Responder el feedback del profesor

### F1. Movimiento en el eje Z: ¿varía la contaminación con la altitud?
- Agregar **perfil vertical en el destino**: al llegar, el UAV hace hover a 4 alturas (p. ej. 20, 50, 80, 120 m AGL, siempre bajo `0,8·h_mix`).
- Modelo físico para estimar la concentración por altura: **pluma gaussiana con reflexión en el suelo** (fuentes = chimeneas de Ventanas con altura y emisión de RETC, viento de Open-Meteo, estabilidad Pasquill-Gifford, techo = altura de mezcla).
- El costo del perfil (energía de ascenso y tiempo de hover) entra en el presupuesto de batería del MILP y del resto.
- En la web: gráfico concentración vs. altura en el panel de resultados.

### F2. Eje X: ¿vale la pena monitorear en horizontal o la contaminación es igual en toda el área?
- Responder con datos: variabilidad entre las 8 estaciones SINCA (coeficiente de variación de SO₂/MP₂.₅ en el mismo período) + transecto del modelo de pluma a lo largo de cada ruta.
- Si la variación es alta, el muestreo horizontal se justifica. Si no, se dice y se prioriza el perfil vertical.
- En la web: perfil "concentración estimada vs. distancia recorrida" para la ruta elegida.

### F3. ¿Por qué se usaron estos algoritmos?
- Tabla de justificación: problema que resuelve cada uno, complejidad, optimalidad, si da alternativa y por qué no se usaron otros (Yen k-shortest, A*, ACO/GA).
- Se resuelve sobre todo en el paper (Estado del arte + Metodología) y con evidencia del simulador (tiempo de cómputo vs. calidad).

### F4. ¿Qué pasa con la contaminación entre el suelo y la altura de medición?
- Conectado con F1: el modelo de pluma da la concentración en toda la columna 0–120 m.
- Las estaciones SINCA (toma a ~3 m) sirven de **ancla en el suelo** y el UAV mide arriba. Juntos permiten interpolar la columna y estimar exposición a nivel de calle.
- Explicar fumigación costera (inversión que baja la pluma al suelo) como la razón de medir a varias alturas.

### F5. Con el algoritmo de dos rutas, ¿con qué criterio se elige una?
- Regla explícita e implementada:
  1. **Antes de despegar:** primaria = la de menor `W` entre las del par; ambas deben ser factibles en batería.
  2. **En vuelo:** se cambia a la contingencia en el **primer nodo de divergencia** si se detecta una falla en el tramo exclusivo de la primaria (amenaza nueva, pérdida de C2). Si la falla está en el tramo común, la misión aborta (RTH).
  3. Comprobar que desde cada punto de cambio queda batería para terminar.
- En la web: marcar nodos de divergencia y, en Monte Carlo, mostrar cuándo ocurrió un cambio de ruta.

## 5. Fase E: Verificación y congelamiento

- Actualizar `tests/verificar.py`: fórmulas, MC ≈ analítico, MILP ≤ Dijkstra-W en costo, sin valores fijos en código.
- Caso de demostración precargado (base_scer → sinca_ventanas con incendio en el istmo).
- Congelar versión (tag git) y exportar los CSV y figuras que irán al paper.

## Orden y esfuerzo estimado

| Orden | Fase | Esfuerzo |
|---|---|---|
| 1 | A: Motor honesto | Alto |
| 2 | B: 4 técnicas | Alto |
| 3 | C: Fallas + Monte Carlo | Medio |
| 4 | D: F5 (selección de ruta) | Bajo |
| 5 | D: F1 + F4 (eje Z + pluma) | Alto |
| 6 | D: F2 (eje X) | Medio |
| 7 | D: F3 (justificación) | Bajo (sobre todo paper) |
| 8 | E: Verificación | Medio |
