# Diagnóstico del informe viejo (`informe-viejo.pdf`, Fase 2, oct-2026)

**Solo contexto.** El paper se escribe desde cero y el informe viejo no es referencia. Este documento
lista los errores de la Fase 2 para **no repetirlos**: conceptos mal usados, citas malas, cifras que no
cuadran y problemas de forma. Revisión completa de las 55 páginas, hecha el 02-11-2026.

Leyenda de severidad: **A** = un evaluador lo detecta y resta credibilidad · **M** = inconsistencia o
imprecisión · **B** = forma / tipografía.

---

## 1. Problemas de fondo (lo que más importa para la entrega final)

- [ ] **A — Nunca se define ni se mide la resiliencia.** El curso es *Redes Resilientes* y el informe no
  tiene una definición operacional de "ruta resiliente", ni una métrica, ni un experimento de fallas.
  La pauta exige métrica de resiliencia (ítem 10, 6 pts) y diferencial de resiliencia (ítem 11.2).
  → Sección 4.3 de `main.tex` (definición) y Secciones 8–9 (medición).
- [ ] **A — No hay formulación matemática del problema.** La lógica de costos está solo en prosa y en la
  Tabla 10. Falta escribir G = (V, E), la función de costo, restricciones duras vs. blandas y la
  recompensa R(d). → Sección 4.
- [ ] **A — Solo hay una ruta por destino.** La pauta pide k ≥ 2 rutas con `pgr_dijkstra` por distancia
  (ítem 8) y k ≥ 2 rutas con el algoritmo propuesto (ítem 9). El informe viejo tiene k = 1.
- [ ] **A — No hay algoritmo propuesto.** Falta nombre + paper de origen (ítem 7.1) y explicación
  (ítem 7.2). Nota: en `ruteo_redes/ruteo/ruteo_resiliente.py` ya existe una implementación de
  penalización iterativa de Akgün et al. (2000) con una fórmula de confiabilidad exacta; el informe no
  la menciona y `actual-status.md` dice que solo hay Dijkstra. **Aclarar con el equipo.**
- [ ] **A — "Peor caso" está mal usado.** Dijkstra con costo = longitud no es el *peor caso*: es la
  **línea base agnóstica al riesgo** (y la cota inferior de longitud). El peor caso sería la ruta de
  mayor riesgo. Reformular en todo el texto.
- [ ] **A — La "conexidad global" se presenta como logro, pero en resiliencia es la condición más débil.**
  El grafo se conectó con 2 aristas puente vía Union-Find: si esas aristas son *puentes* en el sentido
  de teoría de grafos (aristas de corte), cualquier ruta que las cruce tiene un **punto único de
  falla** y no existen 2 rutas disjuntas en aristas a través de ellas. Hay que medir conectividad de
  aristas/vértices, puentes y puntos de articulación (`pgr_bridges`, `pgr_articulationPoints`,
  `pgr_biconnectedComponents`). Esto es, en sí, un hallazgo de resiliencia publicable.
- [ ] **A — Preguntas de investigación débiles.** P1 ("¿es factible integrar datos?") y P2 ("¿el grafo es
  conexo?") se responden con sí/no y no son investigación. Reescribir en torno a la comparación
  Dijkstra vs. algoritmo propuesto y al efecto de las fallas.
- [ ] **A — Objetivos redactados como tareas de ingeniería** ("diseñar BD", "implementar Leaflet",
  "57 pruebas"). El objetivo general es "construir una base de datos". Para el paper debe ser sobre
  ruteo resiliente.
- [ ] **A — El resumen vende infraestructura, no resultados.** Menciona Docker, versiones de
  PostgreSQL y "57 pruebas". Un resumen de paper: contexto, brecha, qué se hizo, 2–3 números de la
  comparación.
- [ ] **A — Largo y género.** 55 páginas con comandos `git clone`, logs de `main.py`, versiones de
  imágenes Docker y suite de tests. Eso es manual de software, no paper. Mover a un apéndice corto o al
  repositorio; el cuerpo debería quedar en ~20–30 páginas.
- [ ] **M — El caso estrella del resumen es una misión infactible.** Se destaca la ruta a Puchuncaví
  (14,41 km), que el propio informe declara fuera de alcance. Usar como ejemplo principal un destino
  dentro del radio (p. ej. Quintero Super-Sitio, 45,1 % sobre manzanas densas, o Campiche si existe).

## 2. Errores factuales y de citas

- [ ] **A — Kosior et al. (2024) mal descrito.** El informe dice que el GPP minimiza energía "mediante
  Algoritmos Genéticos y Dijkstra" y que el LPP usa "RRT* o Dynamic A*". En el paper
  (`papers/kosier-uav-reference.md`) el GPP compara I-GWO, PSO, GA y ACOR, y **elige ACOR**; el LPP
  usa **RRT***. El GPP optimiza waypoints continuos unidos por curvas de Dubins (no un grafo). La
  plataforma es un HALE de **ala fija**. CT ≤ 4,55 s es el criterio de éxito de un escenario
  (margen de seguridad / velocidad), no una especificación general del LPP.
- [ ] **A — Referencia [38] mal citada.** Crilley et al. (2018) sobre el OPC-N2 está publicado en
  *Atmospheric Measurement Techniques* 11, 709–720, no en *Sensors* 18(9) 2790. Verificar DOI.
- [ ] **A — Referencias a verificar una por una antes de reutilizarlas** (pueden estar alucinadas o mal
  armadas): [6], [7] (informes CR2), [11] (número de resolución SMA raro), [40] (Malings 2024,
  κ-Köhler), [41] (Seguel 2023), [34] (Aponte 2021), [36] (CREA, ¿se cita?). Fuentes periodísticas
  ([9], [10], [12]) son débiles para un paper: reemplazar por fuentes oficiales cuando existan.
- [ ] **M — Ec. (5): 110.574 m/grado no es la longitud de un grado de latitud a −32,7°**, es la del
  Ecuador. A −32,7° es ≈ 110.900 m. (Ya estaba en la guía de corrección y no se corrigió.)
- [ ] **M — Complejidad de Dijkstra.** O(|E| + |V| log |V|) es con montículo de Fibonacci. pgRouting
  usa Boost (montículo d-ario): O((|V| + |E|) log |V|). Decir cuál.
- [ ] **M — "Ruta de mínima distancia euclidiana"** (sec. 2.7) contradice el uso de Haversine
  (geodésica). Unificar: "longitud geodésica".
- [ ] **M — Umbral de densidad 2.500 hab/km² es ad hoc.** SORA 2.5 usa bandas de densidad
  (<5, <50, <500, <5.000, <50.000, >50.000 hab/km²). Conviene adoptar las bandas de SORA o justificar
  el 2.500 con datos. La afirmación "contraviene DAN 151" necesita artículo citado.
- [ ] **M — Union-Find no "agrega" aristas.** Union-Find detecta componentes; las aristas puente se
  eligen como el par más cercano entre componentes (tipo Kruskal). Redactar con precisión.
- [ ] **M — SORA: el GRC no depende de la "masa"** sino de la dimensión característica y la velocidad
  (energía cinética) y de la densidad poblacional.
- [ ] **M — Autonomía optimista.** 55 min del M350 RTK es **sin carga útil**. Con sensores la autonomía
  real baja bastante; 44 min (80 %) puede ser optimista. Verificar con la ficha DJI la autonomía con
  carga y declarar el supuesto. También se asume que hover consume igual que crucero: declararlo.
- [ ] **M — "R_máx" se llama radio pero es una longitud máxima de ruta de ida** sobre el grafo.
  Renombrar (p. ej. L_máx) o explicar.
- [ ] **M — Base de operaciones en un aeródromo (SCER).** Despegar desde un aeródromo es justamente donde
  el riesgo aéreo es mayor; un evaluador lo va a preguntar. Justificar (coordinación con la
  autoridad) o discutir una base alternativa.
- [ ] **M — Datos sintéticos presentados como amenazas reales.** El evento ADS-B "CC-SCER1" es de
  prueba y la contingencia de `parametros.json` es `"simulated": true`. Declararlo en métodos y
  separar claramente "datos observados" de "escenarios simulados".
- [ ] **M — Muchas cifras sin fuente:** downwash 10–18 m/s, mástil 35–45 cm, bomba 1,5 L/min, costos
  CAPEX (USD 80–150 mil vs. 15–25 mil), exactitud ±10–15 %, deriva 0,5–2 %/°C, espesor de inversión
  700 m, ductos de 110–120 m, radio C2 de 3.000 m, "VMC 1.000 m normativos". Citar o quitar.
- [ ] **M — Fórmula κ-Köhler simplificada sin densidad.** La forma usual (Crilley et al.) incluye la
  densidad de la partícula. Si se simplifica, decirlo.

## 3. Inconsistencias numéricas internas

- [ ] **A — Sec. 13.3 atribuye el 45,1 % a "Quintero Centro"**, pero en la Tabla 15 el 45,1 % (1,06 km)
  corresponde a **Quintero Super-Sitio**; Centro Quintero tiene 0,39 km (23,1 %).
- [ ] **A — Tabla 16: ruta a Fundición Codelco = 5,28 km**, pero la Tabla 7 pone a `base_scer` a 7,85 km
  en línea recta del complejo (y "8,1 km" de ruta). Una ruta por el grafo no puede ser más corta que
  la geodésica. O son nodos distintos o hay un error.
- [ ] **A — Tabla 7 vs. Tabla 15 (longitud de ruta desde SCER):** La Greda 9,8 vs. 6,71 km;
  Ventanas 7,6 vs. 7,80 km. Tabla 7 incluye Los Maitenes y Tabla 15 no; Tabla 15 incluye Campiche y
  Centro/Loncura/Sur, que no están en la Tabla 7.
- [ ] **A — Figura 1 vs. Tabla 7 (distancia al complejo):** Figura 1 pone La Greda a 0,8 km y
  Puchuncaví a 7,3 km; la Tabla 7 dice 2,10 km y 9,45 km.
- [ ] **A — Altura de chimeneas contradictoria.** Leyenda Fig. 1: "unidades 3 y 4 emiten a 95 m".
  Texto 2.1/2.4: "Campiche (unidad 4) chimenea de 140 m". Texto 2.6.2: "chimeneas de 110–152 m".
- [ ] **M — Base de la inversión nocturna:** "80–250 m" (2.2), "100–300 m" (Fig. 1), "h_mix < 100 m"
  (2.6.2), "en torno a 90 m" (S3). Elegir un rango con fuente.
- [ ] **M — Tiempo de respuesta del sensor t90:** "15–30 s" (2.6.3), "20–45 s" (3.5.3), "10–30 s"
  (10.2.2). Unificar con una fuente.
- [ ] **M — Velocidad de muestreo:** "3–5 m/s" (2.6.3), "≤ 2–3 m/s, d_smear ≤ 50 m" (3.5.3; con
  t90 = 25 s, 3 m/s da 75 m), "≤ 3 m/s" (Tabla 13). Unificar.
- [ ] **M — Matriz de riesgos:** categorías definidas Bajo/Medio/Crítico, pero R1 y R3 se rotulan
  "12 (Alto)", que no existe.
- [ ] **M — Estaciones SINCA:** se usan 8 nodos "SINCA" que no calzan con la Red Pública MMA 2025
  (14 estaciones, 3 Super-Sitios). "Campiche" no aparece en las listas oficiales. Reconciliar con la
  guía de corrección (Paso 3.4).
- [ ] **M — Código vs. informe:** `config/parametros.json` tiene lambdas para `sismo` y `lluvia`,
  amenazas que el informe no modela (las 4 capas son incendio, ADS-B, viento, niebla).
- [ ] **M — Propietario de la termoeléctrica:** el informe dice "Inversiones Latin America Power /
  Guacolda"; la guía de corrección dice "Quintero Energía SpA" (ene-2025). Verificar.

Cálculos que **sí** cuadran (verificados): Briggs σy en Tabla 2; cruce de pluma 290 m / 15 m/s =
19,3 s; d_smear = 375 m; R_máx = (39,6 − 18)/2 = 10,8 km; +19 % con 6 m/s en contra; tiempos de vuelo
y porcentajes de las Tablas 15 y 16; 46,82 km > 39,6 km para Puchuncaví.

## 4. Estructura y redacción

- [ ] **M — Orden lógico roto.** "Solución propuesta" (2.7) aparece antes del estado del arte y de los
  objetivos; los objetivos están en la sección 4, después de la física. Se resuelve siguiendo
  `paper-structure.md`.
- [ ] **M — Física demasiado larga dentro de la introducción** (2.6 completo) y sin la tabla
  "fenómeno → requisito de ruteo" que la justifica. → Sección 3.6 nueva.
- [ ] **M — Figuras 1 y 2 son redundantes** (dos cortes SO→NE). Dejar una sola, bien hecha.
- [ ] **M — Falta un mapa del grafo** (nodos, aristas, anillos, rutas). Es la figura más importante de
  un paper de ruteo y no existe; solo hay una captura del visor.
- [ ] **M — Tono sobreafirmado:** "irrebatible", "rigurosa", "con precisión física", "ciegamente",
  "absoluta", "severamente". En un paper se dice lo que muestran los datos, sin adjetivos.
- [ ] **M — Sin sección de amenazas a la validez** ni discusión de sensibilidad a K = 4 o a los pesos.

## 5. Errores de LaTeX / tipografía visibles en el PDF

- [ ] **B — Texto basura en la portada:** "arrows.meta,positioning,patterns,decorations.pathmorphing,babel"
  (un `\usetikzlibrary` mal ubicado o en el encabezado).
- [ ] **B — Índice con sección "1." vacía** y el Resumen numerado como sección.
- [ ] **B — Referencia rota "Tabla ??"** en 12.2.
- [ ] **B — Markdown filtrado al PDF:** `**radio operacional límite...**`, `**sobrestimación... ≈ 5**`,
  `**vuelo estacionario...**` aparecen con asteriscos literales.
- [ ] **B — `count(\*)` con barra literal** en el Listing 2.
- [ ] **B — `–sin-descarga` con guion largo** (ligadura de `--`); usar `\texttt{-{}-sin-descarga}`.
- [ ] **B — `R_{máx}` en modo matemático** produce "Rm´ax". Usar `R_{\text{máx}}` o `L_{\max}`.
- [ ] **B — Flechas que no se renderizan** en títulos ("Suroeste  Noreste", "(SW  NE)").
- [ ] **B — Tablas que se salen del margen** (Tabla 2 corta la columna "Ancho"; Tablas 15 y 16 con
  columnas desalineadas).
- [ ] **B — Etiquetas superpuestas en la Figura 2** (TikZ): "A(GRLu)ptura", "(Escuel1a2 / SINC(AC)…".
- [ ] **B — Encabezado repetitivo** "Algoritmos de Ruteo y Redes Resilientes" en todas las páginas.

## 6. Lo que vale la pena conservar

- La **cadena lógica de cinco eslabones** (sec. 2.4): es buena, conservarla en la Introducción 1.2.
- La **taxonomía amenazas a la aeronave vs. amenazas a la medición** (sec. 10): es un aporte, destacarlo.
- La idea de **recompensa R(d)** para la calidad del aire (no como costo).
- La separación **restricciones duras (bloquean) vs. blandas (penalizan)** de la Tabla 10.
- El **borrado espacial** (d_smear = v·t90) como argumento para aristas de muestreo lento: es el puente
  entre física y ruteo.
- Tabla 1 (iniciativas y brechas) → va en 2.5.
- La derivación del alcance máximo (S6) → va en 4.4, corregida.
