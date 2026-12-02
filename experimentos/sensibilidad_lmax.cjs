// =============================================================================
// sensibilidad_lmax.cjs · ¿Depende la conclusión del límite de alcance L_max?
// -----------------------------------------------------------------------------
// L_max es un límite operativo adoptado (10,5 km), no derivado de la autonomía (44 min a 15 m/s permiten
// ~19 km de ida). Se repite el escenario de contingencia y el nominal con L_max abstracto de 8, 10,5, 12 y
// 15 km (no son autorizaciones de vuelo) y se informa, en MC zonal sobre las 8 estaciones, la tasa de
// misiones completadas con conmutación ideal / reactiva de: T1h-k1, T1h-k2, T3-k1, T3-k2 y T4, y el efecto
// pareado de la redundancia (k2 − k1) y de la selección por confiabilidad (T4 − T3k2).
// Salida: IEEE_paper/resultados/sensibilidad_lmax.{csv,md}
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const MET = cargarDatos.meteorologiaTipica();
const RAIZ = path.resolve(__dirname, '..');
const N = cfg.simulacion.n_experimentos, SEM = cfg.simulacion.semilla, RADIOS = cfg.simulacion.radios_zonales_m;
const LMAX = [8, 10.5, 12, 15];
const ESC = ['nominal', 'contingencia'];

function dosRutas(g, o, d, costo) {
  const p1 = Motor.dijkstra(g, o, d, costo);
  if (!p1) return { rutas: [] };
  const usadas = new Set(p1.pasos.map((x) => x.arista.id));
  const p2 = Motor.dijkstra(g, o, d, (a, sn) => costo(a, sn) * (usadas.has(a.id) ? cfg.algoritmo.factor_penalizacion_p : 1));
  const distinta = p2 && p2.pasos.map((x) => x.arista.id).join('-') !== p1.pasos.map((x) => x.arista.id).join('-');
  return { rutas: distinta ? [p1, p2] : [p1] };
}
const filas = [];
for (const lmax of LMAX) for (const e of ESC) {
  const c = JSON.parse(JSON.stringify(cfg));
  c.uav.alcance_max_ida_km = lmax;
  const esc = c.escenarios[e];
  const g = Motor.construirGrafo(datos, c, { activos: esc.activos, contingencia: esc.contingencia, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  const o = g.nodosPorCode[c.algoritmo.origen_default].id;
  const dest = Object.values(g.nodos).filter((n) => n.category === 'sinca');
  const acc = {};
  const sumar = (id, mz, nEst) => { acc[id] = acc[id] || { I: 0, R: 0, D: [] }; acc[id].I += mz.exito; acc[id].R += mz.exitoReactivo; };
  const vec = {};
  dest.forEach((n) => {
    const costoH = (a) => (a.bloqueada ? Infinity : a.L0);
    const h2 = dosRutas(g, o, n.id, costoH), w2 = dosRutas(g, o, n.id, Motor.costoRiesgo), t4 = Motor.rutasDisimiles(g, o, n.id);
    const T = [
      ['t1h1', h2.rutas.slice(0, 1)], ['t1h', h2.rutas], ['t3k1', w2.rutas.slice(0, 1)], ['t3k2', w2.rutas], ['t4', t4.rutas],
    ].filter(([, r]) => r.length).map(([id, rutas]) => ({
      id, rutas, guardar: true,
      factibles: rutas.map((r) => { const ev = Motor.evaluarRuta(g, r); return ev.factible && !ev.atraviesaBloqueo; }),
    }));
    if (!T.length) return;
    const mz = Motor.monteCarloZonal(g, T, N, SEM, RADIOS);
    T.forEach((t) => { sumar(t.id, mz[t.id]); (vec[t.id] = vec[t.id] || []).push(mz[t.id]); });
    vec._m = vec._m || {};
    vec._m[n.id] = mz;
  });
  const media = (id, k) => (acc[id] ? acc[id][k] / dest.length : 0);
  // Contraste pareado b − a (misma lógica que ablacion_t4: varianza por estación, estaciones independientes).
  const contraste = (a, b, tag) => {
    let dif = 0, vs = 0;
    dest.forEach((n) => {
      const m = vec._m[n.id] || {};
      const va = m[a] && m[a][tag], vb = m[b] && m[b][tag];
      const len = (va || vb || { length: 0 }).length;
      if (!len) return;
      let sd = 0, sd2 = 0;
      for (let i = 0; i < len; i++) { const x = (vb ? vb[i] : 0) - (va ? va[i] : 0); sd += x; sd2 += x * x; }
      dif += sd / len; vs += (sd2 / len - (sd / len) ** 2) / len;
    });
    const d = dif / dest.length, se = Math.sqrt(vs) / dest.length;
    return { d, lo: d - 1.96 * se, hi: d + 1.96 * se };
  };
  const rd = contraste('t3k1', 't3k2', 'vec'), rr = contraste('t3k1', 't3k2', 'vecR');
  const sd = contraste('t3k2', 't4', 'vec'), sr = contraste('t3k2', 't4', 'vecR');
  filas.push({
    lmax_km: lmax, escenario: e,
    t1h1_ideal: media('t1h1', 'I'), t1h1_reac: media('t1h1', 'R'), t3k1_ideal: media('t3k1', 'I'), t3k1_reac: media('t3k1', 'R'),
    t3k2_ideal: media('t3k2', 'I'), t3k2_reac: media('t3k2', 'R'), t4_ideal: media('t4', 'I'), t4_reac: media('t4', 'R'),
    redundancia_ideal: rd.d, redundancia_ic: `${rd.lo.toFixed(4)};${rd.hi.toFixed(4)}`, redundancia_reac: rr.d, redundancia_reac_ic: `${rr.lo.toFixed(4)};${rr.hi.toFixed(4)}`,
    seleccion_ideal: sd.d, seleccion_reac: sr.d,
  });
}
const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
const r4 = (x) => (typeof x === 'number' ? +x.toFixed(4) : x);
const cols = Object.keys(filas[0]);
fs.writeFileSync(path.join(dir, 'sensibilidad_lmax.csv'), [cols.join(','), ...filas.map((f) => cols.map((k) => r4(f[k])).join(','))].join('\n') + '\n');
const md = ['# Sensibilidad al límite de alcance L_max (MC zonal, 8 estaciones)\n',
  'Tasa de misiones completadas ideal/reactiva. Redundancia = T3k2 − T3k1; selección = T4 − T3k2 (diferencias pareadas, con IC 95 % de la redundancia).\n',
  '| L_max (km) | Escenario | T1h-k1 | T3-k1 | T3-k2 | T4 | Redundancia ideal [IC] | Redundancia reactiva [IC] | Selección ideal | Selección reactiva |', '|---:|---|---|---|---|---|---|---|---:|---:|'];
const p = (a, b) => `${a.toFixed(3)}/${b.toFixed(3)}`;
filas.forEach((f) => md.push(`| ${f.lmax_km} | ${f.escenario} | ${p(f.t1h1_ideal, f.t1h1_reac)} | ${p(f.t3k1_ideal, f.t3k1_reac)} | ${p(f.t3k2_ideal, f.t3k2_reac)} | ${p(f.t4_ideal, f.t4_reac)} | ${(f.redundancia_ideal >= 0 ? '+' : '') + f.redundancia_ideal.toFixed(4)} [${f.redundancia_ic.replace(';', ', ')}] | ${(f.redundancia_reac >= 0 ? '+' : '') + f.redundancia_reac.toFixed(4)} [${f.redundancia_reac_ic.replace(';', ', ')}] | ${f.seleccion_ideal.toFixed(4)} | ${f.seleccion_reac.toFixed(4)} |`));
fs.writeFileSync(path.join(dir, 'sensibilidad_lmax.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
