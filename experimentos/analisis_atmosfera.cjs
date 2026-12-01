// =============================================================================
// analisis_atmosfera.cjs · Evidencia para el feedback del profesor (ejes X y Z)
// -----------------------------------------------------------------------------
// Datos:
//   datos/sinca_historico/*.csv                     SINCA horario 2024–2025 (descargar_sinca.py)
//   datos/openmeteo_era5_ventanas_2024_2025.json    ERA5 horario: viento, capa de mezcla, radiación
// Modelo: pluma gaussiana de sitio_web/motor.js con las chimeneas de metadata/osm_obstaculos.geojson.
//
// Preguntas que responde:
//   F2 (eje X) ¿varía la contaminación en el plano horizontal o es igual en toda el área?
//   F1 (eje Z) ¿varía con la altitud?
//   F4         ¿qué pasa entre el suelo y la altura de medición?
//   Además valida el cono a sotavento usado en la recompensa R(e) y el modelo de pluma.
//
// Salida: IEEE_paper/resultados/atmosfera.{json,md} y CSV auxiliares.
// Uso: node experimentos/analisis_atmosfera.cjs
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');

const RAIZ = path.resolve(__dirname, '..');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const leerJSON = (r) => JSON.parse(fs.readFileSync(path.join(RAIZ, r), 'utf8'));
const DIR_RES = path.join(RAIZ, 'IEEE_paper', 'resultados');
fs.mkdirSync(DIR_RES, { recursive: true });

// ---------------------------------------------------------------------------
// Utilidades estadísticas
// ---------------------------------------------------------------------------
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const cuantil = (v, q) => { const s = [...v].sort((a, b) => a - b); const i = (s.length - 1) * q; const a = Math.floor(i); return s[a] + (s[Math.min(a + 1, s.length - 1)] - s[a]) * (i - a); };
function pearson(x, y) {
  const mx = media(x), my = media(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
}
function rangos(v) {
  const idx = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]);
  const r = new Array(v.length);
  for (let i = 0; i < idx.length;) {
    let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    const rr = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = rr; i = j + 1;
  }
  return r;
}
const spearman = (x, y) => pearson(rangos(x), rangos(y));
const r3 = (x) => (x == null || !Number.isFinite(x) ? null : +x.toFixed(3));
const difAng = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const escribirCSV = (nombre, filas) => {
  const cols = Object.keys(filas[0]);
  fs.writeFileSync(path.join(DIR_RES, nombre), [cols.join(','), ...filas.map((f) => cols.map((c) => f[c] ?? '').join(','))].join('\n') + '\n');
};

// ---------------------------------------------------------------------------
// Carga de datos
// ---------------------------------------------------------------------------
const estaciones = leerJSON('metadata/sinca_calidad_aire.geojson').features.map((f) => ({
  clave: f.properties.station_key, nombre: f.properties.station_name, coord: f.geometry.coordinates, nodo: f.properties.node_code,
}));
const CONTAMINANTES = { SO2: 'SO2', 'PM2.5': 'PM25', PM10: 'PM10' };

// Serie horaria: valor validado, si no preliminar, si no no validado (se informa la proporción de cada uno).
function leerSerie(clave, archivo) {
  const ruta = path.join(RAIZ, 'datos', 'sinca_historico', `${clave}_${archivo}.csv`);
  if (!fs.existsSync(ruta)) return null;
  const serie = new Map();
  const tipo = { validado: 0, preliminar: 0, no_validado: 0 };
  fs.readFileSync(ruta, 'utf8').split(/\r?\n/).slice(1).forEach((l) => {
    const c = l.split(';');
    if (c.length < 5) return;
    const vals = [c[2], c[3], c[4]].map((x) => (x && x.trim() ? parseFloat(x.replace(',', '.')) : null));
    const k = vals.findIndex((x) => x != null && Number.isFinite(x));
    if (k < 0) return;
    tipo[['validado', 'preliminar', 'no_validado'][k]]++;
    const f = c[0], h = c[1].slice(0, 2);
    serie.set(`20${f.slice(0, 2)}-${f.slice(2, 4)}-${f.slice(4, 6)}T${h}:00`, vals[k]);
  });
  return { serie, tipo };
}

const series = {};
for (const [cont, archivo] of Object.entries(CONTAMINANTES)) {
  series[cont] = {};
  estaciones.forEach((e) => { const s = leerSerie(e.clave, archivo); if (s && s.serie.size > 1000) series[cont][e.clave] = s; });
}
const era5 = leerJSON('datos/openmeteo_era5_ventanas_2024_2025.json').hourly;
const met = new Map(era5.time.map((t, i) => [t, {
  u10: era5.wind_speed_10m[i], dir: era5.wind_direction_10m[i], blh: era5.boundary_layer_height[i],
  rad: era5.shortwave_radiation[i], nub: era5.cloud_cover[i],
}]));
const horas = era5.time;
const est = Object.fromEntries(estaciones.map((e) => [e.clave, e]));
const resultado = { generado: new Date().toISOString(), periodo: `${horas[0]} a ${horas[horas.length - 1]}`, fuentes: {} };

// ---------------------------------------------------------------------------
// A. Eje X: heterogeneidad horizontal entre estaciones
// ---------------------------------------------------------------------------
resultado.horizontal = {};
const filasCorr = [];
for (const cont of Object.keys(CONTAMINANTES)) {
  const claves = Object.keys(series[cont]);
  if (claves.length < 3) continue;
  const minEst = Math.max(3, Math.ceil(claves.length * 0.6));
  const porEstacion = claves.map((k) => {
    const v = [...series[cont][k].serie.values()];
    const t = series[cont][k].tipo;
    return { clave: k, nombre: est[k].nombre, n: v.length, media: r3(media(v)), p50: r3(cuantil(v, 0.5)), p95: r3(cuantil(v, 0.95)), p99: r3(cuantil(v, 0.99)), max: r3(Math.max(...v)), pct_validado: r3((100 * t.validado) / v.length) };
  });
  // CV espacial y razón máx/mín por hora
  const cvs = [], razones = [];
  horas.forEach((t) => {
    const v = claves.map((k) => series[cont][k].serie.get(t)).filter((x) => x != null);
    if (v.length < minEst) return;
    const cv = Motor.coefVariacion(v);
    if (cv != null) cvs.push(cv);
    razones.push(Math.max(...v.map((x) => Math.max(x, 1))) / Math.min(...v.map((x) => Math.max(x, 1))));
  });
  // Correlación entre pares vs distancia
  const pares = [];
  for (let i = 0; i < claves.length; i++) for (let j = i + 1; j < claves.length; j++) {
    const a = series[cont][claves[i]].serie, b = series[cont][claves[j]].serie;
    const x = [], y = [];
    a.forEach((va, t) => { const vb = b.get(t); if (vb != null) { x.push(va); y.push(vb); } });
    if (x.length < 1000) continue;
    const d = Motor.haversineM(est[claves[i]].coord, est[claves[j]].coord) / 1000;
    const par = { contaminante: cont, a: est[claves[i]].nombre, b: est[claves[j]].nombre, distancia_km: r3(d), n: x.length, pearson: r3(pearson(x, y)), spearman: r3(spearman(x, y)) };
    pares.push(par); filasCorr.push(par);
  }
  // Longitud de correlación: ajuste r = exp(−d/λ) por mínimos cuadrados en ln r (pares con r > 0).
  const pos = pares.filter((p) => p.pearson > 0.01);
  const sxx = pos.reduce((s, p) => s + p.distancia_km ** 2, 0), sxy = pos.reduce((s, p) => s + p.distancia_km * Math.log(p.pearson), 0);
  const lambda = sxy < 0 ? -sxx / sxy : null;
  // Episodios: horas con el máximo de la red sobre su p99; cuántas estaciones superan a la vez su propio p95.
  const p95 = Object.fromEntries(claves.map((k) => [k, cuantil([...series[cont][k].serie.values()], 0.95)]));
  const maximos = [];
  horas.forEach((t) => {
    const v = claves.map((k) => series[cont][k].serie.get(t)).filter((x) => x != null);
    if (v.length >= minEst) maximos.push({ t, max: Math.max(...v) });
  });
  const umbral = cuantil(maximos.map((m) => m.max), 0.99);
  const episodios = maximos.filter((m) => m.max >= umbral).map((m) => claves.filter((k) => { const x = series[cont][k].serie.get(m.t); return x != null && x >= p95[k]; }).length);
  resultado.horizontal[cont] = {
    estaciones: porEstacion,
    horas_analizadas: cvs.length,
    minimo_estaciones_por_hora: minEst,
    cv_espacial: { p25: r3(cuantil(cvs, 0.25)), mediana: r3(cuantil(cvs, 0.5)), p75: r3(cuantil(cvs, 0.75)) },
    razon_max_min: { mediana: r3(cuantil(razones, 0.5)), p90: r3(cuantil(razones, 0.9)) },
    correlacion_pares: { n_pares: pares.length, pearson_mediana: r3(cuantil(pares.map((p) => p.pearson), 0.5)), pearson_min: r3(Math.min(...pares.map((p) => p.pearson))), pearson_max: r3(Math.max(...pares.map((p) => p.pearson))) },
    longitud_correlacion_km: r3(lambda),
    episodios: {
      umbral_max_red: r3(umbral), n: episodios.length,
      estaciones_sobre_p95_mediana: r3(cuantil(episodios, 0.5)),
      pct_episodios_una_estacion: r3((100 * episodios.filter((n) => n <= 1).length) / episodios.length),
      total_estaciones: claves.length,
    },
  };
}
escribirCSV('correlacion_distancia.csv', filasCorr);

// ---------------------------------------------------------------------------
// B. Validación del cono a sotavento (recompensa R(e)) con SO2 observado
// ---------------------------------------------------------------------------
const fuentes = Motor.fuentesEmision(datos, cfg);
const complejo = fuentes.filter((f) => /Ventanas|Codelco|Campiche/.test(f.nombre));
const centro = [media(complejo.map((f) => f.coord[0])), media(complejo.map((f) => f.coord[1]))];
const cono = cfg.umbrales.cono_sotavento_grados;
const filasCono = [];
Object.entries(series.SO2).forEach(([k, s]) => {
  const e = est[k];
  const rumbo = Motor.rumbo(centro, e.coord);
  const dist = Motor.haversineM(centro, e.coord) / 1000;
  const dentro = [], fuera = [];
  s.serie.forEach((v, t) => {
    const m = met.get(t);
    if (!m || m.u10 < 0.5) return;
    (difAng((m.dir + 180) % 360, rumbo) <= cono ? dentro : fuera).push(v);
  });
  if (dentro.length < 30) return;
  filasCono.push({
    estacion: e.nombre, distancia_km: r3(dist), rumbo_desde_complejo: r3(rumbo),
    horas_sotavento: dentro.length, horas_resto: fuera.length,
    media_sotavento: r3(media(dentro)), media_resto: r3(media(fuera)), razon_medias: r3(media(dentro) / media(fuera)),
    p95_sotavento: r3(cuantil(dentro, 0.95)), p95_resto: r3(cuantil(fuera, 0.95)),
  });
});
filasCono.sort((a, b) => a.distancia_km - b.distancia_km);
escribirCSV('cono_sotavento.csv', filasCono);
resultado.cono_sotavento = {
  semiangulo_grados: cono, centro_complejo: centro.map((x) => +x.toFixed(5)), estaciones: filasCono,
  razon_mediana: r3(cuantil(filasCono.map((f) => f.razon_medias), 0.5)),
  estaciones_con_razon_mayor_1: filasCono.filter((f) => f.razon_medias > 1).length,
};

// ---------------------------------------------------------------------------
// C. Meteorología de la capa límite (ERA5)
// ---------------------------------------------------------------------------
const conBlh = horas.map((t) => met.get(t)).filter((m) => m.blh != null);
const clases = {};
conBlh.forEach((m) => { const c = Motor.clasePasquill(m.u10, m.rad, m.nub); clases[c] = (clases[c] || 0) + 1; });
const alturasChim = fuentes.map((f) => f.alturaChimenea);
// Rosa de vientos (16 sectores) y régimen típico: sector más frecuente con u10 ≥ 0,5 m/s.
const sectores = Array.from({ length: 16 }, (_, i) => ({ centro: i * 22.5, horas: [] }));
conBlh.forEach((m) => { if (m.u10 >= 0.5) sectores[Math.round(m.dir / 22.5) % 16].horas.push(m); });
const totalViento = sectores.reduce((a, s) => a + s.horas.length, 0);
const modal = sectores.reduce((a, b) => (b.horas.length > a.horas.length ? b : a));
const clasesModal = {};
modal.horas.forEach((m) => { const c = Motor.clasePasquill(m.u10, m.rad, m.nub); clasesModal[c] = (clasesModal[c] || 0) + 1; });
const viento_tipico = {
  dir_desde: modal.centro,
  frecuencia_pct: r3((100 * modal.horas.length) / totalViento),
  u10_mediana: r3(cuantil(modal.horas.map((m) => m.u10), 0.5)),
  hmix_mediana: r3(cuantil(modal.horas.map((m) => m.blh), 0.5)),
  clase_modal: Object.entries(clasesModal).sort((a, b) => b[1] - a[1])[0][0],
  rosa_pct: sectores.map((s) => ({ dir: s.centro, pct: r3((100 * s.horas.length) / totalViento) })),
};
resultado.capa_limite = {
  horas_con_hmix: conBlh.length,
  hmix_m: { p10: r3(cuantil(conBlh.map((m) => m.blh), 0.1)), p25: r3(cuantil(conBlh.map((m) => m.blh), 0.25)), mediana: r3(cuantil(conBlh.map((m) => m.blh), 0.5)), p75: r3(cuantil(conBlh.map((m) => m.blh), 0.75)), p90: r3(cuantil(conBlh.map((m) => m.blh), 0.9)) },
  pct_hmix_bajo_chimenea_mas_baja: r3((100 * conBlh.filter((m) => m.blh < Math.min(...alturasChim)).length) / conBlh.length),
  pct_hmix_bajo_chimenea_mas_alta: r3((100 * conBlh.filter((m) => m.blh < Math.max(...alturasChim)).length) / conBlh.length),
  pct_zmision_limitada_por_hmix: r3((100 * conBlh.filter((m) => cfg.uav.fraccion_hmix * m.blh < cfg.uav.techo_legal_agl_m).length) / conBlh.length),
  clases_pasquill_pct: Object.fromEntries(Object.keys(Motor.BRIGGS).map((c) => [c, r3((100 * (clases[c] || 0)) / conBlh.length)])),
  alturas_chimeneas_m: alturasChim,
  viento_tipico,
};

// ---------------------------------------------------------------------------
// D. Eje Z: perfiles verticales modelados en los destinos (hora a hora)
// ---------------------------------------------------------------------------
const zRef = cfg.pluma.altura_toma_sinca_m;
const ALTURAS = [zRef, 30, 60, 90, 120];
const filasPerfil = [];
const destinos = estaciones.filter((e) => e.nodo);
resultado.vertical = destinos.map((e) => {
  const suma = ALTURAS.map(() => 0);
  let n = 0, alto2x = 0, soloAltura = 0, conPluma = 0;
  horas.forEach((t) => {
    const m = met.get(t);
    if (!m || m.blh == null || m.u10 < 0.5) return;
    const clase = Motor.clasePasquill(m.u10, m.rad, m.nub);
    const p = Motor.perfilVertical(fuentes, e.coord, ALTURAS, { dirDesde: m.dir, u10: m.u10, clase, hMix: Math.max(m.blh, 10) });
    n++;
    p.forEach((x, i) => { suma[i] += x.c; });
    const c0 = p[0].c, cMax = Math.max(...p.slice(1).map((x) => x.c));
    const umbral = 1e-9; // presencia de pluma (unidades relativas de Q)
    if (cMax > umbral || c0 > umbral) conPluma++;
    if (cMax > 2 * c0 && cMax > umbral) alto2x++;
    if (c0 <= umbral && cMax > umbral) soloAltura++;
  });
  const fila = { destino: e.nombre, horas: n };
  ALTURAS.forEach((z, i) => { fila[`C_media_z${z}`] = suma[i] / n; });
  ALTURAS.forEach((z, i) => { fila[`razon_z${z}_suelo`] = r3(suma[i] / suma[0]); });
  fila.pct_horas_con_pluma = r3((100 * conPluma) / n);
  fila.pct_horas_altura_mayor_2x_suelo = r3((100 * alto2x) / n);
  fila.pct_horas_pluma_solo_en_altura = r3((100 * soloAltura) / n);
  filasPerfil.push(fila);
  return fila;
});
escribirCSV('perfil_vertical.csv', filasPerfil);

// ---------------------------------------------------------------------------
// E. Validación del modelo de pluma con SO2 observado (correlación de rangos, hora a hora)
// ---------------------------------------------------------------------------
resultado.validacion_pluma = Object.entries(series.SO2).map(([k, s]) => {
  const e = est[k];
  const mod = [], obs = [];
  s.serie.forEach((v, t) => {
    const m = met.get(t);
    if (!m || m.blh == null || m.u10 < 0.5) return;
    const clase = Motor.clasePasquill(m.u10, m.rad, m.nub);
    mod.push(Motor.concentracion(fuentes, e.coord, zRef, { dirDesde: m.dir, u10: m.u10, clase, hMix: Math.max(m.blh, 10) }));
    obs.push(v);
  });
  const conImpacto = obs.filter((_, i) => mod[i] > 1e-9), sinImpacto = obs.filter((_, i) => mod[i] <= 1e-9);
  return {
    estacion: e.nombre, n: obs.length, spearman: r3(spearman(mod, obs)),
    media_obs_con_impacto_modelado: r3(conImpacto.length ? media(conImpacto) : null),
    media_obs_sin_impacto_modelado: r3(sinImpacto.length ? media(sinImpacto) : null),
    horas_con_impacto_modelado: conImpacto.length,
  };
});

resultado.fuentes = {
  sinca: 'SINCA (MMA), apub.tsindico2.cgi, series horarias; valor validado, si no preliminar, si no no validado',
  era5: 'Open-Meteo Historical Weather API (reanálisis ERA5), punto -32.755, -71.482',
  chimeneas: fuentes.map((f) => ({ nombre: f.nombre, altura_m: f.alturaChimenea })),
  nota_horario: 'SINCA y ERA5 se alinean por hora local (America/Santiago); puede haber desfase de 1 h en los cambios de horario.',
};
fs.writeFileSync(path.join(DIR_RES, 'atmosfera.json'), JSON.stringify(resultado, null, 2));
// Resumen compacto para el simulador web (panel "Evidencia histórica").
fs.writeFileSync(path.join(RAIZ, 'sitio_web', 'data', 'atmosfera_resumen.json'), JSON.stringify({
  generado: resultado.generado,
  periodo: resultado.periodo,
  horizontal: Object.fromEntries(Object.entries(resultado.horizontal).map(([c, h]) => [c, {
    cv_espacial_mediana: h.cv_espacial.mediana, razon_max_min_mediana: h.razon_max_min.mediana,
    pearson_mediana: h.correlacion_pares.pearson_mediana, longitud_correlacion_km: h.longitud_correlacion_km,
    pct_episodios_una_estacion: h.episodios.pct_episodios_una_estacion, horas: h.horas_analizadas,
  }])),
  capa_limite: resultado.capa_limite,
  vertical: Object.fromEntries(resultado.vertical.map((v) => [v.destino, {
    razon_z120_suelo: v.razon_z120_suelo, pct_horas_altura_mayor_2x_suelo: v.pct_horas_altura_mayor_2x_suelo,
    pct_horas_pluma_solo_en_altura: v.pct_horas_pluma_solo_en_altura,
  }])),
}, null, 1));

// ---------------------------------------------------------------------------
// Resumen legible
// ---------------------------------------------------------------------------
const L = [];
L.push(`# Análisis atmosférico (ejes X y Z)\n\nPeríodo: ${resultado.periodo}. Generado: ${resultado.generado}.\n`);
L.push('## A. Eje X: heterogeneidad horizontal (SINCA)\n');
L.push('| Contaminante | Horas | CV espacial mediano [p25–p75] | Razón máx/mín mediana | Pearson entre pares (mediana, rango) | Long. correlación (km) | Episodios p99: % registrados por ≤1 estación |');
L.push('|---|---:|---|---:|---|---:|---:|');
Object.entries(resultado.horizontal).forEach(([c, h]) => {
  L.push(`| ${c} | ${h.horas_analizadas} | ${h.cv_espacial.mediana} [${h.cv_espacial.p25}–${h.cv_espacial.p75}] | ${h.razon_max_min.mediana} | ${h.correlacion_pares.pearson_mediana} (${h.correlacion_pares.pearson_min}–${h.correlacion_pares.pearson_max}) | ${h.longitud_correlacion_km ?? '—'} | ${h.episodios.pct_episodios_una_estacion} % |`);
});
L.push('\n### SO2 por estación (µg/m³N)\n\n| Estación | n | Media | p95 | p99 | Máx | % validado |\n|---|---:|---:|---:|---:|---:|---:|');
resultado.horizontal.SO2.estaciones.forEach((e) => L.push(`| ${e.nombre} | ${e.n} | ${e.media} | ${e.p95} | ${e.p99} | ${e.max} | ${e.pct_validado} |`));
L.push(`\n## B. Cono a sotavento (±${cono}°) del complejo Ventanas: SO2 observado\n\n| Estación | Dist. (km) | Horas a sotavento | Media sotavento | Media resto | Razón | p95 sotavento | p95 resto |\n|---|---:|---:|---:|---:|---:|---:|---:|`);
filasCono.forEach((f) => L.push(`| ${f.estacion} | ${f.distancia_km} | ${f.horas_sotavento} | ${f.media_sotavento} | ${f.media_resto} | ${f.razon_medias} | ${f.p95_sotavento} | ${f.p95_resto} |`));
const cl = resultado.capa_limite;
L.push(`\n## C. Capa de mezcla (ERA5)\n\nh_mix: p10 ${cl.hmix_m.p10} m, mediana ${cl.hmix_m.mediana} m, p90 ${cl.hmix_m.p90} m (${cl.horas_con_hmix} horas).\n`);
L.push(`- Horas con h_mix bajo la chimenea más baja (${Math.min(...cl.alturas_chimeneas_m)} m): **${cl.pct_hmix_bajo_chimenea_mas_baja} %**`);
L.push(`- Horas con h_mix bajo la chimenea más alta (${Math.max(...cl.alturas_chimeneas_m)} m): **${cl.pct_hmix_bajo_chimenea_mas_alta} %**`);
L.push(`- Horas en que la cota de vuelo queda limitada por 0,8·h_mix (< 120 m): **${cl.pct_zmision_limitada_por_hmix} %**`);
L.push(`- Viento típico: desde ${viento_tipico.dir_desde}° (${viento_tipico.frecuencia_pct} % de las horas), u10 mediana ${viento_tipico.u10_mediana} m/s, h_mix mediana ${viento_tipico.hmix_mediana} m, clase modal ${viento_tipico.clase_modal}`);
L.push(`- Clases de Pasquill (%): ${Object.entries(cl.clases_pasquill_pct).map(([k, v]) => `${k} ${v}`).join(', ')}`);
L.push(`\n## D. Eje Z: perfil vertical modelado en cada destino (promedio ${horas.length} h)\n\n| Destino | C(30)/C(${zRef}) | C(60)/C(${zRef}) | C(90)/C(${zRef}) | C(120)/C(${zRef}) | % horas con pluma | % horas C(altura) > 2·C(suelo) | % horas pluma sólo en altura |\n|---|---:|---:|---:|---:|---:|---:|---:|`);
filasPerfil.forEach((f) => L.push(`| ${f.destino} | ${f.razon_z30_suelo} | ${f.razon_z60_suelo} | ${f.razon_z90_suelo} | ${f.razon_z120_suelo} | ${f.pct_horas_con_pluma} | ${f.pct_horas_altura_mayor_2x_suelo} | ${f.pct_horas_pluma_solo_en_altura} |`));
L.push(`\n## E. Validación del modelo de pluma con SO2 observado a ${zRef} m\n\n| Estación | n | Spearman | Media obs. con impacto modelado | Media obs. sin impacto | Horas con impacto |\n|---|---:|---:|---:|---:|---:|`);
resultado.validacion_pluma.forEach((v) => L.push(`| ${v.estacion} | ${v.n} | ${v.spearman} | ${v.media_obs_con_impacto_modelado} | ${v.media_obs_sin_impacto_modelado} | ${v.horas_con_impacto_modelado} |`));
fs.writeFileSync(path.join(DIR_RES, 'atmosfera.md'), L.join('\n') + '\n');
console.log(L.join('\n'));
