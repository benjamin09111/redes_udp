# Contingencias aleatorias (k = 3, 552 aristas)

400 focos uniformes sobre tierra dentro del rectángulo de los nodos (costa de OSM); 79 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.6992 | 0.6992 |
| t1h | 0.7082 | 0.7081 |
| t1h1 | 0.6641 | 0.6641 |
| t3k1 | 0.6736 | 0.6736 |
| t3k2 | 0.7100 | 0.7100 |
| t4 | 0.7088 | 0.7088 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0090 [+0.0014, +0.0166] | +0.0000 | +0.0000 | +0.0451 | 9 % | 0 % |
| bloqueos | reactiva | +0.0089 [+0.0013, +0.0165] | +0.0000 | +0.0000 | +0.0451 | 9 % | 0 % |
| redundancia_dist | ideal | +0.0441 [+0.0400, +0.0482] | +0.0231 | +0.0450 | +0.0527 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0440 [+0.0400, +0.0481] | +0.0231 | +0.0450 | +0.0527 | 100 % | 0 % |
| redundancia_W | ideal | +0.0365 [+0.0342, +0.0388] | +0.0206 | +0.0392 | +0.0393 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0365 [+0.0342, +0.0387] | +0.0206 | +0.0392 | +0.0393 | 100 % | 0 % |
| seleccion | ideal | -0.0012 [-0.0013, -0.0011] | -0.0015 | -0.0014 | +0.0000 | 0 % | 0 % |
| seleccion | reactiva | -0.0012 [-0.0013, -0.0011] | -0.0015 | -0.0014 | +0.0000 | 0 % | 0 % |
| t4_vs_t1 | ideal | +0.0096 [+0.0019, +0.0174] | -0.0013 | -0.0001 | +0.0613 | 10 % | 0 % |
| t4_vs_t1 | reactiva | +0.0096 [+0.0019, +0.0174] | -0.0013 | -0.0001 | +0.0613 | 10 % | 0 % |
| t4_vs_t1h | ideal | +0.0007 [+0.0001, +0.0012] | -0.0013 | -0.0001 | +0.0055 | 1 % | 0 % |
| t4_vs_t1h | reactiva | +0.0007 [+0.0001, +0.0013] | -0.0013 | -0.0001 | +0.0055 | 1 % | 0 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.0000 (p0) · redundancia_dist +0.0231 (p1) · redundancia_W +0.0206 (p11) · seleccion -0.0014 (p13) · t4_vs_t1 -0.0012 (p11) · t4_vs_t1h -0.0012 (p13)

Sin foco (sólo el resto del escenario): t1 0.7738/0.7738 · t1h 0.7738/0.7738 · t1h1 0.7288/0.7288 · t3k1 0.7359/0.7359 · t3k2 0.7751/0.7751 · t4 0.7737/0.7737
