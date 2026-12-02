# Ablación del criterio de P2 (T4) frente al par Dijkstra por distancia (T1)

Monte Carlo N = 20000, semilla 2026; eventos zonales de radio 180 / 450 / 1000 m.
Comparación **pareada**: sólo destinos donde las cuatro variantes tienen una ruta primaria volable (dentro de L_max y sin cruzar bloqueos).
Δ = variante − T1, promediado sobre esos destinos; G/E/P = destinos donde la variante gana / empata (|Δ| < IC) / pierde frente a T1 en el MC zonal.

| Escenario | Destinos | Variante | R analítica | Éxito MC indep. | Éxito MC zonal | Δ zonal vs T1 | G/E/P |
|---|---:|---|---:|---:|---:|---:|---|
| nominal | 7 | t1 | 0.9450 | 0.9449 | 0.9034 | — | — |
| nominal | 7 | t1h | 0.9450 | 0.9449 | 0.9034 | +0.0000 | 0/7/0 |
| nominal | 7 | t1h1 | 0.8864 | 0.8861 | 0.8465 | -0.0568 | 0/1/6 |
| nominal | 7 | t3k1 | 0.8974 | 0.8975 | 0.8565 | -0.0468 | 0/1/6 |
| nominal | 7 | t3k2 | 0.9471 | 0.9468 | 0.9056 | +0.0023 | 1/6/0 |
| nominal | 7 | t4_dbuf | 0.9429 | 0.9423 | 0.9017 | -0.0017 | 1/4/2 |
| nominal | 7 | t4_rpar | 0.9465 | 0.9460 | 0.9051 | +0.0018 | 1/5/1 |
| nominal | 7 | t4_rpar_dmin | 0.9429 | 0.9423 | 0.9017 | -0.0017 | 1/4/2 |
| observado | 6 | t1 | 0.9363 | 0.9364 | 0.9002 | — | — |
| observado | 6 | t1h | 0.9363 | 0.9364 | 0.9002 | +0.0000 | 0/6/0 |
| observado | 6 | t1h1 | 0.8074 | 0.8076 | 0.7774 | -0.1229 | 0/0/6 |
| observado | 6 | t3k1 | 0.8142 | 0.8138 | 0.7827 | -0.1176 | 0/0/6 |
| observado | 6 | t3k2 | 0.9370 | 0.9370 | 0.9014 | +0.0012 | 0/6/0 |
| observado | 6 | t4_dbuf | 0.9111 | 0.9115 | 0.8760 | -0.0242 | 0/2/4 |
| observado | 6 | t4_rpar | 0.9310 | 0.9310 | 0.8953 | -0.0050 | 0/5/1 |
| observado | 6 | t4_rpar_dmin | 0.9111 | 0.9115 | 0.8760 | -0.0242 | 0/2/4 |
| contingencia | 4 | t1 | 0.9966 | 0.9962 | 0.9699 | — | — |
| contingencia | 4 | t1h | 0.9966 | 0.9962 | 0.9699 | +0.0000 | 0/4/0 |
| contingencia | 4 | t1h1 | 0.9540 | 0.9545 | 0.9266 | -0.0434 | 0/0/4 |
| contingencia | 4 | t3k1 | 0.9627 | 0.9630 | 0.9350 | -0.0349 | 0/0/4 |
| contingencia | 4 | t3k2 | 0.9973 | 0.9971 | 0.9703 | +0.0004 | 0/4/0 |
| contingencia | 4 | t4_dbuf | 0.9921 | 0.9920 | 0.9650 | -0.0050 | 0/2/2 |
| contingencia | 4 | t4_rpar | 0.9921 | 0.9920 | 0.9650 | -0.0049 | 0/2/2 |
| contingencia | 4 | t4_rpar_dmin | 0.9921 | 0.9920 | 0.9650 | -0.0049 | 0/2/2 |

## Éxito de misión sobre las 8 estaciones (MC zonal)

| Escenario | t1 | t1h | t1h1 | t3k1 | t3k2 | t4_dbuf | t4_rpar | t4_rpar_dmin |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| nominal | 0.7904 | 0.7904 | 0.7407 | 0.7495 | 0.7924 | 0.7889 | 0.7920 | 0.7890 |
| observado | 0.6752 | 0.6752 | 0.5830 | 0.5870 | 0.6761 | 0.6570 | 0.6715 | 0.6570 |
| contingencia | 0.4850 | 0.6837 | 0.6494 | 0.6541 | 0.6843 | 0.6817 | 0.6817 | 0.6817 |

## Política ideal vs. ejecutable y diferencia pareada T4 − T1 (8 estaciones, IC 95 % de la diferencia)

| Escenario | Base | Modelo | Base ideal | Base ejecutable | T4 ideal | T4 ejecutable | Δ ideal [IC] | Δ ejecutable [IC] |
|---|---|---|---:|---:|---:|---:|---|---|
| nominal | t1 | independiente | 0.8268 | 0.8020 | 0.8278 | 0.8031 | +0.0010 [0.0003, 0.0017] | +0.0011 [0.0004, 0.0019] |
| nominal | t1 | zonal | 0.7904 | 0.7668 | 0.7920 | 0.7685 | +0.0015 [0.0009, 0.0022] | +0.0017 [0.0009, 0.0024] |
| nominal | t1h | independiente | 0.8268 | 0.8020 | 0.8278 | 0.8031 | +0.0010 [0.0003, 0.0017] | +0.0011 [0.0004, 0.0019] |
| nominal | t1h | zonal | 0.7904 | 0.7668 | 0.7920 | 0.7685 | +0.0015 [0.0009, 0.0022] | +0.0017 [0.0009, 0.0024] |
| nominal | t3k2 | independiente | 0.8285 | 0.8038 | 0.8278 | 0.8031 | -0.0007 [-0.0009, -0.0005] | -0.0007 [-0.0009, -0.0005] |
| nominal | t3k2 | zonal | 0.7924 | 0.7689 | 0.7920 | 0.7685 | -0.0005 [-0.0007, -0.0002] | -0.0005 [-0.0007, -0.0002] |
| observado | t1 | independiente | 0.7023 | 0.6663 | 0.6983 | 0.6615 | -0.0041 [-0.0050, -0.0032] | -0.0049 [-0.0059, -0.0039] |
| observado | t1 | zonal | 0.6752 | 0.6413 | 0.6715 | 0.6366 | -0.0037 [-0.0046, -0.0028] | -0.0046 [-0.0056, -0.0037] |
| observado | t1h | independiente | 0.7023 | 0.6663 | 0.6983 | 0.6615 | -0.0041 [-0.0050, -0.0032] | -0.0049 [-0.0059, -0.0039] |
| observado | t1h | zonal | 0.6752 | 0.6413 | 0.6715 | 0.6366 | -0.0037 [-0.0046, -0.0028] | -0.0046 [-0.0056, -0.0037] |
| observado | t3k2 | independiente | 0.7027 | 0.6660 | 0.6983 | 0.6615 | -0.0045 [-0.0050, -0.0040] | -0.0045 [-0.0050, -0.0040] |
| observado | t3k2 | zonal | 0.6761 | 0.6413 | 0.6715 | 0.6366 | -0.0046 [-0.0051, -0.0041] | -0.0046 [-0.0051, -0.0041] |
| contingencia | t1 | independiente | 0.4981 | 0.4981 | 0.7113 | 0.6982 | +0.2132 [0.2123, 0.2140] | +0.2000 [0.1990, 0.2011] |
| contingencia | t1 | zonal | 0.4850 | 0.4850 | 0.6817 | 0.6695 | +0.1967 [0.1957, 0.1978] | +0.1845 [0.1834, 0.1856] |
| contingencia | t1h | independiente | 0.7134 | 0.7003 | 0.7113 | 0.6982 | -0.0021 [-0.0027, -0.0016] | -0.0021 [-0.0027, -0.0016] |
| contingencia | t1h | zonal | 0.6837 | 0.6714 | 0.6817 | 0.6695 | -0.0020 [-0.0026, -0.0014] | -0.0020 [-0.0025, -0.0014] |
| contingencia | t3k2 | independiente | 0.7138 | 0.7007 | 0.7113 | 0.6982 | -0.0026 [-0.0029, -0.0023] | -0.0026 [-0.0029, -0.0023] |
| contingencia | t3k2 | zonal | 0.6843 | 0.6721 | 0.6817 | 0.6695 | -0.0026 [-0.0030, -0.0023] | -0.0026 [-0.0030, -0.0023] |

## Contrastes factoriales (MC zonal, 8 estaciones; b − a, IC 95 %)

| Escenario | Efecto | a | b | Δ ideal [IC] | Δ ejecutable [IC] |
|---|---|---|---|---|---|
| nominal | información de bloqueos | t1 | t1h | +0.0000 [0.0000, 0.0000] | +0.0000 [0.0000, 0.0000] |
| nominal | costo blando (k=2) | t1h | t3k2 | +0.0020 [0.0013, 0.0027] | +0.0021 [0.0013, 0.0029] |
| nominal | redundancia con distancia | t1h1 | t1h | +0.0497 [0.0487, 0.0507] | +0.0261 [0.0253, 0.0269] |
| nominal | redundancia con costo W | t3k1 | t3k2 | +0.0430 [0.0420, 0.0440] | +0.0195 [0.0188, 0.0201] |
| nominal | selección por confiabilidad | t3k2 | t4_rpar | -0.0005 [-0.0007, -0.0002] | -0.0005 [-0.0007, -0.0002] |
| observado | información de bloqueos | t1 | t1h | +0.0000 [0.0000, 0.0000] | +0.0000 [0.0000, 0.0000] |
| observado | costo blando (k=2) | t1h | t3k2 | +0.0009 [0.0001, 0.0017] | -0.0000 [-0.0009, 0.0009] |
| observado | redundancia con distancia | t1h1 | t1h | +0.0921 [0.0908, 0.0935] | +0.0583 [0.0571, 0.0594] |
| observado | redundancia con costo W | t3k1 | t3k2 | +0.0891 [0.0877, 0.0904] | +0.0543 [0.0532, 0.0554] |
| observado | selección por confiabilidad | t3k2 | t4_rpar | -0.0046 [-0.0051, -0.0041] | -0.0046 [-0.0051, -0.0041] |
| contingencia | información de bloqueos | t1 | t1h | +0.1987 [0.1977, 0.1997] | +0.1865 [0.1854, 0.1875] |
| contingencia | costo blando (k=2) | t1h | t3k2 | +0.0006 [0.0002, 0.0011] | +0.0007 [0.0002, 0.0012] |
| contingencia | redundancia con distancia | t1h1 | t1h | +0.0343 [0.0334, 0.0351] | +0.0220 [0.0213, 0.0227] |
| contingencia | redundancia con costo W | t3k1 | t3k2 | +0.0302 [0.0294, 0.0310] | +0.0180 [0.0173, 0.0186] |
| contingencia | selección por confiabilidad | t3k2 | t4_rpar | -0.0026 [-0.0030, -0.0023] | -0.0026 [-0.0030, -0.0023] |
