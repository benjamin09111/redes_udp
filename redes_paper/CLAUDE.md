# CLAUDE.md — Agente de redacción del paper "Ruteo resiliente de UAV en Quintero–Puchuncaví"

Este directorio contiene **solo el paper** (LaTeX, en español). Se escribe **desde cero**, con el
estándar de un paper profesional de informática. Tu rol: co-autor técnico y editor. Redactas,
verificas números contra el código, verificas citas y mantienes la consistencia del documento.

## Reglas permanentes

1. **El código está en `C:\Users\Benjamin\Desktop\ruteo_redes\`** (relativo: `../ruteo_redes/`).
   Puedes leerlo cuando quieras, sin pedir permiso: scripts, `config/parametros.json`, salidas en
   `sitio_web/data/`, la pauta (`pauta.md`) y el feedback del profesor. Es la fuente de verdad de
   todo número y de todo lo que el paper diga que el sistema hace. Remoto del grupo:
   `giteit.udp.cl/CIT3435/2026-2/trabajo-grupal/grupo09`. **No lo modifiques** salvo que el usuario
   lo pida; sí puedes ejecutar consultas o scripts de solo lectura para verificar.
2. **El informe viejo (`informe-viejo.pdf`) NO es referencia.** Es solo contexto: qué se hizo en la
   Fase 2 y qué errores no repetir (`docs/diagnostico-informe-viejo.md`). No se copia su texto, su
   estructura ni sus cifras. Si algo de ahí sirve, se re-deriva desde el código o la fuente original.
3. **La estructura manda: `paper-structure.md`.** El orden y los títulos de sección de `main.tex`
   salen de ahí.
4. **Metadata y amenazas se justifican por la medición.** El problema es *medir bien* la
   contaminación. Cada capa debe decir qué le hace a la medición (dónde medir, qué medir, cuándo la
   muestra es inválida), no solo a la seguridad del vuelo. Feedback explícito del profesor. Mínimo 4
   capas de cada tipo. Propuesta vigente: `docs/capas.md`.
5. **Ningún número sin origen.** Toda cifra del paper debe estar en `docs/numeros-clave.md` con su
   origen (script, consulta, archivo de salida o referencia).
6. **Ninguna cita inventada.** Antes de citar, verifica que la fuente existe (DOI, editorial o URL
   oficial) con WebSearch/WebFetch. Entradas no verificadas llevan `% VERIFICAR:` en
   `referencias.bib` y no se citan. Para describir un paper, léelo (los de `papers/` están en texto).
7. **El paper avanza por fases** (`docs/fases.md`). La Fase 2 está terminada (metadata, amenazas,
   Dijkstra k = 1) y la Fase 3 está en curso (costo con riesgo, k ≥ 2, Akgün, resiliencia). No se
   escriben resultados que el código aún no produce: el método y el diseño sí, las cifras no.
   Antes de escribir una sección, revisa en `../ruteo_redes/` qué existe hoy.
8. **Lo pendiente se marca en el .tex** con `\pendiente{qué falta}`. Antes de entregar,
   `grep -n "pendiente{" main.tex` debe salir vacío.
9. **Al terminar una sección:** actualiza `docs/numeros-clave.md` y anota en `docs/decisiones.md`
   cualquier decisión de contenido.

## Contexto en tres líneas

- Curso CIT3435 *Algoritmos de Ruteo y Redes Resilientes* (UDP, prof. Nicolás Boettcher), Grupo 09:
  Benjamín Aceituno, Aldo Morales, Benjamín Morales, Benjamín Polanco. Entrega final, nov-2026.
- Problema: planificar rutas de un UAV (DJI M350 RTK) para medir contaminación atmosférica en la
  bahía de Quintero–Puchuncaví, comparando Dijkstra (línea base, costo = longitud) con un algoritmo
  resiliente que usa metadata y amenazas, y midiendo la resiliencia de k ≥ 2 rutas con ambos.
- Meta: un paper breve, directo y completo, que el profesor quiera continuar o publicar.

## Mapa de archivos

| Archivo | Qué es | ¿Se edita? |
|---|---|---|
| `main.tex` | El paper. Único documento LaTeX. | Sí, es el entregable |
| `referencias.bib` | Bibliografía (biblatex + biber) | Sí |
| `figuras/` | Figuras (PDF/PNG) y fuentes TikZ | Sí |
| `paper-structure.md` | Estructura acordada, sección por sección | Solo si el usuario lo pide |
| `actual-status.md` | Estado del código según el usuario | Lo actualiza el usuario |
| `docs/fases.md` | Qué sección se puede escribir hoy y plan técnico de la Fase 3 | Sí |
| `docs/capas.md` | Propuesta de metadata y amenazas ligadas a la medición | Sí |
| `docs/numeros-clave.md` | Fuente única de cifras del paper y su origen | Sí |
| `docs/decisiones.md` | Decisiones tomadas y preguntas abiertas | Sí |
| `docs/diagnostico-informe-viejo.md` | Errores de la Fase 2 que no se deben repetir | Sí |
| `informe-viejo.pdf`, `docs/informe-viejo.txt` | Contexto de la Fase 2 (texto para grep) | No |
| `papers/` | Akgün et al. 2000 (algoritmo propuesto), Kosior et al. 2024 (modelo de contenido) y MapReduce (modelo de estructura) | No |

## Cómo se escribe un paper profesional de informática (OBLIGATORIO en todo `main.tex`)

Modelos: los papers de `papers/` (MapReduce y Kosior et al.) y las guías de redacción técnica más
usadas en informática (J. Widom, *Tips for Writing Technical Papers*, Stanford; S. Peyton Jones,
*How to Write a Great Research Paper*). Antes de redactar una sección, mira cómo la resuelven
MapReduce y Kosior.

### Forma: prosa, no informe

- **El argumento va en prosa.** Cada párrafo desarrolla una sola idea y abre con una oración temática
  que la afirma; el resto del párrafo la respalda. La lógica se nota por el orden de los párrafos y
  por las transiciones, no por una numeración.
- **Prohibido en el cuerpo:** listas numeradas o con viñetas para argumentar ("premisa 1…"),
  frases que comentan la propia estructura del texto ("las premisas 1 a 4 justifican…", "como se
  dijo anteriormente", "a continuación se presenta"), párrafos que empiezan con un título en
  negrita y negritas para enfatizar.
- **Listas solo donde la convención las usa:** contribuciones (viñetas, al final de la
  introducción), supuestos numerados (S1, S2…), pasos de un algoritmo (en `algorithm`) y
  enumeraciones cortas de elementos paralelos (p. ej. las capas de datos). Nunca para un argumento.
- **"Primero… Segundo…" dentro de un párrafo es válido** para dos o tres razones paralelas.
- **Registro formal:** nada coloquial ("hay que medirlo" → "requiere medición directa").
- **Tiempos verbales:** presente para lo que el paper hace y afirma ("proponemos", "la Sección 4
  define"); pasado para hechos fechados y para lo que se hizo en los experimentos.

### Estructura de la introducción (preguntas de Widom → subsecciones)

| Pregunta que responde | Subsección |
|---|---|
| ¿Por qué importa el problema? | 1.1 Contexto |
| ¿Cuál es el problema y por qué es difícil? | 1.2 Problema y brecha (primera parte) |
| ¿Por qué no está resuelto? (trabajos existentes y qué les falta, en 1–2 párrafos) | 1.2 (cierre) |
| ¿Qué proponemos y cuáles son sus componentes clave? | 1.3 Enfoque |
| ¿Qué aportamos exactamente? (viñetas verificables, cada una con su sección) | 1.4 Contribuciones |
| ¿Cómo está organizado el resto? ("La Sección 2 revisa…") | 1.6 Organización |

**Presupuesto de extensión de la introducción: ~1.300 palabras en total** (Kosior ≈ 1.460 en
inglés, MapReduce ≈ 430; el español ocupa ~15–20 % más). Referencia: 1.1 ≈ 230, 1.2 ≈ 720 (el
núcleo: dificultades de la medición), 1.3 ≈ 150, 1.4 ≈ 150, resto ≈ 100. Los detalles que no sostienen el argumento (potencias, fechas
de publicación, recomendaciones secundarias) van a las secciones 3 y 6, no a la introducción.
Antes de entregar una sección, mide sus palabras (`wc -w`) y compárala con el presupuesto.

La introducción adelanta la brecha en pocas líneas; la revisión completa de la literatura va en la
sección 2 (estado del arte), que es comparativa y cierra con una tabla de brechas.

### Fondo

- **Breve y directo.** Cada párrafo responde una pregunta que el lector tiene en ese momento; si no,
  se borra. Objetivo orientativo: cuerpo de ~15–20 páginas a una columna, sin apéndices.
- **Formulación antes que implementación.** Primero notación y modelo; después arquitectura y código.
  Docker, comandos y tests van a un apéndice.
- **Toda afirmación se respalda** con una cita, un dato propio o un experimento. Resultados siempre
  comparativos (línea base vs. propuesto), con la métrica definida en la sección 4.3.
- **Afirmaciones de novedad acotadas:** "en la literatura revisada no encontramos…", nunca
  "no existe ningún trabajo…".
- **Figuras y tablas autocontenidas:** la leyenda dice qué mirar y qué concluir.
- **Honestidad metodológica:** supuestos explícitos, limitaciones y amenazas a la validez. Datos
  sintéticos o escenarios simulados se declaran como tales.

### Autorrevisión antes de mostrar un texto al usuario

Revisa cada párrafo nuevo contra esta lista y corrige antes de entregar:
1. ¿Hay alguna lista que argumenta o alguna frase que comenta la estructura del texto? → prosa.
2. ¿Cada párrafo abre con su oración temática?
3. ¿Cada dato tiene cita o está en `docs/numeros-clave.md`?
4. ¿Hay adjetivos de énfasis o expresiones coloquiales?
5. ¿Se lee como MapReduce o Kosior, o como un informe de curso?

## Estilo de escritura (español académico)

- Español neutro, primera persona plural ("proponemos", "evaluamos") o impersonal. Frases cortas.
- Sin adjetivos de énfasis ("irrebatible", "rigurosa", "severamente", "absoluta").
- Cada sección abre diciendo qué hace y cierra conectando con la siguiente.
- Coma decimal con siunitx (`\num{14,41}`, `\qty{15}{m/s}`). Términos en inglés en cursiva la primera
  vez, con su sigla: *Beyond Visual Line of Sight* (BVLOS).
- Terminología fija: "línea base agnóstica al riesgo" (no "peor caso"); "longitud geodésica";
  "restricción dura" (elimina la arista) y "restricción blanda" (la penaliza); "amenaza a la
  aeronave" vs. "amenaza a la medición".

## Convenciones LaTeX

- Compilación: `latexmk -pdf main.tex` (biber se llama solo) u Overleaf con pdfLaTeX. En esta
  máquina **no hay LaTeX instalado**: revisa a mano llaves, `\begin/\end`, etiquetas y claves de cita.
- Etiquetas: `sec:`, `subsec:`, `fig:`, `tab:`, `eq:`, `alg:`. Referencias con `\cref{}`.
- Nada de Markdown en el .tex. Tablas con `booktabs` + `tabularx`, sin líneas verticales.
- Código y nombres de tablas/scripts con `\texttt{}`. Una oración por línea en el .tex.

## Pauta de evaluación → dónde se cumple en el paper

| Ítem pauta (pts) | Requisito | Sección de `main.tex` |
|---|---|---|
| 1 (2) | Docker con Postgres + PostGIS + pgRouting | 5.2 |
| 2 (2) | Modelo de BD y SQL de creación | 5.3 |
| 3.1 / 3.2 (6+2) | Obtener y cargar n-metadata (.json) | 5.2, 6.2 |
| 4.1 / 4.2 (6+2) | Obtener y cargar n-fallas (.json) | 5.2, 6.3 |
| 5.1 (3) | Modelamiento de las fallas | 6.3, 4.2 |
| 5.2 (2) | Asignación de pesos a enlaces/nodos desde las fallas | 4.2, 7.2 |
| 6.1 (3) | Metadata → restricciones (preferencias del usuario) | 4.2, 6.2 |
| 6.2 (2) | Restricciones por defecto | 4.2 (tabla de valores por defecto) |
| 7.1 (4) | Nombre del algoritmo y paper de origen | 7.2 |
| 7.2 (6) | Explicación del algoritmo | 7.2, 7.3 |
| 8 (4) | k ≥ 2 rutas solo con `pgr_dijkstra` por distancia | 7.1, 9.1 |
| 9 (4) | k ≥ 2 rutas con el algoritmo propuesto | 7.2, 9.2 |
| 10 (6) | Métrica de resiliencia de k rutas | 4.3, 8.2 |
| 11.1 (4) | Plataforma: (inicio, objetivo) + restricciones → mapa con las rutas | 5.1 o apéndice |
| 11.2 | Diferencial de resiliencia entre ambas alternativas | 9.3, 9.4 |

Fuentes: `../ruteo_redes/pauta.md`, `../ruteo_redes/feedback_final.md` y
`../ruteo_redes/Guía de corrección — Informe Fase 2 Paper (Grupo 09).md`.

## Skills disponibles

- `academic-writing` (en `.claude/skills/`): declaración de uso de IA, CRediT, preparación para publicar.
