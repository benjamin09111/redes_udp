# Resultados de experimentos

Generado: 2026-12-01T23:15:16.832Z · Monte Carlo N = 20000, semilla 2026 · tiempos: mediana de 5 repeticiones.


## Escenario Nominal

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | fuera de alcance | 14.668 | 0.68546 | — | 0 [0–0.00019] | — | 5.8 | 53.7 | 3.871 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 185.55 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | fuera de alcance | 15.041 | 0.70767 | — | 0 [0–0.00019] | — | 2.2 | 54 | 0.976 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | fuera de alcance | 15.041 | 0.855 | — | 0 [0–0.00019] | 0.2218 | 2.2 | 54 | 338.108 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | factible | 9.849 | 0.75738 | 0 | 0.75945 [0.75348–0.76532] | — | 4.3 | 65.8 | 1.463 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | factible | 10.125 | 0.76697 | 0.00959 | 0.7697 [0.76381–0.77548] | — | 1.9 | 65.7 | 139.839 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | factible | 10.125 | 0.76697 | 0.00959 | 0.7697 [0.76381–0.77548] | — | 1.9 | 65.7 | 0.701 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | factible | 10.125 | 0.76697 | 0.00959 | 0.7697 [0.76381–0.77548] | — | 1.9 | 65.7 | 44.659 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | factible | 7.911 | 0.92514 | 0 | 0.92385 [0.92009–0.92745] | — | 9.5 | 57.5 | 1.235 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 8.017 | 0.80657 | -0.11857 | 0.80635 [0.80081–0.81177] | — | 6 | 56.7 | 137.979 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 8.017 | 0.80657 | -0.11857 | 0.80635 [0.80081–0.81177] | — | 6 | 56.7 | 0.606 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 8.017 | 0.9271 | 0.00196 | 0.9245 [0.92076–0.92808] | 0.2588 | 6 | 56.7 | 124.424 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | factible | 6.824 | 0.94595 | 0 | 0.94495 [0.9417–0.94803] | — | 6.3 | 50.7 | 1.271 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 6.93 | 0.85772 | -0.08823 | 0.8592 [0.85431–0.86395] | — | 2.7 | 49.9 | 134.722 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 6.93 | 0.85772 | -0.08823 | 0.8592 [0.85431–0.86395] | — | 2.7 | 49.9 | 0.556 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 6.93 | 0.94609 | 0.00014 | 0.94545 [0.94222–0.94851] | 0.2415 | 2.7 | 49.9 | 134.076 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.99134 | 0 | 0.98935 [0.98783–0.99068] | — | 45.2 | 0 | 0.852 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 127.696 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 0.424 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.758 | 0.99497 | 0.00363 | 0.9946 [0.99348–0.99553] | 0.6067 | 23.3 | 0 | 122.218 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99781 | 0 | 0.9972 [0.99637–0.99784] | — | 26.8 | 0 | 0.547 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 136.304 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 0.272 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99812 | 0.00031 | 0.99745 [0.99665–0.99806] | 0.1303 | 22 | 0 | 53.588 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.9992 | 0 | 0.99885 [0.99827–0.99923] | — | 3.6 | 0 | 0.828 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.98153 | -0.01767 | 0.9818 [0.97985–0.98356] | — | 3.5 | 0 | 164.084 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.98153 | -0.01767 | 0.9818 [0.97985–0.98356] | — | 3.5 | 0 | 0.267 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.99332 | -0.00588 | 0.994 [0.99283–0.99498] | 0.2997 | 3.5 | 0 | 38.697 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.99815 | 0 | 0.99785 [0.99711–0.9984] | — | 3.6 | 0 | 1.103 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.97083 | -0.02732 | 0.97045 [0.96801–0.97271] | — | 3.5 | 0 | 170.907 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.97083 | -0.02732 | 0.97045 [0.96801–0.97271] | — | 3.5 | 0 | 0.465 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.99875 | 0.0006 | 0.9984 [0.99774–0.99887] | 0.8407 | 3.5 | 0 | 89.507 |

## Escenario Observado

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | cruza bloqueo | 14.668 | 0 | 0 | 0 [0–0.00019] | — | 5.8 | 53.7 | 1.982 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 30.353 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.664 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.671 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | cruza bloqueo | 9.849 | 0 | 0 | 0 [0–0.00019] | — | 4.3 | 65.8 | 1.355 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 29.79 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.689 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.79 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | factible | 7.911 | 0.8206 | 0 | 0.81445 [0.809–0.81978] | — | 9.5 | 57.5 | 1.243 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 8.017 | 0.63414 | -0.18646 | 0.63245 [0.62574–0.63911] | — | 6 | 56.7 | 118.265 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 8.017 | 0.63414 | -0.18646 | 0.63245 [0.62574–0.63911] | — | 6 | 56.7 | 0.643 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 8.017 | 0.82206 | 0.00146 | 0.8181 [0.81269–0.82339] | 0.2588 | 6 | 56.7 | 103.96 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | factible | 6.824 | 0.86705 | 0 | 0.86395 [0.85913–0.86863] | — | 6.3 | 50.7 | 1.212 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 6.93 | 0.69671 | -0.17034 | 0.69705 [0.69064–0.70338] | — | 2.7 | 49.9 | 126.332 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 6.93 | 0.69671 | -0.17034 | 0.69705 [0.69064–0.70338] | — | 2.7 | 49.9 | 0.569 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 6.93 | 0.86613 | -0.00092 | 0.86525 [0.86045–0.86991] | 0.2415 | 2.7 | 49.9 | 148.529 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.9742 | 0 | 0.97375 [0.97144–0.97588] | — | 45.2 | 0 | 0.84 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.708 | 0.86111 | -0.11309 | 0.8598 [0.85492–0.86454] | — | 25.3 | 0 | 114.705 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.708 | 0.86111 | -0.11309 | 0.8598 [0.85492–0.86454] | — | 25.3 | 0 | 0.412 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.708 | 0.97679 | 0.00259 | 0.97565 [0.97342–0.9777] | 0.6166 | 25.3 | 0 | 112.79 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99063 | 0 | 0.99005 [0.98858–0.99133] | — | 26.8 | 0 | 0.515 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.91267 | -0.07796 | 0.9125 [0.9085–0.91634] | — | 22 | 0 | 135.549 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.91267 | -0.07796 | 0.9125 [0.9085–0.91634] | — | 22 | 0 | 0.239 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99094 | 0.00031 | 0.99 [0.98852–0.99129] | 0.1303 | 22 | 0 | 88.905 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.98937 | 0 | 0.98995 [0.98847–0.99124] | — | 3.6 | 0 | 0.851 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.91386 | -0.07551 | 0.91525 [0.91131–0.91903] | — | 3.5 | 0 | 119.386 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.91386 | -0.07551 | 0.91525 [0.91131–0.91903] | — | 3.5 | 0 | 0.316 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.95332 | -0.03605 | 0.953 [0.94998–0.95585] | 0.2887 | 3.5 | 0 | 34.428 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.97612 | 0 | 0.9733 [0.97097–0.97544] | — | 3.6 | 0 | 1.033 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.86685 | -0.10927 | 0.86785 [0.86309–0.87247] | — | 3.5 | 0 | 128.692 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.86685 | -0.10927 | 0.86785 [0.86309–0.87247] | — | 3.5 | 0 | 0.517 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.97675 | 0.00063 | 0.97735 [0.97519–0.97932] | 0.8407 | 3.5 | 0 | 64.954 |

## Escenario Contingencia

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | cruza bloqueo | 14.668 | 0 | 0 | 0 [0–0.00019] | — | 5.8 | 53.7 | 2.033 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 131.085 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | fuera de alcance | 16.929 | 0.68809 | — | 0 [0–0.00019] | — | 3.4 | 48 | 0.886 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | fuera de alcance | 16.929 | 0.84543 | — | 0 [0–0.00019] | 0.3203 | 3.4 | 48 | 236.579 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | cruza bloqueo | 9.849 | 0 | 0 | 0 [0–0.00019] | — | 4.3 | 65.8 | 1.386 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 152.397 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | fuera de alcance | 12.013 | 0.74576 | — | 0 [0–0.00019] | — | 3.5 | 55.4 | 0.667 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | fuera de alcance | 12.013 | 0.89838 | — | 0 [0–0.00019] | 0.3891 | 3.5 | 55.4 | 140.18 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | cruza bloqueo | 7.911 | 0 | 0 | 0 [0–0.00019] | — | 9.5 | 57.5 | 1.56 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 9.906 | 0.78426 | 0.78426 | 0.788 [0.78228–0.79361] | — | 7.2 | 45.9 | 129.6 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 9.906 | 0.78426 | 0.78426 | 0.788 [0.78228–0.79361] | — | 7.2 | 45.9 | 0.615 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 9.906 | 0.78426 | 0.78426 | 0.788 [0.78228–0.79361] | — | 7.2 | 45.9 | 41.435 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | cruza bloqueo | 6.824 | 0 | 0 | 0 [0–0.00019] | — | 6.3 | 50.7 | 1.156 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 8.818 | 0.83399 | 0.83399 | 0.83605 [0.83085–0.84112] | — | 4.8 | 39.2 | 129.929 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 8.818 | 0.83399 | 0.83399 | 0.83605 [0.83085–0.84112] | — | 4.8 | 39.2 | 0.553 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 8.818 | 0.9397 | 0.9397 | 0.93915 [0.93575–0.94238] | 0.4079 | 4.8 | 39.2 | 47.905 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.99134 | 0 | 0.98935 [0.98783–0.99068] | — | 45.2 | 0 | 0.796 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 125.206 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 0.375 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.758 | 0.99497 | 0.00363 | 0.9946 [0.99348–0.99553] | 0.6067 | 23.3 | 0 | 130.687 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99781 | 0 | 0.9972 [0.99637–0.99784] | — | 26.8 | 0 | 0.551 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 141.327 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 0.246 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99812 | 0.00031 | 0.99745 [0.99665–0.99806] | 0.1303 | 22 | 0 | 53.19 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.9992 | 0 | 0.99935 [0.99889–0.99962] | — | 3.6 | 0 | 0.804 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.98153 | -0.01767 | 0.98165 [0.9797–0.98342] | — | 3.5 | 0 | 136.392 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.98153 | -0.01767 | 0.98165 [0.9797–0.98342] | — | 3.5 | 0 | 0.278 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.98301 | -0.01619 | 0.9836 [0.98174–0.98527] | 0.0536 | 3.5 | 0 | 25.952 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.99815 | 0 | 0.99805 [0.99734–0.99857] | — | 3.6 | 0 | 1.034 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.97083 | -0.02732 | 0.97045 [0.96801–0.97271] | — | 3.5 | 0 | 125.719 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.97083 | -0.02732 | 0.97045 [0.96801–0.97271] | — | 3.5 | 0 | 0.468 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.99244 | -0.00571 | 0.9921 [0.99078–0.99324] | 0.6183 | 3.5 | 0 | 54.347 |
