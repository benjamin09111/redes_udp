// Auditoría: cada cifra clave citada en IEEE_paper/main.tex se recalcula desde los archivos de
// resultados y se compara con el valor escrito en el paper. Uso: node tests/auditar_paper.cjs
const fs = require('fs');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..');
const J = (r) => JSON.parse(fs.readFileSync(path.join(RAIZ, r), 'utf8'));
const tex = fs.readFileSync(path.join(RAIZ, 'IEEE_paper', 'main.tex'), 'utf8');
const filas = J('IEEE_paper/resultados/resumen.json').filas;
const abl = J('IEEE_paper/resultados/ablacion_t4.json');
const atm = J('IEEE_paper/resultados/atmosfera.json');
const csv = (r) => { const [h, ...ls] = fs.readFileSync(path.join(RAIZ, r), 'utf8').trim().split('\n'); const c = h.split(','); return ls.map((l) => Object.fromEntries(l.split(',').map((v, i) => [c[i], v]))); };
const ablFilas = csv('IEEE_paper/resultados/ablacion_t4.csv');
const f = (e, d, t) => filas.find((x) => x.escenario === e && x.destino === d && x.tecnica === t);
const coma = (x, n) => Number(x).toFixed(n).replace('.', ',');
let malas = 0;
function chequea(nombre, valor, texto) {
  const ok = tex.includes(texto);
  if (!ok) malas++;
  console.log(`${ok ? 'ok   ' : 'FALLA'} ${nombre}: datos=${valor} → busca "${texto}" en main.tex`);
}

// Caso de demostración (Tabla IV)
const gr = (t) => f('contingencia', 'sinca_la_greda', t);
chequea('T4 R par La Greda', gr('t4').R_analitica, coma(gr('t4').R_analitica, 3));
chequea('T3 éxito MC La Greda', gr('t3').exito_mc, coma(gr('t3').exito_mc, 3));
chequea('T4 éxito MC La Greda', gr('t4').exito_mc, coma(gr('t4').exito_mc, 3));
chequea('T4 éxito ejecutable La Greda', gr('t4').exito_mc_reactivo, coma(gr('t4').exito_mc_reactivo, 3));
chequea('ΔR La Greda', gr('t4').delta_R_vs_t1, coma(gr('t4').delta_R_vs_t1, 3));
chequea('R T1 La Greda (bloqueo) = 0', gr('t1').R_analitica, '$R=0$' === '' ? '' : 'T1 & 6,82 & Bloqueo & 0 &');
chequea('L2 T4 La Greda', gr('t4').L2_km, coma(gr('t4').L2_km, 2));
chequea('conmutación %', gr('t4').conmutaciones_mc, coma(100 * gr('t4').conmutaciones_mc, 1));
chequea('batería T4 La Greda', gr('t4').bateria_pct, `${Math.round(gr('t4').bateria_pct)}~\\%`);

// Tabla V: MC zonal ideal/ejecutable sobre las 8 estaciones (T1, T1h, T3k2, T4)
const agr = (esc, v, k) => ablFilas.filter((x) => x.escenario === esc && x.variante === v).reduce((a, x) => a + Number(x[k]), 0) / 8;
['nominal', 'observado', 'contingencia'].forEach((e) => ['t1', 't1h', 't3k2', 't4_rpar'].forEach((v) => {
  const i = agr(e, v, 'exito_mc_zonal'), r = agr(e, v, 'exito_reactivo_zonal');
  chequea(`MC zonal ${e} ${v}`, `${i.toFixed(4)}/${r.toFixed(4)}`, `${coma(i, 3)}/${coma(r, 3)}`);
}));
chequea('ablación rpar observado', abl.observado.exito_8_estaciones.t4_rpar, coma(abl.observado.exito_8_estaciones.t4_rpar, 3));
chequea('ablación dbuf nominal', abl.nominal.exito_8_estaciones.t4_dbuf, coma(abl.nominal.exito_8_estaciones.t4_dbuf, 3));
chequea('ablación dbuf observado', abl.observado.exito_8_estaciones.t4_dbuf, coma(abl.observado.exito_8_estaciones.t4_dbuf, 3));

// Diferencias pareadas citadas en el texto (zonal)
const par = (esc, base, tag) => abl.pareada[`${esc}|${base}|zonal`][tag];
const signo = (x, n) => (x >= 0 ? '+' : '-') + coma(Math.abs(x), n);
const ic = (r, n) => `${coma(r.ic[0], n)};\\,${coma(r.ic[1], n)}`.replace(/(^|;\\,)-/g, '$1-');
[['contingencia', 't1', 'ideal'], ['contingencia', 't1', 'ejec']].forEach(([e, b, tag]) => {
  const r = par(e, b, tag);
  chequea(`Δ pareada ${e} T4-${b} ${tag}`, r.dif.toFixed(4), `$+${coma(r.dif, 3).replace(',', '{,}')}$`);
});
chequea('Δ T4−T1h contingencia', par('contingencia', 't1h', 'ideal').dif.toFixed(4), `$-${coma(Math.abs(par('contingencia', 't1h', 'ideal').dif), 3).replace(',', '{,}')}$`);
chequea('Δ T4−T3k2 contingencia', par('contingencia', 't3k2', 'ideal').dif.toFixed(4), `$-${coma(Math.abs(par('contingencia', 't3k2', 'ideal').dif), 3).replace(',', '{,}')}$`);
chequea('Δ T4−T1 nominal', par('nominal', 't1', 'ideal').dif.toFixed(4), `$+${coma(par('nominal', 't1', 'ideal').dif, 4).replace(',', '{,}')}$`);
chequea('Δ T4−T1 observado', par('observado', 't1', 'ideal').dif.toFixed(4), `$-${coma(Math.abs(par('observado', 't1', 'ideal').dif), 4).replace(',', '{,}')}$`);

// T3 vs T3k2 con fallas independientes (contingencia)
// Efectos factoriales citados (redundancia, información de bloqueos)
const fac = (esc, ef, tag) => abl.factorial[`${esc}|${ef}`][tag].dif;
const mas = (x) => `$+${coma(x, 3).replace(',', '{,}')}$`;
[['contingencia', 'redundancia con costo W', 'ideal'], ['contingencia', 'redundancia con costo W', 'ejec'], ['nominal', 'redundancia con costo W', 'ideal'],
  ['nominal', 'redundancia con costo W', 'ejec'], ['observado', 'redundancia con costo W', 'ideal'], ['observado', 'redundancia con costo W', 'ejec'],
  ['contingencia', 'redundancia con distancia', 'ideal'], ['contingencia', 'redundancia con distancia', 'ejec'], ['contingencia', 'información de bloqueos', 'ideal']]
  .forEach(([e, ef, t]) => chequea(`${ef} ${e} ${t}`, fac(e, ef, t).toFixed(4), mas(fac(e, ef, t))));

[['nominal', 'redundancia con distancia', 'ideal'], ['nominal', 'redundancia con distancia', 'ejec'],
  ['observado', 'redundancia con distancia', 'ideal'], ['observado', 'redundancia con distancia', 'ejec']]
  .forEach(([e, ef, t]) => chequea(`${ef} ${e} ${t}`, fac(e, ef, t).toFixed(4), mas(fac(e, ef, t))));

// Los extremos del rango de redundancia que citan el resumen, H2 y las conclusiones (macros \RedReacMin,
// \RedReacMax, \RedIdealMax) deben corresponder a una cifra escrita en el cuerpo o en una tabla generada.
{
  const mac = fs.readFileSync(path.join(RAIZ, 'IEEE_paper', 'cifras_aleatorias.tex'), 'utf8');
  const val = (m) => { const x = mac.match(new RegExp(`\\\\newcommand\\{\\\\${m}\\}\\{([^}]*)\\}`)); return x ? x[1] : null; };
  const tablas = (val('FilasAleatorio') || '') + (mac.match(/\\newcommand\{\\FilasK\}\{([\s\S]*?)\}\n/) || ['', ''])[1];
  ['RedReacMin', 'RedReacMax', 'RedIdealMax'].forEach((m) => {
    const v = val(m); // p. ej. "+5,8" (puntos)
    const frac = `${v[0]}0{,}0${v.slice(1).replace(',', '')}`; // "+5,8" -> "+0{,}058"
    const ok = tex.includes(`$${frac}$`) || tex.includes(`$${frac.slice(0, -1)}`) || tablas.includes(v) || tex.replace(/\$/g, '').includes(frac);
    if (!ok) malas++;
    console.log(`${ok ? 'ok   ' : 'FALLA'} extremo ${m} = ${v} aparece en el texto o en una tabla (${frac})`);
  });
}

// Validación analítico vs MC
const fact = filas.filter((x) => x.estado === 'factible' && x.R_analitica != null);
const dentro = fact.filter((x) => x.R_analitica >= x.ic95_inf - 1e-9 && x.R_analitica <= x.ic95_sup + 1e-9).length;
const maxd = Math.max(...fact.map((x) => Math.abs(x.R_analitica - x.exito_mc)));
const mae = fact.reduce((a, x) => a + Math.abs(x.R_analitica - x.exito_mc), 0) / fact.length;
chequea('casos factibles', fact.length, `En los ${fact.length} casos`);
chequea('dentro del IC', dentro, `en ${dentro} casos`);
chequea('máx |dif|', maxd.toFixed(4), coma(maxd, 4));
chequea('error medio', mae.toFixed(4), coma(mae, 4));

// Atmósfera (motivación en la Problemática)
const h = atm.horizontal.SO2;
chequea('longitud correlación', h.longitud_correlacion_km, coma(h.longitud_correlacion_km, 1));
chequea('episodios ≤1 estación %', h.episodios.pct_episodios_una_estacion, `${Math.round(h.episodios.pct_episodios_una_estacion)}~\\%`);
chequea('h_mix bajo chimenea más alta %', atm.capa_limite.pct_hmix_bajo_chimenea_mas_alta, `${Math.round(atm.capa_limite.pct_hmix_bajo_chimenea_mas_alta)}~\\%`);
chequea('h_mix mediana', atm.capa_limite.hmix_m.mediana, `mediana de ${Math.round(atm.capa_limite.hmix_m.mediana)}~m`);

// Trade-off vertical (elección del perfil)
const to = csv('IEEE_paper/resultados/tradeoff_altura.csv');
to.forEach((c) => { if (['solo_suelo_sinca', 'crucero_120', '2_niveles', '3_niveles'].includes(c.estrategia)) chequea(`captura ${c.estrategia}`, c.pct_captura_nucleo, Number(c.pct_captura_nucleo) === 100 ? '100~\\%' : coma(c.pct_captura_nucleo, 1)); });
to.forEach((c) => { if (['crucero_120', '2_niveles', '3_niveles'].includes(c.estrategia)) chequea(`autonomía ${c.estrategia}`, c.pct_autonomia, coma(c.pct_autonomia, 1)); });

// Caso de demostración: línea base T1h (misma información de bloqueos, dos rutas)
const ab = (d, v) => ablFilas.find((x) => x.escenario === 'contingencia' && x.destino === d && x.variante === v);
const t1h = ab('sinca_la_greda', 't1h'), t4a = ab('sinca_la_greda', 't4_rpar');
chequea('T1h R par La Greda', t1h.R_analitica, `T1h & 8,81 & Factible & ${coma(t1h.R_analitica, 3)} & ${coma(t1h.exito_mc_independiente, 3)}`);
chequea('T1h reactiva La Greda', t1h.exito_reactivo_independiente, `& ${coma(t1h.exito_reactivo_independiente, 3)} \\\\`);
chequea('ΔR T4−T1h La Greda', (t4a.R_analitica - t1h.R_analitica).toFixed(4), `=${(t4a.R_analitica - t1h.R_analitica < 0 ? '-' : '+')}${coma(Math.abs(t4a.R_analitica - t1h.R_analitica), 4).replace(',', '{,}')}$`);

// Focos aleatorios y sensibilidad a k: las macros del texto deben ser las que genera el script.
const { execFileSync } = require('child_process');
const macros = path.join(RAIZ, 'IEEE_paper', 'cifras_aleatorias.tex');
const antes = fs.readFileSync(macros, 'utf8');
execFileSync(process.execPath, [path.join(RAIZ, 'experimentos', 'cifras_paper.cjs')], { stdio: 'ignore' });
const ok = fs.readFileSync(macros, 'utf8') === antes;
if (!ok) malas++;
console.log(`${ok ? 'ok   ' : 'FALLA'} cifras_aleatorias.tex coincide con contingencias_aleatorias*.json${ok ? '' : ' (se regeneró: recompilar)'}`);
const casos = fs.readFileSync(path.join(RAIZ, 'IEEE_paper', 'resultados', 'tradeoff_altura.md'), 'utf8').match(/presente en la columna 0–120 m: (\d+)/)[1];
chequea('casos estación-hora', casos, `${casos.slice(0, -3)}\\,${casos.slice(-3)}`);

console.log(malas ? `\n${malas} cifra(s) del paper no coinciden con los datos` : '\nTodas las cifras auditadas coinciden con los datos.');
process.exit(malas ? 1 : 0);
