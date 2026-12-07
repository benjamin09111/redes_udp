// Genera IEEE_paper/cifras_aleatorias.tex con las cifras de los experimentos de focos aleatorios y de
// sensibilidad a k, para que el texto no copie números a mano. Uso: node experimentos/cifras_paper.cjs
const fs = require('fs');
const path = require('path');
const R = path.resolve(__dirname, '..', 'IEEE_paper');
const J = (f) => JSON.parse(fs.readFileSync(path.join(R, 'resultados', f), 'utf8'));
const pt = (x, n = 1) => {
  const v = Math.abs(100 * x).toFixed(n);
  if (Number(v) === 0) return v.replace('.', ',');
  return (x > 0 ? '+' : '$-$') + v.replace('.', ',');
};
const pc = (x) => `${Math.round(100 * x)}~\\%`;

const a = J('contingencias_aleatorias.json');
const c = (k, p = 'ideal') => a.contrastes[`${k}|${p}`];
const NOMBRES = [['bloqueos', 'Bloqueos'], ['redundancia_dist', 'Redund. (dist.)'],
  ['redundancia_W', 'Redund. ($W$)'], ['seleccion', 'Selección']];
const pt2 = (x) => (x * 100 >= 0 ? '+' : '$-$') + Math.abs(x * 100).toFixed(2).replace('.', ',');
const filas = NOMBRES.flatMap(([k, nom]) => ['ideal', 'reactiva'].map((p, i) => {
  const r = c(k, p);
  return `${i ? '' : `\\multirow{2}{*}{${nom}}`} & ${p === 'ideal' ? 'I' : 'R'} & ${pt(r.media)} [${k === 'bloqueos' ? pt2(r.ic95[0]) + '; ' + pt2(r.ic95[1]) : pt(r.ic95[0]) + '; ' + pt(r.ic95[1])}] & ${pt(r.p5)} / ${pt(r.p50)} / ${pt(r.p95)} & ${pc(r.frac_gana)} & ${pt(a.foco_fijo[k][p === 'ideal' ? 'ideal' : 'reactiva'])} \\\\`;
}));
const red = ['redundancia_dist', 'redundancia_W'].flatMap((k) => ['ideal', 'reactiva'].map((p) => c(k, p).media));
const L = [
  '% Generado por experimentos/cifras_paper.cjs: no editar a mano.',
  `\\newcommand{\\FocosTotal}{${a.focos}}`,
  `\\newcommand{\\FocosActivos}{${a.focos_activos}}`,
  `\\newcommand{\\BloqMedia}{${pt(c('bloqueos').media)}}`,
  `\\newcommand{\\BloqFracGana}{${pc(c('bloqueos').frac_gana)}}`,
  `\\newcommand{\\BloqPnf}{${pt(c('bloqueos').p95)}}`,
  `\\newcommand{\\BloqFijo}{${pt(a.foco_fijo.bloqueos.ideal)}}`,
  `\\newcommand{\\BloqPercFijo}{${Math.round(100 * a.percentil_foco_fijo.bloqueos)}}`,
  `\\newcommand{\\RedMin}{${pt(Math.min(...red))}}`,
  `\\newcommand{\\RedMax}{${pt(Math.max(...red))}}`,
  `\\newcommand{\\SelMedia}{${pt(c('seleccion').media)}}`,
  `\\newcommand{\\SelReacMedia}{${pt(c('seleccion', 'reactiva').media)}}`,
  `\\newcommand{\\TcuatroTunoMedia}{${pt(c('t4_vs_t1').media)}}`,
  `\\newcommand{\\FilasAleatorio}{${filas.join('\n')}}`,
];
// Sensibilidad a k (si existen las corridas).
const ks = [3, 4, 5, 6].map((k) => { try { return J(k === 4 ? 'contingencias_aleatorias.json' : `contingencias_aleatorias_k${k}.json`); } catch { return null; } }).filter(Boolean);
L.push(`\\newcommand{\\FilasK}{${ks.map((x) => {
  const g = (k, p) => pt(x.contrastes[`${k}|${p}`].media);
  return `${x.k_vecinos} & ${x.aristas} & ${x.focos_activos} & ${g('bloqueos', 'ideal')} & ${g('redundancia_W', 'ideal')}/${g('redundancia_W', 'reactiva')} & ${g('seleccion', 'ideal')} \\\\`;
}).join('\n')}}`);
// Rango de la redundancia sobre TODO lo que reporta el paper: focos aleatorios (k = 3..6), los tres
// escenarios fijos (factorial de la ablación) y la sensibilidad a L_max. Reactiva = cifra principal.
const red2 = { reac: [], ideal: [] };
ks.forEach((x) => ['redundancia_W', 'redundancia_dist'].forEach((e) => {
  red2.ideal.push(x.contrastes[`${e}|ideal`].media); red2.reac.push(x.contrastes[`${e}|reactiva`].media);
}));
const abl = J('ablacion_t4.json');
Object.entries(abl.factorial).filter(([k]) => k.includes('redundancia')).forEach(([, v]) => { red2.ideal.push(v.ideal.dif); red2.reac.push(v.ejec.dif); });
fs.readFileSync(path.join(R, 'resultados', 'sensibilidad_lmax.md'), 'utf8').split('\n').filter((l) => /^\| [\d.]+ \|/.test(l)).forEach((l) => {
  const c2 = l.split('|').map((x) => x.trim());
  red2.ideal.push(parseFloat(c2[7])); red2.reac.push(parseFloat(c2[8]));
});
L.push(`\\newcommand{\\RedReacMin}{${pt(Math.min(...red2.reac))}}`, `\\newcommand{\\RedReacMax}{${pt(Math.max(...red2.reac))}}`,
  `\\newcommand{\\RedIdealMax}{${pt(Math.max(...red2.ideal))}}`,
  `\\newcommand{\\RedReacW}{${pt(c('redundancia_W', 'reactiva').media)}}`, `\\newcommand{\\RedReacDist}{${pt(c('redundancia_dist', 'reactiva').media)}}`,
  `\\newcommand{\\BloqICinf}{${(c('bloqueos').ic95[0] * 100 >= 0 ? '+' : '$-$') + Math.abs(c('bloqueos').ic95[0] * 100).toFixed(2).replace('.', ',')}}`);
// Peso de las amenazas a la muestra en el escenario observado (rutas primarias de T3).
const res = fs.readFileSync(path.join(R, 'resultados', 'resultados.csv'), 'utf8').trim().split('\n');
const hc = res[0].split(',');
const obs = res.slice(1).map((l) => Object.fromEntries(l.split(',').map((v, i) => [hc[i], v])))
  .filter((f) => f.escenario === 'observado' && f.tecnica === 't3' && f.estado === 'factible');
const fr = obs.map((f) => { const a = -Math.log(+f.R_vuelo_P1), b = -Math.log(+f.R_medicion_P1); return b / (a + b); });
const media = (v) => v.reduce((x, y) => x + y, 0) / v.length;
L.push(`\\newcommand{\\PctMuestra}{${Math.round(100 * media(fr))}~\\%}`,
  `\\newcommand{\\PctMuestraRango}{${Math.round(100 * Math.min(...fr))}--${Math.round(100 * Math.max(...fr))}~\\%}`,
  `\\newcommand{\\FallaMuestra}{${media(obs.map((f) => 1 - f.R_medicion_P1)).toFixed(3).replace('.', '{,}')}}`,
  `\\newcommand{\\FallaTotal}{${media(obs.map((f) => 1 - f.R_P1)).toFixed(3).replace('.', '{,}')}}`);
// Comparación con el paper base (Kosior et al.): respaldo preparado frente a replanteo en vuelo.
const kos = J('comparacion_kosior.json');
const kc = kos.focos.contrastes, ke = kos.focos.exito;
const difEsc = Object.values(kos.escenarios).map((r) => r.respaldo - r.replanteo);
L.push(`\\newcommand{\\KosUnica}{${(ke.unica).toFixed(3).replace('.', '{,}')}}`,
  `\\newcommand{\\KosRespaldo}{${(ke.respaldo).toFixed(3).replace('.', '{,}')}}`,
  `\\newcommand{\\KosReplanteo}{${(ke.replanteo).toFixed(3).replace('.', '{,}')}}`,
  `\\newcommand{\\KosGanaRepl}{${pt(kc.replanteo_vs_unica.media)}}`,
  `\\newcommand{\\KosGanaResp}{${pt(kc.respaldo_vs_unica.media)}}`,
  `\\newcommand{\\KosDif}{${pt(kc.respaldo_vs_replanteo.media)}}`,
  `\\newcommand{\\KosDifICinf}{${pt(kc.respaldo_vs_replanteo.ic95[0])}}`,
  `\\newcommand{\\KosDifICsup}{${pt(kc.respaldo_vs_replanteo.ic95[1])}}`,
  `\\newcommand{\\KosDifTcuatro}{${pt(kc.t4_vs_replanteo.media)}}`,
  `\\newcommand{\\KosDifEscMin}{${pt(Math.max(...difEsc))}}`,
  `\\newcommand{\\KosDifEscMax}{${pt(Math.min(...difEsc))}}`,
  `\\newcommand{\\KosRecupera}{${pc(kc.respaldo_vs_unica.media / kc.replanteo_vs_unica.media)}}`,
  `\\newcommand{\\KosFracRepl}{${pc(ke.frac_replanteo)}}`,
  `\\newcommand{\\KosFocos}{${kos.focos.activos}}`);
// Selección del respaldo con el punto de no retorno (T4r) y sensibilidad a los radios supuestos.
const t4r = kc.t4r_vs_t4_reactiva;
L.push(`\\newcommand{\\KosTcuatroRMedia}{${pt(t4r.media, 2)}}`, `\\newcommand{\\KosTcuatroRICinf}{${pt(t4r.ic95[0], 2)}}`, `\\newcommand{\\KosTcuatroRICsup}{${pt(t4r.ic95[1], 2)}}`,
  `\\newcommand{\\KosTcuatroRGana}{${pc(t4r.frac_gana)}}`);
const leerVar = (suf) => { try { return J(`comparacion_kosior${suf}.json`); } catch { return null; } };
// Familias de sensibilidad: redundancia (respaldo − ruta única), selección (T4 − respaldo) y replanteo (replanteo − respaldo)
// sobre los tres escenarios fijos de la base y de cada variante.
const familia = (nombre, sufijos, incluirBase = true) => {
  const vs = [...(incluirBase ? [kos] : []), ...sufijos.map(leerVar).filter(Boolean)];
  const dif = (f) => vs.flatMap((v) => Object.values(v.escenarios).map(f));
  const redR = dif((r) => r.respaldo - r.unica), selR = dif((r) => r.t4 - r.respaldo), repR = dif((r) => r.replanteo - r.respaldo);
  L.push(`\\newcommand{\\${nombre}RedMin}{${pt(Math.min(...redR))}}`, `\\newcommand{\\${nombre}RedMax}{${pt(Math.max(...redR))}}`,
    `\\newcommand{\\${nombre}SelMin}{${pt(Math.min(...selR))}}`, `\\newcommand{\\${nombre}SelMax}{${pt(Math.max(...selR))}}`,
    `\\newcommand{\\${nombre}ReplMin}{${pt(Math.min(...repR))}}`, `\\newcommand{\\${nombre}ReplMax}{${pt(Math.max(...repR))}}`);
};
familia('Rad', ['_z05', '_z2', '_i05', '_i2']);
familia('Ev', ['_ev0', '_ev05', '_ev2']);
familia('Bb', ['_b0', '_b025', '_b075']);
familia('Lm', ['_lmax'], false);
{
  // Sin eventos zonales (media 0): la redundancia aporta sólo por las fallas independientes por arista.
  const v0 = leerVar('_ev0');
  if (v0) { const d = Object.values(v0.escenarios).map((r) => r.respaldo - r.unica); L.push(`\\newcommand{\\EvCeroRedMin}{${pt(Math.min(...d))}}`, `\\newcommand{\\EvCeroRedMax}{${pt(Math.max(...d))}}`); }
  // Éxito de la ruta única y del respaldo en los escenarios fijos de la base (para el comentario del escenario nominal).
  const e = kos.escenarios;
  L.push(`\\newcommand{\\KosNominalUnica}{${e.nominal.unica.toFixed(3).replace('.', '{,}')}}`, `\\newcommand{\\KosNominalReplanteo}{${e.nominal.replanteo.toFixed(3).replace('.', '{,}')}}`);
}
// Geometría de la pluma modelada (alcance vertical y ancho): experimentos/pluma_geometria.cjs.
const pg = J('pluma_geometria.json');
const alc = Object.fromEntries(pg.sensibilidad_elevacion_pluma.map((r) => [r.dh, r]));
const km1 = (m) => (m / 1000).toFixed(1).replace('.', ',');
const fwD = pg.anchos.map((a) => a.fwhm_m.D), razon = pg.anchos.map((a) => a.razon_fwhm_D_vecino), vec = pg.anchos.map((a) => a.vecino_m);
L.push(`\\newcommand{\\PlSobreCero}{${(100 - alc[0].pct_alcanzable).toFixed(1).replace('.', ',')}~\\%}`,
  ...[[0, 'Cero'], [50, 'Cincuenta'], [100, 'Cien'], [200, 'Doscientos']].map(([d, n]) => `\\newcommand{\\PlAlc${n}}{${alc[d].pct_alcanzable.toFixed(1).replace('.', ',')}~\\%}`),
  `\\newcommand{\\PlFwhmMin}{${km1(Math.min(...fwD))}}`, `\\newcommand{\\PlFwhmMax}{${km1(Math.max(...fwD))}}`,
  `\\newcommand{\\PlRazonMin}{${Math.round(100 * Math.min(...razon))}}`, `\\newcommand{\\PlRazonMax}{${Math.round(100 * Math.max(...razon))}}`,
  `\\newcommand{\\PlVecMin}{${km1(Math.min(...vec))}}`, `\\newcommand{\\PlVecMax}{${km1(Math.max(...vec))}}`,
  `\\newcommand{\\PlCasosPluma}{${pg.casos_con_pluma.toLocaleString('en-US').replace(',', '\\,')}}`,
  ...[[0, 'Cero'], [50, 'Cincuenta'], [100, 'Cien'], [200, 'Doscientos']].map(([d, n]) => `\\newcommand{\\PlCap${n}}{${alc[d].pct_captura_perfil.toFixed(1).replace('.', ',')}~\\%}`),
  `\\newcommand{\\PlCapSuelo}{${alc[0].pct_captura_suelo.toFixed(1).replace('.', ',')}~\\%}`, `\\newcommand{\\PlCapCrucero}{${alc[0].pct_captura_crucero.toFixed(1).replace('.', ',')}~\\%}`);
// Peso de las amenazas a la muestra frente a las tasas supuestas (sensibilidad_muestra.cjs).
try {
  const sm = J('sensibilidad_muestra.json').filas;
  const pm = (e) => sm.find((x) => x.escala === e).peso_medio;
  L.push(`\\newcommand{\\MuPesoMin}{${Math.round(100 * pm(0.5))}}`, `\\newcommand{\\MuPesoMax}{${Math.round(100 * pm(2))}~\\%}`);
} catch (e) { /* aún sin correr */ }
const porK = Object.fromEntries(ks.map((x) => [x.k_vecinos, x]));
const nk = ['', '', '', 'Tres', 'Cuatro', 'Cinco', 'Seis'];
Object.entries(porK).forEach(([k, x]) => {
  const g = (e, p) => x.contrastes[`${e}|${p}`];
  L.push(`\\newcommand{\\BloqK${nk[k]}}{${pt(g('bloqueos', 'ideal').media)}}`,
    `\\newcommand{\\RedK${nk[k]}}{${pt(g('redundancia_W', 'ideal').media)}}`,
    `\\newcommand{\\RedReacK${nk[k]}}{${pt(g('redundancia_W', 'reactiva').media)}}`,
    `\\newcommand{\\SelK${nk[k]}}{${pt(g('seleccion', 'ideal').media)}}`,
    `\\newcommand{\\SelGanaK${nk[k]}}{${pc(g('seleccion', 'ideal').frac_gana)}}`,
    `\\newcommand{\\SelPierdeK${nk[k]}}{${pc(g('seleccion', 'ideal').frac_pierde)}}`);
});
fs.writeFileSync(path.join(R, 'cifras_aleatorias.tex'), L.join('\n') + '\n');

// Datos para la figura del mapa de focos (pgfplots): focos con su efecto y nodos del grafo.
const filasCsv = fs.readFileSync(path.join(R, 'resultados', 'contingencias_aleatorias.csv'), 'utf8').trim().split('\n');
const cab = filasCsv[0].split(',');
const ix = (k) => cab.indexOf(k);
const focos = filasCsv.slice(1).map((l) => l.split(',')).map((v) => ({
  lon: v[ix('lon')], lat: v[ix('lat')], activo: Number(v[ix('aristas_bloqueadas')]) > 0 ? 1 : 0,
  bloq: (100 * (v[ix('t1h_ideal')] - v[ix('t1_ideal')])).toFixed(2),
}));
fs.writeFileSync(path.join(R, 'resultados', 'focos_mapa.csv'), ['lon lat activo bloq', ...focos.map((f) => `${f.lon} ${f.lat} ${f.activo} ${f.bloq}`)].join('\n') + '\n');
const aristas = JSON.parse(fs.readFileSync(path.join(R, '..', 'infraestructura', 'aristas.geojson'), 'utf8')).features;
fs.writeFileSync(path.join(R, 'resultados', 'aristas_mapa.dat'), aristas.map((f) => f.geometry.coordinates.map((c) => `${c[0]} ${c[1]}`).join('\n')).join('\n\n') + '\n');
const nodos = JSON.parse(fs.readFileSync(path.join(R, '..', 'infraestructura', 'nodos.geojson'), 'utf8')).features;
fs.writeFileSync(path.join(R, 'resultados', 'nodos_mapa.csv'), ['lon lat sinca base', ...nodos.map((f) => `${f.geometry.coordinates[0]} ${f.geometry.coordinates[1]} ${f.properties.category === 'sinca' ? 1 : 0} ${f.properties.code === 'base_scer' ? 1 : 0}`)].join('\n') + '\n');
console.log(L.join('\n'));
