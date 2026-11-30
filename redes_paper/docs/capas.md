# Capas de metadata y amenazas — ligadas a la medición

Estado: **propuesta, pendiente de confirmación del equipo** (actualizada 2026-11-02).

Criterio (feedback del profesor): el problema es **medir bien**. Cada capa debe responder qué le hace
a la medición. La seguridad del vuelo importa, pero como consecuencia: un dron que no llega o se cae
tampoco mide. Mínimo 4 capas de cada tipo (pauta, ítems 3 y 4).

## Qué es cada cosa en la red

- **Infraestructura** = la red misma: nodos (base, fuentes, receptores, estaciones, control, paso)
  y aristas (corredores de vuelo). Es la topología G = (V, E).
- **Metadata** = información casi estática que **nutre** la red: no agrega nodos ni aristas, les
  agrega **atributos**. Algunas capas tienen geometría propia (polígonos de manzanas, puntos de
  antenas), pero entran al ruteo por cruce espacial: cada arista o nodo hereda un valor
  (p. ej. "km de esta arista sobre manzanas densas", "pendiente", "fracción con cobertura C2").
- **Amenaza (falla)** = información dinámica, con fecha y hora, que cambia **el peso o la
  disponibilidad** de aristas y nodos durante una ventana de tiempo, o invalida la muestra tomada ahí.

## Amenazas (n-fallas)

| # | Amenaza | Variable (Open-Meteo u otra) | Efecto en la medición | Efecto en la aeronave | Efecto en el grafo |
|---|---|---|---|---|---|
| A1 | Incendio activo | NASA FIRMS (VIIRS 375 m) | El humo de biomasa aporta MP y COV: confunde la pluma industrial | Turbulencia, visibilidad, aeronaves de combate de incendios | Dura en el área de exclusión; muestras a sotavento marcadas |
| A2 | Viento | `wind_speed`, `wind_gusts`, `wind_direction` | Desplaza y diluye la pluma; impide el *hover* de muestreo | Sobre el límite (12 m/s) no vuela; en contra reduce alcance | Dura sobre umbral; blanda por energía |
| A3 | Humedad relativa | `relative_humidity` | Crecimiento higroscópico: el sensor óptico sobrestima MP | Ninguno | Blanda; muestras de MP corregidas o marcadas |
| A4 | Niebla | `visibility` | Gotas en la toma de muestra, condensación en sensores | Pérdida de línea de vista (VLOS) | Dura bajo el umbral de visibilidad |
| A5 | Lluvia | `precipitation` | Lavado húmedo: abate partículas y gases solubles (SO₂); la muestra no representa la condición normal | Agua en la aeronave (IP55) | No-go durante la lluvia; marca de "atmósfera lavada" si llovió en las horas previas |

### ¿Humedad, niebla y lluvia no son lo mismo?

No. Las tres involucran agua, pero son fenómenos físicos distintos, con variable, umbral y acción
distintos:

| | Humedad | Niebla | Lluvia |
|---|---|---|---|
| Estado del agua | Vapor (gas, invisible) | Gotas microscópicas suspendidas | Gotas grandes que caen |
| Variable | Humedad relativa (%) | Visibilidad (m) | Precipitación (mm/h) |
| A quién afecta | Solo a la medición | Al vuelo y al sensor | A la medición y al vuelo |
| Ejemplo en Quintero | 85 % de humedad sin niebla: se vuela, pero el MP sale inflado | Camanchaca costera sin lluvia: tierra adentro despejado | Frente frontal de invierno |

Están correlacionadas (la niebla implica humedad alta), pero ninguna implica a las otras. Para que un
evaluador no las vea como duplicadas, **cada una se mide con su propia variable**: la niebla con
`visibility` y no con "humedad ≥ 95 %", como hacía el código de la Fase 2.

### ¿La lluvia sirve en tiempo real?

Sí, en el mismo sentido que el viento: ambos vienen de Open-Meteo (pronóstico horario con dato
actual), no de un sensor del dron. Antes del vuelo (GPP) se usa el pronóstico; durante el vuelo (LPP)
se refresca. Pero hay tres diferencias que deben quedar escritas:

1. **Es casi uniforme a la escala de la bahía.** La zona mide ~15 km y la resolución del modelo es de
   kilómetros: si llueve, llueve en toda la grilla. Por eso la lluvia funciona como **no-go de la
   misión** y no como algo que cambie qué ruta conviene. Las amenazas que realmente diferencian rutas
   son las heterogéneas en el espacio: incendio (local), niebla (costa vs. interior) y viento (costa
   vs. cerros).
2. **Su efecto principal sobre la medición es posterior**: tras la lluvia, la atmósfera queda lavada
   por horas. Eso es una marca sobre la ventana de muestreo, no sobre una arista.
3. **Es estacional.** En Quintero llueve casi solo en invierno. En una corrida real de noviembre
   estará inactiva, así que en los experimentos se evalúa como **escenario simulado**, declarado como
   tal.

Conclusión: con A1–A4 ya hay 4 amenazas distintas. La lluvia (A5) es opcional. Suma valor a la
medición, pero no al ruteo. Si se incluye, se presenta con su rol real (no-go y validez de la
muestra).

Descartadas: altura de capa de mezcla (decide la cota de vuelo, no elimina aristas: va en el modelo
de medición); aerosol marino y buques (sin datos abiertos directos); ADS-B (el único evento era
sintético); `sismo` (sin relación con la medición, **sacarlo de `parametros.json`**).

## Metadata (atributos que nutren la red)

| # | Metadata | Atributo que agrega | Qué aporta a la medición | Rol en el ruteo | Fuente |
|---|---|---|---|---|---|
| M1 | Calidad del aire (SINCA) | Nodo-estación: concentración actual por contaminante | Dónde está la contaminación hoy; punto de co-localización para validar el dron contra la estación | Recompensa R(d) | API SINCA (MMA) |
| M2 | Fuentes de emisión | Nodo-fuente: altura de chimenea, contaminante, estado (activa/cerrada). Arista: si cae en el corredor a sotavento | Dónde nace la pluma, a qué altura y qué medir en cada nodo | Define aristas de muestreo; las chimeneas bloquean aristas | RETC (MMA) / SNIFA + OSM — VERIFICAR datos RETC |
| M3 | Relieve (SRTM) | Arista: perfil de cota, pendiente, ascenso acumulado | Altura sobre el suelo constante, así las muestras son comparables; techo legal medido sobre el suelo | Penaliza ascenso (energía); verifica cota | OpenTopoData SRTM 30 m |
| M4 | Población y receptores (INE) | Arista: km sobre manzanas densas. Nodo-receptor: población expuesta | Dónde importa medir: escuelas, salud, zonas que reciben la fumigación | Prioridad de muestreo y penalización por riesgo en tierra (SORA) | INE Censo 2017 |
| M5 | Cobertura celular (C2) | Arista: fracción con cobertura | Transmitir muestras y telemetría; vínculo con la medición más débil | Penaliza tramos sin cobertura | OSM / OpenCelliD |

**Idea clave:** la dirección del viento (A2) junto con las fuentes (M2) definen el **corredor a
sotavento**. Las aristas dentro de ese corredor (p. ej. ±20° del eje del viento desde cada fuente
activa) se marcan como *aristas de muestreo*: el dron las vuela lento o hace *hover*. Así la metadata
no solo protege el vuelo, sino que decide dónde vale la pena medir.
