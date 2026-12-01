# Respuestas al feedback del proyecto

Cada respuesta indica qué se cambió en el simulador y con qué evidencia se sostiene. Todas las cifras se regeneran con:

```
npm run datos:sinca      # descarga SINCA horario 2024–2025 (datos/sinca_historico/)
npm run atmosfera        # IEEE_paper/resultados/atmosfera.{json,md} y CSV
npm run experimentos     # IEEE_paper/resultados/resultados.csv, resumen.md, sensibilidad_beta.csv
npm test                 # 26 pruebas del motor
```

---

## 1. Movimiento en el eje Z: ¿varía la contaminación con la altitud?

**Sí, y de forma relevante.**

**Cambios en el simulador:**
- Al llegar al destino, el UAV ejecuta un **perfil vertical**: hover de 60 s en 30, 60, 90 y 120 m AGL, siempre bajo z = min(120 m, 0,8·h_mix).
- El ascenso y el descenso (3 m/s) más los hovers entran en el presupuesto de batería de todas las técnicas.
- El panel «Muestreo atmosférico» grafica C(z) en el destino con un **modelo de pluma gaussiana**:
  - Dispersión de Briggs (1973) para las clases de Pasquill A–F.
  - Reflexión en el suelo y en el tope de la capa de mezcla.
  - 5 chimeneas activas. La ex-fundición Codelco se excluye porque cerró en 2023.

**Evidencia** (`atmosfera.md`, sección D, modelo forzado con ERA5 hora a hora, 2024–2025):

| Destino | C(120 m)/C(3 m) | % de horas con C(altura) > 2·C(suelo) | % de horas con la pluma sólo en altura |
|---|---:|---:|---:|
| La Greda | 2,83 | 22,1 % | 7,3 % |
| Ventanas | 9,06 | 9,1 % | 4,2 % |
| Quintero | 7,08 | 7,5 % | 6,7 % |
| Puchuncaví | 1,30 | 4,4 % | 2,4 % |

La causa física está en la capa de mezcla (ERA5):
- **Altura de la capa de mezcla:** la mediana es de 180 m y el p10 de 30 m.
- **Respecto de las chimeneas:** el 42 % de las horas la capa de mezcla queda bajo la chimenea más alta (140 m). La pluma viaja entonces sobre la inversión, donde una estación de suelo no la detecta.
- **Respecto de la cota de vuelo:** el 44 % de las horas, 0,8·h_mix limita la cota por debajo de 120 m.

## 2. ¿Vale la pena monitorear en el eje X o la contaminación es la misma en toda el área?

**Vale la pena: la contaminación no es homogénea.**

**Evidencia** (`atmosfera.md`, sección A, SINCA horario 2024–2025, 9 estaciones con SO₂):

| Indicador | SO₂ | MP2,5 | MP10 |
|---|---:|---:|---:|
| Coeficiente de variación espacial (mediana horaria) | 0,47 | 0,40 | 0,38 |
| Razón máx/mín entre estaciones (mediana horaria) | 5,0 | 3,0 | 3,1 |
| Correlación de Pearson entre pares de estaciones (mediana) | 0,13 | 0,44 | 0,41 |
| Longitud de correlación, r = exp(−d/λ) | 3,7 km | 7,3 km | 7,2 km |
| Episodios del p99 registrados por ≤ 1 estación | 37 % | 18 % | 39 % |

**Interpretación:**
- La longitud de correlación del SO₂ (3,7 km) es menor que las rutas (2 a 10 km). Dos puntos separados por más de unos 4 km entregan información prácticamente independiente.
- Más de un tercio de los episodios extremos de SO₂ los capta una sola estación, o ninguna. Son penachos localizados que una red fija subestima.

**Cambio en el simulador:** el panel grafica la concentración modelada a la cota de vuelo a lo largo de la ruta (transecto) e informa su coeficiente de variación.

## 3. ¿Por qué se usaron estos algoritmos?

Cada técnica cumple un rol distinto en el diseño experimental:

| Técnica | Rol | Garantía | Complejidad | Tiempo medido (mediana) |
|---|---|---|---|---:|
| T1 Dijkstra por distancia (k = 2) | Línea base del peor caso exigida por la pauta (ítem 8): `pgr_dijkstra` con costo = longitud; P₂ penaliza ×4 las aristas de P₁. No usa metadata ni amenazas | Óptimo en L (P₁) | 2·O(E log V) | 0,62 ms |
| T2 MILP (HiGHS) | Óptimo **certificado** del costo con riesgo **con** la restricción de autonomía (camino mínimo con restricción de recurso, NP-difícil en general) | Óptimo global o prueba de infactibilidad | Ramificación y acotamiento | 77 ms |
| T3 Dijkstra multicriterio | Mismo costo W(e) que T2, pero sin restricción de autonomía: mide cuánto aporta esa restricción | Óptimo en W sin L_max | O(E log V) | 0,30 ms |
| T4 Rutas disímiles (Akgün et al., 2000, adaptado) | Par redundante consciente del riesgo: 30 iteraciones de penalización sobre W(e); P₁ = menor W; P₂ = candidata que maximiza R(P₁, P₂) | Heurística | M·O(E log V) + buffers | 41 ms |

**Por qué no otras técnicas:**
- **A\*:** con W(e) no hay una heurística admisible más informativa que la distancia, y el grafo (273 nodos) se resuelve en menos de 1 ms con Dijkstra. Daría la misma ruta.
- **Yen (k caminos más cortos):** los k caminos más cortos suelen diferir en una o dos aristas. Akgün et al. muestran que la penalización iterativa entrega alternativas más disímiles, que es lo que exige la resiliencia ante amenazas espaciales (un incendio o un banco de niebla afectan una zona, no una arista).
- **Metaheurísticas (GA, ACO):** no dan garantía de optimalidad, y el tamaño del grafo permite resolver exacto (T2) en menos de 100 ms.

**Resultados que justifican la combinación** (`resultados.csv`, `ablacion_t4.md`):
- **T2 vs T3:** T2 coincide con T3 cuando T3 cabe en L_max, lo que valida a ambas. Cuando no cabe, T2 entrega la mejor ruta factible o demuestra que no existe (Puchuncaví; Campiche con incendio).
- **T4 vs T3 (valor de la redundancia):** en los 20 casos con alternativa, el par de T4 sube la resiliencia en +0,087 en promedio (rango 0,002–0,190).
- **T4 vs T1 (ítem 11.2):** el diferencial ΔR = R(par T4) − R(par T1) depende de si las amenazas cortan el corredor más corto.
  - **Contingencia:** en los destinos al norte del istmo, T1 cruza el incendio y falla siempre. ΔR va de +0,71 a +0,86, y el éxito de misión sobre las 8 estaciones sube de 0,48 a 0,68 (Monte Carlo zonal).
  - **Nominal y observado:** ΔR está entre −0,04 y +0,01 (empate). El par de T1 es más corto y casi disjunto.
  - **Lectura honesta:** el ruteo con riesgo **no gana siempre**. Gana cuando hay amenazas en el corredor más corto, y empata cuando no las hay.
- **Comparación justa (`ablacion_t4.md`):** además del incendio de demostración, cada técnica enfrentó 20 000 escenarios con un **evento zonal aleatorio** (radio 180, 450 o 1000 m, ubicación al azar) que ningún algoritmo conocía al planificar. Así se responde a «ustedes pusieron el fuego donde les convenía».
- **Ablación del criterio de P₂:** elegir P₂ por máxima R(P₁, P₂) es igual o mejor que elegirla por máxima disimilitud de buffers en los tres escenarios. En esta red, la disimilitud no aportó robustez extra ante eventos zonales, así que se adoptó `rpar` y D_buf se informa como diagnóstico.
- **Validación cruzada:** Monte Carlo (N = 20 000) reproduce la resiliencia analítica dentro de su IC 95 %.
- **Misma balanza que pgRouting:** `npm run test:pgrouting` verifica arista por arista que T1 del simulador es idéntico a `pgr_dijkstra` en PostgreSQL.

**Cambio en el modelo, β = 20 000:** con β = 1000 el riesgo casi no pesaba frente a la distancia. `sensibilidad_beta.csv` muestra que 20 000 es el codo de la curva: la resiliencia media sube de 0,882 a 0,898 con el largo prácticamente igual, y con β mayor el largo crece sin ganar resiliencia.

## 4. ¿Qué pasa con la contaminación entre el suelo y el punto de medición?

**El modelo resuelve la columna completa, de 0 a h_mix**, y la estación SINCA (toma a ~3 m) sirve de **ancla en superficie**.

**Cambios en el simulador:**
- El perfil vertical modelado se escala con el SO₂ medido por SINCA en el destino. Así se estima la concentración en cada nivel; por ejemplo, en La Greda con el régimen típico: 8,1 µg/m³N medidos en superficie y 32,6 µg/m³N estimados a 120 m.
- Esa estimación se contrasta con la medición del UAV en los 4 niveles.

**Mecanismo físico:**
- **Pluma emitida bajo la inversión:** se mezcla hacia el suelo y la estación la detecta.
- **Pluma emitida sobre la inversión:** no desciende, y la estación no la ve. Esto ocurre entre el 1,4 % y el 7,3 % de las horas, según el destino.
- **Ruptura matinal de la inversión:** produce fumigación, cuando la pluma elevada baja de golpe al suelo. El perfil vertical permite anticiparla.

**Validación y límites del modelo** (`atmosfera.md`, secciones B y E):
- **Cono a sotavento:** la concentración media de SO₂ a sotavento del complejo supera a la del resto de las horas en 7 de 9 estaciones (razón mediana 1,05; Puchuncaví 1,20; Los Maitenes 1,17).
- **Correlación hora a hora:** entre el modelo y el SO₂ de superficie la correlación es débil (Spearman ≤ 0,27). Es coherente con lo anterior: la pluma suele pasar sobre la capa de mezcla y la superficie está dominada por el fondo.
- **Supuestos:** el modelo usa emisión relativa igual por chimenea (no hay tasas horarias públicas por chimenea), terreno plano y sin brisa marina. Por eso sus valores indican forma y ubicación de la pluma, no niveles absolutos.

## 5. Con el algoritmo que genera dos rutas, ¿en base a qué se elige una?

**La regla es explícita y está implementada:**
1. **Antes de despegar:** se vuela P₁, la ruta de menor costo W. P₂ es la candidata, dentro de +30 % del costo de P₁ y con L ≤ L_max, que maximiza la resiliencia del par R(P₁, P₂).
2. **Durante el vuelo:** si una amenaza invalida el tramo exclusivo de P₁, el UAV conmuta a P₂ en el **nodo de divergencia** (◆ en el mapa). Si la amenaza está en el tramo común, ambas rutas caen y la misión vuelve a la base.
3. **Punto de no retorno:** volver desde el tramo exclusivo de P₁ hasta la divergencia y seguir por P₂ sólo es factible si se decide antes de avanzar (L_max − L(P₂))/2 por P₁. En La Greda con incendio son 93 m; el peor caso de conmutación tardía, 26,6 km, excede L_max. Por eso la decisión se toma en la divergencia, con el pronóstico de amenazas y la telemetría disponibles en ese momento.

**Evidencia** (simulación Monte Carlo del caso de demostración, N = 20 000, semilla 2026):
- T4 completa la misión por P₂ en alrededor del 10 % de los escenarios.
- Su tasa de éxito (93,9 %) frente a la de T3 (83,6 %, una sola ruta) cuantifica el valor de la regla.
