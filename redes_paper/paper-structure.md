Estructura propuesta

Resumen y palabras clave. Una oración de contexto, una de brecha, una de qué hiciste y dos o tres con números clave. En la versión final debe incluir la comparación entre la línea base y el algoritmo propuesto, no solo la línea base.

1. Introducción (máximo 3–4 páginas)

1.1 Contexto territorial: PPDA, cordón industrial y crisis de 2018. Resumido.
1.2 Problema y brecha: tu “cadena lógica de cinco eslabones” es muy buena. Consérvala.
1.3 Enfoque propuesto: adaptación de la arquitectura GPP/LPP de Kosior a Quintero, explicando en un párrafo qué cambia y por qué.
1.4 Contribuciones: una lista de 4–5 puntos concretos. Esto reemplaza tu sección de “beneficios”.
1.5 Objetivos y preguntas de investigación.
1.6 Organización del informe, al estilo de MapReduce: “La Sección 2 revisa…”.

2. Estado del arte

2.1 Camino mínimo y ruteo espacial.
2.2 Rutas alternativas y disimilitud (Yen, Suurballe, Akgün, Dell'Olmo, Martí).
2.3 Planificación de rutas de UAV para muestreo ambiental, con Kosior en detalle.
2.4 Riesgo operacional y regulación (SORA, DAN 151).
2.5 Síntesis de brechas: tu Tabla 1 va aquí.

3. Fundamentos físicos del muestreo aéreo. Esta es tu sección de “investigación sobre contaminación”. Otros títulos posibles: Física de la dispersión y requisitos de medición o Marco físico-ambiental del problema. No la metería en la introducción, porque es demasiado larga y rompe el ritmo.

3.1 Transporte horizontal: régimen eólico bimodal.
3.2 Estructura vertical: inversión térmica y fumigación costera.
3.3 Ancho de pluma (Briggs).
3.4 Instrumentación embarcada y downwash.
3.5 Borrado espacial.
3.6 Requisitos derivados para el planificador: una tabla del tipo “fenómeno → requisito de ruteo”. Por ejemplo, borrado espacial → aristas de muestreo a ≤3 m/s más hovering de 60 s; inversión → cota variable según h_mix. Esta subsección es la que justifica que toda la física esté en un informe de ruteo. Sin ella, el profesor puede verla como relleno.

4. Formulación del problema. Es nueva y es la que más va a impresionar.

4.1 Modelo de grafo G = (V, E), con roles de nodos.
4.2 Función objetivo y restricciones, separando las duras (obstáculos, incendio, viento sobre el límite, niebla: la arista se elimina) de las blandas (población, C2, energía, humedad: la arista se penaliza) y la recompensa R(d), escritas en notación matemática.
4.3 Definición operacional de resiliencia: qué significa que una ruta sea resiliente y cómo se mide.
4.4 Alcance y supuestos (S1–S9).

5. Arquitectura del sistema

5.1 Arquitectura en dos niveles (GPP offline / LPP reactivo) adaptada.
5.2 Pipeline ETL y reproducibilidad.
5.3 Modelo de datos espacial: el diagrama ER y la integridad referencial.
5.4 Verificación automatizada, resumida en un párrafo y una tabla.

6. Construcción del modelo territorial

6.1 Red de vuelo: anillos, nodos y conectividad K-vecinos más Union-Find.
6.2 Capas de metadata, indicando para cada una su rol: penaliza, bloquea o recompensa.
6.3 Capas de amenazas, con tu taxonomía de amenazas a la aeronave y amenazas a la medición. Es un buen aporte; destácalo.
6.4 Matriz de riesgos ISO 31000/SORA. Aquí van los “riesgos”, no en la introducción.

7. Algoritmos de ruteo

7.1 Línea base: Dijkstra con costo igual a la longitud.
7.2 Algoritmo propuesto: rutas disimilares de Akgün et al. (2000), adaptado a la medición. Fase 1: generación de rutas candidatas por penalización iterativa sobre el costo con riesgo W(e). Fase 2: selección del par que maximiza la disimilitud espacial (solape de buffers, ancho ligado a la escala de las amenazas) con tolerancia de costo. Contenido: función de costo, pseudocódigo, complejidad y ajuste de parámetros (factor de penalización, β, ancho de buffer, tolerancia). Qué adaptamos nosotros y por qué.
7.3 Rutas alternativas y replanificación (nivel LPP).

8. Diseño experimental

8.1 Escenarios: estático, con amenazas activas y con falla de aristas o nodos durante la misión (el equivalente a “matar 200 workers” en MapReduce).
8.2 Métricas: longitud, km sobre zonas densas, km sin C2, energía, tiempo de cómputo, disimilitud entre rutas y tasa de misiones completadas ante fallas.
8.3 Protocolo: ventana de datos, pares (origen, destino) evaluados, escenarios simulados declarados como tales, y repeticiones/semillas de la simulación de fallas.

9. Resultados

9.1 Línea base.
9.2 Algoritmo propuesto.
9.3 Comparación directa.
9.4 Evaluación de resiliencia.

10. Discusión: respuestas a las preguntas de investigación, limitaciones y amenazas a la validez.

11. Conclusiones y trabajo futuro, cerrando con 3–4 lecciones aprendidas al estilo de MapReduce.

Referencias.
