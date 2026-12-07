# Contingencias aleatorias (k = 4, 718 aristas)

1000 focos uniformes sobre tierra dentro del rectángulo de los nodos (costa de OSM); 256 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.7216 | 0.7216 |
| t1h | 0.7369 | 0.7369 |
| t1h1 | 0.6814 | 0.6814 |
| t3k1 | 0.6998 | 0.6998 |
| t3k2 | 0.7418 | 0.7417 |
| t4 | 0.7409 | 0.7409 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0153 [+0.0096, +0.0210] | +0.0000 | +0.0000 | +0.1174 | 14 % | 0 % |
| bloqueos | reactiva | +0.0153 [+0.0096, +0.0210] | +0.0000 | +0.0000 | +0.1174 | 14 % | 0 % |
| redundancia_dist | ideal | +0.0555 [+0.0519, +0.0591] | +0.0229 | +0.0541 | +0.1131 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0555 [+0.0519, +0.0591] | +0.0229 | +0.0541 | +0.1131 | 100 % | 0 % |
| redundancia_W | ideal | +0.0419 [+0.0407, +0.0432] | +0.0184 | +0.0450 | +0.0459 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0419 [+0.0407, +0.0431] | +0.0184 | +0.0450 | +0.0459 | 100 % | 0 % |
| seleccion | ideal | -0.0008 [-0.0010, -0.0007] | -0.0017 | -0.0006 | -0.0006 | 0 % | 1 % |
| seleccion | reactiva | -0.0008 [-0.0010, -0.0007] | -0.0017 | -0.0006 | -0.0006 | 0 % | 1 % |
| t4_vs_t1 | ideal | +0.0193 [+0.0128, +0.0257] | +0.0005 | +0.0012 | +0.1212 | 16 % | 0 % |
| t4_vs_t1 | reactiva | +0.0192 [+0.0128, +0.0257] | +0.0005 | +0.0012 | +0.1212 | 16 % | 0 % |
| t4_vs_t1h | ideal | +0.0040 [+0.0022, +0.0058] | +0.0003 | +0.0012 | +0.0164 | 5 % | 1 % |
| t4_vs_t1h | reactiva | +0.0040 [+0.0022, +0.0058] | +0.0003 | +0.0012 | +0.0164 | 5 % | 1 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.1974 (p98) · redundancia_dist +0.0345 (p12) · redundancia_W +0.0296 (p13) · seleccion -0.0031 (p2) · t4_vs_t1 +0.1953 (p96) · t4_vs_t1h -0.0021 (p2)

Sin foco (sólo el resto del escenario): t1 0.7911/0.7911 · t1h 0.7911/0.7911 · t1h1 0.7369/0.7369 · t3k1 0.7479/0.7479 · t3k2 0.7929/0.7929 · t4 0.7923/0.7923
