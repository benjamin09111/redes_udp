# Contingencias aleatorias (k = 6, 1064 aristas)

400 focos uniformes en el rectángulo de los nodos; 88 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.7685 | 0.7256 |
| t1h | 0.7917 | 0.7446 |
| t1h1 | 0.7172 | 0.7172 |
| t3k1 | 0.7394 | 0.7394 |
| t3k2 | 0.8024 | 0.7577 |
| t4 | 0.8028 | 0.7586 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0231 [+0.0098, +0.0364] | +0.0000 | +0.0000 | +0.1698 | 18 % | 0 % |
| bloqueos | reactiva | +0.0190 [+0.0074, +0.0307] | +0.0000 | +0.0000 | +0.1384 | 15 % | 0 % |
| redundancia_dist | ideal | +0.0744 [+0.0685, +0.0804] | +0.0570 | +0.0686 | +0.1226 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0273 [+0.0212, +0.0335] | +0.0194 | +0.0212 | +0.0579 | 100 % | 0 % |
| redundancia_W | ideal | +0.0630 [+0.0606, +0.0655] | +0.0457 | +0.0634 | +0.0667 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0184 [+0.0159, +0.0209] | +0.0155 | +0.0168 | +0.0178 | 99 % | 0 % |
| seleccion | ideal | +0.0003 [-0.0010, +0.0016] | -0.0003 | +0.0016 | +0.0016 | 1 % | 3 % |
| seleccion | reactiva | +0.0008 [+0.0000, +0.0017] | +0.0002 | +0.0016 | +0.0016 | 0 % | 2 % |
| t4_vs_t1 | ideal | +0.0342 [+0.0182, +0.0502] | +0.0021 | +0.0032 | +0.2243 | 22 % | 0 % |
| t4_vs_t1 | reactiva | +0.0330 [+0.0187, +0.0474] | +0.0029 | +0.0040 | +0.1891 | 22 % | 0 % |
| t4_vs_t1h | ideal | +0.0111 [+0.0038, +0.0184] | +0.0018 | +0.0032 | +0.0444 | 15 % | 1 % |
| t4_vs_t1h | reactiva | +0.0140 [+0.0067, +0.0213] | +0.0026 | +0.0040 | +0.0847 | 15 % | 0 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.1957 (p95) · redundancia_dist +0.1889 (p99) · redundancia_W +0.0479 (p7) · seleccion +0.0004 (p13) · t4_vs_t1 +0.2282 (p95) · t4_vs_t1h +0.0324 (p92)

Sin foco (sólo el resto del escenario): t1 0.8185/0.7711 · t1h 0.8185/0.7711 · t1h1 0.7499/0.7499 · t3k1 0.7566/0.7566 · t3k2 0.8201/0.7734 · t4 0.8217/0.7751
