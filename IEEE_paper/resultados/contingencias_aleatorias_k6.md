# Contingencias aleatorias (k = 6, 1064 aristas)

400 focos uniformes sobre tierra dentro del rectángulo de los nodos (costa de OSM); 101 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.7674 | 0.7634 |
| t1h | 0.7932 | 0.7885 |
| t1h1 | 0.7175 | 0.7175 |
| t3k1 | 0.7419 | 0.7419 |
| t3k2 | 0.8087 | 0.8041 |
| t4 | 0.8088 | 0.8042 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0257 [+0.0131, +0.0384] | +0.0000 | +0.0000 | +0.1891 | 21 % | 0 % |
| bloqueos | reactiva | +0.0251 [+0.0126, +0.0376] | +0.0000 | +0.0000 | +0.1884 | 21 % | 0 % |
| redundancia_dist | ideal | +0.0757 [+0.0715, +0.0799] | +0.0578 | +0.0709 | +0.1177 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0710 [+0.0669, +0.0752] | +0.0521 | +0.0662 | +0.1142 | 100 % | 0 % |
| redundancia_W | ideal | +0.0668 [+0.0648, +0.0688] | +0.0549 | +0.0676 | +0.0686 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0622 [+0.0602, +0.0642] | +0.0516 | +0.0626 | +0.0637 | 100 % | 0 % |
| seleccion | ideal | +0.0001 [-0.0009, +0.0011] | -0.0011 | +0.0011 | +0.0011 | 0 % | 4 % |
| seleccion | reactiva | +0.0001 [-0.0008, +0.0011] | -0.0004 | +0.0011 | +0.0011 | 0 % | 4 % |
| t4_vs_t1 | ideal | +0.0414 [+0.0253, +0.0574] | +0.0048 | +0.0051 | +0.2358 | 25 % | 0 % |
| t4_vs_t1 | reactiva | +0.0408 [+0.0249, +0.0567] | +0.0046 | +0.0049 | +0.2318 | 25 % | 0 % |
| t4_vs_t1h | ideal | +0.0156 [+0.0072, +0.0241] | +0.0033 | +0.0051 | +0.0451 | 16 % | 1 % |
| t4_vs_t1h | reactiva | +0.0157 [+0.0074, +0.0240] | +0.0033 | +0.0049 | +0.0423 | 16 % | 0 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.1967 (p95) · redundancia_dist +0.1910 (p100) · redundancia_W +0.0481 (p3) · seleccion -0.0001 (p7) · t4_vs_t1 +0.2266 (p93) · t4_vs_t1h +0.0299 (p89)

Sin foco (sólo el resto del escenario): t1 0.8208/0.8161 · t1h 0.8208/0.8161 · t1h1 0.7499/0.7499 · t3k1 0.7572/0.7572 · t3k2 0.8248/0.8199 · t4 0.8259/0.8210
