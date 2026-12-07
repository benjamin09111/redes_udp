// =============================================================================
// sensibilidad_auxiliar.cjs · Justificación empírica de los parámetros auxiliares
// -----------------------------------------------------------------------------
// Cada parámetro de la lista no tiene una fuente que fije su valor; se elige un valor de trabajo y se
// verifica cuánto cambian las conclusiones al variarlo, una a la vez. Salidas por escenario:
//   ranking_igual   estaciones (de 8) en que la técnica más resiliente no cambia respecto del base
//   dR_t4_t1        ΔR medio T4−T1 sobre estaciones donde ambas misiones son volables
//   t4_si_t1_no     estaciones que sólo T4 completa
//   ganancia_t4_t3  ganancia media de T4 sobre T3
//   bat_greda       fracción de batería de T4 hacia La Greda
// Además cuenta cuántas aristas activan la cota inferior W ≥ 0,1·L.
// Salida: IEEE_paper/resultados/sensibilidad_auxiliar.{csv,md}
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const MET = cargarDatos.meteorologiaTipica();
const RAIZ = path.resolve(__dirname, '..');

const PARAMETROS = [
  { clave: 'recompensa_fraccion', ruta: ['algoritmo', 'recompensa_fraccion'], valores: [0, 0.25, 0.5, 0.75], nombre: 'Bonificación B(e) = b·L·f_cono (b)' },
  { clave: 'cono_sotavento_grados', ruta: ['umbrales', 'cono_sotavento_grados'], valores: [15, 30, 60], nombre: 'Semiángulo del cono a sotavento (°)' },
  { clave: 'cono_sotavento_km', ruta: ['umbrales', 'cono_sotavento_km'], valores: [2, 4, 8], nombre: 'Alcance del cono a sotavento (km)' },
  { clave: 'radio_colision_obstaculo_m', ruta: ['uav', 'radio_colision_obstaculo_m'], valores: [25, 50, 100], nombre: 'Radio de colisión de obstáculos (m)' },
  { clave: 'margen_vertical_obstaculo_m', ruta: ['uav', 'margen_vertical_obstaculo_m'], valores: [10, 20, 40], nombre: 'Margen vertical sobre obstáculos (m)' },
  { clave: 'paso_exposicion_m', ruta: ['algoritmo', 'paso_exposicion_m'], valores: [25, 50, 100], nombre: 'Paso de discretización de la exposición (m)' },
  { clave: 'velocidad_ascenso_ms', ruta: ['uav', 'velocidad_ascenso_ms'], valores: [1.5, 3, 6], nombre: 'Velocidad de ascenso del terreno (m/s)' },
  { clave: 'tolerancia_costo', ruta: ['algoritmo', 'tolerancia_costo'], valores: [0.15, 0.3, 0.6], nombre: 'Tolerancia de costo de T4' },
  { clave: 'factor_penalizacion_p', ruta: ['algoritmo', 'factor_penalizacion_p'], valores: [2, 4, 10], nombre: 'Factor de penalización IPM p' },
];
const ESCENARIOS = ['nominal', 'contingencia'];

function evaluar(c, clave) {
  const esc = c.escenarios[clave];
  const g = Motor.construirGrafo(datos, c, { activos: esc.activos, contingencia: esc.contingencia, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  const o = g.nodosPorCode[c.algoritmo.origen_default].id;
  const volable = (r) => { if (!r) return false; const ev = Motor.evaluarRuta(g, r); return ev.factible && !ev.atraviesaBloqueo; };
  const res = Object.values(g.nodos).filter((n) => n.category === 'sinca').map((n) => {
    const t1 = Motor.rutasDistancia(g, o, n.id), t3 = Motor.dijkstra(g, o, n.id, Motor.costoRiesgo), t4 = Motor.rutasDisimiles(g, o, n.id);
    const Rp = (x, rr) => (rr[0] && volable(rr[0]) ? (x.par ? x.par.R : Motor.evaluarRuta(g, rr[0]).resiliencia) : 0);
    const R = { t1: Rp(t1, t1.rutas), t3: volable(t3) ? Motor.evaluarRuta(g, t3).resiliencia : 0, t4: Rp(t4, t4.rutas) };
    const mejor = Object.entries(R).reduce((a, b) => (b[1] > a[1] + 1e-9 ? b : a))[0];
    const bat = t4.rutas[0] ? Motor.evaluarRuta(g, t4.rutas[0]).fraccionBateria : null;
    return { destino: n.code, R, mejor: R[mejor] > 0 ? mejor : 'ninguna', bat };
  });
  const beta = c.algoritmo.beta, fmin = c.algoritmo.factor_w_minimo;
  const acotadas = g.aristas.filter((a) => a.L + beta * Math.max(a.lambdaUV, a.lambdaVU) * a.Lkm - a.recompensa < fmin * a.L).length;
  return { res, acotadas, nAristas: g.aristas.length };
}
function resumen(ev, ref) {
  const r = ev.res;
  const valid = r.filter((x) => x.R.t1 > 0 && x.R.t4 > 0);
  const conT4 = r.filter((x) => x.R.t4 > 0);
  const greda = r.find((x) => x.destino === 'sinca_la_greda');
  return {
    ranking_igual: r.filter((x, i) => x.mejor === ref.res[i].mejor).length,
    dR_t4_t1: valid.length ? valid.reduce((a, x) => a + x.R.t4 - x.R.t1, 0) / valid.length : null,
    t4_si_t1_no: r.filter((x) => x.R.t4 > 0 && x.R.t1 === 0).length,
    ganancia_t4_t3: conT4.length ? conT4.reduce((a, x) => a + x.R.t4 - x.R.t3, 0) / conT4.length : null,
    bat_greda: greda && greda.bat != null ? greda.bat : null,
    aristas_con_cota_W: ev.acotadas,
  };
}

const base = Object.fromEntries(ESCENARIOS.map((e) => [e, evaluar(cfg, e)]));
const filas = [];
for (const e of ESCENARIOS) {
  filas.push({ escenario: e, parametro: 'valor de trabajo', valor: '—', ...resumen(base[e], base[e]) });
  for (const p of PARAMETROS) for (const v of p.valores) {
    const c = JSON.parse(JSON.stringify(cfg));
    let ref = c; p.ruta.slice(0, -1).forEach((k) => { ref = ref[k]; }); ref[p.ruta[p.ruta.length - 1]] = v;
    filas.push({ escenario: e, parametro: p.nombre, valor: v, ...resumen(evaluar(c, e), base[e]) });
  }
}
const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
const r4 = (x) => (x == null ? '' : typeof x === 'number' ? +x.toFixed(4) : x);
const cols = Object.keys(filas[0]);
fs.writeFileSync(path.join(dir, 'sensibilidad_auxiliar.csv'), [cols.join(','), ...filas.map((f) => cols.map((c) => r4(f[c])).join(','))].join('\n') + '\n');
const md = ['# Sensibilidad de los parámetros auxiliares (una a la vez)\n',
  'ranking = estaciones (de 8) donde la técnica más resiliente no cambia; ΔR = media T4−T1 sobre estaciones volables para ambas; T4 sí / T1 no = estaciones que sólo T4 completa; ganancia = T4−T3; bat. = fracción de batería de T4 a La Greda; cota W = aristas donde se activa W ≥ 0,1·L.\n',
  '| Escenario | Parámetro | Valor | Ranking igual | ΔR T4−T1 | T4 sí / T1 no | Ganancia T4−T3 | Bat. La Greda | Aristas con cota W |', '|---|---|---:|---:|---:|---:|---:|---:|---:|'];
filas.forEach((f) => md.push(`| ${f.escenario} | ${f.parametro} | ${f.valor} | ${f.ranking_igual} | ${r4(f.dR_t4_t1)} | ${f.t4_si_t1_no} | ${r4(f.ganancia_t4_t3)} | ${r4(f.bat_greda)} | ${f.aristas_con_cota_W} |`));
fs.writeFileSync(path.join(dir, 'sensibilidad_auxiliar.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
