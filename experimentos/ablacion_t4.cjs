// =============================================================================
// ablacion_t4.cjs · Comparación justa de pares de rutas ante amenazas zonales aleatorias
// -----------------------------------------------------------------------------
// Para cada escenario × estación SINCA compara el par Dijkstra por distancia (T1, k=2) con el
// par de T4 bajo tres criterios de selección de P2, usando:
//   (a) R analítica del par (fallas independientes por arista)
//   (b) Monte Carlo con fallas independientes
//   (c) Monte Carlo zonal: además, un evento circular aleatorio (radio 180 / 450 / 1000 m) que
//       ninguna técnica conoce al planificar (responde a "la comparación no es justa").
// Salida: IEEE_paper/resultados/ablacion_t4.{csv,md}
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const RAIZ = path.resolve(__dirname, '..');
const N = cfg.simulacion.n_experimentos;
const SEM = cfg.simulacion.semilla;
const RADIOS = cfg.simulacion.radios_zonales_m;
const CRITERIOS = ['dbuf', 'rpar', 'rpar_dmin'];

const filas = [];
for (const [claveEsc, esc] of Object.entries(cfg.escenarios)) {
  const g = Motor.construirGrafo(datos, cfg, { activos: esc.activos, contingencia: esc.contingencia });
  const o = g.nodosPorCode[cfg.algoritmo.origen_default].id;
  Object.values(g.nodos).filter((n) => n.category === 'sinca').forEach((n) => {
    const t1 = Motor.rutasDistancia(g, o, n.id);
    const cand = [{ id: 't1', rutas: t1.rutas, R: t1.par ? t1.par.R : t1.rutas[0] ? Motor.evaluarRuta(g, t1.rutas[0]).resiliencia : null }];
    CRITERIOS.forEach((c) => {
      const r = Motor.rutasDisimiles(g, o, n.id, { criterio: c });
      cand.push({ id: `t4_${c}`, rutas: r.rutas, R: r.par ? r.par.R : r.rutas[0] ? Motor.evaluarRuta(g, r.rutas[0]).resiliencia : null, D: r.Dbuf });
    });
    const tecs = cand.filter((x) => x.rutas.length).map((x) => ({
      id: x.id, rutas: x.rutas,
      factibles: x.rutas.map((r) => { const ev = Motor.evaluarRuta(g, r); return ev.factible && !ev.atraviesaBloqueo; }),
    }));
    if (!tecs.length) return;
    const mcI = Motor.monteCarlo(g, tecs, N, SEM);
    const mcZ = Motor.monteCarloZonal(g, tecs, N, SEM, RADIOS);
    cand.forEach((x) => {
      if (!mcI[x.id]) return;
      filas.push({
        escenario: claveEsc, destino: n.code, variante: x.id,
        R_analitica: x.R != null ? +x.R.toFixed(5) : null, D_buf: x.D != null ? +x.D.toFixed(4) : null,
        exito_mc_independiente: +mcI[x.id].exito.toFixed(5), exito_mc_zonal: +mcZ[x.id].exito.toFixed(5),
        ic95_zonal_inf: +mcZ[x.id].ic95[0].toFixed(5), ic95_zonal_sup: +mcZ[x.id].ic95[1].toFixed(5),
      });
    });
  });
}

const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
const cols = Object.keys(filas[0]);
fs.writeFileSync(path.join(dir, 'ablacion_t4.csv'), [cols.join(','), ...filas.map((f) => cols.map((c) => f[c] ?? '').join(','))].join('\n') + '\n');

const variantes = ['t1', ...CRITERIOS.map((c) => `t4_${c}`)];
const md = [`# Ablación del criterio de P2 (T4) frente al par Dijkstra por distancia (T1)\n`,
  `Monte Carlo N = ${N}, semilla ${SEM}; eventos zonales de radio ${RADIOS.join(' / ')} m.`,
  'Comparación **pareada**: sólo destinos donde las cuatro variantes tienen una ruta primaria volable (dentro de L_max y sin cruzar bloqueos).',
  'Δ = variante − T1, promediado sobre esos destinos; G/E/P = destinos donde la variante gana / empata (|Δ| < IC) / pierde frente a T1 en el MC zonal.\n',
  '| Escenario | Destinos | Variante | R analítica | Éxito MC indep. | Éxito MC zonal | Δ zonal vs T1 | G/E/P |', '|---|---:|---|---:|---:|---:|---:|---|'];
const resumen = {};
for (const esc of Object.keys(cfg.escenarios)) {
  const destinos = [...new Set(filas.filter((f) => f.escenario === esc).map((f) => f.destino))].filter((d) => {
    const x = filas.filter((f) => f.escenario === esc && f.destino === d);
    return variantes.every((v) => { const f = x.find((y) => y.variante === v); return f && f.exito_mc_independiente > 0; });
  });
  resumen[esc] = { destinos };
  variantes.forEach((v) => {
    const x = destinos.map((d) => filas.find((f) => f.escenario === esc && f.destino === d && f.variante === v));
    const b = destinos.map((d) => filas.find((f) => f.escenario === esc && f.destino === d && f.variante === 't1'));
    const m = (arr, k) => arr.reduce((a, f) => a + f[k], 0) / arr.length;
    const dz = x.map((f, i) => f.exito_mc_zonal - b[i].exito_mc_zonal);
    const tol = x.map((f) => (f.ic95_zonal_sup - f.ic95_zonal_inf));
    const g = dz.filter((d, i) => d > tol[i]).length, p = dz.filter((d, i) => d < -tol[i]).length;
    resumen[esc][v] = { R: m(x, 'R_analitica'), mcI: m(x, 'exito_mc_independiente'), mcZ: m(x, 'exito_mc_zonal'), dZ: dz.reduce((a, c) => a + c, 0) / dz.length };
    md.push(`| ${esc} | ${destinos.length} | ${v} | ${m(x, 'R_analitica').toFixed(4)} | ${m(x, 'exito_mc_independiente').toFixed(4)} | ${m(x, 'exito_mc_zonal').toFixed(4)} | ${v === 't1' ? '—' : (dz.reduce((a, c) => a + c, 0) / dz.length >= 0 ? '+' : '') + (dz.reduce((a, c) => a + c, 0) / dz.length).toFixed(4)} | ${v === 't1' ? '—' : `${g}/${destinos.length - g - p}/${p}`} |`);
  });
}
// Éxito de misión sobre TODAS las estaciones (una estación sin ruta volable cuenta como misión fallida).
const totalEstaciones = datos.nodos.features.filter((f) => f.properties.category === 'sinca').length;
md.push('\n## Éxito de misión sobre las 8 estaciones (MC zonal)\n', `| Escenario | ${variantes.join(' | ')} |`, `|---|${variantes.map(() => '---:').join('|')}|`);
for (const esc of Object.keys(cfg.escenarios)) {
  const ds = [...new Set(filas.filter((f) => f.escenario === esc).map((f) => f.destino))];
  const val = (v) => ds.reduce((a, d) => {
    const f = filas.find((y) => y.escenario === esc && y.destino === d && y.variante === v);
    return a + (f ? f.exito_mc_zonal : 0);
  }, 0) / totalEstaciones;
  resumen[esc].exito_8_estaciones = Object.fromEntries(variantes.map((v) => [v, +val(v).toFixed(4)]));
  md.push(`| ${esc} | ${variantes.map((v) => val(v).toFixed(4)).join(' | ')} |`);
}
fs.writeFileSync(path.join(dir, 'ablacion_t4.md'), md.join('\n') + '\n');
fs.writeFileSync(path.join(dir, 'ablacion_t4.json'), JSON.stringify(resumen, null, 1));
console.log(md.join('\n'));
