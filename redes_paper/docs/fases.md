# Fases del proyecto y estado del paper

## Estado (2026-11-02)

- **Fase 2 — terminada:** red de vuelo, metadata y amenazas obtenidas y cargadas en la BD, y ruta
  base con `pgr_dijkstra` (costo = longitud, k = 1). La metadata y las amenazas **todavía no
  influyen** en el ruteo.
- **Fase 3 — empieza ahora:** usar metadata y amenazas en el costo, generar k ≥ 2 rutas con Dijkstra
  y con el algoritmo propuesto (Akgün et al. 2000 adaptado), medir la resiliencia y comparar.

## Qué sección se puede escribir hoy

Regla: se escribe ahora todo lo que describe **qué hay** (Fase 2) y **qué se va a hacer**
(diseño de la Fase 3). Los resultados se escriben solo cuando existan. Escribir la formulación y el
diseño experimental **antes** de programar es buena práctica: el paper sirve de especificación para
el código y evita ajustar el método a los resultados.

| Sección | ¿Hoy? | Depende de |
|---|---|---|
| 1 Introducción | Sí (salvo contribuciones finales) | Ajustar contribuciones al cerrar la Fase 3 |
| 2 Estado del arte | Sí | — |
| 3 Fundamentos físicos | Sí | — |
| 4.1 Modelo de grafo | Sí | — |
| 4.2 Costo y restricciones | Sí, como diseño | Valores finales de β y umbrales (Fase 3) |
| 4.3 Definición de resiliencia | **Sí, primero** | Es la especificación de la métrica que se programará |
| 4.4 Supuestos | Sí | — |
| 5 Arquitectura | Sí | Agregar los módulos nuevos de la Fase 3 |
| 6 Modelo territorial | Sí | Confirmar capas (`docs/capas.md`) |
| 7.1 Línea base | Sí (método) | Números de k = 2 (Fase 3) |
| 7.2 Algoritmo propuesto | Sí (método y pseudocódigo) | Parámetros calibrados (Fase 3) |
| 7.3 Replanificación | Sí (diseño) | — |
| 8 Diseño experimental | Sí | — |
| 9 Resultados | No | Fase 3 |
| 10 Discusión, 11 Conclusiones, Resumen | No | Fase 3 |

Orden sugerido de redacción: **4 → 8 → 7 → 6 → 5 → 3 → 2 → 1**, y al final 9, 10, 11 y el resumen.
Así lo que se programa en la Fase 3 queda definido primero.

## Compromisos que el paper ya declara (sec. 1.2) y la Fase 3 debe cumplir

El enunciado del problema (fin de la sec. 1.2) promete que el planificador entrega, para cada ruta:

| Promesa | Qué debe existir en el código | Paso del plan |
|---|---|---|
| **Dónde medir** | Corredor a sotavento: aristas de muestreo según dirección del viento y fuentes activas | 2 |
| **A qué altura** | Cota de vuelo por misión según la altura de capa de mezcla (Open-Meteo `boundary_layer_height`), registrando z y z/h_mix | 2b (nuevo) |
| **Cómo volar** | Tramos de muestreo marcados para vuelo lento o estacionario | 2 |
| **Con cuánta batería** | Chequeo de factibilidad: traslado + tiempo de muestreo ≤ autonomía (L_max) | 3b (nuevo) |
| **k ≥ 2 rutas viables y válidas** | Akgün adaptado + métrica de resiliencia | 6, 7 |

Si alguna no se implementa, hay que corregir el enunciado de la sec. 1.2 antes de entregar.

## Plan técnico de la Fase 3 (para el código en `ruteo_redes`)

Cada punto indica la sección del paper que lo describe y el ítem de la pauta que cumple.

1. **Limpieza de capas** (sec. 6; pautas 3–5): sacar `sismo`; niebla con `visibility` y humedad con
   `relative_humidity` como capas separadas; declarar el evento ADS-B sintético o eliminarlo; revisar
   las estaciones SINCA.
2. **Atributos por arista** (sec. 4.2, 6.2): cruce espacial de cada capa con `infra_edge` → km sobre
   manzanas densas, fracción sin C2, ascenso acumulado, intersección con cada amenaza activa, si la
   arista cae en el corredor a sotavento.
3. **Función de costo W(e)** (sec. 4.2; pautas 5.2, 6.1, 6.2): las restricciones duras eliminan la
   arista; las blandas suman penalización: W(e) = L(e) + β·H(e). Tabla de valores por defecto y
   parámetros que el usuario puede cambiar en la plataforma.
2b. **Altura de vuelo por misión** (sec. 3.2, 4.4): leer `boundary_layer_height` de Open-Meteo para
   la hora de la misión y fijar la cota dentro del techo legal; guardar z y z/h_mix con cada muestra.
3b. **Factibilidad energética** (sec. 4.2, 4.4): descartar rutas cuyo traslado más el tiempo de
   muestreo en los tramos marcados supere la autonomía operativa.
4. **Estructura del grafo** (sec. 6.1): `pgr_bridges` y `pgr_articulationPoints`; reportar cuántos
   hay y si las rutas los cruzan.
5. **Línea base, k = 2** (sec. 7.1; pauta 8): IPM con `pgr_dijkstra` sobre la longitud.
6. **Algoritmo propuesto, k = 2** (sec. 7.2; pautas 7, 9):
   - IPM sobre W(e): penalización multiplicativa sobre la impedancia original, solo a la última
     ruta, rechazar repetidas; generar m candidatas distintas (p. ej. 50–200).
   - Filtrar por tolerancia de costo y por alcance L_máx.
   - Disimilitud: índice de Erkut–Verter (longitud compartida) y índice por buffers en PostGIS
     (`ST_Buffer` sobre `geography`, `ST_Intersection`, `ST_Area`).
   - Elegir el par: ruta primaria = la de menor W; secundaria = la más disímil dentro de la
     tolerancia. Reportar también la p-dispersión pura (par de máxima disimilitud).
7. **Métrica de resiliencia** (sec. 4.3, 8.2; pautas 10, 11.2):
   - Confiabilidad analítica del par: R = S(E_C)·[1 − (1 − S(E_1))(1 − S(E_2))].
   - Simulación de fallas zonales (Monte Carlo con semilla fija): se sortean amenazas con su forma
     real (círculos de 2 km, celdas); una misión se completa si al menos una ruta del par queda
     intacta. Métrica: tasa de misiones completadas.
   - Diferencial: ΔR = R_propuesto − R_base, por par (origen, destino).
8. **Plataforma** (sec. 5; pauta 11.1): entrada (inicio, objetivo, restricciones o valores por
   defecto) → mapa con los dos pares de rutas y ΔR.
9. **Salida para el paper:** un JSON con todas las métricas por par (origen, destino), con fecha,
   semilla y parámetros. De ahí salen las cifras de `docs/numeros-clave.md` y las tablas de la sec. 9.
