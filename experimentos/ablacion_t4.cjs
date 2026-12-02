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
// Líneas base con las MISMAS restricciones duras que T4 (aristas bloqueadas excluidas) y dos rutas, para
// atribuir la ganancia: T1h = distancia con restricciones duras; T3k2 = costo W con una sola penalización de P1.
function dosRutas(g, o, d, costo) {
  const p1 = Motor.dijkstra(g, o, d, costo);
  if (!p1) return { rutas: [] };
  const usadas = new Set(p1.pasos.map((x) => x.arista.id));
  const p2 = Motor.dijkstra(g, o, d, (a, sn) => costo(a, sn) * (usadas.has(a.id) ? cfg.algoritmo.factor_penalizacion_p : 1));
  const distinta = p2 && p2.pasos.map((x) => x.arista.id).join('-') !== p1.pasos.map((x) => x.arista.id).join('-');
  const ok2 = distinta && !p2.pasos.some((x) => x.arista.bloqueada) && p2.pasos.reduce((a, x) => a + x.arista.L, 0) <= g.derivados.alcanceMaxIdaM;
  return { rutas: distinta ? [p1, p2] : [p1], par: ok2 ? Motor.resilienciaPar(p1, p2) : null };
}

const filas = [];
const vectores = {};
for (const [claveEsc, esc] of Object.entries(cfg.escenarios)) {
  const MET = cargarDatos.meteorologiaTipica();
  const g = Motor.construirGrafo(datos, cfg, { activos: esc.activos, contingencia: esc.contingencia, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  const o = g.nodosPorCode[cfg.algoritmo.origen_default].id;
  Object.values(g.nodos).filter((n) => n.category === 'sinca').forEach((n) => {
    const t1 = Motor.rutasDistancia(g, o, n.id);
    const cand = [{ id: 't1', rutas: t1.rutas, R: t1.par ? t1.par.R : t1.rutas[0] ? Motor.evaluarRuta(g, t1.rutas[0]).resiliencia : null }];
    [['t1h', (a) => (a.bloqueada ? Infinity : a.L0)], ['t3k2', Motor.costoRiesgo]].forEach(([id, costo]) => {
      const r = dosRutas(g, o, n.id, costo);
      cand.push({ id, rutas: r.rutas, R: r.par ? r.par.R : r.rutas[0] ? Motor.evaluarRuta(g, r.rutas[0]).resiliencia : null });
      // Misma regla con una sola ruta (k = 1), para aislar el efecto de la redundancia.
      cand.push({ id: id === 't1h' ? 't1h1' : 't3k1', rutas: r.rutas.slice(0, 1), R: r.rutas[0] ? Motor.evaluarRuta(g, r.rutas[0]).resiliencia : null });
    });
    CRITERIOS.forEach((c) => {
      const r = Motor.rutasDisimiles(g, o, n.id, { criterio: c });
      cand.push({ id: `t4_${c}`, rutas: r.rutas, R: r.par ? r.par.R : r.rutas[0] ? Motor.evaluarRuta(g, r.rutas[0]).resiliencia : null, D: r.Dbuf });
    });
    const tecs = cand.filter((x) => x.rutas.length).map((x) => ({
      id: x.id, rutas: x.rutas, guardar: true,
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
        exito_reactivo_independiente: +mcI[x.id].exitoReactivo.toFixed(5), exito_reactivo_zonal: +mcZ[x.id].exitoReactivo.toFixed(5),
      });
      vectores[`${claveEsc}|${n.code}|${x.id}`] = { I: mcI[x.id].vec, IR: mcI[x.id].vecR, Z: mcZ[x.id].vec, ZR: mcZ[x.id].vecR };
    });
  });
}

const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
const cols = Object.keys(filas[0]);
fs.writeFileSync(path.join(dir, 'ablacion_t4.csv'), [cols.join(','), ...filas.map((f) => cols.map((c) => f[c] ?? '').join(','))].join('\n') + '\n');

const variantes = ['t1', 't1h', 't1h1', 't3k1', 't3k2', ...CRITERIOS.map((c) => `t4_${c}`)];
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
// Éxito con conmutación ejecutable (detección al llegar al tramo fallido) y diferencia pareada T4 − T1.
// La diferencia de la media sobre las 8 estaciones tiene error estándar sqrt(Σ var_i)/8 (estaciones
// independientes; var_i = varianza muestral de la diferencia pareada escenario a escenario).
md.push('\n## Política ideal vs. ejecutable y diferencia pareada T4 − T1 (8 estaciones, IC 95 % de la diferencia)\n',
  '| Escenario | Base | Modelo | Base ideal | Base ejecutable | T4 ideal | T4 ejecutable | Δ ideal [IC] | Δ ejecutable [IC] |', '|---|---|---|---:|---:|---:|---:|---|---|');
resumen.pareada = {};
for (const esc of Object.keys(cfg.escenarios)) for (const base of ['t1', 't1h', 't3k2']) {
  const ds = [...new Set(filas.filter((f) => f.escenario === esc).map((f) => f.destino))];
  for (const [modelo, kI, kR] of [['independiente', 'I', 'IR'], ['zonal', 'Z', 'ZR']]) {
    const res = {};
    for (const [tag, kk] of [['ideal', kI], ['ejec', kR]]) {
      let m1 = 0, m4 = 0, vs = 0;
      ds.forEach((d) => {
        const a = vectores[`${esc}|${d}|${base}`], b = vectores[`${esc}|${d}|t4_rpar`];
        const v1 = a && a[kk], v4 = b && b[kk];
        const n = (v1 || v4 || { length: 0 }).length;
        if (!n) return;
        let s1 = 0, s4 = 0, sd = 0, sd2 = 0;
        for (let i = 0; i < n; i++) { const x1 = v1 ? v1[i] : 0, x4 = v4 ? v4[i] : 0; s1 += x1; s4 += x4; sd += x4 - x1; sd2 += (x4 - x1) ** 2; }
        m1 += s1 / n; m4 += s4 / n;
        vs += (sd2 / n - (sd / n) ** 2) / n;
      });
      const T = totalEstaciones;
      const dif = (m4 - m1) / T, se = Math.sqrt(vs) / T;
      res[tag] = { t1: m1 / T, t4: m4 / T, dif, ic: [dif - 1.96 * se, dif + 1.96 * se] };
    }
    resumen.pareada[`${esc}|${base}|${modelo}`] = res;
    const f = (x) => x.toFixed(4), c = (r) => `${(r.dif >= 0 ? '+' : '') + f(r.dif)} [${f(r.ic[0])}, ${f(r.ic[1])}]`;
    md.push(`| ${esc} | ${base} | ${modelo} | ${f(res.ideal.t1)} | ${f(res.ejec.t1)} | ${f(res.ideal.t4)} | ${f(res.ejec.t4)} | ${c(res.ideal)} | ${c(res.ejec)} |`);
  }
}
// Diseño factorial de contrastes pareados (zonal): b − a, con el mismo cálculo de IC.
md.push('\n## Contrastes factoriales (MC zonal, 8 estaciones; b − a, IC 95 %)\n', '| Escenario | Efecto | a | b | Δ ideal [IC] | Δ ejecutable [IC] |', '|---|---|---|---|---|---|');
resumen.factorial = {};
const CONTRASTES = [
  ['información de bloqueos', 't1', 't1h'], ['costo blando (k=2)', 't1h', 't3k2'], ['redundancia con distancia', 't1h1', 't1h'],
  ['redundancia con costo W', 't3k1', 't3k2'], ['selección por confiabilidad', 't3k2', 't4_rpar'],
];
for (const esc of Object.keys(cfg.escenarios)) for (const [efecto, a0, b0] of CONTRASTES) {
  const ds = [...new Set(filas.filter((f) => f.escenario === esc).map((f) => f.destino))];
  const res = {};
  for (const [tag, kk] of [['ideal', 'Z'], ['ejec', 'ZR']]) {
    let ma = 0, mb = 0, vs = 0;
    ds.forEach((d) => {
      const va = (vectores[`${esc}|${d}|${a0}`] || {})[kk], vb = (vectores[`${esc}|${d}|${b0}`] || {})[kk];
      const n = (va || vb || { length: 0 }).length;
      if (!n) return;
      let sa = 0, sb = 0, sd = 0, sd2 = 0;
      for (let i = 0; i < n; i++) { const xa = va ? va[i] : 0, xb = vb ? vb[i] : 0; sa += xa; sb += xb; sd += xb - xa; sd2 += (xb - xa) ** 2; }
      ma += sa / n; mb += sb / n; vs += (sd2 / n - (sd / n) ** 2) / n;
    });
    const dif = (mb - ma) / totalEstaciones, se = Math.sqrt(vs) / totalEstaciones;
    res[tag] = { dif, ic: [dif - 1.96 * se, dif + 1.96 * se] };
  }
  resumen.factorial[`${esc}|${efecto}`] = res;
  const f = (x) => x.toFixed(4), c = (r) => `${(r.dif >= 0 ? '+' : '') + f(r.dif)} [${f(r.ic[0])}, ${f(r.ic[1])}]`;
  md.push(`| ${esc} | ${efecto} | ${a0} | ${b0} | ${c(res.ideal)} | ${c(res.ejec)} |`);
}
fs.writeFileSync(path.join(dir, 'ablacion_t4.md'), md.join('\n') + '\n');
fs.writeFileSync(path.join(dir, 'ablacion_t4.json'), JSON.stringify(resumen, null, 1));
console.log(md.join('\n'));
