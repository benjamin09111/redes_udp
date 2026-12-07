// =============================================================================
// comparacion_kosior.cjs · Respaldo preparado antes del despegue frente al replanteo en vuelo del paper base
// -----------------------------------------------------------------------------
// Kosior et al. (2024) planifican una ruta global antes del despegue y, cuando un punto se vuelve
// inalcanzable, un planificador local recalcula la ruta en vuelo. Este trabajo, en cambio, prepara una
// ruta de respaldo antes del despegue. La pregunta es si el respaldo preparado rinde lo mismo que replanificar.
//
// Políticas (todas con detección al llegar a la arista caída y la misma regla de presupuesto que la
// conmutación reactiva del paper: distancia de ida recorrida, incluidos los retrocesos, <= L_max):
//   · unica     T3-k1: ruta global sobre W(e); si una arista está caída, la misión falla.
//   · respaldo  T3k2 reactiva: vuelve al nodo de divergencia y sigue por P2 (regla de motor.exitoReactivo).
//   · t4        T4 reactiva (P2 elegido por confiabilidad del par), misma regla.
//   · replanteo Kosior: ruta global T3; al encontrar una arista caída la marca como conocida y recalcula con
//               Dijkstra sobre W(e) desde el nodo actual, excluyendo las caídas conocidas, si el largo ya
//               recorrido más el nuevo tramo cabe en L_max. Se repite hasta llegar o agotar el alcance.
//
// Escenarios: MC zonal (mismo modelo que monteCarloZonal). El estado de cada arista en cada escenario se
// obtiene de un hash (semilla, escenario, arista), de modo que el replanteo puede consultar cualquier arista
// del grafo y todas las políticas ven exactamente los mismos escenarios.
// Uso: node experimentos/comparacion_kosior.cjs [--n 20000] [--n-focos 2000]
// Salida: IEEE_paper/resultados/comparacion_kosior.{json,md}
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const RAIZ = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const N_FIJO = arg('n', cfg.simulacion.n_experimentos);
const N_FOCO = arg('n-focos', 2000);
const SEM = cfg.simulacion.semilla >>> 0;
// Sensibilidad a los radios supuestos: --escala-zonal (eventos circulares de 180/450/1000 m), --escala-incendio
// (exclusión de 180 m y humo de 300 m del foco), --solo-fijos (omite los focos aleatorios) y --sufijo del archivo.
const ESC_Z = arg('escala-zonal', 1), ESC_I = arg('escala-incendio', 1);
const SOLO_FIJOS = process.argv.includes('--solo-fijos');
const SUF = process.argv.includes('--sufijo') ? process.argv[process.argv.indexOf('--sufijo') + 1] : '';
// --media-eventos (media Poisson de eventos zonales por misión), --regla tiempo|lmax (regla de no retorno) y --b (fracción
// de la bonificación B(e)) permiten las sensibilidades de la revisión.
const MEDIA_EV = arg('media-eventos', cfg.simulacion.eventos_zonales_media);
if (process.argv.includes('--regla')) cfg.politica_reactiva.regla_no_retorno = process.argv[process.argv.indexOf('--regla') + 1];
if (process.argv.includes('--b')) cfg.algoritmo.recompensa_fraccion = arg('b', cfg.algoritmo.recompensa_fraccion);
const RADIOS = cfg.simulacion.radios_zonales_m.map((r) => r * ESC_Z);
cfg.contingencia.radio_m *= ESC_I;
cfg.contingencia.radio_penalizacion_m *= ESC_I;
const UMBRAL = 0.01;
const POL = ['unica', 'respaldo', 't4', 't4r', 't4_i', 't4r_i', 'replanteo'];
const MET = cargarDatos.meteorologiaTipica();

// Uniforme determinista en [0, 1) para (escenario k, clave j): mezcla tipo splitmix32.
function u01(k, j) {
  let h = (SEM ^ Math.imul(k + 1, 0x9e3779b1) ^ Math.imul(j + 7, 0x85ebca77)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x21f0aaad); h = Math.imul(h ^ (h >>> 15), 0x735a2d97); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const distLinea = (coords, p) => { let m = Infinity; for (let i = 0; i < coords.length - 1; i++) m = Math.min(m, Motor.distPuntoSegmentoM(coords[i], coords[i + 1], p)); return m; };

function dosRutas(g, o, d) {
  const p1 = Motor.dijkstra(g, o, d, Motor.costoRiesgo);
  if (!p1) return [];
  const usadas = new Set(p1.pasos.map((x) => x.arista.id));
  const p2 = Motor.dijkstra(g, o, d, (a, s) => Motor.costoRiesgo(a, s) * (usadas.has(a.id) ? cfg.algoritmo.factor_penalizacion_p : 1));
  const distinta = p2 && p2.pasos.map((x) => x.arista.id).join('-') !== p1.pasos.map((x) => x.arista.id).join('-');
  return distinta ? [p1, p2] : [p1];
}
const factible = (g, r) => { const ev = Motor.evaluarRuta(g, r); return ev.factible && !ev.atraviesaBloqueo; };
const largo = (r) => r.pasos.reduce((x, p) => x + p.arista.L, 0);

// Éxito medio de cada política sobre las 8 estaciones en un grafo dado, con N escenarios zonales.
function evaluarGrafo(g, N) {
  const o = g.nodosPorCode[cfg.algoritmo.origen_default].id;
  const Lmax = g.derivados.alcanceMaxIdaM;
  const lon = Object.values(g.nodos).map((n) => n.coord[0]), lat = Object.values(g.nodos).map((n) => n.coord[1]);
  const [lon0, lon1, lat0, lat1] = [Math.min(...lon), Math.max(...lon), Math.min(...lat), Math.max(...lat)];
  const idx = new Map(g.aristas.map((a, i) => [a.id, i]));
  const pRod = g.aristas.map(Motor.pRodMuestreo), pMed = g.aristas.map(Motor.pMedMuestreo);
  const sinca = Object.values(g.nodos).filter((n) => n.category === 'sinca');
  const suma = Object.fromEntries(POL.map((p) => [p, 0]));
  let replanteos = 0;
  // Presupuesto del replanteo: la misma regla que el respaldo. 'tiempo': ida (recorrido + tramo nuevo) y vuelta por la misma ruta,
  // más el perfil y el desnivel, caben en la autonomía útil; 'lmax' (conservadora): recorrido + tramo nuevo <= L_max.
  const modoRet = (cfg.politica_reactiva && cfg.politica_reactiva.regla_no_retorno) || 'tiempo';
  const perfilS = (cfg.perfil_vertical ? Motor.costoPerfil(cfg, g.derivados.zMisionM) : { tS: cfg.uav.t_hover_s }).tS;
  const dz = (nodos) => { let t = 0; for (let i = 0; i + 1 < nodos.length; i++) { const e0 = g.nodos[nodos[i]].elevacion, e1 = g.nodos[nodos[i + 1]].elevacion; if (e0 != null && e1 != null) t += Math.abs(e1 - e0); } return t; };
  const cabe = (distM, nodos) => modoRet === 'lmax' ? distM <= Lmax
    : (2 * distM) / cfg.uav.velocidad_crucero_ms + perfilS + (cfg.uav.velocidad_ascenso_ms ? 2 * dz(nodos) / cfg.uav.velocidad_ascenso_ms : 0) <= g.derivados.autonomiaUtilMin * 60;

  // Planes por estación (no dependen del escenario).
  const planes = sinca.map((n) => {
    const w = dosRutas(g, o, n.id);
    const t4 = Motor.rutasDisimiles(g, o, n.id, { criterio: 'rpar' }).rutas;
    const t4r = Motor.rutasDisimiles(g, o, n.id, { criterio: 'rreac' }).rutas;
    const prep = (rutas) => {
      if (!rutas.length || !factible(g, rutas[0])) return null;
      const t = { rutas, factibles: rutas.map((r) => factible(g, r)) };
      return { p1: rutas[0].pasos.map((p) => idx.get(p.arista.id)), p2: rutas[1] ? rutas[1].pasos.map((p) => idx.get(p.arista.id)) : [], p2ok: !!rutas[1] && t.factibles[1], rx: Motor_prepararReactivo(g, t) };
    };
    return { destino: n.id, w: prep(w), t4: prep(t4), t4r: prep(t4r), P1: w.length && factible(g, w[0]) ? w[0] : null };
  });

  const poisson = (u, mu) => { let n = 0, p = Math.exp(-mu), F = p; while (u > F && n < 50) { n++; p *= mu / n; F += p; } return n; };
  for (let k = 0; k < N; k++) {
    // Eventos zonales (fallas rodeables): número Poisson de eventos, cada uno con centro uniforme y radio sorteado.
    const nEv = MEDIA_EV > 0 ? poisson(u01(k, -5), MEDIA_EV) : 0;
    const eventos = [];
    for (let e = 0; e < nEv; e++) eventos.push({ centro: [lon0 + u01(k, -10 - 3 * e) * (lon1 - lon0), lat0 + u01(k, -11 - 3 * e) * (lat1 - lat0)], radio: RADIOS[Math.floor(u01(k, -12 - 3 * e) * RADIOS.length)] });
    const memo = new Map();
    const cae = (i) => {            // falla rodeable: la detecta el UAV al llegar o la conoce el planificador ideal
      if (memo.has(i)) return memo.get(i);
      const v = u01(k, i) < pRod[i] || eventos.some((ev) => distLinea(g.aristas[i].coords, ev.centro) <= ev.radio);
      memo.set(i, v); return v;
    };
    const med = (i) => u01(k, i + 100000) < pMed[i];  // falla de la muestra: no se observa ni se rodea
    const sinMed = (idxs) => idxs.every((i) => !med(i));
    planes.forEach((pl) => {
      if (pl.w) {
        if (pl.w.p1.every((i) => !cae(i)) && sinMed(pl.w.p1)) suma.unica++;
        if (exitoReactivo(pl.w.rx, pl.w.p1, pl.w.p2, cae, med)) suma.respaldo++;
      }
      if (pl.t4 && exitoReactivo(pl.t4.rx, pl.t4.p1, pl.t4.p2, cae, med)) suma.t4++;
      if (pl.t4r && exitoReactivo(pl.t4r.rx, pl.t4r.p1, pl.t4r.p2, cae, med)) suma.t4r++;
      // Conmutación ideal (información perfecta de las fallas rodeables antes del despegue): P1 sin fallas rodeables o P2 válida y sin ellas.
      const ideal = (x) => (x.p1.every((i) => !cae(i)) ? sinMed(x.p1) : (x.p2ok && x.p2.every((i) => !cae(i)) && sinMed(x.p2)));
      if (pl.t4 && ideal(pl.t4)) suma.t4_i++;
      if (pl.t4r && ideal(pl.t4r)) suma.t4r_i++;
      if (pl.P1) {
        // Replanteo en vuelo (Kosior): sigue la ruta y recalcula al descubrir una arista caída (rodeable). La muestra es válida
        // si ninguna arista de la trayectoria final (sin retrocesos) tiene falla de la muestra.
        const conocidas = new Set();
        const trayecto = [];
        const nodosVol = [o];
        let ruta = pl.P1, recorrido = 0, ok = false, rep = 0;
        for (let guard = 0; guard < 200; guard++) {
          let j = 0, caida = -1;
          for (; j < ruta.pasos.length; j++) {
            const i = idx.get(ruta.pasos[j].arista.id);
            if (cae(i)) { caida = i; break; }
            recorrido += ruta.pasos[j].arista.L;
            trayecto.push(i);
            nodosVol.push(ruta.nodos[j + 1]);
          }
          if (caida < 0) { ok = true; break; }
          conocidas.add(g.aristas[caida].id);
          const actual = ruta.nodos[j];
          const nueva = Motor.dijkstra(g, actual, pl.destino, (a, s) => (conocidas.has(a.id) ? Infinity : Motor.costoRiesgo(a, s)));
          rep++;
          if (!nueva || !cabe(recorrido + largo(nueva), [...nodosVol, ...nueva.nodos.slice(1)])) break;
          ruta = nueva;
        }
        if (rep) replanteos++;
        if (ok && sinMed(trayecto)) suma.replanteo++;
      }
    });
  }
  const res = Object.fromEntries(POL.map((p) => [p, suma[p] / (N * sinca.length)]));
  res.frac_replanteo = replanteos / (N * sinca.length);
  return res;
}

// Regla reactiva del paper (misma que motor.prepararReactivo / exitoReactivo, con acceso por función).
function Motor_prepararReactivo(grafo, t) {
  if (!t.rutas[1] || !t.factibles[1] || !t.factibles[0]) return null;
  const reg = Motor.reglaRetorno(grafo, t.rutas[0], t.rutas[1]);
  return { comunes: reg.comunes, permite: reg.permite };
}
function exitoReactivo(rx, p1, p2, cae, med) {
  const sinMed = (ruta) => ruta.every((i) => !med(i));
  let i = 0;
  for (; i < p1.length; i++) if (cae(p1[i])) break;
  if (i === p1.length) return sinMed(p1);
  if (!rx || i < rx.comunes || !rx.permite[i]) return false;
  for (let q = 0; q < p2.length; q++) if (cae(p2[q])) return false;
  return sinMed(p2);
}

const t0 = Date.now();
const salida = { n_fijo: N_FIJO, n_foco: N_FOCO, semilla: SEM, umbral_practico: UMBRAL, media_eventos: MEDIA_EV, regla_no_retorno: cfg.politica_reactiva.regla_no_retorno, escenarios: {}, focos: null };

// 1) Tres escenarios fijos.
for (const [clave, esc] of Object.entries(cfg.escenarios)) {
  const g = Motor.construirGrafo(datos, cfg, { activos: esc.activos, contingencia: esc.contingencia, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  salida.escenarios[clave] = evaluarGrafo(g, N_FIJO);
  console.error(`  ${clave}: ${JSON.stringify(salida.escenarios[clave])} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

if (SOLO_FIJOS) {
  const dirS = path.join(RAIZ, 'IEEE_paper', 'resultados');
  salida.escala = { zonal: ESC_Z, incendio: ESC_I, media_eventos: MEDIA_EV, regla: cfg.politica_reactiva.regla_no_retorno, b: cfg.algoritmo.recompensa_fraccion };
  fs.writeFileSync(path.join(dirS, `comparacion_kosior${SUF}.json`), JSON.stringify(salida, null, 1));
  console.log(JSON.stringify(salida.escenarios, null, 1));
  process.exit(0);
}
// 2) Focos aleatorios activos (los mismos del experimento principal).
const csv = fs.readFileSync(path.join(RAIZ, 'IEEE_paper', 'resultados', 'contingencias_aleatorias.csv'), 'utf8').trim().split('\n');
const cab = csv[0].split(',');
let focos = csv.slice(1).map((l) => Object.fromEntries(l.split(',').map((v, i) => [cab[i], v]))).filter((f) => Number(f.aristas_bloqueadas) > 0);
const esc = cfg.escenarios.contingencia;
const porFoco = focos.map((f, i) => {
  const c = { ...cfg, contingencia: { ...cfg.contingencia, lon: Number(f.lon), lat: Number(f.lat) } };
  const g = Motor.construirGrafo(datos, c, { activos: esc.activos, contingencia: true, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
  if ((i + 1) % 25 === 0) console.error(`  ${i + 1}/${focos.length} focos · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  return evaluarGrafo(g, N_FOCO);
});
const q = (arr, p) => { const a = [...arr].sort((x, y) => x - y); const i = (a.length - 1) * p, lo = Math.floor(i); return a[lo] + (a[Math.ceil(i)] - a[lo]) * (i - lo); };
const contraste = (a, b) => {
  const d = porFoco.map((r) => r[b] - r[a]);
  const m = d.reduce((x, y) => x + y, 0) / d.length, sd = Math.sqrt(d.reduce((x, y) => x + (y - m) ** 2, 0) / (d.length - 1));
  return { media: m, ic95: [m - 1.96 * sd / Math.sqrt(d.length), m + 1.96 * sd / Math.sqrt(d.length)], p5: q(d, 0.05), p50: q(d, 0.5), p95: q(d, 0.95),
    frac_gana: d.filter((x) => x > UMBRAL).length / d.length, frac_pierde: d.filter((x) => x < -UMBRAL).length / d.length };
};
salida.focos = {
  activos: focos.length,
  exito: Object.fromEntries([...POL, 'frac_replanteo'].map((p) => [p, porFoco.reduce((x, r) => x + r[p], 0) / porFoco.length])),
  contrastes: {
    replanteo_vs_unica: contraste('unica', 'replanteo'),
    respaldo_vs_unica: contraste('unica', 'respaldo'),
    respaldo_vs_replanteo: contraste('replanteo', 'respaldo'),
    t4_vs_replanteo: contraste('replanteo', 't4'),
    t4r_vs_t4_reactiva: contraste('t4', 't4r'),
    t4r_vs_respaldo_reactiva: contraste('respaldo', 't4r'),
    t4r_vs_t4_ideal: contraste('t4_i', 't4r_i'),
  },
};

const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
fs.writeFileSync(path.join(dir, 'comparacion_kosior.json'), JSON.stringify(salida, null, 1));
const f4 = (x) => (x >= 0 ? '+' : '') + x.toFixed(4), pc = (x) => `${(100 * x).toFixed(0)} %`;
const md = ['# Respaldo preparado frente al replanteo en vuelo (paper base, Kosior et al. 2024)\n',
  `MC zonal con detección al llegar. Escenarios fijos: N = ${N_FIJO}; focos aleatorios activos: ${focos.length}, N = ${N_FOCO} por foco. Semilla ${SEM}.\n`,
  '## Éxito medio sobre 8 estaciones\n', '| Escenario | Ruta única (T3-k1) | Respaldo (T3k2) | T4 | T4r (selección con no retorno) | T4 ideal | T4r ideal | Replanteo en vuelo | Misiones que replanifican |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
  ...Object.entries(salida.escenarios).map(([k, r]) => `| ${k} | ${r.unica.toFixed(4)} | ${r.respaldo.toFixed(4)} | ${r.t4.toFixed(4)} | ${r.t4r.toFixed(4)} | ${r.t4_i.toFixed(4)} | ${r.t4r_i.toFixed(4)} | ${r.replanteo.toFixed(4)} | ${pc(r.frac_replanteo)} |`),
  `| focos aleatorios (media) | ${salida.focos.exito.unica.toFixed(4)} | ${salida.focos.exito.respaldo.toFixed(4)} | ${salida.focos.exito.t4.toFixed(4)} | ${salida.focos.exito.t4r.toFixed(4)} | ${salida.focos.exito.t4_i.toFixed(4)} | ${salida.focos.exito.t4r_i.toFixed(4)} | ${salida.focos.exito.replanteo.toFixed(4)} | ${pc(salida.focos.exito.frac_replanteo)} |`,
  '\n## Contrastes pareados sobre focos aleatorios (b − a)\n', '| Contraste | Media [IC 95 %] | P5 | P50 | P95 | > +1 pt | < −1 pt |', '|---|---|---:|---:|---:|---:|---:|',
  ...Object.entries(salida.focos.contrastes).map(([k, r]) => `| ${k} | ${f4(r.media)} [${f4(r.ic95[0])}, ${f4(r.ic95[1])}] | ${f4(r.p5)} | ${f4(r.p50)} | ${f4(r.p95)} | ${pc(r.frac_gana)} | ${pc(r.frac_pierde)} |`),
];
fs.writeFileSync(path.join(dir, 'comparacion_kosior.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
console.error(`Tiempo: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
