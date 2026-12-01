# Resultados de experimentos

Generado: 2026-12-01T16:08:55.154Z · Monte Carlo N = 20000, semilla 2026 · tiempos: mediana de 5 repeticiones.


## Escenario Nominal

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | fuera de alcance | 14.668 | 0.68546 | — | 0 [0–0.00019] | — | 5.8 | 53.7 | 2.138 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 89.987 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | fuera de alcance | 15.041 | 0.71125 | — | 0 [0–0.00019] | — | 2.2 | 52.9 | 1.229 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | fuera de alcance | 15.041 | 0.86047 | — | 0 [0–0.00019] | 0.2124 | 2.2 | 52.9 | 136.906 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | factible | 9.849 | 0.75738 | 0 | 0.7617 [0.75575–0.76755] | — | 4.3 | 65.8 | 0.754 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | factible | 10.203 | 0.76875 | 0.01137 | 0.77335 [0.7675–0.7791] | — | 1.8 | 64.3 | 89.962 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | factible | 10.203 | 0.76875 | 0.01137 | 0.77335 [0.7675–0.7791] | — | 1.8 | 64.3 | 0.372 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | factible | 10.203 | 0.76875 | 0.01137 | 0.77335 [0.7675–0.7791] | — | 1.8 | 64.3 | 24.227 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | factible | 7.911 | 0.92514 | 0 | 0.9255 [0.92178–0.92906] | — | 9.5 | 57.5 | 0.733 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 8.185 | 0.80589 | -0.11925 | 0.8065 [0.80097–0.81192] | — | 5.9 | 55.5 | 83.327 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 8.185 | 0.80589 | -0.11925 | 0.8065 [0.80097–0.81192] | — | 5.9 | 55.5 | 0.362 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 8.185 | 0.92696 | 0.00182 | 0.927 [0.92331–0.93052] | 0.248 | 5.9 | 55.5 | 41.404 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | factible | 6.824 | 0.94595 | 0 | 0.9463 [0.94309–0.94934] | — | 6.3 | 50.7 | 0.624 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 7.098 | 0.857 | -0.08895 | 0.8566 [0.85167–0.86139] | — | 2.7 | 48.7 | 76.692 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 7.098 | 0.857 | -0.08895 | 0.8566 [0.85167–0.86139] | — | 2.7 | 48.7 | 0.3 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 7.098 | 0.94598 | 0.00003 | 0.9459 [0.94268–0.94895] | 0.2291 | 2.7 | 48.7 | 51.876 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.99134 | 0 | 0.98935 [0.98783–0.99068] | — | 45.2 | 0 | 0.43 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 76.074 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 0.228 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.758 | 0.99497 | 0.00363 | 0.9946 [0.99348–0.99553] | 0.6067 | 23.3 | 0 | 64.785 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99781 | 0 | 0.9972 [0.99637–0.99784] | — | 26.8 | 0 | 0.279 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 76.589 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 0.14 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99812 | 0.00031 | 0.99745 [0.99665–0.99806] | 0.1303 | 22 | 0 | 27.708 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.9992 | 0 | 0.99885 [0.99827–0.99923] | — | 3.6 | 0 | 0.433 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.98153 | -0.01767 | 0.9818 [0.97985–0.98356] | — | 3.5 | 0 | 75.686 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.98153 | -0.01767 | 0.9818 [0.97985–0.98356] | — | 3.5 | 0 | 0.154 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.99332 | -0.00588 | 0.994 [0.99283–0.99498] | 0.2997 | 3.5 | 0 | 23.679 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.99815 | 0 | 0.99815 [0.99745–0.99866] | — | 3.6 | 0 | 0.551 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.97083 | -0.02732 | 0.96905 [0.96656–0.97136] | — | 3.5 | 0 | 80.416 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.97083 | -0.02732 | 0.96905 [0.96656–0.97136] | — | 3.5 | 0 | 0.295 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.99872 | 0.00057 | 0.99875 [0.99816–0.99915] | 0.8443 | 3.5 | 0 | 50.719 |

## Escenario Observado

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | cruza bloqueo | 14.668 | 0.44144 | 0 | 0 [0–0.00019] | — | 5.8 | 53.7 | 0.968 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 17.727 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.356 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.36 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | cruza bloqueo | 9.849 | 0.56363 | 0 | 0 [0–0.00019] | — | 4.3 | 65.8 | 0.723 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 16.78 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.424 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.362 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | factible | 7.911 | 0.8206 | 0 | 0.82185 [0.81649–0.82709] | — | 9.5 | 57.5 | 0.659 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 8.185 | 0.63043 | -0.19017 | 0.63415 [0.62745–0.6408] | — | 5.9 | 55.5 | 69.779 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 8.185 | 0.63043 | -0.19017 | 0.63415 [0.62745–0.6408] | — | 5.9 | 55.5 | 0.313 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 8.185 | 0.82063 | 0.00003 | 0.8231 [0.81775–0.82833] | 0.248 | 5.9 | 55.5 | 52.782 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | factible | 6.824 | 0.86705 | 0 | 0.86705 [0.86227–0.87169] | — | 6.3 | 50.7 | 0.748 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 7.098 | 0.69263 | -0.17442 | 0.69225 [0.68582–0.69861] | — | 2.7 | 48.7 | 69.369 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 7.098 | 0.69263 | -0.17442 | 0.69225 [0.68582–0.69861] | — | 2.7 | 48.7 | 0.297 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 7.098 | 0.8649 | -0.00215 | 0.863 [0.85816–0.8677] | 0.2291 | 2.7 | 48.7 | 65.99 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.9742 | 0 | 0.97375 [0.97144–0.97588] | — | 45.2 | 0 | 0.426 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.708 | 0.86111 | -0.11309 | 0.8598 [0.85492–0.86454] | — | 25.3 | 0 | 67.184 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.708 | 0.86111 | -0.11309 | 0.8598 [0.85492–0.86454] | — | 25.3 | 0 | 0.223 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.708 | 0.97679 | 0.00259 | 0.97565 [0.97342–0.9777] | 0.6166 | 25.3 | 0 | 60.057 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99063 | 0 | 0.99005 [0.98858–0.99133] | — | 26.8 | 0 | 0.277 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.91267 | -0.07796 | 0.9125 [0.9085–0.91634] | — | 22 | 0 | 72.174 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.91267 | -0.07796 | 0.9125 [0.9085–0.91634] | — | 22 | 0 | 0.128 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99094 | 0.00031 | 0.99 [0.98852–0.99129] | 0.1303 | 22 | 0 | 30.201 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.98937 | 0 | 0.98995 [0.98847–0.99124] | — | 3.6 | 0 | 0.433 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.91386 | -0.07551 | 0.91525 [0.91131–0.91903] | — | 3.5 | 0 | 66.699 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.91386 | -0.07551 | 0.91525 [0.91131–0.91903] | — | 3.5 | 0 | 0.176 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.95332 | -0.03605 | 0.953 [0.94998–0.95585] | 0.2887 | 3.5 | 0 | 18.668 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.97612 | 0 | 0.9757 [0.97347–0.97774] | — | 3.6 | 0 | 0.548 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.86685 | -0.10927 | 0.865 [0.86019–0.86967] | — | 3.5 | 0 | 76.662 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.86685 | -0.10927 | 0.865 [0.86019–0.86967] | — | 3.5 | 0 | 0.297 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.97596 | -0.00016 | 0.97555 [0.97332–0.9776] | 0.8443 | 3.5 | 0 | 38.437 |

## Escenario Contingencia

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | cruza bloqueo | 14.668 | 0.03618 | 0 | 0 [0–0.00019] | — | 5.8 | 53.7 | 1.088 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 81.999 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | fuera de alcance | 16.798 | 0.69203 | — | 0 [0–0.00019] | — | 3.4 | 47.4 | 0.505 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | fuera de alcance | 16.798 | 0.85086 | — | 0 [0–0.00019] | 0.3179 | 3.4 | 47.4 | 179.356 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | cruza bloqueo | 9.849 | 0.03998 | 0 | 0 [0–0.00019] | — | 4.3 | 65.8 | 0.808 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 72.793 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | fuera de alcance | 11.96 | 0.74798 | — | 0 [0–0.00019] | — | 3.5 | 54.9 | 0.35 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | fuera de alcance | 11.96 | 0.90568 | — | 0 [0–0.00019] | 0.3967 | 3.5 | 54.9 | 104.726 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | cruza bloqueo | 7.911 | 0.07676 | 0 | 0 [0–0.00019] | — | 9.5 | 57.5 | 0.684 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 9.942 | 0.78412 | 0.70736 | 0.78775 [0.78203–0.79336] | — | 7.2 | 45.7 | 77.565 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 9.942 | 0.78412 | 0.70736 | 0.78775 [0.78203–0.79336] | — | 7.2 | 45.7 | 0.309 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 9.942 | 0.78412 | 0.70736 | 0.78775 [0.78203–0.79336] | — | 7.2 | 45.7 | 21.072 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | cruza bloqueo | 6.824 | 0.08308 | 0 | 0 [0–0.00019] | — | 6.3 | 50.7 | 0.615 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 8.855 | 0.83384 | 0.75076 | 0.83575 [0.83055–0.84082] | — | 4.8 | 39.1 | 77.091 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 8.855 | 0.83384 | 0.75076 | 0.83575 [0.83055–0.84082] | — | 4.8 | 39.1 | 0.571 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 8.855 | 0.93969 | 0.85661 | 0.93895 [0.93555–0.94218] | 0.4079 | 4.8 | 39.1 | 41.896 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.99134 | 0 | 0.98935 [0.98783–0.99068] | — | 45.2 | 0 | 0.431 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 70.937 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.758 | 0.93693 | -0.05441 | 0.93785 [0.93442–0.94111] | — | 23.3 | 0 | 0.202 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.758 | 0.99497 | 0.00363 | 0.9946 [0.99348–0.99553] | 0.6067 | 23.3 | 0 | 66.956 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99781 | 0 | 0.9972 [0.99637–0.99784] | — | 26.8 | 0 | 0.529 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 75.201 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.96149 | -0.03632 | 0.96335 [0.96066–0.96587] | — | 22 | 0 | 0.126 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99812 | 0.00031 | 0.99745 [0.99665–0.99806] | 0.1303 | 22 | 0 | 37.919 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.9992 | 0 | 0.99935 [0.99889–0.99962] | — | 3.6 | 0 | 0.438 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.98153 | -0.01767 | 0.98165 [0.9797–0.98342] | — | 3.5 | 0 | 81.844 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.98153 | -0.01767 | 0.98165 [0.9797–0.98342] | — | 3.5 | 0 | 0.139 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.98301 | -0.01619 | 0.9836 [0.98174–0.98527] | 0.0536 | 3.5 | 0 | 13.277 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.99815 | 0 | 0.99805 [0.99734–0.99857] | — | 3.6 | 0 | 0.549 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.97083 | -0.02732 | 0.97045 [0.96801–0.97271] | — | 3.5 | 0 | 74.228 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.97083 | -0.02732 | 0.97045 [0.96801–0.97271] | — | 3.5 | 0 | 0.218 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.99244 | -0.00571 | 0.9921 [0.99078–0.99324] | 0.6183 | 3.5 | 0 | 27.601 |
