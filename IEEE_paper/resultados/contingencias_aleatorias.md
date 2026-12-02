# Contingencias aleatorias (k = 4, 718 aristas)

1000 focos uniformes en el rectángulo de los nodos; 205 bloquean al menos una arista (población analizada). MC zonal N = 2000 por foco, semilla 2026. Umbral práctico ±0.01.

## Éxito medio sobre 8 estaciones (focos activos)

| Variante | Ideal | Reactiva |
|---|---:|---:|
| t1 | 0.7308 | 0.7104 |
| t1h | 0.7442 | 0.7224 |
| t1h1 | 0.6924 | 0.6924 |
| t3k1 | 0.7077 | 0.7077 |
| t3k2 | 0.7485 | 0.7271 |
| t4 | 0.7478 | 0.7263 |

## Contrastes pareados por foco (b − a)

| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---|---:|---:|---:|---:|---:|
| bloqueos | ideal | +0.0135 [+0.0075, +0.0194] | +0.0000 | +0.0000 | +0.1149 | 12 % | 0 % |
| bloqueos | reactiva | +0.0120 [+0.0063, +0.0178] | +0.0000 | +0.0000 | +0.1129 | 11 % | 0 % |
| redundancia_dist | ideal | +0.0518 [+0.0480, +0.0556] | +0.0209 | +0.0496 | +0.1019 | 100 % | 0 % |
| redundancia_dist | reactiva | +0.0300 [+0.0266, +0.0333] | +0.0209 | +0.0260 | +0.0273 | 100 % | 0 % |
| redundancia_W | ideal | +0.0408 [+0.0395, +0.0421] | +0.0175 | +0.0433 | +0.0447 | 100 % | 0 % |
| redundancia_W | reactiva | +0.0194 [+0.0185, +0.0202] | +0.0173 | +0.0191 | +0.0202 | 99 % | 0 % |
| seleccion | ideal | -0.0007 [-0.0010, -0.0005] | -0.0021 | -0.0007 | -0.0002 | 0 % | 1 % |
| seleccion | reactiva | -0.0008 [-0.0009, -0.0008] | -0.0022 | -0.0008 | -0.0003 | 0 % | 0 % |
| t4_vs_t1 | ideal | +0.0171 [+0.0103, +0.0238] | -0.0001 | +0.0001 | +0.1209 | 15 % | 0 % |
| t4_vs_t1 | reactiva | +0.0159 [+0.0092, +0.0225] | -0.0006 | -0.0004 | +0.1199 | 13 % | 0 % |
| t4_vs_t1h | ideal | +0.0036 [+0.0008, +0.0064] | -0.0004 | +0.0001 | +0.0096 | 5 % | 0 % |
| t4_vs_t1h | reactiva | +0.0039 [+0.0008, +0.0069] | -0.0009 | -0.0004 | +0.0186 | 6 % | 0 % |

Foco fijo del caso de demostración (ideal; percentil en la distribución): bloqueos +0.1990 (p99) · redundancia_dist +0.0358 (p13) · redundancia_W +0.0312 (p13) · seleccion -0.0028 (p4) · t4_vs_t1 +0.1972 (p97) · t4_vs_t1h -0.0018 (p2)

Sin foco (sólo el resto del escenario): t1 0.7906/0.7669 · t1h 0.7906/0.7669 · t1h1 0.7409/0.7409 · t3k1 0.7481/0.7481 · t3k2 0.7914/0.7673 · t4 0.7906/0.7665
