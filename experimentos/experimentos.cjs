// =============================================================================
// experimentos.cjs · Experimentos reproducibles para el paper
// -----------------------------------------------------------------------------
// Usa exactamente el mismo motor que el sitio web (sitio_web/motor.js) y los mismos
// parámetros (config/parametros.json). Para cada escenario × estación SINCA × técnica
// calcula longitud, costo W, resiliencia analítica, éxito Monte Carlo (IC 95 %) y tiempo
// de cómputo. Escribe:
//   IEEE_paper/resultados/resultados.csv       una fila por escenario × destino × técnica
//   IEEE_paper/resultados/resumen.json         lo mismo, con metadatos de la corrida
//   IEEE_paper/resultados/resumen.md           tablas legibles
//   IEEE_paper/resultados/sensibilidad_beta.csv  largo y resiliencia de T3 para distintos β
//   sitio_web/data/probabilidad_fallas.json    P_falla por arista y nodo, por escenario
//   sitio_web/data/resumen_fase3.json          resumen consolidado por destino (escenario de contingencia)
// Uso: npm run experimentos   (o: node experimentos/experimentos.cjs)
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');

const RAIZ = path.resolve(__dirname, '..');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
// Meteorología típica (ERA5): define la recompensa a sotavento, la cota de vuelo y la pluma para C5.
const MET = cargarDatos.meteorologiaTipica();
const FUENTES = Motor.fuentesEmision(datos, cfg);
const escenarioCon = (esc) => ({ activos: esc.activos, contingencia: esc.contingencia, hMixM: MET.hMix, viento: { dirDesde: MET.dirDesde, u10: MET.u10 } });
const N_MC = cfg.simulacion.n_experimentos;
const SEMILLA = cfg.simulacion.semilla;
const REPETICIONES_TIEMPO = 5;

const TECNICAS = [
  { id: 't1', nombre: 'Dijkstra distancia (k=2)' },
  { id: 't2', nombre: 'MILP (HiGHS)' },
  { id: 't3', nombre: 'Dijkstra multicriterio' },
  { id: 't4', nombre: 'Rutas disímiles (Akgün)' },
];

const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
function cronometrar(fn) {
  let out;
  const t = [];
  for (let k = 0; k < REPETICIONES_TIEMPO; k++) {
    const t0 = process.hrtime.bigint();
    out = fn();
    t.push(Number(process.hrtime.bigint() - t0) / 1e6);
  }
  return { out, ms: mediana(t) };
}

(async () => {
  const highs = await require('highs')();
  const filas = [];
  const probabilidades = { generado: new Date().toISOString(), formula: 'P_falla(e) = 1 - exp(-lambda(e) * L_km(e))', escenarios: {} };

  for (const [claveEsc, esc] of Object.entries(cfg.escenarios)) {
    const g = Motor.construirGrafo(datos, cfg, escenarioCon(esc));
    const coordsN = Object.values(g.nodos).map((n) => n.coord);
    const bbox = [Math.min(...coordsN.map((c) => c[0])), Math.min(...coordsN.map((c) => c[1])), Math.max(...coordsN.map((c) => c[0])), Math.max(...coordsN.map((c) => c[1]))];
    const cRef = Motor.concentracionReferencia(FUENTES, bbox, g.derivados.zMisionM, MET);
    probabilidades.escenarios[claveEsc] = { nombre: esc.nombre, z_mision_m: g.derivados.zMisionM, ...Motor.tablaProbabilidades(g) };
    const o = g.nodosPorCode[cfg.algoritmo.origen_default].id;
    const destinos = Object.values(g.nodos).filter((n) => n.category === 'sinca');
    console.log(`\n== Escenario ${esc.nombre}: ${g.aristas.filter((a) => a.bloqueada).length} aristas bloqueadas`);

    for (const dest of destinos) {
      const d = dest.id;
      const corridas = {
        t1: cronometrar(() => { const r = Motor.rutasDistancia(g, o, d); return { rutas: r.rutas, info: r }; }),
        t2: cronometrar(() => { const m = Motor.resolverMILP(highs, g, o, d); return { rutas: m.ruta ? [m.ruta] : [], info: m }; }),
        t3: cronometrar(() => ({ rutas: [Motor.dijkstra(g, o, d, Motor.costoRiesgo)].filter(Boolean) })),
        t4: cronometrar(() => { const r = Motor.rutasDisimiles(g, o, d); return { rutas: r.rutas, info: r }; }),
      };
      const evals = Object.fromEntries(Object.entries(corridas).map(([k, c]) => [k, c.out.rutas.map((r) => Motor.evaluarRuta(g, r))]));
      const mc = Motor.monteCarlo(
        g,
        TECNICAS.filter((t) => corridas[t.id].out.rutas.length).map((t) => ({ id: t.id, rutas: corridas[t.id].out.rutas, factibles: evals[t.id].map((e) => e.factible) })),
        N_MC, SEMILLA,
      );

      TECNICAS.forEach((t) => {
        const c = corridas[t.id];
        const ev = evals[t.id][0];
        const ev2 = evals[t.id][1];
        const par = c.out.info && c.out.info.par;
        const estado = !ev ? (c.out.info && c.out.info.estado) || 'sin ruta' : ev.atraviesaBloqueo ? 'cruza bloqueo' : !ev.factible ? 'fuera de alcance' : 'factible';
        filas.push({
          escenario: claveEsc,
          destino: dest.code,
          destino_nombre: dest.name,
          tecnica: t.id,
          tecnica_nombre: t.nombre,
          estado,
          L_km: ev ? +ev.Lkm.toFixed(3) : null,
          W: ev ? +ev.W.toFixed(1) : null,
          H: ev ? +ev.H.toFixed(5) : null,
          saltos: ev ? ev.saltos : null,
          R_analitica: ev ? +(par ? par.R : ev.resiliencia).toFixed(5) : null,
          R_P1: ev ? +ev.resiliencia.toFixed(5) : null,
          L2_km: ev2 ? +ev2.Lkm.toFixed(3) : null,
          R_P2: ev2 ? +ev2.resiliencia.toFixed(5) : null,
          D_buf: par && c.out.info.Dbuf != null ? +c.out.info.Dbuf.toFixed(4) : null,
          jaccard_aristas: par ? +par.jaccardAristas.toFixed(4) : null,
          exito_mc: mc[t.id] ? +mc[t.id].exito.toFixed(5) : 0,
          ic95_inf: mc[t.id] ? +mc[t.id].ic95[0].toFixed(5) : 0,
          ic95_sup: mc[t.id] ? +mc[t.id].ic95[1].toFixed(5) : 0,
          conmutaciones_mc: mc[t.id] ? +mc[t.id].conmutaciones.toFixed(5) : 0,
          exito_mc_reactivo: mc[t.id] ? +mc[t.id].exitoReactivo.toFixed(5) : 0,
          R_vuelo_P1: ev ? +ev.resilienciaVuelo.toFixed(5) : null,
          R_medicion_P1: ev ? +ev.resilienciaMedicion.toFixed(5) : null,
          km_pluma_P1: ev ? +Motor.valorMedicion(FUENTES, ev.coords, g.derivados.zMisionM, MET, cRef).kmPluma.toFixed(4) : null,
          pct_ruta_en_pluma_P1: ev ? +(100 * Motor.valorMedicion(FUENTES, ev.coords, g.derivados.zMisionM, MET, cRef).fraccionPluma).toFixed(1) : null,
          pct_urbana_P1: ev ? +(ev.exposicionPct.urbana || 0).toFixed(1) : null,
          pct_sin_c2_P1: ev ? +(ev.exposicionPct.sin_cobertura || 0).toFixed(1) : null,
          ms_mediana: +c.ms.toFixed(3),
          milp_estado: t.id === 't2' ? c.out.info.estado : null,
          bateria_pct: ev ? +(ev.fraccionBateria * 100).toFixed(1) : null,
        });
      });
      const bloque = filas.slice(-TECNICAS.length);
      // ΔR sólo tiene sentido si ambas misiones son volables en largo (P1 ≤ L_max).
      const fT1 = bloque.find((f) => f.tecnica === 't1');
      bloque.forEach((f) => {
        const valido = f.R_analitica != null && fT1.R_analitica != null && f.estado !== 'fuera de alcance' && fT1.estado !== 'fuera de alcance';
        f.delta_R_vs_t1 = valido ? +(f.R_analitica - fT1.R_analitica).toFixed(5) : null;
      });
      const resumen = TECNICAS.map((t) => {
        const f = filas[filas.length - 4 + TECNICAS.indexOf(t)];
        return `${t.id} ${f.L_km ?? '—'} km R=${f.R_analitica ?? '—'} MC=${f.exito_mc}`;
      }).join(' | ');
      console.log(`  ${dest.code.padEnd(22)} ${resumen}`);
    }
  }

  // ---- Sensibilidad de β (T3): largo vs. resiliencia ----
  const BETAS = [0, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000];
  const sens = [];
  for (const [claveEsc, esc] of Object.entries(cfg.escenarios)) {
    for (const beta of BETAS) {
      const c = JSON.parse(JSON.stringify(cfg));
      c.algoritmo.beta = beta;
      const g = Motor.construirGrafo(datos, c, escenarioCon(esc));
      const o = g.nodosPorCode[cfg.algoritmo.origen_default].id;
      Object.values(g.nodos).filter((n) => n.category === 'sinca').forEach((n) => {
        const ev = Motor.evaluarRuta(g, Motor.dijkstra(g, o, n.id, Motor.costoRiesgo));
        sens.push({ escenario: claveEsc, beta, destino: n.code, L_km: ev ? +ev.Lkm.toFixed(3) : null, R: ev ? +ev.resiliencia.toFixed(5) : null, factible: ev ? ev.factible : false });
      });
    }
  }
  console.log('\nSensibilidad de β (promedio sobre destinos factibles, escenario nominal):');
  BETAS.forEach((b) => {
    const xs = sens.filter((x) => x.escenario === 'nominal' && x.beta === b && x.factible);
    const mL = xs.reduce((a, x) => a + x.L_km, 0) / xs.length, mR = xs.reduce((a, x) => a + x.R, 0) / xs.length;
    console.log(`  β = ${String(b).padStart(6)}  L medio ${mL.toFixed(3)} km  R media ${mR.toFixed(4)}`);
  });

  // ---- Escritura de resultados ----
  const dirRes = path.join(RAIZ, 'IEEE_paper', 'resultados');
  fs.mkdirSync(dirRes, { recursive: true });
  const cols = Object.keys(filas[0]);
  const csv = [cols.join(','), ...filas.map((f) => cols.map((c) => (f[c] == null ? '' : typeof f[c] === 'string' && /[,"]/.test(f[c]) ? `"${f[c].replace(/"/g, '""')}"` : f[c])).join(','))].join('\n');
  fs.writeFileSync(path.join(dirRes, 'resultados.csv'), csv + '\n');
  fs.writeFileSync(path.join(dirRes, 'resumen.json'), JSON.stringify({
    generado: new Date().toISOString(),
    parametros: cfg,
    monte_carlo: { N: N_MC, semilla: SEMILLA },
    meteorologia: MET,
    tiempo: `mediana de ${REPETICIONES_TIEMPO} repeticiones, Node ${process.version}`,
    filas,
  }, null, 2));
  fs.writeFileSync(path.join(RAIZ, 'sitio_web', 'data', 'probabilidad_fallas.json'), JSON.stringify(probabilidades));
  const colsS = Object.keys(sens[0]);
  fs.writeFileSync(path.join(dirRes, 'sensibilidad_beta.csv'), [colsS.join(','), ...sens.map((f) => colsS.map((c) => f[c] ?? '').join(','))].join('\n') + '\n');

  // Resumen consolidado por destino (formato de la fase 3 del curso), escenario de contingencia.
  const claves = { t1: 'dijkstra_distancia', t2: 'milp_exacto', t3: 'dijkstra_multicriterio', t4: 'metaheuristica_akgun' };
  const resumenFase3 = { generado: new Date().toISOString(), escenario: 'contingencia', monte_carlo: { N: N_MC, semilla: SEMILLA }, destinos: [] };
  [...new Set(filas.map((f) => f.destino))].forEach((code) => {
    const fs3 = filas.filter((f) => f.escenario === 'contingencia' && f.destino === code);
    resumenFase3.destinos.push({
      codigo: code, nombre: fs3[0].destino_nombre,
      tecnicas: Object.fromEntries(fs3.map((f) => [claves[f.tecnica], {
        estado: f.estado, longitud_km: f.L_km, longitud_P2_km: f.L2_km, computo_ms: f.ms_mediana,
        pct_densas: f.pct_urbana_P1, pct_sin_c2: f.pct_sin_c2_P1,
        resiliencia_R: f.R_analitica, supervivencia_mc_pct: +(100 * f.exito_mc).toFixed(2),
        delta_R_vs_dijkstra: f.delta_R_vs_t1, D_buf: f.D_buf,
      }])),
    });
  });
  fs.writeFileSync(path.join(RAIZ, 'sitio_web', 'data', 'resumen_fase3.json'), JSON.stringify(resumenFase3, null, 1));

  // Tablas Markdown por escenario
  const md = [`# Resultados de experimentos\n`, `Generado: ${new Date().toISOString()} · Monte Carlo N = ${N_MC}, semilla ${SEMILLA} · tiempos: mediana de ${REPETICIONES_TIEMPO} repeticiones.\n`];
  for (const claveEsc of Object.keys(cfg.escenarios)) {
    md.push(`\n## Escenario ${cfg.escenarios[claveEsc].nombre}\n`);
    md.push('| Destino | Técnica | Estado | L (km) | R analítica | ΔR vs T1 | Éxito MC [IC 95 %] | D_buf | % densas | % sin C2 | ms |');
    md.push('|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|');
    filas.filter((f) => f.escenario === claveEsc).forEach((f) => {
      md.push(`| ${f.destino_nombre} | ${f.tecnica.toUpperCase()} ${f.tecnica_nombre} | ${f.estado} | ${f.L_km ?? '—'} | ${f.R_analitica ?? '—'} | ${f.delta_R_vs_t1 ?? '—'} | ${f.exito_mc} [${f.ic95_inf}–${f.ic95_sup}] | ${f.D_buf ?? '—'} | ${f.pct_urbana_P1 ?? '—'} | ${f.pct_sin_c2_P1 ?? '—'} | ${f.ms_mediana} |`);
    });
  }
  fs.writeFileSync(path.join(dirRes, 'resumen.md'), md.join('\n') + '\n');

  console.log(`\nEscrito: IEEE_paper/resultados/{resultados.csv, resumen.json, resumen.md, sensibilidad_beta.csv} y sitio_web/data/probabilidad_fallas.json (${filas.length} filas).`);
})();
