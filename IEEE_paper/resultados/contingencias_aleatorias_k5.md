# Contingencias aleatorias (k = 5, 888 aristas)

400 focos uniformes en el rectángulo de los nodos; 82 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.7539 | 0.7269 |
| t1h | 0.7742 | 0.7437 |
| t1h1 | 0.7131 | 0.7131 |
| t3k1 | 0.7320 | 0.7320 |
| t3k2 | 0.7795 | 0.7507 |
| t4 | 0.7803 | 0.7506 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0203 [+0.0082, +0.0325] | +0.0000 | +0.0000 | +0.1727 | 17 % | 0 % |
| bloqueos | reactiva | +0.0168 [+0.0059, +0.0278] | +0.0000 | +0.0000 | +0.1383 | 15 % | 0 % |
| redundancia_dist | ideal | +0.0611 [+0.0549, +0.0673] | +0.0279 | +0.0559 | +0.1237 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0306 [+0.0257, +0.0355] | +0.0214 | +0.0258 | +0.0921 | 100 % | 0 % |
| redundancia_W | ideal | +0.0475 [+0.0454, +0.0495] | +0.0387 | +0.0473 | +0.0501 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0186 [+0.0166, +0.0207] | +0.0162 | +0.0177 | +0.0186 | 99 % | 0 % |
| seleccion | ideal | +0.0008 [-0.0005, +0.0020] | -0.0007 | +0.0000 | +0.0153 | 10 % | 4 % |
| seleccion | reactiva | -0.0001 [-0.0007, +0.0005] | -0.0007 | +0.0000 | +0.0001 | 1 % | 1 % |
| t4_vs_t1 | ideal | +0.0264 [+0.0125, +0.0403] | +0.0003 | +0.0003 | +0.1908 | 29 % | 0 % |
| t4_vs_t1 | reactiva | +0.0237 [+0.0105, +0.0369] | +0.0006 | +0.0009 | +0.1892 | 17 % | 0 % |
| t4_vs_t1h | ideal | +0.0061 [+0.0013, +0.0109] | -0.0059 | +0.0003 | +0.0298 | 21 % | 4 % |
| t4_vs_t1h | reactiva | +0.0068 [-0.0005, +0.0142] | -0.0002 | +0.0009 | +0.0193 | 7 % | 1 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.2148 (p99) · redundancia_dist +0.0476 (p10) · redundancia_W +0.0479 (p89) · seleccion +0.0000 (p7) · t4_vs_t1 +0.2233 (p96) · t4_vs_t1h +0.0084 (p79)

Sin foco (sólo el resto del escenario): t1 0.8046/0.7744 · t1h 0.8046/0.7744 · t1h1 0.7486/0.7486 · t3k1 0.7576/0.7576 · t3k2 0.8049/0.7752 · t4 0.8049/0.7752
