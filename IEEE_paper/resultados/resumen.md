# Resultados de experimentos

Generado: 2026-12-06T23:59:36.399Z · Monte Carlo N = 20000, semilla 2026 · tiempos: mediana de 5 repeticiones.


## Escenario Nominal

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | fuera de alcance | 14.668 | 0.68546 | — | 0 [0–0.00019] | — | 5.8 | 53.7 | 2.374 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 117.999 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | fuera de alcance | 14.755 | 0.71397 | — | 0 [0–0.00019] | — | 2.3 | 53.4 | 1.18 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | fuera de alcance | 14.755 | 0.86193 | — | 0 [0–0.00019] | 0.2421 | 2.3 | 53.4 | 154.295 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | factible | 9.849 | 0.75738 | 0 | 0.7575 [0.75151–0.76339] | — | 4.3 | 65.8 | 1.609 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | factible | 9.917 | 0.77169 | 0.01431 | 0.7726 [0.76674–0.77836] | — | 1.9 | 65.4 | 105.022 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | factible | 9.917 | 0.77169 | 0.01431 | 0.7726 [0.76674–0.77836] | — | 1.9 | 65.4 | 0.407 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | factible | 9.917 | 0.77169 | 0.01431 | 0.7726 [0.76674–0.77836] | — | 1.9 | 65.4 | 24.514 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | factible | 7.911 | 0.92514 | 0 | 0.92335 [0.91958–0.92696] | — | 9.5 | 57.5 | 0.678 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 7.979 | 0.80673 | -0.11841 | 0.8031 [0.79753–0.80855] | — | 6 | 57 | 76.046 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 7.979 | 0.80673 | -0.11841 | 0.8031 [0.79753–0.80855] | — | 6 | 57 | 0.319 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 7.979 | 0.92732 | 0.00218 | 0.92455 [0.92081–0.92813] | 0.2721 | 6 | 57 | 40.969 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | factible | 6.824 | 0.94595 | 0 | 0.94815 [0.94499–0.95114] | — | 6.3 | 50.7 | 0.72 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 6.892 | 0.85788 | -0.08807 | 0.8599 [0.85502–0.86464] | — | 2.7 | 50.2 | 91.072 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 6.892 | 0.85788 | -0.08807 | 0.8599 [0.85502–0.86464] | — | 2.7 | 50.2 | 0.391 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 6.892 | 0.9463 | 0.00035 | 0.9477 [0.94453–0.9507] | 0.257 | 2.7 | 50.2 | 60.631 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.99134 | 0 | 0.992 [0.99067–0.99314] | — | 45.2 | 0 | 0.657 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.758 | 0.93693 | -0.05441 | 0.936 [0.93252–0.93931] | — | 23.3 | 0 | 72.39 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.758 | 0.93693 | -0.05441 | 0.936 [0.93252–0.93931] | — | 23.3 | 0 | 0.236 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.758 | 0.99497 | 0.00363 | 0.9951 [0.99403–0.99598] | 0.6067 | 23.3 | 0 | 69.504 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99781 | 0 | 0.9977 [0.99693–0.99828] | — | 26.8 | 0 | 0.308 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.96149 | -0.03632 | 0.9617 [0.95895–0.96427] | — | 22 | 0 | 78.862 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.96149 | -0.03632 | 0.9617 [0.95895–0.96427] | — | 22 | 0 | 0.13 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99812 | 0.00031 | 0.9978 [0.99705–0.99836] | 0.1303 | 22 | 0 | 28.469 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.9992 | 0 | 0.99865 [0.99804–0.99907] | — | 3.6 | 0 | 0.523 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.98153 | -0.01767 | 0.9826 [0.98069–0.98432] | — | 3.5 | 0 | 79.709 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.98153 | -0.01767 | 0.9826 [0.98069–0.98432] | — | 3.5 | 0 | 0.166 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.99332 | -0.00588 | 0.9939 [0.99272–0.99489] | 0.2997 | 3.5 | 0 | 24.75 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.99815 | 0 | 0.9984 [0.99774–0.99887] | — | 3.6 | 0 | 0.64 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.97083 | -0.02732 | 0.97245 [0.97009–0.97463] | — | 3.5 | 0 | 93.358 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.97083 | -0.02732 | 0.97245 [0.97009–0.97463] | — | 3.5 | 0 | 0.251 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.99875 | 0.0006 | 0.99925 [0.99876–0.99955] | 0.8404 | 3.5 | 0 | 54.982 |

## Escenario Observado

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | cruza bloqueo | 14.668 | 0 | 0 | 0 [0–0.00019] | — | 5.8 | 53.7 | 1.095 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 16.724 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.389 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.399 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | cruza bloqueo | 9.849 | 0 | 0 | 0 [0–0.00019] | — | 4.3 | 65.8 | 0.749 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 16.911 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.404 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | sin ruta | — | — | — | 0 [0–0] | — | — | — | 0.358 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | factible | 7.911 | 0.72716 | 0 | 0.7256 [0.71937–0.73174] | — | 9.5 | 57.5 | 0.708 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 7.979 | 0.63499 | -0.09217 | 0.63225 [0.62554–0.63891] | — | 6 | 57 | 75.43 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 7.979 | 0.63499 | -0.09217 | 0.63225 [0.62554–0.63891] | — | 6 | 57 | 0.314 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 7.979 | 0.72805 | 0.00089 | 0.7271 [0.72088–0.73323] | 0.2721 | 6 | 57 | 40.339 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | factible | 6.824 | 0.76889 | 0 | 0.7735 [0.76765–0.77925] | — | 6.3 | 50.7 | 0.628 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 6.892 | 0.69764 | -0.07125 | 0.70435 [0.69799–0.71063] | — | 2.7 | 50.2 | 73.434 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 6.892 | 0.69764 | -0.07125 | 0.70435 [0.69799–0.71063] | — | 2.7 | 50.2 | 0.341 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 6.892 | 0.76818 | -0.00071 | 0.77555 [0.76972–0.78128] | 0.257 | 2.7 | 50.2 | 66.278 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.9227 | 0 | 0.92355 [0.91979–0.92715] | — | 45.2 | 0 | 0.447 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.708 | 0.86111 | -0.06159 | 0.8615 [0.85664–0.86622] | — | 25.3 | 0 | 75.593 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.708 | 0.86111 | -0.06159 | 0.8615 [0.85664–0.86622] | — | 25.3 | 0 | 0.233 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.708 | 0.91608 | -0.00662 | 0.917 [0.9131–0.92074] | 0.6166 | 25.3 | 0 | 62.043 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.94818 | 0 | 0.94665 [0.94345–0.94968] | — | 26.8 | 0 | 0.289 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.91267 | -0.03551 | 0.91175 [0.90774–0.9156] | — | 22 | 0 | 77.299 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.91267 | -0.03551 | 0.91175 [0.90774–0.9156] | — | 22 | 0 | 0.121 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.94719 | -0.00099 | 0.9452 [0.94196–0.94827] | 0.1303 | 22 | 0 | 30.055 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.93008 | 0 | 0.9334 [0.92986–0.93677] | — | 3.6 | 0 | 0.489 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.91386 | -0.01622 | 0.915 [0.91105–0.91879] | — | 3.5 | 0 | 66.818 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.91386 | -0.01622 | 0.915 [0.91105–0.91879] | — | 3.5 | 0 | 0.178 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.92469 | -0.00539 | 0.92675 [0.92306–0.93028] | 0.2887 | 3.5 | 0 | 20.407 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.89082 | 0 | 0.8925 [0.88813–0.89672] | — | 3.6 | 0 | 0.568 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.86685 | -0.02397 | 0.87065 [0.86593–0.87523] | — | 3.5 | 0 | 77.725 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.86685 | -0.02397 | 0.87065 [0.86593–0.87523] | — | 3.5 | 0 | 0.323 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.89094 | 0.00012 | 0.894 [0.88966–0.89819] | 0.8404 | 3.5 | 0 | 39.077 |

## Escenario Contingencia

| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | T1 Dijkstra distancia (k=2) | cruza bloqueo | 14.668 | 0 | 0 | 0 [0–0.00019] | — | 5.8 | 53.7 | 1.526 |
| Estación SINCA Puchuncaví | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 83.527 |
| Estación SINCA Puchuncaví | T3 Dijkstra multicriterio | fuera de alcance | 16.669 | 0.69414 | — | 0 [0–0.00019] | — | 3.4 | 47.3 | 0.461 |
| Estación SINCA Puchuncaví | T4 Rutas disímiles (Akgün) | fuera de alcance | 16.669 | 0.85221 | — | 0 [0–0.00019] | 0.3359 | 3.4 | 47.3 | 137.654 |
| Estación SINCA Campiche | T1 Dijkstra distancia (k=2) | cruza bloqueo | 9.849 | 0 | 0 | 0 [0–0.00019] | — | 4.3 | 65.8 | 0.792 |
| Estación SINCA Campiche | T2 MILP (HiGHS) | Infeasible | — | — | — | 0 [0–0] | — | — | — | 74.21 |
| Estación SINCA Campiche | T3 Dijkstra multicriterio | fuera de alcance | 11.831 | 0.75025 | — | 0 [0–0.00019] | — | 3.6 | 54.8 | 0.353 |
| Estación SINCA Campiche | T4 Rutas disímiles (Akgün) | fuera de alcance | 11.831 | 0.90702 | — | 0 [0–0.00019] | 0.42 | 3.6 | 54.8 | 58.602 |
| Estación SINCA Ventanas | T1 Dijkstra distancia (k=2) | cruza bloqueo | 7.911 | 0 | 0 | 0 [0–0.00019] | — | 9.5 | 57.5 | 0.661 |
| Estación SINCA Ventanas | T2 MILP (HiGHS) | factible | 9.893 | 0.78431 | 0.78431 | 0.78835 [0.78263–0.79396] | — | 7.2 | 46 | 75.205 |
| Estación SINCA Ventanas | T3 Dijkstra multicriterio | factible | 9.893 | 0.78431 | 0.78431 | 0.78835 [0.78263–0.79396] | — | 7.2 | 46 | 0.315 |
| Estación SINCA Ventanas | T4 Rutas disímiles (Akgün) | factible | 9.893 | 0.78431 | 0.78431 | 0.78835 [0.78263–0.79396] | — | 7.2 | 46 | 20.689 |
| Estación SINCA La Greda | T1 Dijkstra distancia (k=2) | cruza bloqueo | 6.824 | 0 | 0 | 0 [0–0.00019] | — | 6.3 | 50.7 | 0.623 |
| Estación SINCA La Greda | T2 MILP (HiGHS) | factible | 8.806 | 0.83404 | 0.83404 | 0.83435 [0.82913–0.83944] | — | 4.8 | 39.3 | 77.577 |
| Estación SINCA La Greda | T3 Dijkstra multicriterio | factible | 8.806 | 0.83404 | 0.83404 | 0.83435 [0.82913–0.83944] | — | 4.8 | 39.3 | 0.319 |
| Estación SINCA La Greda | T4 Rutas disímiles (Akgün) | factible | 8.806 | 0.9399 | 0.9399 | 0.93975 [0.93637–0.94296] | 0.4161 | 4.8 | 39.3 | 35.421 |
| Estación SINCA Quintero | T1 Dijkstra distancia (k=2) | factible | 2.352 | 0.99134 | 0 | 0.992 [0.99067–0.99314] | — | 45.2 | 0 | 0.463 |
| Estación SINCA Quintero | T2 MILP (HiGHS) | factible | 2.758 | 0.93693 | -0.05441 | 0.936 [0.93252–0.93931] | — | 23.3 | 0 | 75.127 |
| Estación SINCA Quintero | T3 Dijkstra multicriterio | factible | 2.758 | 0.93693 | -0.05441 | 0.936 [0.93252–0.93931] | — | 23.3 | 0 | 0.212 |
| Estación SINCA Quintero | T4 Rutas disímiles (Akgün) | factible | 2.758 | 0.99497 | 0.00363 | 0.9951 [0.99403–0.99598] | 0.6067 | 23.3 | 0 | 67.047 |
| Estación SINCA Centro Quintero | T1 Dijkstra distancia (k=2) | factible | 1.692 | 0.99781 | 0 | 0.9977 [0.99693–0.99828] | — | 26.8 | 0 | 0.28 |
| Estación SINCA Centro Quintero | T2 MILP (HiGHS) | factible | 1.737 | 0.96149 | -0.03632 | 0.9617 [0.95895–0.96427] | — | 22 | 0 | 77.186 |
| Estación SINCA Centro Quintero | T3 Dijkstra multicriterio | factible | 1.737 | 0.96149 | -0.03632 | 0.9617 [0.95895–0.96427] | — | 22 | 0 | 0.136 |
| Estación SINCA Centro Quintero | T4 Rutas disímiles (Akgün) | factible | 1.737 | 0.99812 | 0.00031 | 0.9978 [0.99705–0.99836] | 0.1303 | 22 | 0 | 27.322 |
| Estación SINCA Loncura | T1 Dijkstra distancia (k=2) | factible | 2.38 | 0.9992 | 0 | 0.9993 [0.99883–0.99958] | — | 3.6 | 0 | 0.434 |
| Estación SINCA Loncura | T2 MILP (HiGHS) | factible | 2.381 | 0.98153 | -0.01767 | 0.98035 [0.97833–0.98218] | — | 3.5 | 0 | 78.103 |
| Estación SINCA Loncura | T3 Dijkstra multicriterio | factible | 2.381 | 0.98153 | -0.01767 | 0.98035 [0.97833–0.98218] | — | 3.5 | 0 | 0.141 |
| Estación SINCA Loncura | T4 Rutas disímiles (Akgün) | factible | 2.381 | 0.98301 | -0.01619 | 0.98225 [0.98033–0.98399] | 0.0536 | 3.5 | 0 | 13.543 |
| Estación SINCA Sur | T1 Dijkstra distancia (k=2) | factible | 3.775 | 0.99815 | 0 | 0.9981 [0.99739–0.99862] | — | 3.6 | 0 | 0.578 |
| Estación SINCA Sur | T2 MILP (HiGHS) | factible | 3.776 | 0.97083 | -0.02732 | 0.9716 [0.96921–0.97381] | — | 3.5 | 0 | 74.643 |
| Estación SINCA Sur | T3 Dijkstra multicriterio | factible | 3.776 | 0.97083 | -0.02732 | 0.9716 [0.96921–0.97381] | — | 3.5 | 0 | 0.251 |
| Estación SINCA Sur | T4 Rutas disímiles (Akgün) | factible | 3.776 | 0.99244 | -0.00571 | 0.9917 [0.99034–0.99287] | 0.6183 | 3.5 | 0 | 27.736 |
