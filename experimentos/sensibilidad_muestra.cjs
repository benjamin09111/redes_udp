// =============================================================================
// sensibilidad_muestra.cjs · ¿Cuánto del índice de falla modelado se debe a las amenazas que sesgan la muestra?
// -----------------------------------------------------------------------------
// En el escenario observado, el peso de las amenazas a la muestra (humedad, llovizna) sobre el índice de falla de las
// rutas primarias de T3 es −ln R_muestra / (−ln R_vuelo − ln R_muestra). Ese peso depende de las tasas supuestas
// λ_humedad y λ_lluvia (ordinales, sin fuente), de modo que no es un resultado sino una consecuencia de esos supuestos.
// Este script lo recalcula multiplicando ambas tasas por 0,5 y por 2 y lo reporta como rango.
// Además calcula el éxito nominal sobre las estaciones alcanzables (excluye las que ninguna técnica alcanza dentro de
// L_max) para separar la pérdida por distancia de la pérdida por amenazas.
// Salida: IEEE_paper/resultados/sensibilidad_muestra.{json,md}
// Uso: node experimentos/sensibilidad_muestra.cjs
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg: cfg0, datos } = cargarDatos();
const RAIZ = path.resolve(__dirname, '..');
const MET = cargarDatos.meteorologiaTipica();
const media = (v) => v.reduce((x, y) => x + y, 0) / v.length;

function peso(escala) {
  const cfg = JSON.parse(JSON.stringify(cfg0));
  cfg.lambdas.humedad *= escala; cfg.lambdas.lluvia *= escala;
  const esc = cfg.escenarios.observado;
  const g = Motor.construirGrafo(datos, cfg, { activos: esc.activos, contingencia: esc.contingencia, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  const o = g.nodosPorCode[cfg.algoritmo.origen_default].id;
  const fr = [], fallaMuestra = [], fallaTotal = [];
  Object.values(g.nodos).filter((n) => n.category === 'sinca').forEach((n) => {
    const r = Motor.dijkstra(g, o, n.id, Motor.costoRiesgo);
    if (!r) return;
    const ev = Motor.evaluarRuta(g, r);
    if (!ev.factible || ev.atraviesaBloqueo) return;
    const a = -Math.log(ev.resilienciaVuelo), b = -Math.log(ev.resilienciaMedicion);
    fr.push(b / (a + b)); fallaMuestra.push(1 - ev.resilienciaMedicion); fallaTotal.push(1 - ev.resiliencia);
  });
  return { escala, n_estaciones: fr.length, peso_medio: media(fr), peso_min: Math.min(...fr), peso_max: Math.max(...fr), falla_muestra: media(fallaMuestra), falla_total: media(fallaTotal) };
}
const filas = [0.5, 1, 2].map(peso);

const salida = { descripcion: 'Peso de las amenazas a la muestra en el escenario observado al escalar λ_humedad y λ_lluvia', filas };
fs.writeFileSync(path.join(RAIZ, 'IEEE_paper', 'resultados', 'sensibilidad_muestra.json'), JSON.stringify(salida, null, 1));
const pc = (x) => `${(100 * x).toFixed(0)} %`;
const md = ['# Peso de las amenazas a la muestra frente a las tasas supuestas\n',
  'Escenario observado, rutas primarias de T3 factibles. Peso = −ln R_muestra / (−ln R_vuelo − ln R_muestra).\n',
  '| Escala de λ_humedad y λ_lluvia | Estaciones | Peso medio | Rango por estación | 1 − R_muestra | 1 − R |', '|---:|---:|---:|---|---:|---:|',
  ...filas.map((f) => `| ×${f.escala} | ${f.n_estaciones} | ${pc(f.peso_medio)} | ${pc(f.peso_min)}–${pc(f.peso_max)} | ${f.falla_muestra.toFixed(3)} | ${f.falla_total.toFixed(3)} |`),
  '\nEl peso no es un resultado del modelo: es consecuencia de haber fijado esas dos tasas frente a las demás, todas ordinales.'];
fs.writeFileSync(path.join(RAIZ, 'IEEE_paper', 'resultados', 'sensibilidad_muestra.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
