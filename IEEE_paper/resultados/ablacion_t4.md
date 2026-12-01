# Ablación del criterio de P2 (T4) frente al par Dijkstra por distancia (T1)

Monte Carlo N = 20000, semilla 2026; eventos zonales de radio 180 / 450 / 1000 m.
Comparación **pareada**: sólo destinos donde las cuatro variantes tienen una ruta primaria volable (dentro de L_max y sin cruzar bloqueos).
Δ = variante − T1, promediado sobre esos destinos; G/E/P = destinos donde la variante gana / empata (|Δ| < IC) / pierde frente a T1 en el MC zonal.

| Escenario | Destinos | Variante | R analítica | Éxito MC indep. | Éxito MC zonal | Δ zonal vs T1 | G/E/P |
|---|---:|---|---:|---:|---:|---:|---|
| nominal | 7 | t1 | 0.9450 | 0.9457 | 0.9039 | — | — |
| nominal | 7 | t4_dbuf | 0.9424 | 0.9428 | 0.9010 | -0.0029 | 0/5/2 |
| nominal | 7 | t4_rpar | 0.9467 | 0.9473 | 0.9050 | +0.0012 | 0/6/1 |
| nominal | 7 | t4_rpar_dmin | 0.9424 | 0.9428 | 0.9010 | -0.0029 | 0/5/2 |
| observado | 6 | t1 | 0.9363 | 0.9367 | 0.9008 | — | — |
| observado | 6 | t4_dbuf | 0.9167 | 0.9171 | 0.8815 | -0.0193 | 0/3/3 |
| observado | 6 | t4_rpar | 0.9304 | 0.9305 | 0.8947 | -0.0062 | 0/5/1 |
| observado | 6 | t4_rpar_dmin | 0.9167 | 0.9171 | 0.8815 | -0.0193 | 0/3/3 |
| contingencia | 4 | t1 | 0.9966 | 0.9962 | 0.9697 | — | — |
| contingencia | 4 | t4_dbuf | 0.9921 | 0.9919 | 0.9653 | -0.0044 | 0/2/2 |
| contingencia | 4 | t4_rpar | 0.9921 | 0.9920 | 0.9653 | -0.0044 | 0/2/2 |
| contingencia | 4 | t4_rpar_dmin | 0.9921 | 0.9920 | 0.9653 | -0.0044 | 0/2/2 |

## Éxito de misión sobre las 8 estaciones (MC zonal)

| Escenario | t1 | t4_dbuf | t4_rpar | t4_rpar_dmin |
|---|---:|---:|---:|---:|
| nominal | 0.7909 | 0.7883 | 0.7919 | 0.7883 |
| observado | 0.6756 | 0.6611 | 0.6710 | 0.6611 |
| contingencia | 0.4848 | 0.6815 | 0.6815 | 0.6815 |
