# Análisis atmosférico (ejes X y Z)

Período: 2024-01-01T00:00 a 2025-12-31T23:00. Generado: 2026-12-01T15:47:53.493Z.

## A. Eje X: heterogeneidad horizontal (SINCA)

| Contaminante | Horas | CV espacial mediano [p25–p75] | Razón máx/mín mediana | Pearson entre pares (mediana, rango) | Long. correlación (km) | Episodios p99: % registrados por ≤1 estación |
|---|---:|---|---:|---|---:|---:|
| SO2 | 17535 | 0.465 [0.415–0.519] | 5.01 | 0.126 (-0.123–0.442) | 3.692 | 36.932 % |
| PM2.5 | 17483 | 0.401 [0.288–0.542] | 3 | 0.442 (0.307–0.715) | 7.341 | 17.714 % |
| PM10 | 17535 | 0.381 [0.287–0.498] | 3.143 | 0.413 (0.224–0.59) | 7.197 | 38.764 % |

### SO2 por estación (µg/m³N)

| Estación | n | Media | p95 | p99 | Máx | % validado |
|---|---:|---:|---:|---:|---:|---:|
| La Greda | 17294 | 2.934 | 4.79 | 5.71 | 16.42 | 0 |
| Los Maitenes | 17238 | 4.179 | 6.26 | 11.205 | 38.81 | 0 |
| Puchuncaví | 17306 | 4.912 | 7.567 | 12.87 | 39.52 | 0 |
| Sur | 17340 | 3.873 | 5.69 | 9.062 | 33.2 | 0 |
| Valle Alegre | 17344 | 3.272 | 5.34 | 9.8 | 27.39 | 0 |
| Centro Quintero | 17301 | 3.324 | 7.2 | 11.38 | 26.71 | 0 |
| Quintero | 17320 | 2.65 | 5.19 | 6.39 | 15.3 | 0 |
| Loncura | 16732 | 0.895 | 1.944 | 3.05 | 16.79 | 0 |
| Ventanas | 17180 | 2.84 | 4.09 | 6.39 | 22.94 | 0 |

## B. Cono a sotavento (±30°) del complejo Ventanas: SO2 observado

| Estación | Dist. (km) | Horas a sotavento | Media sotavento | Media resto | Razón | p95 sotavento | p95 resto |
|---|---:|---:|---:|---:|---:|---:|---:|
| La Greda | 0.764 | 4595 | 3.103 | 2.855 | 1.087 | 4.86 | 4.57 |
| Ventanas | 0.929 | 2728 | 2.844 | 2.832 | 1.004 | 4.14 | 4.05 |
| Los Maitenes | 3.01 | 1677 | 4.805 | 4.096 | 1.173 | 9.158 | 5.93 |
| Loncura | 5.158 | 3041 | 0.916 | 0.876 | 1.046 | 2.02 | 1.9 |
| Quintero | 5.569 | 1883 | 2.625 | 2.634 | 0.997 | 5.267 | 5.19 |
| Sur | 5.71 | 2985 | 3.95 | 3.825 | 1.033 | 6.38 | 5.47 |
| Centro Quintero | 6.294 | 2271 | 3.265 | 3.324 | 0.982 | 7.155 | 7.24 |
| Valle Alegre | 7.683 | 2025 | 3.54 | 3.233 | 1.095 | 6.014 | 5.23 |
| Puchuncaví | 7.752 | 5578 | 5.526 | 4.624 | 1.195 | 9.741 | 6.494 |

## C. Capa de mezcla (ERA5)

h_mix: p10 30 m, mediana 180 m, p90 465 m (13179 horas).

- Horas con h_mix bajo la chimenea más baja (75 m): **25.73 %**
- Horas con h_mix bajo la chimenea más alta (140 m): **41.665 %**
- Horas en que la cota de vuelo queda limitada por 0,8·h_mix (< 120 m): **44.047 %**
- Viento típico: desde 225° (20.776 % de las horas), u10 mediana 4.05 m/s, h_mix mediana 245 m, clase modal C
- Clases de Pasquill (%): A 0.258, B 26.808, C 20.548, D 9.788, E 22.111, F 20.487

## D. Eje Z: perfil vertical modelado en cada destino (promedio 17544 h)

| Destino | C(30)/C(3) | C(60)/C(3) | C(90)/C(3) | C(120)/C(3) | % horas con pluma | % horas C(altura) > 2·C(suelo) | % horas pluma sólo en altura |
|---|---:|---:|---:|---:|---:|---:|---:|
| Campiche | 1.023 | 1.133 | 1.376 | 1.56 | 37.901 | 6.125 | 4.072 |
| La Greda | 1.092 | 1.392 | 1.876 | 2.828 | 38.371 | 22.065 | 7.333 |
| Puchuncaví | 1.026 | 1.134 | 1.286 | 1.301 | 33.609 | 4.381 | 2.434 |
| Sur | 1.075 | 1.463 | 1.535 | 1.255 | 13.977 | 2.361 | 1.412 |
| Centro Quintero | 2.592 | 4.63 | 5.897 | 5.643 | 9.792 | 7.504 | 6.685 |
| Quintero | 2.916 | 5.57 | 7.357 | 7.079 | 9.029 | 7.488 | 6.725 |
| Loncura | 1.557 | 4.485 | 4.754 | 2.711 | 16.403 | 8.721 | 6.498 |
| Ventanas | 1.117 | 1.692 | 4.097 | 9.056 | 11.179 | 9.118 | 4.226 |

## E. Validación del modelo de pluma con SO2 observado a 3 m

| Estación | n | Spearman | Media obs. con impacto modelado | Media obs. sin impacto | Horas con impacto |
|---|---:|---:|---:|---:|---:|
| La Greda | 12158 | 0.17 | 3.293 | 3.028 | 3731 |
| Los Maitenes | 12156 | 0.055 | 4.331 | 4.113 | 4380 |
| Puchuncaví | 12188 | 0.273 | 5.724 | 4.681 | 3810 |
| Sur | 12165 | 0.013 | 4.096 | 3.975 | 1514 |
| Valle Alegre | 12169 | 0.125 | 3.806 | 3.345 | 1407 |
| Centro Quintero | 12157 | -0.016 | 3.711 | 3.487 | 378 |
| Quintero | 12163 | 0.02 | 3.08 | 2.792 | 279 |
| Loncura | 11868 | 0.007 | 0.994 | 0.922 | 1164 |
| Ventanas | 12027 | -0.046 | 2.923 | 2.959 | 834 |
