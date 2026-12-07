# Estado del proyecto y pendientes (actualizado 2026-12-06)

Documento para retomar el trabajo (por ejemplo, para enviarlo a una revista). Describe qué está hecho, cómo reproducirlo y qué falta o se puede mejorar.

## 1. Estado actual

- **Paper:** `IEEE_paper/main.tex` (IEEE, español, pdfLaTeX). 8 páginas de contenido y referencias en la 9. Compilar: `pdflatex` → `bibtex` → `pdflatex` ×2 dentro de `IEEE_paper/`.
- **Carpeta para Overleaf:** `IEEE_paper/overleaf/` (ignorada por git; se regenera copiando `main.tex`, `cifras_aleatorias.tex`, `referencias.bib`, `figuras/fig_focos.pdf` y `figuras/fig_mapa_rutas.png`).
- **Código:** motor único `sitio_web/motor.js` (web y experimentos). Parámetros en `config/parametros.json`.
- **Verificación:** `npm test` (40 pruebas) y `npm run auditar:paper` (compara cada cifra escrita a mano en el texto con los resultados). Ambas deben pasar antes de entregar.
- **Cifras del paper:** macros en `IEEE_paper/cifras_aleatorias.tex`, generadas por `experimentos/cifras_paper.cjs`. No editar a mano; se regeneran con `node experimentos/cifras_paper.cjs` después de correr los experimentos.
- **Reproducción:** la tabla de comandos está en `README.md`. Los más largos son los focos aleatorios (~25 min), la sensibilidad a k (~40 min) y la comparación con Kosior (~25 min; las variantes se pueden correr en paralelo).
- Semilla 2026. Los datos de la línea de costa (focos sobre tierra) están en `datos/costa/`.

## 2. Mensaje central (para no perderlo al reescribir)

1. Conocer los bloqueos es decisivo solo cuando el incendio corta el corredor principal; en un incendio típico aporta ~+1,5 puntos (H1 se cumple "por poco").
2. Una ruta de respaldo aporta entre +1,7 y +7,1 puntos aun con detección tardía (H2 se sostiene).
3. Cómo se elige el respaldo (por confiabilidad vs. penalización simple) casi no importa (H3 no se sostiene).
4. Replanificar en vuelo (estrategia de Kosior et al., simulada en nuestro grafo) rinde más que el respaldo preparado; el respaldo recupera ~59 % de esa ganancia sin cómputo a bordo.
5. El "peso" de las amenazas a la muestra depende de tasas supuestas, no es un resultado.

## 3. Decisiones de modelado importantes

- Fallas **rodeables** (λ_r: incendio, urbana, enlace, viento, bloqueos) vs. fallas **de la muestra** (λ_m: humedad, lluvia), que no se observan ni se rodean.
- Punto de no retorno de la conmutación reactiva por **modelo de tiempo** (la regla conservadora `L(P2)+2x ≤ L_max` queda como sensibilidad). El replanteo de Kosior usa la misma regla.
- Bonificación `B(e) = b·L·f_cono` con b = 0,5; cota de vuelo fija en 120 m; L_max = 10,5 km; autonomía útil 44 min.
- Eventos zonales Poisson (media 1; sensibilidad 0 a 2), radios 180/450/1000 m. Focos aleatorios uniformes sobre tierra.
- Las tasas λ_f **no tienen fuente publicada**: son ordinales por severidad. Toda conclusión debe leerse como condicional a ese supuesto (se reporta la sensibilidad).

## 4. Pendientes antes de enviar a una revista

Lo más importante primero.

1. **Calibrar las tasas de falla** con datos reales (bases de incidentes de UAV, estadísticas de incendios, registros de enlace). Es la debilidad principal: hoy el modelo es un índice, no una probabilidad operacional.
2. **Validación con datos de vuelo reales** (campaña con un sensor concreto): validar el perfil de 3 niveles, el tiempo de respuesta del sensor y la estela del rotor. Hoy todo es simulación.
3. **Métrica de utilidad de la muestra.** Una "muestra válida" solo exige que el vuelo y la medición no fallen, no que se cruce la pluma. Definir una métrica que combine confiabilidad con captura de la pluma.
4. **Modelo de pluma.** Es una cota optimista: emisiones iguales entre chimeneas, terreno plano, sin flotabilidad, y dispersión de Briggs aplicada también sobre la capa de mezcla. La captura cae a ~53 % con 100 m de elevación. Mejorar con inventario de emisiones (RETC) y terreno real, o validar contra datos de las estaciones.
5. **Consumo de batería medido con carga** y viento real (hoy: ficha del fabricante con reserva supuesta de 20 %).
6. **Normativa:** las rutas llegan a 10,5 km de la base y requieren autorización de vuelo más allá de la línea de vista (BVLOS). Revisar la DAN 151 vigente y el espacio aéreo.
7. **Separar ajuste y evaluación:** β y τ_c se fijaron sobre los mismos escenarios que se evalúan. Usar conjuntos distintos.
8. **Focos de incendio históricos** (FIRMS) en lugar de uniformes sobre tierra, y una malla sobre corredores aéreos reales (hoy el grafo de k vecinos no garantiza que cada segmento sea transitable).
9. **Más comparaciones:** Yen con k rutas, caminos disjuntos (Suurballe) y el óptimo de pares no se compararon. Llevar a bordo el planificador local de Kosior (hoy se simula con el mapa completo, no es su implementación).
10. **Otra zona:** probar el protocolo en otra región (p. ej. Argentina) para sostener la afirmación de generalidad; hoy solo está Quintero–Puchuncaví.
11. **Figura del caso de demostración** (`figuras/fig_mapa_rutas.png`): es una captura de la plataforma web y quedó levemente desactualizada (la ruta alternativa pasó de 10,35 a 10,27 km). Volver a capturarla.
12. **Versión y etiqueta:** el texto cita `v1.0` en "Implementación y reproducibilidad". Crear una etiqueta nueva (p. ej. `v1.1`) y actualizar esa mención, o archivar el repo en Zenodo y citar el DOI (muchas revistas lo piden).

## 5. Mejoras de presentación

- Para una revista el límite de 8 páginas ya no aplica: se pueden recuperar contenidos que se recortaron (tabla de sensibilidad a k, descripciones más largas de datos y arquitectura).
- Revisar el formato de la revista objetivo (plantilla, idioma: probablemente inglés) y traducir.
- Cada reescritura puede dejar números viejos: correr siempre `npm run auditar:paper`.
- Los resultados completos y las tablas largas están en `IEEE_paper/resultados/*.md`.

## 6. Archivos internos (no versionados)

`revision.md`, `feedback_paper.md` y los planes de `IEEE_paper/*.md` (PLAN_*, MATRIZ_REVISION, etc.) están en `.gitignore`. Las revisiones de pares recibidas fueron: errores críticos de modelo (z de crucero, plume, B(e), regla de no retorno), inconsistencias numéricas y comparación injusta con Kosior; todas aplicadas.
