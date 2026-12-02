# Trade-off entre niveles de muestreo vertical, captura de la pluma y batería

Casos estación-hora con pluma presente en la columna 0–120 m: 12448 (ERA5 2024–2025, cada 2 h, 8 estaciones). Autonomía útil: 44 min.

| Estrategia | Niveles (m) | Captura del núcleo (≥ 50 % del máx.) | Detección (≥ 10 %) | Tiempo en destino (s) | % de autonomía | Nota |
|---|---|---:|---:|---:|---:|---|
| solo_suelo_sinca | 3 | 57.7 % | 71.7 % | 0 | 0 % | Estación fija (referencia, sin UAV) |
| crucero_120 | 120 | 90.3 % | 95.2 % | 60 | 2.3 % | Sólo cota de crucero |
| 2_niveles | 60 120 | 99.2 % | 99.9 % | 160 | 6.1 % |  |
| 3_niveles | 40 80 120 | 100 % | 100 % | 233 | 8.8 % |  |
| 4_niveles | 30 60 90 120 | 99.8 % | 100 % | 300 | 11.4 % | Configuración del simulador |
| 6_niveles | 20 40 60 80 100 120 | 100 % | 100 % | 427 | 16.2 % |  |
