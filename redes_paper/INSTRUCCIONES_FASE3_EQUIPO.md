# Instrucciones de Implementación — Fase 3: Ruteo Resiliente UAV
**CIT3435 Algoritmos de Ruteo y Redes Resilientes — UDP — Grupo 09**  
**Lead de Paper y Coordinación:** Benjamín Aceituno  
**Repositorio de Código:** `ruteo_redes` (GitLab institucional)

---

## 🎯 Objetivo General de la Fase 3
Completar el desarrollo del software en GitLab y generar las salidas numéricas y visuales requeridas para el paper final y el video de evaluación Canvas.

El trabajo se divide en **3 roles/personas en paralelo**. Benjamín se encarga de la consolidación del paper en LaTeX y la presentación final.

---

## 👥 División de Tareas por Persona

```
+---------------------------------------------------------------------------------+
|                                 EQUIPO DE TRABAJO                               |
+---------------------------------------------------------------------------------+
| PERSONA 1: Backend de Ruteo y las 4 Técnicas de Optimización                    |
| - Dijkstra base (distancia pura)                                                |
| - MILP exacto (PuLP / CPLEX / Gurobi)                                           |
| - Dijkstra multi-criterio restringido en pgRouting                              |
| - Metaheurística de rutas disímiles (Akgün et al. 2000 con buffers PostGIS)      |
+---------------------------------------------------------------------------------+
| PERSONA 2: Probabilidades de Falla, Simulación Monte Carlo y Resiliencia        |
| - Generador de probabilidades de falla (nodos y enlaces a partir de amenazas)   |
| - Motor estocástico Monte Carlo (u en [0, 100] vs. umbral de falla)             |
| - Cálculo de la métrica de resiliencia analítica R                              |
| - Exportador del JSON consolidado (`resumen_fase3.json`)                        |
+---------------------------------------------------------------------------------+
| PERSONA 3: Frontend Web, Panel de Control, Popups y Orquestación `main.py`      |
| - Ejecución replicable desde la raíz con `python main.py`                       |
| - Formulario interactivo de parámetros de consulta del usuario                  |
| - Checkboxes para metadata (5 capas), amenazas (5 capas) y las 4 rutas          |
| - Popups con atributos para entidades puntuales (chimeneas, SINCA, C2, FIRMS)   |
| - Leyenda interactiva con algoritmo, tiempo de cómputo (ms) y resiliencia R     |
| - Caso de estudio precargado: Contingencia en Planta de Asfaltos Quintero       |
+---------------------------------------------------------------------------------+
```

---

### 💻 PERSONA 1: Backend de Ruteo y las 4 Técnicas de Optimización
**Cumple Requerimiento 6 de la rúbrica.**

Debes implementar y exponer vía API los cuatro algoritmos de ruteo:

1. **Técnica 1 — Línea Base (`pgr_dijkstra` distancia en metros):**
   - Ruteo clásico de camino mínimo sobre el grafo usando solo la longitud euclidiana/geodésica (`length_m`), sin considerar amenazas ni restricciones.
2. **Técnica 2 — Optimización Exacta MILP (CPLEX / Gurobi / PuLP):**
   - Formular matemáticamente y resolver en Python (`pulp` o resolvedor exacto):
     - $\min \sum_{(i,j)} (L_{ij} + 1000 \cdot H_{ij} - R_{ij}) x_{ij}$
     - Restricción de conservación de flujo entre origen $s$ y destino $d$.
     - Restricción dura de autonomía energética: $\sum L_{ij} x_{ij} \leq 10.500\text{ m}$.
     - Restricción dura de admisibilidad: $x_{ij} \leq a_{ij}$ ($a_{ij} = 0$ si viento $>12\text{ m/s}$, visibilidad $<1000\text{ m}$ o fuego FIRMS).
     - Eliminación de subciclos (formulación Miller-Tucker-Zemlin, MTZ).
3. **Técnica 3 — Dijkstra Multi-criterio Restringido (pgRouting):**
   - Ejecutar `pgr_dijkstra` en PostgreSQL sobre una consulta filtrada:
     ```sql
     SELECT id, source, target,
            (length_m + 1000.0 * hazard_penalty - sample_reward) AS cost,
            (length_m + 1000.0 * hazard_penalty - sample_reward) AS reverse_cost
     FROM infra_edge
     WHERE is_blocked = false;
     ```
4. **Técnica 4 — Metaheurística de Rutas Disímiles (Akgün et al. 2000 adaptado con buffers PostGIS):**
   - Generar el par redundante $\{P_1^*, P_2^*\}$ para $k=2$:
     - $P_1^*$ minimiza el costo compuesto con riesgo.
     - $P_2^*$ se obtiene penalizando las aristas de $P_1^*$ y maximizando el desacoplamiento geográfico mediante buffers de $200\text{ m}$ en PostGIS (`ST_Buffer(geom, 200)` y solape porcentual de áreas).
5. **Endpoint API unificado:**
   - Crear endpoint `/api/rutas` que reciba `(origen_id, destino_id, autonomia_max, beta)` y retorne el GeoJSON con las 4 rutas, sus coordenadas, distancias acumuladas y tiempo de cómputo en milisegundos.

---

### 🎲 PERSONA 2: Probabilidades de Falla, Simulación Monte Carlo y Resiliencia
**Cumple Requerimientos 5, 7 y 8 de la rúbrica.**

1. **Modelado de Probabilidades de Falla (`simulacion_fallas.py`):**
   - A partir de las capas de amenazas activas, calcular la probabilidad de falla de cada arista y de cada nodo:
     $$\lambda(e) = \lambda_{\text{base}} + \sum_{f} \lambda_f(e), \quad P_{\text{falla}}(e) = 1 - \exp(-\lambda(e) \cdot L_{\text{km}}(e))$$
     $$\lambda(v) = \sum_{f} \lambda_f(v), \quad P_{\text{falla}}(v) = 1 - \exp(-\lambda(v))$$
   - Las tasas de amenaza $\lambda_f$ son:
     - Incendio forestal/industrial: $\lambda = 5{,}0$
     - Viento $>12\text{ m/s}$: bloqueo determinista ($P_{\text{falla}} = 1{,}0$); viento moderado: $\lambda = 0{,}04$
     - Humedad $>90\,\%$: $\lambda = 0{,}03$
     - Niebla (visibilidad $<1000\text{ m}$): bloqueo determinista ($P_{\text{falla}} = 1{,}0$)
     - Manzanas censales densas ($>2500\text{ hab/km}^2$): $\lambda = 0{,}08$
     - Sombra de enlace C2: $\lambda = 0{,}05$
2. **Motor de Simulación Monte Carlo ($u \sim \mathcal{U}[0, 100]$):**
   - Al invocar la simulación, generar un número aleatorio uniforme $u \in [0, 100]$ independiente para cada enlace y nodo.
   - Si $u < P_{\text{falla}} \times 100$, el elemento **falla** (se marca en rojo).
   - Evaluar si cada una de las 4 rutas sobrevive (sobrevive si y solo si ninguno de sus nodos o enlaces falló).
3. **Métrica Analítica de Resiliencia $R$:**
   - Para una ruta individual $P$: $S(P) = \prod_{e \in P} S(e) \cdot \prod_{v \in P} S(v)$.
   - Para el par redundante $\{P_1, P_2\}$ (metaheurística):
     $$R(P_1, P_2) = S(E_C) \cdot \left[1 - (1 - S(E_1))(1 - S(E_2))\right]$$
     donde $E_C = P_1 \cap P_2$, $E_1 = P_1 \setminus P_2$, $E_2 = P_2 \setminus P_1$.
   - Identificar cuál de las 4 técnicas entrega el mayor valor de resiliencia $R$.
4. **Archivo de Salida Consolidado (`sitio_web/data/resumen_fase3.json`):**
   - Exportar los resultados de los 8 destinos evaluados para llenar la Tabla 7 del paper.

---

### 🌐 PERSONA 3: Frontend Web, Panel de Control, Popups y Orquestación `main.py`
**Cumple Requerimientos 1, 2, 3, 4, 6, 8 y 9 de la rúbrica.**

1. **Punto de Entrada Único y Replicable (`main.py`):**
   - Desde la raíz del repo, `python main.py` debe:
     - Levantar el contenedor Docker de PostgreSQL/PostGIS.
     - Ejecutar la ingesta ETL de capas.
     - Levantar el servidor web FastAPI (`http://localhost:8000`).
2. **Parámetros de Consulta del Usuario:**
   - Panel de control interactivo para seleccionar:
     - Nodo destino (dropdown con los 8 destinos: Centro Quintero, Loncura, Quintero Super-Sitio, Sur, La Greda, Ventanas Super-Sitio, Campiche, Puchuncaví Centro) o clic directo en el mapa.
     - Autonomía máxima $L_{\max}$ (slider o input numérico, default 10,5 km).
     - Factor de aversión al riesgo $\beta$ (default 1000).
3. **Panel de Control con Checkboxes y Popups:**
   - **Checkboxes de Metadata:** Estaciones SINCA, Chimeneas Industriales, Relieve SRTM, Manzanas INE censales, Antenas C2.
   - **Checkboxes de Amenazas:** Incendios FIRMS, Viento, Humedad, Niebla, Lluvia.
   - **Popups interactivos:** Al hacer clic en una chimenea, estación SINCA, antena C2 o foco de calor FIRMS, abrir un popup Leaflet con sus atributos tabulares (altura, emisiones, valores de contaminantes, temperatura).
   - **Checkboxes para las 4 Rutas:** Cuatro casillas para mostrar u ocultar de forma independiente cada una de las 4 rutas calculadas.
4. **Botón de Simulación de Fallas y Leyenda de Resiliencia:**
   - Botón *"Simular Fallas (Monte Carlo 0–100)"*: dispara la simulación, pinta de rojo las aristas y nodos caídos, y muestra un cartel *"Sobrevivió"* o *"Falló"* para cada técnica.
   - Leyenda flotante con:
     - Técnica (nombre y color).
     - Tiempo de cómputo en milisegundos.
     - Longitud acumulada ($L$ en km).
     - Métrica de resiliencia $R$.
     - Distintivo visual en la técnica con **Mayor Resiliencia**.
5. **Caso de Estudio Integrado (Planta de Asfaltos Quintero):**
   - Incluir un botón o preset *"Escenario de Contingencia: Incendio Planta de Asfaltos"*:
     - Inyecta una amenaza que bloquea el istmo de Quintero.
     - Muestra cómo Dijkstra base intenta cruzar y colapsa (falla).
     - Muestra cómo la metaheurística activa la ruta alternativa de desvío por la bahía y completa la misión con éxito.

---

## 📦 Entregables que Benjamín necesita recibir para cerrar el Paper

Para poder completar la **Tabla 7**, actualizar el **Abstract** e insertar las figuras en el paper LaTeX, necesito que me envíen:

### 1. El archivo JSON consolidado
Guardado en: `sitio_web/data/resumen_fase3.json`
```json
{
  "destinos": [
    {
      "nombre": "Quintero Super-Sitio",
      "tecnicas": {
        "dijkstra_distancia": {
          "longitud_km": 2.35,
          "computo_ms": 3.8,
          "pct_densas": 45.1,
          "pct_sin_c2": 0.0,
          "resiliencia_R": 0.62,
          "supervivencia_mc_pct": 0.0
        },
        "milp_exacto": {
          "longitud_km": 2.89,
          "computo_ms": 182.4,
          "pct_densas": 4.2,
          "pct_sin_c2": 6.1,
          "resiliencia_R": 0.81,
          "supervivencia_mc_pct": 94.0
        },
        "dijkstra_multicriterio": {
          "longitud_km": 2.78,
          "computo_ms": 11.5,
          "pct_densas": 7.2,
          "pct_sin_c2": 8.0,
          "resiliencia_R": 0.79,
          "supervivencia_mc_pct": 91.0
        },
        "metaheuristica_akgun": {
          "longitud_km": 2.94,
          "computo_ms": 64.2,
          "pct_densas": 3.8,
          "pct_sin_c2": 5.4,
          "resiliencia_R": 0.89,
          "supervivencia_mc_pct": 100.0
        }
      }
    }
  ]
}
```

### 2. Cuatro capturas de pantalla en alta resolución (formato PNG):
Guardadas en la carpeta `figuras/`:
1. `mapa_comparativo_4rutas.png`: Mapa general mostrando las 4 rutas simultáneas en colores diferenciados con la leyenda abierta (tiempo de cómputo y resiliencia $R$).
2. `panel_checkboxes_popups.png`: Primer plano del panel lateral con los checkboxes de capas y un popup abierto mostrando información de una chimenea o estación SINCA.
3. `simulacion_montecarlo.png`: Captura tras ejecutar el botón de fallo aleatorio, mostrando los enlaces caídos en rojo y el estado de supervivencia de las rutas.
4. `caso_estudio_asfaltos.png`: Cuello de botella del istmo bloqueado por la contingencia en la Planta de Asfaltos, mostrando el colapso de Dijkstra y el éxito de la ruta alternativa por la costa.

---

## 🎬 Video de Demostración para Canvas (Guión de 5–7 minutos)
Recuerden que la entrega en Canvas exige subir **únicamente el video**. La estructura que debe seguir quien grabe la pantalla es:
1. **Minuto 0:00–0:45:** Clonar y ejecutar desde el `main` en GitLab (`python main.py`). (Punto 1)
2. **Minuto 0:45–1:30:** Mostrar la infraestructura en el mapa y explicar por qué no se pueden trazar líneas rectas (relieve SRTM, base militar SCER, chimeneas). (Punto 2)
3. **Minuto 1:30–2:30:** Ingresar parámetros de usuario en el panel y activar/desactivar checkboxes de metadata y amenazas, abriendo popups de chimeneas y estaciones SINCA. (Puntos 3 y 4)
4. **Minuto 2:30–3:15:** Mostrar el archivo `simulacion_fallas.py` con las probabilidades de falla por nodo y arista. (Punto 5)
5. **Minuto 3:15–4:30:** Activar las 4 técnicas de ruteo una a una con sus checkboxes, mostrando la leyenda con tiempo de cómputo y resiliencia $R$. (Puntos 6 y 8)
6. **Minuto 4:30–5:15:** Disparar la simulación Monte Carlo ($u \in [0, 100]$) y mostrar aristas caídas y supervivencia. (Punto 7)
7. **Minuto 5:15–6:00:** Demostrar el caso de contingencia en la Planta de Asfaltos con la ruta alternativa de evasión. (Punto 9)

