# MASTER_SPEC_FASE3.md — Especificación Técnica Maestra de Desarrollo (Fase 3 Final)
## CIT3435: Algoritmos de Ruteo y Redes Resilientes — UDP — Grupo 09
### Sistema de Ruteo Resiliente de UAV para Muestreo Atmosférico en Quintero–Puchuncaví

> **PROPÓSITO DE ESTE DOCUMENTO:**  
> Este es el documento maestro de especificación y arquitectura que debe ser leído y ejecutado por el **Agente de Desarrollo** en el repositorio `ruteo_redes`.  
> Todo lo que se programe debe ser **100 % fiel y exacto a este documento**, ya que cada fórmula, variable, restricción y algoritmo aquí definido está documentado formalmente en el paper académico (`main.tex`).  
> **Regla de oro:** No cambiar nombres de variables, coeficientes $\lambda$, fórmulas de resiliencia ni criterios de selección sin actualizar el paper.

---

## 1. Alcance, Plataforma y Parámetros Operacionales de la Aeronave

La misión modela un vehículo aéreo no tripulado (UAV) multirrotor **DJI Matrice 350 RTK** equipado con sensores ambientales para caracterizar la contaminación en la bahía de Quintero--Puchuncaví.

| Parámetro | Símbolo / Variable | Valor Nominal | Justificación Técnica / Fuente |
|---|---|---|---|
| **Base de Operaciones** | `s_base` (`base_scer`) | Aeródromo Quintero | Único nodo habilitado para despegue y retorno seguro. |
| **Velocidad de Crucero** | $v_{\text{crucero}}$ | $\qty{15}{m/s}$ ($\approx 54\,\text{km/h}$) | Velocidad en aristas de traslado para minimizar gasto de batería. |
| **Velocidad de Muestreo** | $v_{\text{muestreo}}$ | $\leq \qty{3}{m/s}$ | Aristas a sotavento; evita el borrado espacial ($d_{\text{smear}} = v \cdot \tnoventa$). |
| **Tiempo de Muestreo (Hover)** | $t_{\text{hover}}$ | $\qty{60}{s}$ | Tiempo de estabilización en nodos receptores y estaciones SINCA. |
| **Autonomía Total Útil** | $T_{\text{max}}$ | $\qty{44}{min}$ | $\qty{55}{min}$ del fabricante menos $20\,\%$ de reserva de seguridad. |
| **Presupuesto para Muestreo**| $T_{\text{muestreo}}$ | $\qty{20}{min}$ | Equivalente a $\qty{18}{km}$ de energía de traslado. |
| **Presupuesto para Traslado**| $T_{\text{traslado}}$ | $\qty{24}{min}$ | $(44 - 20) = \qty{24}{min} \implies \qty{21,6}{km}$ ida y vuelta. |
| **Alcance Máximo de Ida** | $\Lmax$ | $\mathbf{10{,}5\,\text{km}}$ | Longitud máxima permitida de ruta de ida. Rutas $> 10{,}5\,\text{km}$ son **infactibles**. |
| **Límite de Viento** | $v_{\text{viento\_max}}$ | $\mathbf{12{,}0\,\text{m/s}}$ | Resistencia máxima del UAV. Ráfagas $> 12\,\text{m/s}$ son **restricción dura**. |
| **Techo Legal de Operación** | $z_{\text{max}}$ | $\qty{120}{m}$ AGL ($\approx 400\,\text{ft}$) | Límite normativo DGAC DAN 151 sobre el terreno. |
| **Cota Vertical de Vuelo** | $z_{\text{mision}}$ | $\min(120\,\text{m}, 0{,}8 \cdot h_{\text{mix}})$ | $h_{\text{mix}}$ de Open-Meteo. Debe volar bajo la inversión térmica. |

---

## 2. Definición Estricta de Capas Territoriales (Metadata y Amenazas)

Cada capa tiene un rol matemático y metrológico definido. Se eliminó `sismo` (no afecta el espacio aéreo) y se separó niebla de humedad.

### A. Capas de Metadata (Mínimo 5 capas, casi estáticas)
Nutren al grafo $\G = (\V, \E)$ asignando atributos a los nodos y aristas:

1. **M1 — Calidad del Aire (SINCA / MMA):**
   * *Entidad:* Nodos tipo `sinca` (8 estaciones oficiales).
   * *Rol:* Puntos de calibración instrumental. Si la estación registra superación de norma primaria ($\text{SO}_2, \text{NO}_2, \text{MP}$), activa la **recompensa de muestreo $R(e)$** en las aristas incidentes.
2. **M2 — Fuentes de Emisión Industrial (RETC / SNIFA / OSM):**
   * *Entidad:* Nodos tipo `emission_source` (32 chimeneas de Ventanas).
   * *Rol:* Origen de la pluma contaminante. Define el corredor a sotavento según el vector de viento. Las chimeneas imponen un radio de colisión física de $\qty{50}{m}$ (**restricción dura**).
3. **M3 — Relieve y Topografía (SRTM 30 m / OpenTopoData):**
   * *Entidad:* Aristas (`meta_edge_terrain`).
   * *Rol:* Asigna elevación sobre el terreno (AGL) y desnivel acumulado $\Delta z(e)$. Mantiene cota constante para comparabilidad metrológica y penaliza aristas con ascenso empinado por gasto energético.
4. **M4 — Densidad Poblacional (INE Censo 2017):**
   * *Entidad:* Polígonos censales (`meta_census_block`).
   * *Rol:* Identifica manzanas con densidad $> \num{2500}\,\text{hab/km}^2$. Aplica penalización por riesgo en tierra (GRC de SORA 2.5 y DAN 151). Prioriza muestreo en receptores sensibles (escuelas, consultorios).
5. **M5 — Cobertura de Telecomunicaciones C2 (OSM / OpenCelliD):**
   * *Entidad:* Polígonos de cobertura teórica de antenas celulares ($\qty{3000}{m}$).
   * *Rol:* Aristas fuera de cobertura quedan en sombra de mando y telemetría, activando penalización por riesgo de pérdida de enlace.

### B. Capas de Amenazas Dinámicas (Mínimo 5 capas)
Eventos temporales que inhabilitan aristas o aumentan la tasa de falla $\lambda(e)$:

1. **A1 — Incendios Activos (NASA FIRMS, VIIRS 375 m):**
   * *Efecto:* Humo de biomasa aporta partículas ajenas a la industria (arruina la muestra) y causa turbulencia térmica.
   * *Acción:* **Restricción dura** en el radio de exclusión ($\qty{180}{m}$ en foco industrial); penalización máxima ($\lambda_{\text{incendio}} = 5{,}0$) en el entorno.
2. **A2 — Viento Severo y Ráfagas (Open-Meteo `wind_speed`):**
   * *Efecto:* Desplaza la pluma; sobre $\qty{12}{m/s}$ desestabiliza el UAV.
   * *Acción:* Si $v_{\text{viento}} > \qty{12}{m/s}$, **restricción dura** (arista eliminada). Si $v \le \qty{12}{m/s}$ y es viento en contra, penalización energética ($\lambda_{\text{viento}} = 0{,}04$).
3. **A3 — Humedad Relativa Elevada (Open-Meteo `relative_humidity`):**
   * *Efecto:* Crecimiento higroscópico infla artificialmente la lectura del sensor óptico de partículas.
   * *Acción:* Amenaza exclusiva a la medición. Penalización blanda ($\lambda_{\text{humedad}} = 0{,}03$) o flag de corrección $\kappa$-Köhler.
4. **A4 — Niebla Costera / Camanchaca (Open-Meteo `visibility`):**
   * *Efecto:* Microgotas que causan pérdida de contacto visual del operador (VLOS) y condensación en el sensor.
   * *Acción:* Si $\text{visibilidad} < \qty{1000}{m}$, **restricción dura** por infracción a la norma DAN 151.
5. **A5 — Precipitación / Lluvia (Open-Meteo `precipitation`):**
   * *Efecto:* Lavado húmedo (*scavenging*) que limpia los contaminantes solubles ($\text{SO}_2$), dejando la muestra no representativa.
   * *Acción:* **NO-GO absoluto de misión si llueve** ($> 0{,}1\,\text{mm/h}$). Aristas post-lluvia quedan marcadas con bandera de atmósfera lavada.

---

## 3. Formulación Matemática de Costos y Restricciones

### 3.1 Función de Costo con Riesgo $W(e)$
Para cada arista $e = (u, v) \in \E_{\text{factible}}$:
$$W(e) = L(e) + \beta \cdot H(e) - R(e)$$

Donde:
*   $L(e)$: Longitud geodésica en metros (Haversine sobre WGS84).
*   $\beta$: Coeficiente de aversión al riesgo. Valor por defecto: $\mathbf{\beta = 1000{,}0}$.
*   $R(e)$: Recompensa de muestreo ($\geq 0$). Vale $R(e) = \num{200{,}0}$ si la arista discurre en el cono a sotavento de una chimenea activa o incide en una estación con alerta; $0$ en caso contrario.
*   $H(e)$: Penalización por exposición territorial:
    $$H(e) = \lambda(e) \cdot L_{\text{km}}(e) \quad \text{con} \quad L_{\text{km}}(e) = \frac{L(e)}{1000}$$

### 3.2 Tasa de Falla Territorial Compuesta $\lambda(e)$
$$\lambda(e) = \lambda_{\text{base}} + \sum_{f \in \mathcal{F}(e)} \lambda_f$$

Valores fijos calibrados (registrados en `config/parametros.json`):
*   $\lambda_{\text{base}} = \mathbf{0{,}005}\,\text{km}^{-1}$ (tasa intrínseca de falla del hardware).
*   $\lambda_{\text{incendio}} = \mathbf{5{,}0}$ (foco térmico o humo denso).
*   $\lambda_{\text{urbana}} = \mathbf{0{,}08}$ (manzanas con densidad $> \num{2500}\,\text{hab/km}^2$).
*   $\lambda_{\text{telecom}} = \mathbf{0{,}03}$ (tramo sin cobertura de antena C2).
*   $\lambda_{\text{viento}} = \mathbf{0{,}04}$ (viento en contra o cizalladura moderada).
*   $\lambda_{\text{lluvia}} = \mathbf{0{,}03}$ (precipitación ligera activa).

---

## 4. Las 4 Técnicas de Ruteo a Implementar y Mostrar en la Web (Ítem 6 de la Pauta)

La interfaz web debe permitir **habilitar/deshabilitar individualmente desde un panel de control con checkboxes** las siguientes 4 rutas:

### Técnica 1: Dijkstra Mono-criterio por Distancia (`pgr_dijkstra`)
*   **Costo de arista:** Únicamente $L(e)$ en metros.
*   **Implementación:** Llamada directa a `pgr_dijkstra` en pgRouting sobre el grafo completo.
*   **Rol:** Línea base agnóstica al riesgo.

### Técnica 2: Optimización Matemática Exacta (MILP con CPLEX / Gurobi / PuLP)
*   **Formulación:** Modelo de flujo unitario entero mixto (Sección 7.2 del paper).
*   **Función objetivo:** $\min \sum_{(i,j)} c_{ij} x_{ij}$, donde $c_{ij} = W(i,j)$ es el costo con riesgo.
*   **Restricciones:**
    1.  Conservación de flujo de $s$ a $d$.
    2.  Autonomía máxima: $\sum_{(i,j)} L_{ij} x_{ij} \le \Lmax = 10{,}5\,\text{km}$.
    3.  Poda de aristas bloqueadas (viento $>12\,\text{m/s}$, niebla $<1000\,\text{m}$, chimeneas): $x_{ij} \le a_{ij}$.
    4.  Eliminación de subciclos (restricciones MTZ o Miller-Tucker-Zemlin).
*   **Implementación:** Script en Python utilizando `pulp`, `cplex` o `gurobipy` que resuelva el problema y entregue la ruta óptima exacta.

### Técnica 3: Dijkstra Multi-criterio Restringido (`pgr_dijkstra`)
*   **Costo de arista:** Costo con riesgo $W(e) = L(e) + \beta H(e) - R(e)$.
*   **Restricciones:** Filtrado dinámico en la cláusula SQL `WHERE` para excluir aristas bloqueadas.
*   **Implementación:** Consulta a `pgr_dijkstra` sobre la vista filtrada en pgRouting.

### Técnica 4: Metaheurística de Rutas Disímiles con Buffers PostGIS (Akgün et al. 2000 adaptado)
*   **Generación de candidatas:** $M = 30$ iteraciones de penalización iterativa (IPM, factor $p_{\text{pen}} = 4{,}0$) sobre el costo con riesgo $W(e)$.
*   **Filtros:** Descartar rutas que superen $\Lmax = 10{,}5\,\text{km}$ o excedan el $+30\,\%$ del costo de la mejor ruta.
*   **Selección por Buffers:** Cálculo de disimilitud espacial en PostGIS mediante `ST_Buffer` de radio $r = \qty{200}{m}$ e índice de Jaccard ($D_{\text{buf}}$).
*   **Salida:** Par redundante $\{P_1^*, P_2^*\}$ maximizando el desacoplamiento geográfico.

---

## 5. Simulación Estocástica de Fallas y Métrica de Resiliencia (Ítems 5, 7 y 8 de la Pauta)

### 5.1 Modelado de Probabilidad de Falla por Arista y Nodo (Ítem 5)
A partir de la tasa de riesgo $\lambda(e)$, la probabilidad de falla acumulada en la arista $e$ de longitud $L_{\text{km}}(e)$ es:
$$P_{\text{falla}}(e) = 1 - \exp\left(-\lambda(e) \cdot L_{\text{km}}(e)\right)$$
*El sistema debe generar un archivo (o endpoint JSON) `data/probabilidad_fallas.json` que liste la probabilidad $P_{\text{falla}}$ de cada arista y nodo.*

### 5.2 Simulación Monte Carlo de Fallas con Números Aleatorios entre 0 y 100 (Ítem 7)
En la interfaz web se debe habilitar un botón: **"Simular Escenario de Fallas (Monte Carlo)"**.
*   Para cada arista activa $e$:
    1.  Se genera un número aleatorio uniforme $u \in [0, 100]$.
    2.  Si $u < (P_{\text{falla}}(e) \times 100)$, la arista **FALLA** y queda inhabilitada en el mapa (color rojo o tachada).
    3.  Se verifica si la ruta calculada por cada una de las 4 técnicas logra llegar a destino.
    4.  Si la ruta tiene al menos una arista caída, esa técnica **fracasa**, a menos que cuente con una ruta alternativa disímil (Técnica 4) que permanezca intacta.

### 5.3 Métrica de Resiliencia y Despliegue en la Web (Ítem 8)
Para cada técnica de ruteo, se calcula y despliega en la leyenda de la interfaz web:
1.  **Nombre del Algoritmo / Técnica.**
2.  **Tiempo de Cómputo** (en ms).
3.  **Valor de Resiliencia Analítica $R$** (fórmula exacta Poisson):
    $$R(P) = \exp\left(-\sum_{e \in P} \lambda(e) \cdot L_{\text{km}}(e)\right)$$
    *(Para la Técnica 4 con $k=2$: $R(P_1, P_2) = S(E_C) [1 - (1-S(E_1))(1-S(E_2))]$).*
4.  Indicador visual de **cuál de las técnicas fue la más resiliente**.

---

## 6. Caso de Demostración Obligatorio para el Video (Ítem 9 de la Pauta)

El sistema debe tener precargado un **caso de estudio demostrativo claro** (para el video de Canvas y la Sección 9 del paper):
*   **Origen:** `base_scer` (Aeródromo Quintero).
*   **Destino:** `sinca_ventanas` (Ventanas Super-Sitio) o `campiche`.
*   **Amenaza:** Activar el foco de incendio industrial en la Planta de Asfaltos Quintero ($\qty{180}{m}$ en el istmo) o ráfaga de viento $> 12\,\text{m/s}$ en el corredor central.
*   **Resultado a Evidenciar:**
    *   La Técnica 1 (Dijkstra Distancia) traza su ruta atravesando directamente el foco de incendio (ruta cortada / misión fallida).
    *   La Técnica 2 (MILP) y Técnica 3 (Dijkstra multi-criterio) se desvían pero generan una sola ruta que queda al borde del bloqueo.
    *   La Técnica 4 (Metaheurística disímil) entrega **dos rutas claramente separadas** (una por el corredor costero y otra de contingencia), demostrando que si la primaria falla en el istmo, la alternativa rodea la amenaza y completa la medición con éxito.

---

## 7. Requerimientos de la Interfaz Web y Video (Ítems 1, 2, 3 y 4 de la Pauta)

1.  **Ejecución desde `main.py` / Docker:** Documentado y reproducible mediante `docker compose up -d` y `python main.py`.
2.  **Rutas Realistas:** Las aristas no atraviesan cerros ni vuelan a cotas imposibles (revisado por SRTM y DAN 151).
3.  **Parámetros de Entrada:** Selectores de Origen, Destino y checkboxes de restricciones en panel lateral.
4.  **Capas Visibles:** Popups en nodos SINCA y chimeneas para ver valores numéricos; polígonos sombreados para zonas de amenaza e incendio; checkboxes para prender/apagar capas.
5.  **Selector de Rutas:** Checkboxes independientes para prender y apagar las 4 rutas generadas (Dijkstra distancia, MILP, Dijkstra multi-criterio, Metaheurística).
