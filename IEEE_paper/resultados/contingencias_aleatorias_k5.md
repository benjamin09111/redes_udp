# Contingencias aleatorias (k = 5, 888 aristas)

400 focos uniformes sobre tierra dentro del rectángulo de los nodos (costa de OSM); 94 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.7442 | 0.7442 |
| t1h | 0.7676 | 0.7674 |
| t1h1 | 0.7068 | 0.7068 |
| t3k1 | 0.7339 | 0.7339 |
| t3k2 | 0.7975 | 0.7946 |
| t4 | 0.7913 | 0.7884 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0234 [+0.0116, +0.0352] | +0.0000 | +0.0000 | +0.1717 | 20 % | 0 % |
| bloqueos | reactiva | +0.0233 [+0.0116, +0.0350] | +0.0000 | +0.0000 | +0.1717 | 20 % | 0 % |
| redundancia_dist | ideal | +0.0607 [+0.0549, +0.0665] | +0.0326 | +0.0547 | +0.1270 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0606 [+0.0548, +0.0664] | +0.0291 | +0.0547 | +0.1270 | 100 % | 0 % |
| redundancia_W | ideal | +0.0637 [+0.0611, +0.0663] | +0.0464 | +0.0659 | +0.0678 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0607 [+0.0582, +0.0632] | +0.0458 | +0.0626 | +0.0643 | 100 % | 0 % |
| seleccion | ideal | -0.0062 [-0.0070, -0.0055] | -0.0087 | -0.0067 | +0.0000 | 0 % | 5 % |
| seleccion | reactiva | -0.0062 [-0.0070, -0.0054] | -0.0087 | -0.0067 | +0.0000 | 0 % | 5 % |
| t4_vs_t1 | ideal | +0.0471 [+0.0326, +0.0617] | +0.0068 | +0.0164 | +0.2171 | 94 % | 1 % |
| t4_vs_t1 | reactiva | +0.0442 [+0.0296, +0.0588] | +0.0047 | +0.0132 | +0.2122 | 94 % | 1 % |
| t4_vs_t1h | ideal | +0.0238 [+0.0168, +0.0307] | +0.0021 | +0.0164 | +0.0873 | 88 % | 2 % |
| t4_vs_t1h | reactiva | +0.0209 [+0.0140, +0.0279] | +0.0021 | +0.0132 | +0.0846 | 88 % | 2 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.2150 (p99) · redundancia_dist +0.0478 (p10) · redundancia_W +0.0484 (p12) · seleccion -0.0033 (p90) · t4_vs_t1 +0.2223 (p96) · t4_vs_t1h +0.0073 (p10)

Sin foco (sólo el resto del escenario): t1 0.7970/0.7970 · t1h 0.7970/0.7970 · t1h1 0.7423/0.7423 · t3k1 0.7542/0.7542 · t3k2 0.8201/0.8169 · t4 0.8134/0.8102
