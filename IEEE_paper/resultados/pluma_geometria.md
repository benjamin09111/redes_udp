# Geometría de la pluma modelada: alcance vertical y ancho

Casos estación-hora (ERA5 2024–2025, cada 2 h, 8 estaciones): 49384. Columna extendida 2–400 m; cota máxima del UAV 120 m (DAN 151).

## Alcance vertical según la elevación de la pluma (Δh sobre la altura física de la chimenea)

| Δh (m) | Casos con pluma | Sólo sobre 120 m | Núcleo sobre 120 m (cola bajo la cota) | Núcleo alcanzable (0–120 m) | Captura del núcleo: estación (3 m) | Sólo 120 m | Perfil 40/80/120 m |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 12457 | 0.1 % | 0.4 % | 99.6 % | 57.5 % | 89.9 % | 99.5 % |
| 50 | 12407 | 5.7 % | 10.8 % | 83.5 % | 40.6 % | 83.6 % | 83.6 % |
| 100 | 12384 | 19.2 % | 28.1 % | 52.7 % | 31.5 % | 52.8 % | 52.8 % |
| 200 | 12356 | 47.6 % | 28.8 % | 23.6 % | 13.3 % | 23.7 % | 23.7 % |

Δh = 0 es el modelo base (sin elevación por flotabilidad); los demás valores acotan su efecto. La captura se mide frente al máximo de la columna 2–400 m, sin condicionar a que la pluma esté bajo 120 m (a diferencia de tradeoff_altura).

## Ancho a media altura de la pluma (FWHM = 2,355·σy) a la distancia de la chimenea activa más cercana

| Estación | Distancia a la fuente (m) | FWHM clase C (m) | FWHM clase D (m) | FWHM clase E (m) | Vecina más cercana (m) | FWHM(D) / vecina |
|---|---:|---:|---:|---:|---:|---:|
| Estación SINCA Puchuncaví | 7699 | 1499 | 1090 | 818 | 4512 | 0.24 |
| Estación SINCA Campiche | 3187 | 719 | 523 | 392 | 2564 | 0.2 |
| Estación SINCA Ventanas | 736 | 184 | 134 | 100 | 947 | 0.14 |
| Estación SINCA La Greda | 699 | 175 | 127 | 95 | 947 | 0.13 |
| Estación SINCA Quintero | 4905 | 1041 | 757 | 568 | 1736 | 0.44 |
| Estación SINCA Centro Quintero | 4330 | 937 | 681 | 511 | 1736 | 0.39 |
| Estación SINCA Loncura | 1298 | 316 | 230 | 173 | 1395 | 0.16 |
| Estación SINCA Sur | 1548 | 373 | 271 | 203 | 1395 | 0.19 |

Separación mediana a la estación vecina más cercana: 1565 m; mediana entre todos los pares: 6209 m.

Chimeneas activas consideradas: Chimenea Central Campiche (AES Andes) (140 m); Chimenea Complejo Ventanas #3 (120 m); Chimenea Complejo Ventanas #2 (115 m); Chimenea Complejo Ventanas #1 (110 m); Chimenea Central Quintero #1 (Enel / Nehuenco) (75 m).
