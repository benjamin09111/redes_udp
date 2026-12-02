// =============================================================================
// tradeoff_altura.cjs · Trade-off entre niveles de muestreo vertical, captura de la pluma y batería (C2)
// -----------------------------------------------------------------------------
// Pregunta: ¿cuántos niveles y a qué alturas conviene medir en el destino, dado el costo de batería?
// Para cada hora de ERA5 2024–2025 (con capa de mezcla conocida) y cada estación SINCA, se calcula
// el perfil modelado C(z) en la columna legal 0–120 m y se evalúan estrategias de muestreo:
//   - captura: max C en los niveles medidos ≥ 50 % del máximo de la columna (se mide el núcleo)
//   - detección: max C en los niveles medidos ≥ 10 % del máximo de la columna
// Sólo cuentan las horas en que la pluma está presente en la columna. El costo es el tiempo en el
// destino (hover por nivel + ascenso/descenso a 3 m/s) y su fracción de la autonomía útil.
// Salida: IEEE_paper/resultados/tradeoff_altura.{csv,md}
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const RAIZ = path.resolve(__dirname, '..');

const era5 = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', 'openmeteo_era5_ventanas_2024_2025.json'), 'utf8')).hourly;
const fuentes = Motor.fuentesEmision(datos, cfg);
const destinos = datos.nodos.features.filter((f) => f.properties.category === 'sinca').map((f) => ({ code: f.properties.code, coord: f.geometry.coordinates }));
const zRef = cfg.pluma.altura_toma_sinca_m;
const COLUMNA = Array.from({ length: 60 }, (_, i) => 2 + i * 2); // 2…120 m
const ESTRATEGIAS = [
  { id: 'solo_suelo_sinca', niveles: [zRef], nota: 'Estación fija (referencia, sin UAV)' },
  { id: 'crucero_120', niveles: [120], nota: 'Sólo cota de crucero' },
  { id: '2_niveles', niveles: [60, 120] },
  { id: '3_niveles', niveles: [40, 80, 120] },
  { id: '4_niveles', niveles: [30, 60, 90, 120], nota: 'Configuración del simulador' },
  { id: '6_niveles', niveles: [20, 40, 60, 80, 100, 120] },
];
const pv = cfg.perfil_vertical;
const autonomiaMin = cfg.uav.autonomia_fabricante_min * (1 - cfg.uav.reserva_seguridad);
const costo = (niv) => {
  const z = niv.filter((x) => x > zRef);
  if (!z.length) return 0;
  // Desde la cota de crucero (120 m) bajar al nivel más bajo y medir en ascenso.
  return z.length * pv.t_hover_nivel_s + (2 * (120 - Math.min(...z))) / pv.velocidad_vertical_ms;
};

const cuenta = Object.fromEntries(ESTRATEGIAS.map((e) => [e.id, { captura: 0, deteccion: 0 }]));
let horas = 0;
for (let i = 0; i < era5.time.length; i += 2) { // cada 2 h (8772 h) para acotar el tiempo de cómputo
  const blh = era5.boundary_layer_height[i];
  if (blh == null || era5.wind_speed_10m[i] < 0.5) continue;
  const met = { dirDesde: era5.wind_direction_10m[i], u10: era5.wind_speed_10m[i], clase: Motor.clasePasquill(era5.wind_speed_10m[i], era5.shortwave_radiation[i], era5.cloud_cover[i]), hMix: Math.max(blh, 10) };
  for (const d of destinos) {
    const col = COLUMNA.map((z) => Motor.concentracion(fuentes, d.coord, z, met));
    const cmax = Math.max(...col);
    if (cmax <= 1e-12) continue; // pluma ausente en la columna
    horas++;
    for (const e of ESTRATEGIAS) {
      const m = Math.max(...e.niveles.map((z) => Motor.concentracion(fuentes, d.coord, z, met)));
      if (m >= 0.5 * cmax) cuenta[e.id].captura++;
      if (m >= 0.1 * cmax) cuenta[e.id].deteccion++;
    }
  }
}

const filas = ESTRATEGIAS.map((e) => ({
  estrategia: e.id, niveles_m: e.niveles.join(' '),
  pct_captura_nucleo: +((100 * cuenta[e.id].captura) / horas).toFixed(1),
  pct_deteccion: +((100 * cuenta[e.id].deteccion) / horas).toFixed(1),
  tiempo_destino_s: +costo(e.niveles).toFixed(0),
  pct_autonomia: +((100 * costo(e.niveles)) / 60 / autonomiaMin).toFixed(1),
  nota: e.nota || '',
}));
// ---- Efecto de ignorar el relieve en el modelo de pluma ----
// El modelo asume terreno plano. Si el receptor está más alto que la base de la chimenea, la pluma pasa
// más cerca del suelo del receptor: la altura efectiva relativa baja en κ·Δelev (κ = 0: la pluma sigue
// el terreno, que es lo que asume el modelo base; κ = 1: la pluma conserva su altitud sobre el mar).
// Se recalcula la captura del núcleo con la fuente rebajada por destino.
const nodosEl = datos.nodos.features.map((n) => ({ coord: n.geometry.coordinates, el: n.properties.elevation_msnm, code: n.properties.code, cat: n.properties.category }));
const elevDe = (coord) => nodosEl.reduce((a, n) => { const d = Motor.haversineM(coord, n.coord); return d < a.d ? { d, el: n.el } : a; }, { d: Infinity, el: 0 }).el;
const elevFuente = fuentes.map((f) => elevDe(f.coord));
const elevDestino = Object.fromEntries(datos.nodos.features.filter((f) => f.properties.category === 'sinca').map((f) => [f.properties.code, f.properties.elevation_msnm]));
const KAPPAS = [0, 0.5, 1];
const cuentaK = Object.fromEntries(KAPPAS.map((k) => [k, { n: 0, surf: 0, tres: 0, cruc: 0 }]));
for (let i = 0; i < era5.time.length; i += 4) {
  const blh = era5.boundary_layer_height[i];
  if (blh == null || era5.wind_speed_10m[i] < 0.5) continue;
  const met = { dirDesde: era5.wind_direction_10m[i], u10: era5.wind_speed_10m[i], clase: Motor.clasePasquill(era5.wind_speed_10m[i], era5.shortwave_radiation[i], era5.cloud_cover[i]), hMix: Math.max(blh, 10) };
  for (const d of destinos) {
    for (const k of KAPPAS) {
      const F = fuentes.map((f, j) => ({ ...f, H: Math.max(5, f.H - k * (elevDestino[d.code] - elevFuente[j])) }));
      const col = COLUMNA.map((z) => Motor.concentracion(F, d.coord, z, met));
      const cmax = Math.max(...col);
      if (cmax <= 1e-12) continue;
      const c = cuentaK[k]; c.n++;
      const m = (niv) => Math.max(...niv.map((z) => Motor.concentracion(F, d.coord, z, met)));
      if (m([zRef]) >= 0.5 * cmax) c.surf++;
      if (m([40, 80, 120]) >= 0.5 * cmax) c.tres++;
      if (m([120]) >= 0.5 * cmax) c.cruc++;
    }
  }
}
const filasK = KAPPAS.map((k) => ({ kappa: k, casos: cuentaK[k].n, pct_superficie: +((100 * cuentaK[k].surf) / cuentaK[k].n).toFixed(1), pct_crucero_120: +((100 * cuentaK[k].cruc) / cuentaK[k].n).toFixed(1), pct_tres_niveles: +((100 * cuentaK[k].tres) / cuentaK[k].n).toFixed(1) }));
fs.writeFileSync(path.join(RAIZ, 'IEEE_paper', 'resultados', 'tradeoff_relieve.csv'), ['kappa,casos,pct_superficie,pct_crucero_120,pct_tres_niveles', ...filasK.map((f) => `${f.kappa},${f.casos},${f.pct_superficie},${f.pct_crucero_120},${f.pct_tres_niveles}`)].join('\n') + '\n');
console.log('\nEfecto del relieve en la captura del núcleo (cada 4 h):');
filasK.forEach((f) => console.log(`  κ=${f.kappa}  casos ${f.casos}  superficie ${f.pct_superficie} %  crucero(120) ${f.pct_crucero_120} %  tres niveles ${f.pct_tres_niveles} %`));
console.log('Elevación de chimeneas (m):', elevFuente.join(', '), '| destinos:', JSON.stringify(elevDestino));

const dir = path.join(RAIZ, 'IEEE_paper', 'resultados');
const cols = Object.keys(filas[0]);
fs.writeFileSync(path.join(dir, 'tradeoff_altura.csv'), [cols.join(','), ...filas.map((f) => cols.map((c) => (typeof f[c] === 'string' && f[c].includes(',') ? `"${f[c]}"` : f[c])).join(','))].join('\n') + '\n');
const md = [`# Trade-off entre niveles de muestreo vertical, captura de la pluma y batería\n`,
  `Casos estación-hora con pluma presente en la columna 0–120 m: ${horas} (ERA5 2024–2025, cada 2 h, ${destinos.length} estaciones). Autonomía útil: ${autonomiaMin} min.\n`,
  '| Estrategia | Niveles (m) | Captura del núcleo (≥ 50 % del máx.) | Detección (≥ 10 %) | Tiempo en destino (s) | % de autonomía | Nota |', '|---|---|---:|---:|---:|---:|---|'];
filas.forEach((f) => md.push(`| ${f.estrategia} | ${f.niveles_m} | ${f.pct_captura_nucleo} % | ${f.pct_deteccion} % | ${f.tiempo_destino_s} | ${f.pct_autonomia} % | ${f.nota} |`));
fs.writeFileSync(path.join(dir, 'tradeoff_altura.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
