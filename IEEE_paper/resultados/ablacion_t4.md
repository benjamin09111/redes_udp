# Ablación del criterio de P2 (T4) frente al par Dijkstra por distancia (T1)

Monte Carlo N = 20000, semilla 2026; eventos zonales de radio 180 / 450 / 1000 m.
Comparación **pareada**: sólo destinos donde las cuatro variantes tienen una ruta primaria volable (dentro de L_max y sin cruzar bloqueos).
Δ = variante − T1, promediado sobre esos destinos; G/E/P = destinos donde la variante gana / empata (|Δ| < IC) / pierde frente a T1 en el MC zonal.

| Escenario | Destinos | Variante | R analítica | Éxito MC indep. | Éxito MC zonal | Δ zonal vs T1 | G/E/P |
|---|---:|---|---:|---:|---:|---:|---|
| nominal | 7 | t1 | 0.9450 | 0.9446 | 0.9023 | — | — |
| nominal | 7 | t1h | 0.9450 | 0.9446 | 0.9023 | +0.0000 | 0/7/0 |
| nominal | 7 | t1h1 | 0.8864 | 0.8857 | 0.8446 | -0.0577 | 0/1/6 |
| nominal | 7 | t3k1 | 0.8982 | 0.8982 | 0.8562 | -0.0461 | 1/0/6 |
| nominal | 7 | t3k2 | 0.9479 | 0.9477 | 0.9058 | +0.0034 | 2/5/0 |
| nominal | 7 | t4_dbuf | 0.9402 | 0.9403 | 0.8985 | -0.0038 | 2/2/3 |
| nominal | 7 | t4_rpar | 0.9472 | 0.9472 | 0.9052 | +0.0029 | 2/4/1 |
| nominal | 7 | t4_rpar_dmin | 0.9402 | 0.9403 | 0.8985 | -0.0038 | 2/2/3 |
| observado | 6 | t1 | 0.8646 | 0.8646 | 0.8315 | — | — |
| observado | 6 | t1h | 0.8646 | 0.8646 | 0.8315 | +0.0000 | 0/6/0 |
| observado | 6 | t1h1 | 0.8074 | 0.8063 | 0.7758 | -0.0558 | 0/0/6 |
| observado | 6 | t3k1 | 0.8145 | 0.8161 | 0.7834 | -0.0482 | 0/0/6 |
| observado | 6 | t3k2 | 0.8634 | 0.8646 | 0.8320 | +0.0005 | 0/6/0 |
| observado | 6 | t4_dbuf | 0.8591 | 0.8604 | 0.8278 | -0.0037 | 0/5/1 |
| observado | 6 | t4_rpar | 0.8625 | 0.8638 | 0.8310 | -0.0005 | 0/6/0 |
| observado | 6 | t4_rpar_dmin | 0.8591 | 0.8604 | 0.8278 | -0.0037 | 0/5/1 |
| contingencia | 4 | t1 | 0.9966 | 0.9963 | 0.9708 | — | — |
| contingencia | 4 | t1h | 0.9966 | 0.9963 | 0.9708 | +0.0000 | 0/4/0 |
| contingencia | 4 | t1h1 | 0.9540 | 0.9536 | 0.9278 | -0.0430 | 0/0/4 |
| contingencia | 4 | t3k1 | 0.9627 | 0.9633 | 0.9366 | -0.0342 | 0/0/4 |
| contingencia | 4 | t3k2 | 0.9973 | 0.9971 | 0.9712 | +0.0004 | 0/4/0 |
| contingencia | 4 | t4_dbuf | 0.9921 | 0.9922 | 0.9662 | -0.0046 | 0/2/2 |
| contingencia | 4 | t4_rpar | 0.9921 | 0.9923 | 0.9662 | -0.0046 | 0/2/2 |
| contingencia | 4 | t4_rpar_dmin | 0.9921 | 0.9923 | 0.9662 | -0.0046 | 0/2/2 |

## Éxito de misión sobre las 8 estaciones (MC zonal)

| Escenario | t1 | t1h | t1h1 | t3k1 | t3k2 | t4_dbuf | t4_rpar | t4_rpar_dmin |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| nominal | 0.7895 | 0.7895 | 0.7390 | 0.7492 | 0.7925 | 0.7862 | 0.7921 | 0.7862 |
| observado | 0.6236 | 0.6236 | 0.5818 | 0.5875 | 0.6240 | 0.6209 | 0.6232 | 0.6209 |
| contingencia | 0.4854 | 0.6840 | 0.6505 | 0.6553 | 0.6847 | 0.6821 | 0.6822 | 0.6822 |

## Política ideal vs. ejecutable y diferencia pareada T4 − T1 (8 estaciones, IC 95 % de la diferencia)

| Escenario | Base | Modelo | Base ideal | Base ejecutable | T4 ideal | T4 ejecutable | Δ ideal [IC] | Δ ejecutable [IC] |
|---|---|---|---:|---:|---:|---:|---|---|
| nominal | t1 | independiente | 0.8265 | 0.8265 | 0.8288 | 0.8288 | +0.0023 [0.0018, 0.0028] | +0.0023 [0.0018, 0.0028] |
| nominal | t1 | zonal | 0.7895 | 0.7895 | 0.7921 | 0.7921 | +0.0025 [0.0020, 0.0030] | +0.0025 [0.0020, 0.0030] |
| nominal | t1h | independiente | 0.8265 | 0.8265 | 0.8288 | 0.8288 | +0.0023 [0.0018, 0.0028] | +0.0023 [0.0018, 0.0028] |
| nominal | t1h | zonal | 0.7895 | 0.7895 | 0.7921 | 0.7921 | +0.0025 [0.0020, 0.0030] | +0.0025 [0.0020, 0.0030] |
| nominal | t3k2 | independiente | 0.8292 | 0.8292 | 0.8288 | 0.8288 | -0.0004 [-0.0006, -0.0002] | -0.0004 [-0.0006, -0.0002] |
| nominal | t3k2 | zonal | 0.7925 | 0.7925 | 0.7921 | 0.7921 | -0.0005 [-0.0007, -0.0002] | -0.0005 [-0.0007, -0.0002] |
| observado | t1 | independiente | 0.6484 | 0.6484 | 0.6479 | 0.6479 | -0.0006 [-0.0016, 0.0004] | -0.0006 [-0.0016, 0.0004] |
| observado | t1 | zonal | 0.6236 | 0.6236 | 0.6232 | 0.6232 | -0.0004 [-0.0014, 0.0006] | -0.0004 [-0.0014, 0.0006] |
| observado | t1h | independiente | 0.6484 | 0.6484 | 0.6479 | 0.6479 | -0.0006 [-0.0016, 0.0004] | -0.0006 [-0.0016, 0.0004] |
| observado | t1h | zonal | 0.6236 | 0.6236 | 0.6232 | 0.6232 | -0.0004 [-0.0014, 0.0006] | -0.0004 [-0.0014, 0.0006] |
| observado | t3k2 | independiente | 0.6484 | 0.6484 | 0.6479 | 0.6479 | -0.0006 [-0.0008, -0.0003] | -0.0006 [-0.0008, -0.0003] |
| observado | t3k2 | zonal | 0.6240 | 0.6240 | 0.6232 | 0.6232 | -0.0008 [-0.0010, -0.0005] | -0.0008 [-0.0010, -0.0005] |
| contingencia | t1 | independiente | 0.4982 | 0.4982 | 0.7111 | 0.7090 | +0.2129 [0.2120, 0.2138] | +0.2108 [0.2099, 0.2118] |
| contingencia | t1 | zonal | 0.4854 | 0.4854 | 0.6822 | 0.6803 | +0.1968 [0.1957, 0.1978] | +0.1949 [0.1938, 0.1959] |
| contingencia | t1h | independiente | 0.7130 | 0.7110 | 0.7111 | 0.7090 | -0.0020 [-0.0025, -0.0014] | -0.0020 [-0.0025, -0.0014] |
| contingencia | t1h | zonal | 0.6840 | 0.6821 | 0.6822 | 0.6803 | -0.0019 [-0.0024, -0.0013] | -0.0019 [-0.0024, -0.0013] |
| contingencia | t3k2 | independiente | 0.7135 | 0.7114 | 0.7111 | 0.7090 | -0.0024 [-0.0027, -0.0021] | -0.0024 [-0.0027, -0.0021] |
| contingencia | t3k2 | zonal | 0.6847 | 0.6828 | 0.6822 | 0.6803 | -0.0025 [-0.0028, -0.0022] | -0.0025 [-0.0028, -0.0022] |

## Contrastes factoriales (MC zonal, 8 estaciones; b − a, IC 95 %)

| Escenario | Efecto | a | b | Δ ideal [IC] | Δ ejecutable [IC] |
|---|---|---|---|---|---|
| nominal | información de bloqueos | t1 | t1h | +0.0000 [0.0000, 0.0000] | +0.0000 [0.0000, 0.0000] |
| nominal | costo blando (k=2) | t1h | t3k2 | +0.0030 [0.0025, 0.0035] | +0.0030 [0.0025, 0.0035] |
| nominal | redundancia con distancia | t1h1 | t1h | +0.0505 [0.0495, 0.0516] | +0.0505 [0.0495, 0.0516] |
| nominal | redundancia con costo W | t3k1 | t3k2 | +0.0434 [0.0424, 0.0443] | +0.0434 [0.0424, 0.0443] |
| nominal | selección por confiabilidad | t3k2 | t4_rpar | -0.0005 [-0.0007, -0.0002] | -0.0005 [-0.0007, -0.0002] |
| observado | información de bloqueos | t1 | t1h | +0.0000 [0.0000, 0.0000] | +0.0000 [0.0000, 0.0000] |
| observado | costo blando (k=2) | t1h | t3k2 | +0.0003 [-0.0007, 0.0013] | +0.0003 [-0.0007, 0.0013] |
| observado | redundancia con distancia | t1h1 | t1h | +0.0418 [0.0409, 0.0428] | +0.0418 [0.0409, 0.0428] |
| observado | redundancia con costo W | t3k1 | t3k2 | +0.0365 [0.0355, 0.0374] | +0.0365 [0.0355, 0.0374] |
| observado | selección por confiabilidad | t3k2 | t4_rpar | -0.0008 [-0.0010, -0.0005] | -0.0008 [-0.0010, -0.0005] |
| contingencia | información de bloqueos | t1 | t1h | +0.1986 [0.1977, 0.1996] | +0.1967 [0.1957, 0.1977] |
| contingencia | costo blando (k=2) | t1h | t3k2 | +0.0006 [0.0002, 0.0011] | +0.0006 [0.0002, 0.0011] |
| contingencia | redundancia con distancia | t1h1 | t1h | +0.0336 [0.0327, 0.0344] | +0.0317 [0.0308, 0.0325] |
| contingencia | redundancia con costo W | t3k1 | t3k2 | +0.0293 [0.0285, 0.0301] | +0.0274 [0.0266, 0.0282] |
| contingencia | selección por confiabilidad | t3k2 | t4_rpar | -0.0025 [-0.0028, -0.0022] | -0.0025 [-0.0028, -0.0022] |
