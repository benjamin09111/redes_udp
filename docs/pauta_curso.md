# Correspondencia con la pauta del curso CIT3435

Curso Algoritmos de Ruteo y Redes Resilientes, Universidad Diego Portales, 2026-2, Grupo 09. Esta tabla indica dónde está cada ítem de la pauta en el repositorio.

| Ítem | Dónde está |
|---|---|
| 1. Docker con PostgreSQL, PostGIS y pgRouting | `docker-compose.yml`, `main.py` |
| 2. Modelo de BD y su SQL | `bd/schema.sql`, `bd/GUIA_BD.md` |
| 3.1 / 3.2 Obtener y cargar metadata | `metadata/<capa>.py` y `metadata/cargar_<capa>.py` |
| 4.1 / 4.2 Obtener y cargar amenazas | `amenazas/<capa>.py` y `amenazas/cargar_<capa>.py`; el foco simulado se guarda en `threat_event` con `simulated = true` |
| 5.1 Modelo de fallas | `motor.js` (`construirGrafo`), `sitio_web/data/probabilidad_fallas.json(.md)` |
| 5.2 Pesos de enlaces | W(e) y λ(e) en `motor.js`, parámetros en `config/parametros.json` |
| 6.1 Metadata convertida en restricciones y preferencias | Panel «Escenario y preferencias»: factores, L_max y β |
| 6.2 Preferencias por defecto | Botón «Valores por defecto»; el texto en el panel las lista |
| 7.1 / 7.2 Algoritmo y paper de origen | T4: Akgün, Erkut y Batta (2000), *EJOR* 121(2) 232–246. Idea base: Kosior et al. (2024) |
| 8. k ≥ 2 rutas con `pgr_dijkstra` por distancia | `ruteo/ruta_dijkstra.py`; T1 en la web, verificada con `npm run test:pgrouting` |
| 9. k ≥ 2 rutas con el algoritmo propuesto | T4 (P₁ y P₂) |
| 10. Métrica de resiliencia de k rutas | R(P₁, P₂) exacta, validada con Monte Carlo |
| 11.1 Plataforma con (inicio, objetivo) y restricciones | `sitio_web/` |
| 11.2 Diferencial de resiliencia | Banner ΔR en la web; `delta_R_vs_t1` en `resultados.csv` y `resumen_fase3.json` |


