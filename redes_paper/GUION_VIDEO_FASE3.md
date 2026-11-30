# GUIÓN Y ESTRUCTURA DEL VIDEO FINAL (ENTREGA FASE 3)
## CIT3435: Algoritmos de Ruteo y Redes Resilientes — Grupo 09
### Duración sugerida: 5 a 7 minutos — Formato: Grabación de pantalla con voz en off

Este documento contiene la estructura exacta, el guión paso a paso y los puntos que deben mostrarse en el video que se subirá a Canvas para cumplir el 100 % de los 9 requerimientos de la pauta.

---

## 1. Estructura General del Video

| Bloque | Tiempo Estimado | Requerimientos de Pauta Cubiertos | Qué se muestra en pantalla |
|---|---|---|---|
| **Bloque 1: Inicio y Replicabilidad** | 0:00 – 1:00 (1 min) | **Ítem 1** (Ejecución desde `main` en GitLab / Docker) | Terminal con clonación, `docker compose up -d` y `python main.py`. Carga de la web en `localhost:8000`. |
| **Bloque 2: Infraestructura y Grafo 3D** | 1:00 – 2:00 (1 min) | **Ítem 2** (Infraestructura realista, cotas y no líneas rectas) | Mapa con nodos y aristas. Demostración de perfiles SRTM, altitudes AGL y cómo se evitan cerros/obstáculos. |
| **Bloque 3: Panel de Control y Capas** | 2:00 – 3:00 (1 min) | **Ítems 3 y 4** (Parámetros, popups, checkboxes de metadata y amenazas) | Interacción con panel lateral: encendido/apagado de capas, clics en estaciones SINCA y chimeneas con popups. |
| **Bloque 4: Probabilidades y Técnicas** | 3:00 – 5:00 (2 min) | **Ítems 5 y 6** (Archivo de probabilidades y las 4 técnicas de ruteo) | Mostrar archivo `probabilidad_fallas.json`. Calcular y mostrar las 4 rutas activables independientemente. |
| **Bloque 5: Simulación Monte Carlo y Resiliencia** | 5:00 – 6:30 (1.5 min) | **Ítems 7, 8 y 9** (Simulación 0-100, métrica $R$, caso de contingencia) | Clic en "Simular Fallas (Monte Carlo)", ver aristas rojas caídas. Demostración del caso estrella (Planta Asfaltos). |

---

## 2. Guión Paso a Paso con Locución Sugerida

### Bloque 1: Ejecución y Replicabilidad (Ítem 1)
*   **En pantalla:** Visual Studio Code o terminal.
*   **Acción:** Ejecutar `docker compose up -d db` y luego `python main.py` (puede ir en cámara rápida). Abrir el navegador en la URL del visualizador web.
*   **Locución sugerida:**
    > *"Buenas tardes profesor. Para esta entrega final de la Fase 3, presentamos el sistema de ruteo resiliente de UAV para el muestreo de contaminación en la bahía de Quintero--Puchuncaví. Como se observa en la terminal, la solución es completamente reproducible a partir del archivo `main.py` y nuestro contenedor Docker con PostgreSQL, PostGIS y pgRouting, desplegando el visualizador web interactivo."*

### Bloque 2: Infraestructura Realista y Modelo 3D (Ítem 2)
*   **En pantalla:** Mapa mostrando el grafo tridimensional de la bahía.
*   **Acción:** Zoom en la península de Quintero y el cordón de Ventanas. Mostrar un popup de arista que indique elevación sobre el terreno (AGL) y distancia geodésica.
*   **Locución sugerida:**
    > *"Nuestra infraestructura modela el espacio aéreo como un grafo de 237 nodos y 633 aristas. A diferencia de un simulador plano que traza líneas rectas que atravesarían cerros o industrias, nuestras aristas respetan los perfiles altimétricos del modelo SRTM 30 m y el techo normativo de la DGAC DAN 151 a 120 metros sobre el terreno, delimitando las cotas bajo la capa de mezcla para capturar la masa de contaminantes sin colisiones."*

### Bloque 3: Parámetros del Usuario y Visualización de Capas (Ítems 3 y 4)
*   **En pantalla:** Panel de control lateral.
*   **Acción:**
    1.  Mostrar selectores de Origen (`base_scer`) y Destino (`sinca_ventanas`).
    2.  Hacer clic en los checkboxes de metadata (manzanas censales INE, antenas C2) y amenazas (viento, niebla, focos FIRMS).
    3.  Hacer clic en una estación SINCA para abrir su popup interactivo con datos de $\text{SO}_2$ y $\text{MP}$.
*   **Locución sugerida:**
    > *"La interfaz permite al usuario definir el origen y destino de la misión, así como personalizar sus preferencias operacionales mediante un panel de control con checkboxes. Si el usuario no ingresa restricciones, se aplican los valores por defecto. La información geográfica que no corresponde a polígonos, como las lecturas químicas de las estaciones SINCA o las cotas de chimeneas industriales, se despliega a través de ventanas emergentes interactivas."*

### Bloque 4: Modelado de Falla y las 4 Técnicas de Ruteo (Ítems 5 y 6)
*   **En pantalla:** Código/JSON de `probabilidad_fallas.json` brevemente, y luego el mapa con las 4 rutas.
*   **Acción:**
    1.  Mostrar que cada arista tiene su probabilidad calculada en base a las tasas $\lambda$.
    2.  Encender y apagar una por una las 4 rutas desde el panel de control:
        *   Ruta 1 (Dijkstra Distancia, roja).
        *   Ruta 2 (MILP Exacto con CPLEX/Gurobi, morada).
        *   Ruta 3 (Dijkstra multi-criterio, naranja).
        *   Ruta 4 (Metaheurística disímil con buffers, verde/azul con su área sombreada de 200 m).
*   **Locución sugerida:**
    > *"Cada amenaza detectada se modela estocásticamente como una probabilidad de falla por arista generada en nuestro archivo `probabilidad_fallas.json`. Para resolver el ruteo, implementamos y comparamos cuatro técnicas:*
    > *1. Dijkstra clásico mono-criterio sobre distancia en metros.*
    > *2. Optimización matemática exacta en Programación Lineal Entera Mixta (MILP) resuelta con CPLEX/Gurobi.*
    > *3. Dijkstra multi-criterio en pgRouting sobre el grafo filtrado por restricciones duras.*
    > *4. Nuestra metaheurística adaptada de Akgün et al. (2000), que genera candidatos y maximiza la disimilitud espacial mediante buffers de 200 metros en PostGIS.*
    > *Desde el panel de control podemos activar o desactivar cada una de estas 4 rutas de forma independiente."*

### Bloque 5: Simulación Monte Carlo, Resiliencia y Caso Estrella (Ítems 7, 8 y 9)
*   **En pantalla:** Simulación de fallas y cuadro comparativo de métricas.
*   **Acción:**
    1.  Presionar el botón **"Simular Escenario de Fallas (Monte Carlo 0–100)"**.
    2.  Ver cómo algunas aristas caen en rojo (especialmente en la zona industrial o en el istmo de Planta Asfaltos).
    3.  Destacar la leyenda que muestra para cada técnica su **tiempo de cómputo**, su **resiliencia $R$** y el **diferencial $\Delta R$**.
    4.  Mostrar cómo la ruta de Dijkstra falla por estar cortada, mientras que la metaheurística sobrevive gracias a su ruta alternativa disímil.
*   **Locución sugerida:**
    > *"Para validar la resiliencia en tiempo real, habilitamos una simulación Monte Carlo con números aleatorios entre 0 y 100 que contrastan contra el umbral de falla de cada arista. Como se observa en este caso de prueba hacia Ventanas Super-Sitio bajo contingencia en el istmo:*
    > *La ruta de Dijkstra mono-criterio fracasa completamente al quedar cortada por atravesar la zona de amenaza. La formulación MILP y Dijkstra multi-criterio se desvían pero ofrecen una sola alternativa.*
    > *En cambio, nuestra metaheurística disímil resulta ser la más resiliente, alcanzando un valor de resiliencia analítica superior y evidenciando que, al caer la ruta primaria, la aeronave conmuta a la alternativa espacialmente desacoplada, completando la misión de muestreo con éxito."*

---

## 3. Checklist de Grabación (Para tus compañeros)

- [ ] ¿El video dura entre 5 y 7 minutos?
- [ ] ¿Se ve la terminal arrancando con `docker` / `main.py`?
- [ ] ¿Se muestra el panel con checkboxes activando/desactivando metadata y amenazas?
- [ ] ¿Se abren popups interactivos en estaciones o chimeneas?
- [ ] ¿Se muestran las 4 rutas (Dijkstra distancia, MILP, Dijkstra multi-criterio, Metaheurística) prendiéndose y apagándose?
- [ ] ¿Se ejecuta la simulación con números aleatorios (0–100) y se ven aristas fallando?
- [ ] ¿La leyenda muestra explícitamente el tiempo de cómputo, el valor de resiliencia y cuál es la más resiliente?
- [ ] ¿Se demuestra claramente el caso de contingencia donde la alternativa salva la misión?

