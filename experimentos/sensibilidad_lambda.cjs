// =============================================================================
// sensibilidad_lambda.cjs · Robustez de las conclusiones frente a las tasas λ_f supuestas (C3)
// -----------------------------------------------------------------------------
// Las tasas de falla por factor (λ_incendio, λ_urbana, …) no tienen valores publicados para este
// contexto: son supuestos ordinales. Este experimento multiplica cada λ_f por 0,5 y por 2 (de a
// uno) y verifica si cambian las conclusiones:
//   (1) qué técnica es la más resiliente en cada estación (ranking),
//   (2) el signo y la magnitud media de ΔR = R(par T4) − R(par T1),
//   (3) la ganancia media de T4 sobre T3 (valor de la ruta de respaldo).
// Salida: IEEE_paper/resultados/sensibilidad_lambda.{csv,md}
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const MET = cargarDatos.meteorologiaTipica();
const RAIZ = path.resolve(__dirname, '..');

const FACTORES = ['base', 'incendio', 'urbana', 'sin_cobertura', 'viento', 'humedad', 'lluvia'];
const MULT = [0.5, 2];
const ESCENARIOS = ['nominal', 'contingencia'];

function evaluar(c, claveEsc) {
  const esc = c.escenarios[claveEsc];
  const g = Motor.construirGrafo(datos, c, { activos: esc.activos, contingencia: esc.contingencia, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  const o = g.nodosPorCode[c.algoritmo.origen_default].id;
  return Object.values(g.nodos).filter((n) => n.category === 'sinca').map((n) => {
    const volable = (r) => { if (!r) return false; const ev = Motor.evaluarRuta(g, r); return ev.factible && !ev.atraviesaBloqueo; };
    const t1 = Motor.rutasDistancia(g, o, n.id);
    const t3 = Motor.dijkstra(g, o, n.id, Motor.costoRiesgo);
    const t4 = Motor.rutasDisimiles(g, o, n.id);
    const R = {
      t1: t1.rutas[0] && volable(t1.rutas[0]) ? (t1.par ? t1.par.R : Motor.evaluarRuta(g, t1.rutas[0]).resiliencia) : 0,
      t3: volable(t3) ? Motor.evaluarRuta(g, t3).resiliencia : 0,
      t4: t4.rutas[0] && volable(t4.rutas[0]) ? (t4.par ? t4.par.R : Motor.evaluarRuta(g, t4.rutas[0]).resiliencia) : 0,
    };
    const mejor = Object.entries(R).reduce((a, b) => (b[1] > a[1] + 1e-9 ? b : a))[0];
    return { destino: n.code, R, mejor: R[mejor] > 0 ? mejor : 'ninguna' };
  });
}

const base = Object.fromEntries(ESCENARIOS.map((e) => [e, evaluar(cfg, e)]));
const filas = [];
const resumen = (res, ref) => {
  const valid = res.filter((r) => r.R.t1 > 0 && r.R.t4 > 0);
  const conT4 = res.filter((r) => r.R.t4 > 0);
  return {
    ranking_igual: res.filter((r, i) => r.mejor === ref[i].mejor).length,
    dR_t4_t1_medio: valid.length ? valid.reduce((a, r) => a + (r.R.t4 - r.R.t1), 0) / valid.length : null,
    t4_volable_t1_no: res.filter((r) => r.R.t4 > 0 && r.R.t1 === 0).length,
    ganancia_t4_t3_media: conT4.length ? conT4.reduce((a, r) => a + (r.R.t4 - r.R.t3), 0) / conT4.length : null,
  };
};
for (const e of ESCENARIOS) {
  const r0 = resumen(base[e], base[e]);
  filas.push({ escenario: e, factor: '—', multiplicador: 1, ...r0 });
  for (const f of FACTORES) for (const m of MULT) {
    const c = JSON.parse(JSON.stringify(cfg));
    c.lambdas[f] *= m;
    filas.push({ escenario: e, factor: f, multiplicador: m, ...resumen(evaluar(c, e), base[e]) });
  }
}

// λ_base según la literatura: Petritoli et al. (2018) reportan 30,23 FIT (fallas por 10^6 h) para un dron
// comercial; a 15 m/s (54 km/h) son 30,23e-6 / 54 ≈ 5,6e-7 fallas/km, unas 9000 veces menos que el valor
// de trabajo (0,005). Se verifica que las conclusiones se mantienen con ese valor.
for (const e of ESCENARIOS) {
  const c = JSON.parse(JSON.stringify(cfg));
  c.lambdas.base = 30.23e-6 / 54;
  filas.push({ escenario: e, factor: 'base (hardware, Petritoli)', multiplicador: +(c.lambdas.base / cfg.lambdas.base).toExponential(2), ...resumen(evaluar(c, e), base[e]) });
}

const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
const cols = Object.keys(filas[0]);
const r4 = (x) => (x == null ? '' : typeof x === 'number' ? +x.toFixed(4) : x);
fs.writeFileSync(path.join(dir, 'sensibilidad_lambda.csv'), [cols.join(','), ...filas.map((f) => cols.map((c) => r4(f[c])).join(','))].join('\n') + '\n');
const md = ['# Sensibilidad a las tasas λ_f supuestas (×0,5 y ×2, una a la vez)\n',
  'Ranking = estaciones (de 8) en que la técnica más resiliente no cambia respecto del valor base. ΔR T4−T1 = media sobre estaciones donde ambas misiones son volables. T4 volable y T1 no = estaciones donde sólo la propuesta completa la misión.\n',
  '| Escenario | Factor | × | Ranking igual (de 8) | ΔR T4−T1 medio | T4 volable y T1 no | Ganancia T4−T3 media |', '|---|---|---:|---:|---:|---:|---:|'];
filas.forEach((f) => md.push(`| ${f.escenario} | ${f.factor} | ${f.multiplicador} | ${f.ranking_igual} | ${r4(f.dR_t4_t1_medio)} | ${f.t4_volable_t1_no} | ${r4(f.ganancia_t4_t3_media)} |`));
fs.writeFileSync(path.join(dir, 'sensibilidad_lambda.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
