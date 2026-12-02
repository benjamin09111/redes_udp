# Contingencias aleatorias (k = 3, 552 aristas)

400 focos uniformes en el rectángulo de los nodos; 72 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.7044 | 0.6897 |
| t1h | 0.7123 | 0.6974 |
| t1h1 | 0.6706 | 0.6706 |
| t3k1 | 0.6771 | 0.6771 |
| t3k2 | 0.7125 | 0.6972 |
| t4 | 0.7118 | 0.6983 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0079 [+0.0001, +0.0158] | +0.0000 | +0.0000 | +0.0264 | 7 % | 0 % |
| bloqueos | reactiva | +0.0077 [-0.0001, +0.0156] | +0.0000 | +0.0000 | +0.0241 | 7 % | 0 % |
| redundancia_dist | ideal | +0.0417 [+0.0381, +0.0452] | +0.0229 | +0.0427 | +0.0450 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0268 [+0.0235, +0.0302] | +0.0204 | +0.0255 | +0.0283 | 99 % | 0 % |
| redundancia_W | ideal | +0.0355 [+0.0331, +0.0378] | +0.0207 | +0.0373 | +0.0374 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0201 [+0.0179, +0.0224] | +0.0167 | +0.0195 | +0.0201 | 99 % | 0 % |
| seleccion | ideal | -0.0007 [-0.0008, -0.0006] | -0.0015 | -0.0007 | +0.0000 | 0 % | 0 % |
| seleccion | reactiva | +0.0011 [+0.0009, +0.0013] | -0.0004 | +0.0015 | +0.0015 | 0 % | 0 % |
| t4_vs_t1 | ideal | +0.0075 [-0.0005, +0.0154] | -0.0012 | -0.0012 | +0.0312 | 7 % | 0 % |
| t4_vs_t1 | reactiva | +0.0086 [+0.0008, +0.0163] | +0.0003 | +0.0005 | +0.0293 | 7 % | 0 % |
| t4_vs_t1h | ideal | -0.0005 [-0.0011, +0.0002] | -0.0017 | -0.0012 | +0.0044 | 1 % | 1 % |
| t4_vs_t1h | reactiva | +0.0008 [+0.0003, +0.0014] | -0.0016 | +0.0005 | +0.0054 | 1 % | 0 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.0000 (p0) · redundancia_dist +0.0229 (p11) · redundancia_W +0.0207 (p1) · seleccion -0.0007 (p86) · t4_vs_t1 -0.0005 (p68) · t4_vs_t1h -0.0005 (p85)

Sin foco (sólo el resto del escenario): t1 0.7699/0.7527 · t1h 0.7699/0.7527 · t1h1 0.7272/0.7272 · t3k1 0.7322/0.7322 · t3k2 0.7694/0.7517 · t4 0.7687/0.7532
