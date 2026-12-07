// =============================================================================
// contingencias_aleatorias.cjs · El incendio de contingencia en ubicaciones aleatorias (y grafo con otro k)
// -----------------------------------------------------------------------------
// Responde a "el escenario de contingencia está hecho a la medida": el foco fijo del istmo de Quintero
// se reemplaza por F focos sorteados de manera uniforme en el rectángulo que contiene los nodos del grafo
// (el mismo dominio del Monte Carlo zonal), con el mismo radio de bloqueo y de penalización. El resto del
// escenario de contingencia (viento, lluvia, densidad urbana, C2, obstáculos) no cambia.
//
// Criterio fijado ANTES de correr (no se ajusta después):
//   · Métrica: éxito de misión sobre las 8 estaciones (estación sin ruta volable = 0), MC zonal, política
//     ideal y reactiva idealizada, N simulaciones por foco con la semilla global.
//   · Contrastes pareados por foco: información de bloqueos (T1h − T1), redundancia (T1h − T1h-k1 y
//     T3k2 − T3k1), selección por confiabilidad (T4 − T3k2) y T4 − T1.
//   · Umbral de relevancia práctica: 1 punto porcentual (0,01). Se reporta la fracción de focos con un
//     contraste mayor que +0,01 o menor que −0,01, además de media y percentiles 5/50/95.
//   · Población principal: focos que bloquean al menos una arista del grafo ("activos"); los demás no
//     cambian el problema y se informan sólo como conteo.
//
// Uso: node experimentos/contingencias_aleatorias.cjs [--focos 300] [--n 2000] [--k 4] [--sufijo _k4]
// Salida: IEEE_paper/resultados/contingencias_aleatorias{sufijo}.{csv,md,json}
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { esTierra } = require('./costa.cjs');
const base = cargarDatos();
const RAIZ = path.resolve(__dirname, '..');

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const F = Number(arg('focos', 300));
const N = Number(arg('n', 2000));
const K = Number(arg('k', 4));
const SUF = arg('sufijo', K === 4 ? '' : `_k${K}`);
const cfg0 = base.cfg;
const SEM = cfg0.simulacion.semilla;
const RADIOS = cfg0.simulacion.radios_zonales_m;
const UMBRAL = 0.01;

// --- Grafo de K vecinos (port exacto de infraestructura/extraer_infraestructura.py::build_edges) ---------
function hav(lon1, lat1, lon2, lat2) {
  const r = Math.PI / 180, p1 = lat1 * r, p2 = lat2 * r, dp = p2 - p1, dl = (lon2 - lon1) * r;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
}
function aristasKnn(nodosFc, k) {
  const ns = nodosFc.features.map((f) => ({ id: f.properties.id, code: f.properties.code, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
  const n = ns.length, d = (a, b) => hav(ns[a].lon, ns[a].lat, ns[b].lon, ns[b].lat);
  const pares = new Set();
  for (let a = 0; a < n; a++) {
    const cerca = [...Array(n).keys()].filter((b) => b !== a).sort((x, y) => d(a, x) - d(a, y) || x - y).slice(0, k);
    cerca.forEach((b) => pares.add(`${Math.min(a, b)},${Math.max(a, b)}`));
  }
  const par = [...Array(n).keys()];
  const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  pares.forEach((s) => { const [a, b] = s.split(',').map(Number); par[find(a)] = find(b); });
  let puentes = 0;
  while (new Set(ns.map((_, i) => find(i))).size > 1) {
    let m = [Infinity, -1, -1];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (find(a) !== find(b) && d(a, b) < m[0]) m = [d(a, b), a, b];
    pares.add(`${m[1]},${m[2]}`); par[find(m[1])] = find(m[2]); puentes++;
  }
  const orden = [...pares].map((s) => s.split(',').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const features = orden.map(([a, b], i) => {
    const L = Math.round(d(a, b) * 100) / 100;
    return { type: 'Feature', geometry: { type: 'LineString', coordinates: [[ns[a].lon, ns[a].lat], [ns[b].lon, ns[b].lat]] },
      properties: { id: i + 1, source: ns[a].id, target: ns[b].id, source_code: ns[a].code, target_code: ns[b].code, length_m: L, cost: L, reverse_cost: L } };
  });
  return { type: 'FeatureCollection', features, puentes };
}

const datos = { ...base.datos };
if (K !== 4) datos.aristas = aristasKnn(datos.nodos, K);
else {
  // Control: el port reproduce el grafo publicado (k = 4).
  const g4 = aristasKnn(datos.nodos, 4);
  const clave = (fc) => fc.features.map((f) => `${f.properties.source}-${f.properties.target}`).sort().join('|');
  if (clave(g4) !== clave(datos.aristas)) throw new Error('El port de k vecinos no reproduce infraestructura/aristas.geojson');
}

// --- Variantes (idénticas a ablacion_t4.cjs) ---------------------------------------------------------------
function dosRutas(g, o, d, costo) {
  const p1 = Motor.dijkstra(g, o, d, costo);
  if (!p1) return { rutas: [] };
  const usadas = new Set(p1.pasos.map((x) => x.arista.id));
  const p2 = Motor.dijkstra(g, o, d, (a, sn) => costo(a, sn) * (usadas.has(a.id) ? cfg0.algoritmo.factor_penalizacion_p : 1));
  const distinta = p2 && p2.pasos.map((x) => x.arista.id).join('-') !== p1.pasos.map((x) => x.arista.id).join('-');
  return { rutas: distinta ? [p1, p2] : [p1] };
}
const VARIANTES = ['t1', 't1h', 't1h1', 't3k1', 't3k2', 't4'];
const CONTRASTES = [
  ['bloqueos', 't1', 't1h'], ['redundancia_dist', 't1h1', 't1h'], ['redundancia_W', 't3k1', 't3k2'],
  ['seleccion', 't3k2', 't4'], ['t4_vs_t1', 't1', 't4'], ['t4_vs_t1h', 't1h', 't4'],
];
const esc = cfg0.escenarios.contingencia;
const MET = cargarDatos.meteorologiaTipica();

// Éxito medio sobre las 8 estaciones de cada variante (ideal y reactiva) para un foco (o sin foco).
function evaluar(foco) {
  const cfg = { ...cfg0, contingencia: { ...cfg0.contingencia, ...(foco || {}) } };
  const g = Motor.construirGrafo(datos, cfg, { activos: esc.activos, contingencia: !!foco, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  const o = g.nodosPorCode[cfg.algoritmo.origen_default].id;
  const bloqueadas = g.aristas.filter((a) => a.bloqueos && a.bloqueos.some((b) => b.startsWith('Incendio de contingencia'))).length;
  const sinca = Object.values(g.nodos).filter((n) => n.category === 'sinca');
  const suma = Object.fromEntries(VARIANTES.map((v) => [v, { I: 0, R: 0 }]));
  sinca.forEach((n) => {
    const t1 = Motor.rutasDistancia(g, o, n.id);
    const cand = [{ id: 't1', rutas: t1.rutas }];
    const h = dosRutas(g, o, n.id, (a) => (a.bloqueada ? Infinity : a.L0));
    const w = dosRutas(g, o, n.id, Motor.costoRiesgo);
    cand.push({ id: 't1h', rutas: h.rutas }, { id: 't1h1', rutas: h.rutas.slice(0, 1) }, { id: 't3k2', rutas: w.rutas }, { id: 't3k1', rutas: w.rutas.slice(0, 1) });
    cand.push({ id: 't4', rutas: Motor.rutasDisimiles(g, o, n.id, { criterio: 'rpar' }).rutas });
    const tecs = cand.filter((x) => x.rutas.length).map((x) => ({
      id: x.id, rutas: x.rutas,
      factibles: x.rutas.map((r) => { const ev = Motor.evaluarRuta(g, r); return ev.factible && !ev.atraviesaBloqueo; }),
    }));
    if (!tecs.length) return;
    const mc = Motor.monteCarloZonal(g, tecs, N, SEM, RADIOS);
    tecs.forEach((t) => { suma[t.id].I += mc[t.id].exito; suma[t.id].R += mc[t.id].exitoReactivo; });
  });
  const res = { bloqueadas };
  VARIANTES.forEach((v) => { res[v] = { I: suma[v].I / sinca.length, R: suma[v].R / sinca.length }; });
  return res;
}

// --- Sorteo de focos ---------------------------------------------------------------------------------------
let s = SEM >>> 0;
const rng = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lons = datos.nodos.features.map((f) => f.geometry.coordinates[0]), lats = datos.nodos.features.map((f) => f.geometry.coordinates[1]);
const [lon0, lon1, lat0, lat1] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];

const t0 = Date.now();
const sinFoco = evaluar(null);
const fijo = evaluar({});  // foco fijo del caso de demostración (config.contingencia)
const filas = [];
for (let i = 0; i < F; i++) {
  // Focos uniformes en el rectángulo de los nodos, restringidos a tierra (costa de OSM) por rechazo.
  let foco;
  do { foco = { lon: +(lon0 + rng() * (lon1 - lon0)).toFixed(5), lat: +(lat0 + rng() * (lat1 - lat0)).toFixed(5) }; } while (!esTierra(foco.lon, foco.lat));
  // Un foco a más de radio_penalizacion_m de toda arista no cambia el grafo: se reutiliza el caso sin foco.
  const cerca = datos.aristas.features.some((f) => {
    const [[a, b], [c, d]] = f.geometry.coordinates;
    return Math.min(hav(a, b, foco.lon, foco.lat), hav(c, d, foco.lon, foco.lat)) <= cfg0.contingencia.radio_penalizacion_m + f.properties.length_m;
  });
  const r = cerca ? evaluar(foco) : { ...sinFoco, bloqueadas: 0 };
  const fila = { foco: i + 1, lon: foco.lon, lat: foco.lat, aristas_bloqueadas: r.bloqueadas };
  VARIANTES.forEach((v) => { fila[`${v}_ideal`] = +r[v].I.toFixed(5); fila[`${v}_reactiva`] = +r[v].R.toFixed(5); });
  filas.push(fila);
  if ((i + 1) % 25 === 0) console.error(`  ${i + 1}/${F} focos · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

// --- Resumen ------------------------------------------------------------------------------------------------
const q = (arr, p) => { const a = [...arr].sort((x, y) => x - y); const i = (a.length - 1) * p, lo = Math.floor(i); return a[lo] + (a[Math.ceil(i)] - a[lo]) * (i - lo); };
const activos = filas.filter((f) => f.aristas_bloqueadas > 0);
const resumen = { focos: F, n_mc: N, k_vecinos: K, aristas: datos.aristas.features.length, focos_activos: activos.length, umbral_practico: UMBRAL, contrastes: {}, exito: {},
  foco_fijo: Object.fromEntries(CONTRASTES.map(([n, a, b]) => [n, { ideal: fijo[b].I - fijo[a].I, reactiva: fijo[b].R - fijo[a].R }])) };
// Percentil del foco fijo dentro de la distribución aleatoria (¿qué tan extremo es el caso de demostración?).
resumen.percentil_foco_fijo = Object.fromEntries(CONTRASTES.map(([n, a, b]) => [n, activos.filter((f) => f[`${b}_ideal`] - f[`${a}_ideal`] < resumen.foco_fijo[n].ideal).length / activos.length]));
VARIANTES.forEach((v) => ['ideal', 'reactiva'].forEach((pol) => { resumen.exito[`${v}_${pol}`] = activos.reduce((a, f) => a + f[`${v}_${pol}`], 0) / activos.length; }));
CONTRASTES.forEach(([nom, a, b]) => ['ideal', 'reactiva'].forEach((pol) => {
  const d = activos.map((f) => f[`${b}_${pol}`] - f[`${a}_${pol}`]);
  const m = d.reduce((x, y) => x + y, 0) / d.length, sd = Math.sqrt(d.reduce((x, y) => x + (y - m) ** 2, 0) / (d.length - 1));
  resumen.contrastes[`${nom}|${pol}`] = {
    media: m, ic95: [m - 1.96 * sd / Math.sqrt(d.length), m + 1.96 * sd / Math.sqrt(d.length)],
    p5: q(d, 0.05), p50: q(d, 0.5), p95: q(d, 0.95),
    frac_gana: d.filter((x) => x > UMBRAL).length / d.length, frac_pierde: d.filter((x) => x < -UMBRAL).length / d.length,
  };
}));

const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
const cols = Object.keys(filas[0]);
fs.writeFileSync(path.join(dir, `contingencias_aleatorias${SUF}.csv`), [cols.join(','), ...filas.map((f) => cols.map((c) => f[c]).join(','))].join('\n') + '\n');
fs.writeFileSync(path.join(dir, `contingencias_aleatorias${SUF}.json`), JSON.stringify(resumen, null, 1));
const f4 = (x) => (x >= 0 ? '+' : '') + x.toFixed(4), pc = (x) => `${(100 * x).toFixed(0)} %`;
const md = [`# Contingencias aleatorias (k = ${K}, ${datos.aristas.features.length} aristas)\n`,
  `${F} focos uniformes sobre tierra dentro del rectángulo de los nodos (costa de OSM); ${activos.length} bloquean al menos una arista (población analizada). MC zonal N = ${N} por foco, semilla ${SEM}. Umbral práctico ±${UMBRAL}.\n`,
  '## Éxito medio sobre 8 estaciones (focos activos)\n', '| Variante | Ideal | Reactiva |', '|---|---:|---:|',
  ...VARIANTES.map((v) => `| ${v} | ${resumen.exito[`${v}_ideal`].toFixed(4)} | ${resumen.exito[`${v}_reactiva`].toFixed(4)} |`),
  '\n## Contrastes pareados por foco (b − a)\n', '| Contraste | Política | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |', '|---|---|---|---:|---:|---:|---:|---:|',
  ...Object.entries(resumen.contrastes).map(([k, r]) => { const [n, p] = k.split('|'); return `| ${n} | ${p} | ${f4(r.media)} [${f4(r.ic95[0])}, ${f4(r.ic95[1])}] | ${f4(r.p5)} | ${f4(r.p50)} | ${f4(r.p95)} | ${pc(r.frac_gana)} | ${pc(r.frac_pierde)} |`; }),
  `\nFoco fijo del caso de demostración (ideal; percentil en la distribución): ${CONTRASTES.map(([n]) => `${n} ${f4(resumen.foco_fijo[n].ideal)} (p${(100 * resumen.percentil_foco_fijo[n]).toFixed(0)})`).join(' · ')}`,
  `\nSin foco (sólo el resto del escenario): ${VARIANTES.map((v) => `${v} ${sinFoco[v].I.toFixed(4)}/${sinFoco[v].R.toFixed(4)}`).join(' · ')}`,
];
fs.writeFileSync(path.join(dir, `contingencias_aleatorias${SUF}.md`), md.join('\n') + '\n');
console.log(md.join('\n'));
