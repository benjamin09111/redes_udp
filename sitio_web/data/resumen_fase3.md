# resumen_fase3.json

Resumen consolidado por estación SINCA de las cuatro técnicas en el **escenario de contingencia** (incendio simulado en el istmo de Quintero). Alimenta la tabla de resultados del paper.

- **Generado por:** `experimentos/experimentos.cjs` (`npm run experimentos`), con el mismo motor del simulador (`sitio_web/motor.js`).
- **Monte Carlo:** N y semilla en `monte_carlo`. Cada arista falla si u ∈ [0, 100) < 100·P_falla(e); las aristas bloqueadas fallan siempre.

| Campo | Significado |
|---|---|
| `destinos[].codigo`, `nombre` | Estación SINCA |
| `tecnicas.<t>.estado` | `factible`, `cruza bloqueo`, `fuera de alcance` o `sin ruta` |
| `longitud_km`, `longitud_P2_km` | Largo de P₁ y de la alternativa P₂ (T1 y T4) |
| `computo_ms` | Mediana de 5 ejecuciones |
| `pct_densas`, `pct_sin_c2` | % del largo de P₁ sobre manzanas > 2500 hab/km² y fuera de cobertura C2 |
| `resiliencia_R` | R(P) de la ruta, o R(P₁, P₂) del par si hay alternativa volable |
| `supervivencia_mc_pct` | % de escenarios Monte Carlo en que la misión se completa (con conmutación a P₂ en el par) |
| `delta_R_vs_dijkstra` | ΔR = R(técnica) − R(T1); vacío si alguna de las dos misiones excede L_max |
| `D_buf` | Disimilitud de buffers de 200 m entre P₁ y P₂ (T4) |

Claves de técnica: `dijkstra_distancia` (T1), `milp_exacto` (T2), `dijkstra_multicriterio` (T3), `metaheuristica_akgun` (T4).
