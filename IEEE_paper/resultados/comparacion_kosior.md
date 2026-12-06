# Respaldo preparado frente al replanteo en vuelo (paper base, Kosior et al. 2024)

MC zonal con detección al llegar. Escenarios fijos: N = 20000; focos aleatorios activos: 205, N = 2000 por foco. Semilla 2026.

## Éxito medio sobre 8 estaciones

| Escenario | Ruta única (T3-k1) | Respaldo (T3k2) | T4 | T4r (selección con no retorno) | T4 ideal | T4r ideal | Replanteo en vuelo | Misiones que replanifican |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| nominal | 0.7506 | 0.7702 | 0.7698 | 0.7699 | 0.7923 | 0.7889 | 0.8186 | 12 % |
| observado | 0.5864 | 0.6417 | 0.6371 | 0.6370 | 0.6711 | 0.6641 | 0.7078 | 16 % |
| contingencia | 0.6556 | 0.6734 | 0.6710 | 0.6710 | 0.6829 | 0.6829 | 0.7096 | 9 % |
| focos aleatorios (media) | 0.7155 | 0.7346 | 0.7344 | 0.7348 | 0.7529 | 0.7492 | 0.7752 | 12 % |

## Contrastes pareados sobre focos aleatorios (b − a)

| Contraste | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |
|---|---|---:|---:|---:|---:|---:|
| replanteo_vs_unica | +0.0597 [+0.0576, +0.0618] | +0.0207 | +0.0637 | +0.0649 | 100 % | 0 % |
| respaldo_vs_unica | +0.0191 [+0.0182, +0.0200] | +0.0177 | +0.0188 | +0.0192 | 99 % | 0 % |
| respaldo_vs_replanteo | -0.0406 [-0.0424, -0.0389] | -0.0457 | -0.0449 | -0.0025 | 0 % | 92 % |
| t4_vs_replanteo | -0.0408 [-0.0425, -0.0391] | -0.0476 | -0.0449 | -0.0026 | 0 % | 92 % |
| t4r_vs_t4_reactiva | +0.0004 [+0.0002, +0.0005] | +0.0000 | +0.0001 | +0.0020 | 0 % | 0 % |
| t4r_vs_respaldo_reactiva | +0.0002 [+0.0000, +0.0003] | -0.0007 | +0.0000 | +0.0024 | 0 % | 0 % |
| t4r_vs_t4_ideal | -0.0037 [-0.0040, -0.0034] | -0.0086 | -0.0041 | +0.0000 | 0 % | 0 % |
