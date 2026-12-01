# atmosfera_resumen.json

Resumen compacto del análisis atmosférico para el panel «Muestreo atmosférico» del simulador. El análisis completo está en `IEEE_paper/resultados/atmosfera.{json,md}`.

- **Generado por:** `experimentos/analisis_atmosfera.cjs` (`npm run atmosfera`).
- **Datos:** SINCA horario 2024–2025 (`datos/sinca_historico/`) y ERA5 vía Open-Meteo (`datos/openmeteo_era5_ventanas_2024_2025.json`).

| Campo | Significado |
|---|---|
| `horizontal.<contaminante>` | CV espacial mediano, razón máx/mín mediana, correlación de Pearson mediana entre pares, longitud de correlación (km), % de episodios p99 registrados por ≤ 1 estación |
| `capa_limite.hmix_m` | Cuantiles de la altura de capa de mezcla (m) |
| `capa_limite.pct_hmix_bajo_chimenea_mas_alta` | % de horas con h_mix bajo la chimenea activa más alta |
| `capa_limite.viento_tipico` | Régimen de viento más frecuente (dirección, u10, h_mix, clase de Pasquill) usado como meteorología típica |
| `vertical.<estación>` | Razón C(120 m)/C(3 m), % de horas con C(altura) > 2·C(suelo), % de horas con pluma sólo en altura |
