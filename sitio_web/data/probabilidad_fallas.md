# probabilidad_fallas.json

Probabilidad de falla de cada arista y nodo del grafo, para cada escenario de amenazas definido en `config/parametros.json`.

- **Generado por:** `experimentos/experimentos.cjs` (usa `sitio_web/motor.js`, el mismo motor del simulador).
- **Fórmula:** P_falla(e) = 1 − exp(−λ(e) · L_km(e)), con λ(e) = λ_base + Σ_f λ_f · (fracción del tramo expuesta al factor f).
- **Nodo:** P_falla del nodo = máximo de las P_falla de sus aristas incidentes.
- **Aristas bloqueadas:** restricción dura (incendio, niebla, ráfaga, lluvia, obstáculo); en la simulación fallan con probabilidad 1.

## Estructura

| Campo | Tipo | Significado |
|---|---|---|
| `generado` | string ISO 8601 | Fecha de generación |
| `formula` | string | Fórmula de P_falla |
| `escenarios.<clave>.nombre` | string | Nombre del escenario (Nominal, Observado, Contingencia) |
| `escenarios.<clave>.z_mision_m` | number | Cota de vuelo usada (m AGL) |
| `escenarios.<clave>.aristas[]` | array | Una entrada por arista |
| `escenarios.<clave>.nodos[]` | array | Una entrada por nodo: `id`, `code`, `p_falla` |

### Entrada de `aristas[]`

| Campo | Significado |
|---|---|
| `id`, `source`, `target` | Identificador y códigos de los nodos extremos |
| `L_m` | Largo en metros (incluye el desvío por obstáculo, si existe) |
| `lambda_uv`, `lambda_vu` | Tasa de falla efectiva por km en cada sentido (el viento en contra es direccional) |
| `p_falla_uv`, `p_falla_vu` | Probabilidad de falla en cada sentido |
| `factores` | Factores activos en la arista (incendio, urbana, sin_cobertura, humedad, lluvia, viento) |
| `bloqueada`, `bloqueos` | Si la arista está bloqueada y por qué |
