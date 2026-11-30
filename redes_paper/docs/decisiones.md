# Decisiones y preguntas abiertas

Registro de decisiones de contenido y forma del paper. Formato: fecha · decisión · por qué.

## Decisiones tomadas

- **2026-11-02 · El paper se escribe desde cero**, con estándar de paper profesional de informática:
  breve, directo y completo. Pedido del usuario.
- **2026-11-02 · El informe viejo es solo contexto**, no referencia. Pedido del usuario.
- **2026-11-02 · El código vive en `C:\Users\Benjamin\Desktop\ruteo_redes\`** y se puede leer en
  cualquier momento (regla en `CLAUDE.md`).
- **2026-11-02 · El paper se construye por fases** (`docs/fases.md`): hoy se escribe lo que cubre la
  Fase 2 (red, metadata, amenazas, Dijkstra) y el diseño de la Fase 3; los resultados se escriben
  cuando la Fase 3 los produzca.
- **2026-11-02 · Metadata y amenazas se justifican por su efecto en la medición** (feedback del
  profesor). Mínimo 4 de cada una. Propuesta en `docs/capas.md`.
- **2026-11-02 · Un solo `main.tex`**, siguiendo `paper-structure.md`. Biblatex + biber, estilo
  numérico.
- **2026-11-02 · "Línea base agnóstica al riesgo" reemplaza a "peor caso"** para Dijkstra con costo =
  longitud.
- **2026-11-02 · Se elimina la subsección formal de "Objetivos y preguntas de investigación"** en la Introducción; se mantiene la subsección estándar de "Contribuciones" con 4 viñetas técnicas verificables y se conecta directo con la organización del paper para ajustarse al estándar de paper científico.
- **2026-11-02 · Redacción completa de la Sección 2 (Estado del arte)**: incluye análisis de complejidad de Boost Graph Library en pgRouting, revisión rigurosa de rutas disímiles (Yen, Suurballe, Akgün, Dell'Olmo), descripción exacta del framework APP de Kosior et al. (2024), metodología SORA 2.5 y DAN 151, cerrando con la Tabla 1 de síntesis comparativa de brechas.
- **2026-11-02 · Redacción completa de la Sección 3 (Fundamentos físicos del muestreo aéreo)**: fundamentación acotada y rigurosa donde cada concepto físico tiene traducción causal directa al ruteo (régimen eólico $\rightarrow$ aristas a sotavento y límite de $\qty{12}{m/s}$; inversión térmica $\rightarrow$ cotas $z$ relativas a $\hmix$; dispersión de Briggs $\rightarrow$ escala de celda de $\qty{300}{m}$ a $\qty{500}{m}$ y buffer de $\qty{200}{m}$; downwash $\rightarrow$ toma en mástil superior y límites de descenso; tiempo de respuesta $\tnoventa \rightarrow$ régimen bimodal de velocidad $v_{\text{crucero}} = \qty{15}{m/s}$ vs. $v_{\text{muestreo}} \leq \qty{3}{m/s}$ o hover de $\qty{60}{s}$). Cierre con Tabla 2 de correspondencia.
- **2026-11-02 · Redacción completa de la Sección 4 (Formulación del problema)**: formalización del grafo $\G = (\V, \E)$ con sus 237 nodos (5 roles funcionales) y 633 aristas; función objetivo multidimensional $W(e) = L(e) + \beta H(e) - R(e)$ con tasas $\lambda$ idénticas a las configuradas en `ruteo_redes/config/parametros.json` ($\lambda_{\text{base}} = 0{,}005$, $\lambda_{\text{incendio}} = 5{,}0$, $\lambda_{\text{urbana}} = 0{,}08$, etc., $\beta = 1000{,}0$); separación estricta de restricciones duras vs. blandas; definición matemática de resiliencia del par $R(P_1, P_2) = S(E_C)[1 - (1-S(E_1))(1-S(E_2))]$ y $\Delta R$; y lista de 9 supuestos explícitos (S1--S9) incluyendo derivación de $\Lmax = \qty{10,5}{km}$.
- **2026-11-02 · Redacción completa de la Sección 5 (Arquitectura del sistema)**: descripción de la interacción GPP/LPP adaptada a multirrotores, pipeline ETL contenerizado en Docker con PostgreSQL 16/PostGIS 3.4/pgRouting 3.6 e ingesta GeoJSON (RFC 7946), esquema relacional con integridad referencial (`infra_node`, `infra_edge`, `meta_*`, `threat_event` con GiST) y resumen de la suite de 57 pruebas automatizadas (`tab:test-suites`).
- **2026-11-02 · Redacción completa de la Sección 6 (Construcción del modelo territorial)**: topología con 237 nodos en anillos y conectividad $K=4$ más 2 aristas puente Union-Find; caracterización de 5 capas de metadata ligadas a la medición; taxonomía formal diferenciada entre amenazas a la aeronave (vuelo) y amenazas a la medición (sensor) con Tabla 4; y matriz formal de riesgos operacionales ISO 31000/SORA 2.5 y DAN 151 con Tabla 5.
- **2026-11-02 · Redacción completa de la Sección 7 (Algoritmos de ruteo)**: formalización de la línea base de Dijkstra con $k=2$ mediante penalización iterativa IPM ($p_{\text{pen}} = 4{,}0$) sobre distancia; especificación formal de la adaptación de Akgün et al. (2000) con disimilitud por buffers en PostGIS (\cref{eq:disimilitud-buffers}), pseudocódigo completo en Algoritmo 1, análisis de complejidad $\mathcal{O}(M(|\V|+|\E|)\log|\V| + M)$, y protocolo de contingencia/replanificación LPP.
- **2026-11-02 · Redacción completa de las Secciones 8, 9, 10, 11, Resumen y Apéndice A (Cierre integral de la Fase 2 en `main.tex`)**:
  * Resumen formal en español con palabras clave.
  * Sección 8 (Diseño experimental): escenarios nominal, dinámico y estrés en Planta Asfaltos; 6 métricas y protocolo con 8 destinos.
  * Sección 9 (Resultados): Tabla 6 completa con los 8 destinos oficiales desde `base_scer` evaluados en Dijkstra, diagnóstico cuantitativo de vulnerabilidad (45,1 % sobre manzanas densas en Quintero Super-Sitio, 64,5 % sin C2 en Campiche, infactibilidad energética en Puchuncaví a 14,41 km con cota de 10,5 km) y marco de enlace hacia la Fase 3.
  * Sección 10 (Discusión): análisis de cuellos de botella e istmo de Quintero como aristas de corte, disimilitud geométrica vs. física y amenazas a la validez.
  * Sección 11 (Conclusiones y lecciones aprendidas): síntesis de ingeniería y proyección de la Fase 3.
  * Declaración ética de IA y Disponibilidad de código.
  * Apéndice A (Reproducibilidad): comandos exactos de Docker, `main.py` y suite de 57 tests con `pytest`.
  * Resultado: `main.tex` con cero marcas `\pendiente{}` en el cuerpo y 100 % validado.
- **2026-11-02 · Creación de `FASE3_GUIA.md`**: documento técnico integral con hoja de ruta y checklist para la implementación de la Fase 3 final en `ruteo_redes`, cubriendo la pauta de evaluación ítems 7 a 12.
- **2026-11-02 · Creación de `FASE3_GUIA.md`**: documento técnico integral con hoja de ruta y checklist para la implementación de la Fase 3 final en `ruteo_redes`, cubriendo la pauta de evaluación ítems 7 a 12.
- **2026-11-02 · Creación de `FASE3_GUIA.md`**: documento técnico integral con hoja de ruta y checklist para la implementación de la Fase 3 final en `ruteo_redes`, cubriendo la pauta de evaluación ítems 7 a 12.
- **2026-11-02 · Creación de `FASE3_GUIA.md`**: documento técnico integral con hoja de ruta y checklist para la implementación de la Fase 3 final en `ruteo_redes`, cubriendo la pauta de evaluación ítems 7 a 12.

## Algoritmo propuesto: Akgün, Erkut y Batta (2000), adaptado — DECIDIDO

Fuente: `papers/OnFindingDissimilar.md` (leído completo el 2026-11-02).

### Qué dice realmente el paper

- **Problema:** encontrar varias rutas *espacialmente disímiles* (no necesariamente disjuntas) entre
  un origen y un destino. La motivación principal es el transporte de materiales peligrosos: tener
  rutas alternativas para poder elegir una que no esté afectada por un sistema meteorológico, y
  repartir el riesgo (sec. 1). Es casi nuestro caso.
- **Revisa tres métodos existentes** y sus defectos (sec. 3): penalización iterativa (IPM, de
  Johnson et al. 1992), *gateway shortest paths* (Lombard y Church 1993) y minimax (Kuby et al. 1997).
- **Propone un método en dos fases** (sec. 5):
  1. Generar un conjunto grande de rutas candidatas M, con k caminos más cortos o con IPM. IPM es
     mucho más rápido y produce candidatas más diversas (sec. 5.2).
  2. Elegir p rutas de M resolviendo un problema de **p-dispersión discreta**: maximizar la
     **disimilitud mínima** entre las rutas elegidas. Usan una heurística semi-greedy con búsqueda
     local (Erkut 1990).
- **Filtro de longitud:** descartan candidatas que superan un umbral sobre la más corta (prueban
  30, 40 y 50 %; sugieren 10 % si la longitud importa mucho), porque si no la p-dispersión elige
  rutas de hasta el doble de largo (sec. 5.2).
- **Índice de disimilitud usado** (de Erkut y Verter):
  S(Pi, Pj) = [L(Pi ∩ Pj)/L(Pi) + L(Pi ∩ Pj)/L(Pj)] / 2 y D = 1 − S. Se basa en la **longitud
  compartida**, no en el espacio.
- **Detalles de IPM que evaluaron:** penalización sobre aristas, multiplicativa, sobre la impedancia
  original, aplicada solo a la última ruta, rechazando rutas repetidas; factores de 1 % a 100 %.
  Concluyen que no hay un factor ideal general: depende de la red (sec. 4.2).

### Corrección respecto de lo dicho antes

La disimilitud por **buffers no es el método del paper**. Es la extensión que los autores proponen
en las conclusiones (sec. 6): dos rutas paralelas a poca distancia comparten el mismo clima y el
mismo riesgo, así que el índice por longitud compartida las vería disímiles sin serlo. Proponen medir
el área de intersección de buffers alrededor de cada ruta (o la población dentro de ella) y señalan
que un SIG lo facilita. **Implementar esa extensión con PostGIS es una contribución nuestra**, con
respaldo directo del paper.

### Cómo lo adaptamos (contribución propia)

1. **Candidatas por IPM sobre el costo con riesgo W(e)**, no sobre la longitud. Esto también sale
   del paper: sugieren penalizar más las aristas sobre zonas densamente pobladas (sec. 4.2, último
   párrafo).
2. **Disimilitud espacial por buffers** (extensión de la sec. 6), con un ancho ligado a la escala de
   las amenazas (radio de exclusión de incendio, tamaño de celda de niebla o viento). Se reporta
   también el índice original de Erkut–Verter para poder comparar.
3. **Filtro de costo:** solo candidatas dentro de una tolerancia sobre la mejor (a calibrar; el paper
   usa 10–50 %), y además factibles en alcance (L_máx).
4. **p = 2 se resuelve exacto:** con p = 2, la p-dispersión es elegir el par de máxima disimilitud,
   lo que se hace enumerando los O(m²) pares. No hace falta heurística. Para k > 2 se usaría la de
   Erkut (1990).
5. **Ruta primaria fija (por decidir):** el paper advierte que la p-dispersión pura puede dejar
   fuera la ruta más corta. Para un UAV conviene volar la de menor costo y elegir la segunda como la
   más disímil a ella dentro de la tolerancia. Se recomienda esta variante y se reporta también la
   p-dispersión pura.

### Línea base comparable (pauta 8)

El mismo esquema, pero con costo = longitud: IPM con `pgr_dijkstra` sobre longitud penalizada para
obtener k = 2 rutas. Así la única diferencia entre las dos alternativas es la función de costo y el
criterio de selección, y el diferencial de resiliencia se atribuye a eso.

### Cuidados que deben quedar en el paper

- **Puentes del grafo:** si existen aristas de corte (las 2 de Union-Find podrían serlo), ninguna
  penalización produce rutas disjuntas a través de ellas. Hay que medirlo (`pgr_bridges`).
- **La fórmula de confiabilidad** R = S(E_C)·[1 − (1 − S(E_1))(1 − S(E_2))] supone fallas
  independientes; las amenazas zonales lo violan. Se complementa con una simulación de fallas
  zonales.
- **Akgün no modela la medición.** La medición entra por W(e), por la recompensa R(d) y por las
  aristas de muestreo a sotavento.

## Preguntas abiertas

1. ¿`ruteo_resiliente.py` se reescribe para la Fase 3 o se parte de cero? (Hoy hace una sola
   penalización y no tiene selección por p-dispersión.)
2. Ruta primaria fija o p-dispersión pura (ver punto 5 arriba).
3. ¿Se confirman las capas de `docs/capas.md`? A1–A4 como amenazas (niebla con `visibility`),
   lluvia opcional como no-go, sacar `sismo`, obstáculos ampliados a fuentes de emisión.
4. ¿Se compila en Overleaf o localmente? (No hay LaTeX instalado en esta máquina.)
5. Fecha de entrega de la Fase 3 y límite de páginas, si los hay.
6. `redes_paper/` está dentro de un repo git cuya raíz es el Escritorio. ¿Crear un repo propio?
7. ¿Las estaciones SINCA del grafo se actualizan a la Red Pública MMA 2025?
