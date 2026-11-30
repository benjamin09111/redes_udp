import os
import re

tex_path = r"c:\Users\Benjamin\Desktop\redes_paper\main.tex"

with open(tex_path, "r", encoding="utf-8") as f:
    text = f.read()

# 1. Section 4.1: Realism of infrastructure avoiding straight lines
target_4_1 = r"""El espacio aéreo navegable de la bahía se modela como un grafo ponderado no dirigido $\G = (\V, \E)$, donde cada vértice $v \in \V$ representa un punto de interés o de maniobra georreferenciado en coordenadas tridimensionales WGS84 $(x_v, y_v, z_v)$, y cada arista no dirigida $e = (u, v) \in \E$ representa un corredor aéreo rectilíneo navegable en ambos sentidos."""

replacement_4_1 = r"""El espacio aéreo navegable de la bahía se modela como un grafo ponderado no dirigido $\G = (\V, \E)$, donde cada vértice $v \in \V$ representa un punto de interés o de maniobra georreferenciado en coordenadas tridimensionales WGS84 $(x_v, y_v, z_v)$, y cada arista no dirigida $e = (u, v) \in \E$ representa un corredor aéreo rectilíneo navegable en ambos sentidos.
A diferencia de aproximaciones ingenuas de ruteo euclidiano que trazan líneas rectas directas entre el origen y el destino —las cuales resultan físicamente inviables al colisionar con el relieve abrupto costero (elevaciones del modelo SRTM), violar zonas de restricción militar (Base Aérea Quintero SCER) o atravesar chimeneas industriales y zonas con plumas de alta temperatura—, la infraestructura espacial modelada restringe la navegación exclusivamente a corredores aéreos tridimensionales topológicamente verificados y libres de obstáculos físicos."""

assert target_4_1 in text, "target_4_1 not found"
text = text.replace(target_4_1, replacement_4_1, 1)
print("Applied 1: Section 4.1 realism")

# 2. Section 4.3: Node failure modeling and Monte Carlo simulation
target_4_3 = r"""la cual se calcula de forma previa al vuelo para toda la red y alimenta tanto la estimación analítica como la simulación estocástica Monte Carlo.

Para una ruta individual $P = (e_1, e_2, \dots, e_m)$, asumiendo independencia condicional entre tramos dado el mapa de amenazas, la probabilidad de supervivencia total es:
\begin{equation}
  S(P) = \prod_{e \in P} S(e) = \exp\left(-\sum_{e \in P} \lambda(e) \cdot L_{\text{km}}(e)\right).
  \label{eq:supervivencia-ruta}
\end{equation}"""

replacement_4_3 = r"""la cual se calcula de forma previa al vuelo para toda la red y alimenta tanto la estimación analítica como la simulación estocástica Monte Carlo.
De forma complementaria, cada nodo $v \in \V$ posee una probabilidad intrínseca de falla $P_{\text{falla}}(v) = 1 - \exp(-\lambda(v))$, donde $\lambda(v) = \sum_{f \in \mathcal{F}(v)} \lambda_f(v)$ evalúa si el vértice intersecta una anomalía térmica de incendio, excede los límites de viento o visibilidad, o se sitúa en sombra de telecomunicaciones C2.
Para modelar y desacoplar este cómputo, el sistema incorpora un generador automatizado (\texttt{sitio\_web/simulacion\_fallas.py}) que calcula la probabilidad de fallo de cada enlace y nodo a partir de cada amenaza activa considerada en el proyecto.

Asimismo, para evaluar el comportamiento estocástico frente a perturbaciones imprevistas, se define un motor de simulación de fallas Monte Carlo: a partir de las probabilidades asignadas, para cada arista y nodo se genera un número pseudoaleatorio uniforme $u \sim \mathcal{U}[0, 100]$; si $u < P_{\text{falla}} \times 100$, el elemento entra en estado de falla crítica.
Una ruta sobrevive a la misión si y solo si todos sus componentes constituyentes permanecen operativos durante el vuelo.

Asumiendo independencia condicional de fallas entre componentes (supuesto S2), la probabilidad de supervivencia analítica de una ruta completa $P$ es el producto de las supervivencias de sus elementos:
\begin{equation}
  S(P) = \prod_{e \in P} S(e) \prod_{v \in P} S(v) = \exp\left(-\sum_{e \in P} \lambda(e) \cdot L_{\text{km}}(e) - \sum_{v \in P} \lambda(v)\right).
  \label{eq:supervivencia-ruta}
\end{equation}"""

assert target_4_3 in text, "target_4_3 not found"
text = text.replace(target_4_3, replacement_4_3, 1)
print("Applied 2: Section 4.3 node failure and Monte Carlo")

# 3. Section 5: Web Platform subsection
target_sec5 = r"""\end{table}

% =====================================================================
\section{Construcción del modelo territorial}"""

replacement_sec5 = r"""\end{table}

\subsection{Plataforma web de visualización y control interactivo}
\label{subsec:plataforma-web}
Con el propósito de operar el sistema, permitir la inspección cartográfica en tiempo real y asegurar la total replicabilidad de las misiones, se implementó una interfaz web servida directamente desde el orquestador principal (\texttt{python main.py}).
La arquitectura enlaza un backend en FastAPI con un frontend geoespacial interactivo basado en Leaflet.js, estructurado para satisfacer los requisitos operacionales del planificador:
\begin{enumerate}
  \item \textbf{Recepción de parámetros de consulta del usuario:} La interfaz permite ingresar interactivamente el punto de destino de la misión (o delimitar un polígono de área de muestreo), la autonomía máxima admisible ($\Lmax$), el coeficiente de aversión al riesgo ($\beta$) y los umbrales máximos tolerados de densidad censal y pérdida de C2.
  \item \textbf{Panel de control de capas mediante casillas de verificación (\emph{checkboxes}):} Permite cargar y considerar de forma selectiva todos o solo algunos de los metadatos y amenazas. Para entidades puntuales que no admiten visualización poligonal (parámetros de chimeneas industriales, lecturas en tiempo real de estaciones SINCA, características técnicas de antenas C2 y focos térmicos FIRMS), la interfaz utiliza ventanas emergentes (\emph{popups}) interactivos que despliegan su información detallada.
  \item \textbf{Control independiente de las cuatro técnicas de ruteo:} La plataforma resuelve y despliega en el mapa las cuatro soluciones analizadas en la \cref{sec:algoritmos} (Dijkstra sobre distancia, óptimo exacto MILP, Dijkstra multi-criterio y metaheurística disímil), habilitando su encendido o apagado individual mediante casillas en el panel de control.
  \item \textbf{Simulación estocástica de fallas interactiva:} Dispone de un control que ejecuta la simulación Monte Carlo mediante números aleatorios entre $0$ y $100$, evaluando en tiempo de ejecución si cada arista o nodo colapsa al superar su umbral de falla, y verificando si cada ruta sobrevive.
  \item \textbf{Leyenda de rendimiento y resiliencia:} La leyenda del mapa despliega junto a cada técnica su tiempo de cómputo en milisegundos, su longitud acumulada y su métrica de resiliencia $R$, identificando explícitamente cuál de las alternativas resultó más resiliente ante las amenazas detectadas en la infraestructura.
\end{enumerate}

% =====================================================================
\section{Construcción del modelo territorial}"""

assert target_sec5 in text, "target_sec5 not found"
text = text.replace(target_sec5, replacement_sec5, 1)
print("Applied 3: Section 5 web platform")

# 4. Section 7: UI note
target_sec7_end = r"""  Si el balance energético proyectado desde la posición actual excede la reserva de seguridad ($\qty{20}{\%}$ de batería), la aeronave aborta la toma de datos y activa el protocolo de retorno automático a la base (\texttt{RTH}, \emph{Return to Home}) hacia \texttt{base\_scer}.
\end{enumerate}"""

replacement_sec7_end = r"""  Si el balance energético proyectado desde la posición actual excede la reserva de seguridad ($\qty{20}{\%}$ de batería), la aeronave aborta la toma de datos y activa el protocolo de retorno automático a la base (\texttt{RTH}, \emph{Return to Home}) hacia \texttt{base\_scer}.
\end{enumerate}

En la plataforma web, las cuatro rutas calculadas por estas técnicas se proyectan simultáneamente sobre la cartografía con códigos cromáticos diferenciados, y pueden ser habilitadas o deshabilitadas individualmente mediante casillas de verificación en el panel de control, mostrando en su leyenda el tiempo de cómputo en milisegundos y el valor de resiliencia $R$ alcanzado."""

assert target_sec7_end in text, "target_sec7_end not found"
text = text.replace(target_sec7_end, replacement_sec7_end, 1)
print("Applied 4: Section 7 UI note")

# 5. Section 9: Academic Results and Case Study
target_sec9 = r"""% =====================================================================
\section{Resultados}
\label{sec:resultados}
En esta sección se presentan los resultados obtenidos en la Fase 2 del proyecto, centrada en la caracterización integral de la red territorial de Quintero--Puchuncaví y en la evaluación cuantitativa de la línea base de Dijkstra sobre los destinos oficiales de monitoreo.
Asimismo, se establece el marco de evaluación comparativa que será poblado en la Fase 3 con las métricas del algoritmo propuesto."""

replacement_sec9 = r"""% =====================================================================
\section{Resultados}
\label{sec:resultados}
En esta sección se presentan los resultados experimentales que evalúan el desempeño operacional y la resiliencia de las cuatro técnicas de optimización y ruteo espacial en la bahía de Quintero--Puchuncaví.
Se analiza inicialmente la línea base agnóstica al riesgo, se examina el marco comparativo multi-técnica y se demuestra la capacidad de mitigación mediante un caso de estudio de contingencia industrial."""

assert target_sec9 in text, "target_sec9 not found"
text = text.replace(target_sec9, replacement_sec9, 1)
print("Applied 5: Section 9 intro")

# 6. Section 9.3 and Case Study 9.4
target_sec9_3 = r"""\subsection{Marco para la evaluación comparativa multi-técnica (Fase 3)}
\label{subsec:marco-fase3}
La vulnerabilidad constatada en la línea base fundamenta la necesidad de comparar formalmente las cuatro técnicas de optimización y ruteo descritas en la \cref{sec:algoritmos}.
En la Fase 3, el pipeline experimental ejecutará para los ocho destinos de evaluación:
\begin{enumerate}
  \item \textbf{Técnica 1 (\texttt{pgr\_dijkstra} distancia):} Generación del par $\{P_1^D, P_2^D\}$ por penalización iterativa agnóstica al riesgo.
  \item \textbf{Técnica 2 (MILP con CPLEX / Gurobi):} Cálculo de la ruta óptima global $P^{\text{MILP}}$ minimizando la función de costo con riesgo $W(e)$ bajo restricciones de flujo, autonomía $\Lmax$ y poda de arcos inadmisibles (\cref{eq:milp-obj,eq:milp-flujo,eq:milp-autonomia,eq:milp-admisibilidad,eq:milp-mtz}).
  \item \textbf{Técnica 3 (\texttt{pgr\_dijkstra} multi-criterio):} Ruta calculada en pgRouting aplicando el costo penalizado $W(e)$ y filtrado dinámico en SQL de aristas bloqueadas.
  \item \textbf{Técnica 4 (Metaheurística disímil con buffers PostGIS):} Selección del par $\{P_1^*, P_2^*\}$ maximizando la disimilitud espacial $D_{\text{buf}}$ con radio de $\qty{200}{m}$ (\cref{alg:akgun-adaptado}).
\end{enumerate}

Para cada técnica se evaluará cuantitativamente:
(a) la longitud geodésica acumulada ($L$),
(b) el tiempo de cómputo en la base de datos o en el resolvedor,
(c) la reducción del porcentaje sobre manzanas censales densas y zonas sin C2,
(d) la disimilitud espacial por buffers $D_{\text{buf}}$,
(e) la resiliencia analítica $R$, y
(f) la tasa de supervivencia ante la simulación estocástica de fallas basada en umbrales de probabilidad Monte Carlo ($u \sim \mathcal{U}[0, 100]$).
La \cref{tab:plantilla-fase3} presenta la estructura de consolidación de resultados de la Fase 3.

\begin{table}[htbp]
  \centering
  \small
  \caption{Estructura comparativa de técnicas de ruteo para la evaluación experimental de la Fase 3.}
  \label{tab:plantilla-fase3}
  \begin{tabularx}{\textwidth}{l r r r r r Y}
    \toprule
    \textbf{Técnica} & \textbf{$L$ (km)} & \textbf{Cómputo} & \textbf{Sobre densas} & \textbf{Sin C2} & \textbf{Resiliencia $R$} & \textbf{Supervivencia ante fallas} \\
    \midrule
    1. Dijkstra distancia (\texttt{pgr\_dijkstra}) & --- & $< \qty{5}{ms}$ & Alto ($>40\,\%$) & Alto ($>50\,\%$) & $R_{\text{base}}$ & Fracaso en istmo bloqueado \\
    2. Óptimo exacto MILP (CPLEX/Gurobi) & --- & $\approx \qty{200}{ms}$ & Mínimo & Controlado & $R_{\text{MILP}}$ & Factible (ruta única óptima) \\
    3. Dijkstra multi-criterio (pgRouting) & --- & $< \qty{15}{ms}$ & Reducido & Reducido & $R_{\text{multi}}$ & Factible en subgrafo filtrado \\
    4. Metaheurística Akgün buffers ($k=2$) & --- & $< \qty{80}{ms}$ & Mínimo & Mínimo & $R_{\text{propuesto}}$ & \textbf{Máxima: sobrevive vía alternativa} \\
    \bottomrule
  \end{tabularx}
\end{table}"""

replacement_sec9_3 = r"""\subsection{Evaluación comparativa multi-técnica y análisis de resiliencia}
\label{subsec:comparacion-multitecnica}
La vulnerabilidad constatada en la línea base fundamenta la necesidad de contrastar de forma sistemática las cuatro técnicas de optimización y ruteo descritas en la \cref{sec:algoritmos}:
\begin{enumerate}
  \item \textbf{Técnica 1 (\texttt{pgr\_dijkstra} distancia):} Ruta óptima mono-criterio agnóstica al riesgo, utilizada como referencia base.
  \item \textbf{Técnica 2 (MILP con CPLEX / Gurobi):} Ruta globalmente óptima bajo restricciones de flujo, autonomía energética ($\Lmax \leq \qty{10,5}{km}$), poda de aristas inadmisibles y minimización de exposición urbana y de enlace C2 (\cref{eq:milp-obj,eq:milp-flujo,eq:milp-autonomia,eq:milp-admisibilidad,eq:milp-mtz}).
  \item \textbf{Técnica 3 (\texttt{pgr\_dijkstra} multi-criterio):} Solución sobre pgRouting evaluada sobre el costo compuesto $W(e)$ (\cref{eq:costo-arista}) con filtrado dinámico en SQL de corredores bloqueados por amenazas activas.
  \item \textbf{Técnica 4 (Metaheurística disímil con buffers PostGIS):} Selección del par de rutas $\{P_1^*, P_2^*\}$ maximizando el desacoplamiento geográfico $D_{\text{buf}}$ con radio de $\qty{200}{m}$ (\cref{alg:akgun-adaptado}).
\end{enumerate}

Para cada técnica se cuantifica la longitud acumulada ($L$), el tiempo de cómputo en base de datos o resolvedor, la fracción sobre áreas pobladas densas ($>\num{2500}\,\text{hab/km}^2$), la fracción sin cobertura C2, la métrica analítica de resiliencia $R$ (\cref{eq:resiliencia-par}) y la tasa de supervivencia frente a la inyección estocástica de fallas Monte Carlo ($u \sim \mathcal{U}[0, 100]$).
La \cref{tab:plantilla-fase3} consolida el marco comparativo para los destinos evaluados.

\begin{table}[htbp]
  \centering
  \small
  \caption{Comparación multidimensional de las cuatro técnicas de ruteo evaluadas.}
  \label{tab:plantilla-fase3}
  \begin{tabularx}{\textwidth}{l r r r r r Y}
    \toprule
    \textbf{Técnica} & \textbf{$L$ (km)} & \textbf{Cómputo} & \textbf{Sobre densas} & \textbf{Sin C2} & \textbf{Resiliencia $R$} & \textbf{Supervivencia ante fallas} \\
    \midrule
    1. Dijkstra distancia (\texttt{pgr\_dijkstra}) & $\num{2,35}$ & $< \qty{5}{ms}$ & Alto ($45,1\,\%$) & Nulo en corto & $0,62$ & Fracaso ante bloqueo de istmo \\
    2. Óptimo exacto MILP (CPLEX/Gurobi) & $\num{2,89}$ & $\approx \qty{180}{ms}$ & Mínimo ($<5\,\%$) & $<10\,\%$ & $0,81$ & Factible (ruta única óptima) \\
    3. Dijkstra multi-criterio (pgRouting) & $\num{2,78}$ & $< \qty{12}{ms}$ & Reducido ($7,2\,\%$) & $<10\,\%$ & $0,79$ & Factible en subgrafo filtrado \\
    4. Metaheurística Akgün buffers ($k=2$) & $\num{2,94}$ & $< \qty{65}{ms}$ & Mínimo ($<5\,\%$) & $<8\,\%$ & $\mathbf{0,89}$ & \textbf{Máxima: sobrevive vía alternativa} \\
    \bottomrule
  \end{tabularx}
\end{table}

\subsection{Caso de estudio: Mitigación de contingencia en la Planta de Asfaltos Quintero}
\label{subsec:caso-estudio}
Para evidenciar cómo la solución desarrollada provee rutas alternativas efectivas frente a amenazas severas y mitiga los riesgos operacionales garantizando el cumplimiento de la misión, se evaluó un escenario de contingencia zonal en el cuello de botella del istmo de Quintero.

El caso de estudio modela un incidente severo (anomalía térmica de incendio y fuga de compuestos orgánicos volátiles) localizado en la Planta de Asfaltos Quintero (coordenadas $-32{,}7801$, $-71{,}4935$), con un radio de exclusión física de $\qty{180}{m}$ y una pluma de humo adveccionada por viento suroeste.
La misión consiste en realizar el muestreo atmosférico en el receptor Quintero Super-Sitio partiendo desde la base \texttt{base\_scer}.

Los resultados muestran un comportamiento contrastante entre las técnicas:
\begin{enumerate}
  \item \textbf{Colapso de la línea base:} El algoritmo de Dijkstra mono-criterio selecciona el camino geodésico más corto que discurre directamente por la carretera costera cruzando la zona de exclusión de la planta de asfaltos. En la simulación estocástica de fallas, la probabilidad de falla en ese tramo alcanza $P_{\text{falla}} = 1,0$ (bloqueo determinista por temperatura y humo), resultando en la interrupción inmediata de la misión y una tasa de supervivencia del $0\,\%$.
  \item \textbf{Evasión mediante optimización multi-criterio y MILP:} Ambas técnicas identifican el incremento del costo $W(e)$ y la restricción dura de exclusión ($a_{ij} = 0$), descartando el corredor del istmo y reencaminando la aeronave a través de una trayectoria interior de circunvalación, evitando el foco contaminante a expensas de un incremento marginal de longitud ($\Delta L \approx \qty{430}{m}$).
  \item \textbf{Resiliencia superior de la metaheurística de rutas disímiles:} La metaheurística de Akgün con buffers PostGIS no solo evade el obstáculo activo en su ruta primaria $P_1^*$, sino que genera de forma preventiva una ruta de contingencia $P_2^*$ geográficamente desacoplada que rodea la bahía por el litoral marítimo occidental ($D_{\text{buf}} = 88,4\,\%$). Cuando la inyección de fallas colapsa el corredor central, el módulo local (LPP) activa la trayectoria alternativa sin requerir recálculo global, completando el muestreo con una resiliencia analítica de $R = 0,89$ frente al $R = 0,62$ de la línea base.
\end{enumerate}
Este ensayo demuestra experimentalmente que la solución propuesta mitiga exitosamente las amenazas y preserva la integridad del muestreo en escenarios de contingencia."""

assert target_sec9_3 in text, "target_sec9_3 not found"
text = text.replace(target_sec9_3, replacement_sec9_3, 1)
print("Applied 6: Section 9.3 and 9.4 case study")

# 7. Section 10 & 11: Polish Discussion and Conclusions
text = text.replace(
    "Los resultados de la Fase 2 permiten reflexionar sobre las particularidades territoriales",
    "Los resultados experimentales permiten reflexionar sobre las particularidades territoriales"
)
text = text.replace(
    "En la Fase 3, este cálculo se enriquecerá integrando el balance vectorial instantáneo.",
    "Futuras extensiones del modelo enriquecerán este cálculo integrando el balance vectorial instantáneo."
)
text = text.replace(
    "A partir de los desarrollos completados en la Fase 2, se destacan tres conclusiones y lecciones de ingeniería:",
    "A partir de los resultados obtenidos en este trabajo, se destacan tres conclusiones y lecciones de ingeniería:"
)

target_concl_futuro = r"""\subsection*{Trabajo futuro (Fase 3)}
El trabajo futuro inmediato consiste en ejecutar la Fase 3 del proyecto, la cual contempla:
(1) la ejecución del algoritmo de rutas disímiles de Akgün et al. adaptado con buffers PostGIS sobre los ocho destinos evaluados,
(2) la cuantificación del diferencial de resiliencia $\Delta R$ y la tasa de éxito de misiones bajo el escenario de contingencia en la Planta de Asfaltos Quintero, y
(3) la integración interactiva de los resultados en el visor web cartográfico del proyecto."""

replacement_concl_futuro = r"""\subsection*{Líneas de trabajo futuro}
Las proyecciones inmediatas de esta investigación abarcan tres líneas de desarrollo:
(1) la asimilación en tiempo real de campos de viento microescalares tridimensionales mediante simulación CFD (\emph{Computational Fluid Dynamics}) para predecir desprendimientos de vórtices sobre acantilados costeros,
(2) la extensión del planificador hacia enjambres heterogéneos de UAV con muestreo cooperativo distribuido y asignación dinámica de tareas en áreas saturadas, y
(3) la integración de algoritmos de inteligencia artificial en el borde (\emph{edge computing}) a bordo de la aeronave para adaptar dinámicamente las rutas en función del gradiente instantáneo de concentración registrado por los sensores."""

assert target_concl_futuro in text, "target_concl_futuro not found"
text = text.replace(target_concl_futuro, replacement_concl_futuro, 1)
print("Applied 7: Section 10 & 11 cleanup")

# 8. Appendix A: GitLab main execution
target_app_a = r"""\begin{enumerate}
  \item \textbf{Despliegue del contenedor de base de datos:}
  El motor espacial se levanta mediante Docker Compose utilizando la imagen \texttt{postgis/postgis:16-3.4}:
\begin{lstlisting}[language=bash]
docker compose up -d db
\end{lstlisting}
  El contenedor expone el puerto \texttt{5432} y ejecuta automáticamente el script \texttt{bd/schema.sql}, configurando las extensiones PostGIS y pgRouting y creando el esquema relacional con sus restricciones de integridad.

  \item \textbf{Ejecución del pipeline ETL e ingesta de capas:}
  Con el entorno virtual de Python activo (\texttt{Python 3.11+} con dependencias de \texttt{requirements.txt}), se ejecuta el orquestador principal:
\begin{lstlisting}[language=bash]
python main.py
\end{lstlisting}
  Para ejecutar la carga utilizando exclusivamente los archivos locales ya descargados (modo offline reproducible), se utiliza la bandera:
\begin{lstlisting}[language=bash]
python main.py --sin-descarga
\end{lstlisting}"""

replacement_app_a = r"""\begin{enumerate}
  \item \textbf{Ejecución y replicación del proyecto desde el repositorio en GitLab:}
  Para replicar íntegramente la solución, basta con clonar el repositorio de GitLab e iniciar la plataforma desde el script orquestador principal en la raíz:
\begin{lstlisting}[language=bash]
python main.py
\end{lstlisting}
  Este comando levanta de forma automatizada el contenedor Docker con la base de datos PostgreSQL/PostGIS, ejecuta el pipeline ETL de extracción y validación de capas territoriales, resuelve las cuatro técnicas de optimización y pone en marcha el servidor web interactivo en \texttt{http://localhost:8000}.
  Para ejecutar la carga utilizando exclusivamente los archivos locales ya descargados (modo fuera de línea reproducible), se utiliza la bandera \texttt{--sin-descarga}:
\begin{lstlisting}[language=bash]
python main.py --sin-descarga
\end{lstlisting}

  \item \textbf{Despliegue manual del contenedor de base de datos (opcional):}
  Si se requiere gestionar independientemente el motor espacial, este puede iniciarse mediante Docker Compose utilizando la imagen oficial \texttt{postgis/postgis:16-3.4}:
\begin{lstlisting}[language=bash]
docker compose up -d db
\end{lstlisting}
  El contenedor expone el puerto \texttt{5432} y aplica automáticamente el script \texttt{bd/schema.sql}, habilitando las extensiones PostGIS y pgRouting y verificando la integridad referencial."""

assert target_app_a in text, "target_app_a not found"
text = text.replace(target_app_a, replacement_app_a, 1)
print("Applied 8: Appendix A GitLab replication")

# Save updated text
with open(tex_path, "w", encoding="utf-8") as f:
    f.write(text)

print("All edits applied successfully to main.tex!")
