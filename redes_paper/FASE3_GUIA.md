# Guía Técnica de Implementación — Fase 3 (Final)
## Ruteo Resiliente de UAV en la Bahía de Quintero–Puchuncaví

> **Objetivo:** Esta guía detalla paso a paso las acciones técnicas a implementar en el repositorio `ruteo_redes` para completar la **Fase 3** del proyecto, cumplir con el 100 % de la pauta del curso CIT3435 y alimentar las secciones experimentales del paper (`main.tex`).

---

## 1. Mapa de Cumplimiento de la Pauta (Fase 3)

| Ítem Pauta | Descripción en la Pauta | Estado Actual | Acción en Fase 3 |
|---|---|---|---|
| **7.1** | Indicar nombre de algoritmo y paper de origen | Teórico listo | Integrar Akgün et al. (2000) adaptado en el pipeline oficial. |
| **7.2** | Explicar algoritmo de ruteo elegido | Escrito en paper | Documentar la penalización iterativa y la dispersión por buffers. |
| **8** | Generar $k \geq 2$ rutas con Dijkstra sobre distancia | Parcial ($k=1$ en BD) | Generar $k=2$ rutas con `pgr_dijkstra` penalizado sobre longitud. |
| **9** | Generar $k \geq 2$ rutas con algoritmo propuesto | En prototipo Python | Ejecutar Akgün adaptado sobre costo $W(e)$ con filtro de tolerancia y buffers PostGIS. |
| **10** | Métrica que permita calcular resiliencia de $k$ rutas | Lista en script | Formalizar $R(P_1, P_2)$ analítica y simulación de fallas zonales. |
| **11.1** | Interfaz web interactiva | En desarrollo | Mostrar visualmente ambos pares de rutas (Dijkstra vs. Propuesto) y selector de restricciones. |
| **11.2** | Comparar resiliencia de $k$ rutas y reportar diferencial | Pendiente | Calcular $\Delta R = R_{\text{propuesto}} - R_{\text{base}}$ para todos los destinos clave. |
| **12** | Reporte final / Paper | En curso (`main.tex`) | Poblar Sección 9 (Resultados) y 10 (Discusión) con las salidas de Fase 3. |

---

## 2. Plan de Trabajo Técnico Paso a Paso

### Paso 1: Limpieza y Consolidación de Capas (`config/parametros.json` y BD)
1. **Separar Humedad y Niebla:**
   - La niebla debe evaluarse mediante `visibility` (metros) en `amenazas/openmeteo_niebla.geojson` (umbral $< \qty{1000}{m}$ para pérdida de VLOS).
   - La humedad relativa (`relative_humidity` en %) opera como capa de corrección higroscópica del sensor óptico, no como sustituto de niebla.
2. **Depuración de eventos:**
   - Eliminar `sismo` del modelo de amenazas activo (no tiene impacto físico directo en la masa de aire ni en el vuelo de un UAV).
   - Declarar explícitamente el foco de contingencia de la Planta de Asfaltos Quintero (`lat: -32.7801, lon: -71.4935, radio: 180 m`) como evento simulado de estrés (`"simulated": true`).
3. **Verificación de destinos en la red:**
   - Confirmar que los destinos principales de prueba estén activos:
     * Quintero Super-Sitio (destino urbano cercano, alta densidad SORA).
     * Loncura (destino costero residencial).
     * Ventanas Super-Sitio / Refinería (destino industrial intermedio).
     * La Greda (destino rural bajo la pluma de fumigación).

---

### Paso 2: Cálculo Espacial de Atributos por Arista en PostGIS
Para que la base de datos ejecute la función de costo $W(e)$ directamente en SQL (o mediante un script de carga optimizado):
1. **Crear vista o tabla enriquecida `infra_edge_cost`:**
   Cruzar cada arista de `infra_edge` con las capas territoriales:
   ```sql
   -- Longitud geodésica y atributos base
   -- Cruce con manzanas densas INE (> 2500 hab/km2)
   -- Cruce con polígonos de antenas (cobertura C2)
   -- Cruce con buffer de amenazas activas (threat_event WHERE exceeds = true)
   ```
2. **Cálculo de la tasa de riesgo $\lambda(e)$:**
   $$\lambda(e) = \lambda_{\text{base}} + \sum_{f \in \mathcal{F}(e)} \lambda_f$$
   donde:
   - $\lambda_{\text{base}} = 0{,}005$
   - $\lambda_{\text{incendio}} = 5{,}0$
   - $\lambda_{\text{urbana}} = 0{,}08$
   - $\lambda_{\text{telecom}} = 0{,}03$
   - $\lambda_{\text{viento}} = 0{,}04$
   - $\lambda_{\text{lluvia}} = 0{,}03$
3. **Cálculo del costo resiliente $W(e)$:**
   $$W(e) = L(e) + \beta \cdot \lambda(e) \cdot \frac{L(e)}{1000} - R(e)$$
   con $\beta = 1000{,}0$ por defecto y $R(e) > 0$ en aristas a sotavento.

---

### Paso 3: Línea Base de Dijkstra ($k = 2$) (Pauta 8)
1. **Ruta 1 (Primaria Dijkstra):**
   - Ejecutar `pgr_dijkstra` sobre `infra_edge` usando estrictamente `cost = length_m` y `reverse_cost = length_m`.
2. **Ruta 2 (Secundaria Dijkstra):**
   - Aplicar el método de penalización iterativa (IPM): multiplicar por un factor $p = 4{,}0$ las aristas que forman parte de la Ruta 1.
   - Ejecutar nuevamente `pgr_dijkstra` sobre el grafo con aristas penalizadas.
   - Guardar ambas rutas como GeoJSON y registrar: longitud total (km), tiempo de vuelo, longitud sobre manzanas densas y longitud sin cobertura C2.

---

### Paso 4: Algoritmo Propuesto de Rutas Disímiles de Akgün et al. ($k = 2$) (Pautas 7 y 9)
1. **Fase 1: Generación de Candidatas ($\mathcal{M}$):**
   - Ejecutar IPM sobre el costo con riesgo $W(e)$ generando $M$ rutas alternativas distintas (ej. $M = 30$ a $50$).
   - Descartar rutas que excedan el límite energético operacional:
     $$L(P) \leq \Lmax = 10{,}5\,\text{km}$$
   - Descartar rutas cuyo costo $W(P)$ supere un umbral de tolerancia $\beta_{\text{tol}}$ respecto a la mejor ruta (ej. $+30\,\%$ a $+50\,\%$).
2. **Fase 2: Selección del Par de Máxima Disimilitud:**
   - Ruta primaria $P_1^*$: la ruta de mínimo costo $W(e)$ en $\mathcal{M}$.
   - Ruta secundaria $P_2^*$: la ruta en $\mathcal{M}$ que maximiza la disimilitud espacial respecto a $P_1^*$.
   - **Métrica de Disimilitud por Buffers en PostGIS:**
     Para cada candidata, calcular su buffer geodésico de radio $r = \qty{200}{m}$ (escala de Briggs $\sigma_y$):
     $$B_i = \text{ST\_Buffer}(P_i, 200)$$
     $$\text{Solape}(P_1, P_2) = \frac{\text{Área}(B_1 \cap B_2)}{\text{Área}(B_1 \cup B_2)}$$
     $$\text{Disimilitud}(P_1, P_2) = 1 - \text{Solape}(P_1, P_2)$$
   - Seleccionar $P_2^*$ como la ruta que maximiza dicha disimilitud dentro de la tolerancia de costo.

---

### Paso 5: Cálculo de la Resiliencia y Comparación (Pautas 10 y 11.2)
1. **Confiabilidad Analítica Exacta:**
   Para cualquier par $\{P_1, P_2\}$, descomponer en aristas compartidas $E_C = P_1 \cap P_2$, exclusivas $E_1 = P_1 \setminus P_2$ y exclusivas $E_2 = P_2 \setminus P_1$:
   $$S(E) = \exp\left(-\sum_{e \in E} \lambda(e) \cdot L_{\text{km}}(e)\right)$$
   $$R(P_1, P_2) = S(E_C) \cdot \left[1 - \left(1 - S(E_1)\right)\left(1 - S(E_2)\right)\right]$$
2. **Diferencial de Resiliencia ($\Delta R$):**
   Calcular para cada destino:
   $$\Delta R = R(P_1^*, P_2^*) - R(P_1^D, P_2^D)$$
3. **Simulación de Contingencia (Estrés Zonal):**
   - Activar el evento de estrés simulado (Planta Asfaltos Quintero, radio $\qty{180}{m}$) o inhabilitar aleatoriamente 1 arista compartida de corte.
   - Evaluar si la misión se completa: una misión tiene éxito si **al menos una** de las 2 rutas del par permanece operativa y con mediciones válidas.
   - Reportar la tasa de éxito de la línea base vs. el algoritmo propuesto.

---

### Paso 6: Exportación de Resultados para el Paper y el Sitio Web
Generar el archivo consolidado `sitio_web/data/resumen_fase3.json` con la siguiente estructura:
```json
{
  "timestamp": "2026-11-XXT...",
  "parametros": {
    "beta": 1000.0,
    "buffer_m": 200.0,
    "tolerancia_pct": 30.0,
    "L_max_km": 10.5
  },
  "resultados_por_destino": {
    "quintero_supersitio": {
      "dijkstra": {
        "longitud_k1_km": 2.35,
        "longitud_k2_km": 2.48,
        "solape_buffers_pct": 82.4,
        "km_manzanas_densas": 1.06,
        "km_sin_c2": 0.0,
        "resiliencia_R": 0.742
      },
      "propuesto": {
        "longitud_k1_km": 2.61,
        "longitud_k2_km": 2.89,
        "solape_buffers_pct": 14.1,
        "km_manzanas_densas": 0.12,
        "km_sin_c2": 0.0,
        "resiliencia_R": 0.968
      },
      "diferencial_delta_R": 0.226,
      "mision_completada_bajo_estres": {
        "dijkstra": false,
        "propuesto": true
      }
    }
  }
}
```

---

## 3. Checklist de Entrega Final

- [ ] Contenedor Docker operativo con PostgreSQL 16 + PostGIS 3.4 + pgRouting.
- [ ] Script `ruteo/ruteo_resiliente.py` actualizado ejecutando la generación de candidatas + buffers PostGIS.
- [ ] Exportación de `rutas_comparativas.geojson` con capas para visor Leaflet.
- [ ] Generación de tabla comparativa de resultados para poblar la Sección 9 del paper.
- [ ] `main.tex` compilado sin advertencias ni marcas `\pendiente{}`.

