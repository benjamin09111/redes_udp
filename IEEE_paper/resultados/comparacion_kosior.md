# Respaldo preparado frente al replanteo en vuelo (paper base, Kosior et al. 2024)

MC zonal con detección al llegar. Escenarios fijos: N = 20000; focos aleatorios activos: 256, N = 2000 por foco. Semilla 2026.

## Éxito medio sobre 8 estaciones

| Escenario | Ruta única (T3-k1) | Respaldo (T3k2) | T4 | T4r (selección con no retorno) | T4 ideal | T4r ideal | Replanteo en vuelo | Misiones que replanifican |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| nominal | 0.7525 | 0.7945 | 0.7942 | 0.7942 | 0.7942 | 0.7942 | 0.8265 | 12 % |
| observado | 0.5884 | 0.6236 | 0.6230 | 0.6230 | 0.6230 | 0.6230 | 0.6315 | 9 % |
| contingencia | 0.6566 | 0.6841 | 0.6818 | 0.6818 | 0.6837 | 0.6837 | 0.7121 | 9 % |
| focos aleatorios (media) | 0.7073 | 0.7461 | 0.7458 | 0.7458 | 0.7459 | 0.7459 | 0.7734 | 12 % |

## Contrastes pareados sobre focos aleatorios (b − a)

| Contraste | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---:|---:|---:|---:|---:|
| replanteo_vs_unica | +0.0661 [+0.0638, +0.0683] | +0.0213 | +0.0716 | +0.0733 | 100 % | 0 % |
| respaldo_vs_unica | +0.0388 [+0.0376, +0.0399] | +0.0181 | +0.0413 | +0.0425 | 100 % | 0 % |
| respaldo_vs_replanteo | -0.0273 [-0.0286, -0.0260] | -0.0314 | -0.0304 | -0.0032 | 0 % | 88 % |
| t4_vs_replanteo | -0.0275 [-0.0288, -0.0262] | -0.0326 | -0.0304 | -0.0032 | 0 % | 88 % |
| t4r_vs_t4_reactiva | +0.0000 [-0.0000, +0.0000] | +0.0000 | +0.0000 | +0.0000 | 0 % | 0 % |
| t4r_vs_respaldo_reactiva | -0.0003 [-0.0004, -0.0001] | -0.0011 | -0.0001 | +0.0001 | 0 % | 0 % |
| t4r_vs_t4_ideal | -0.0000 [-0.0000, +0.0000] | +0.0000 | +0.0000 | +0.0000 | 0 % | 0 % |
