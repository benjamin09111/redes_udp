// =============================================================================
// pluma_geometria.cjs · Geometría de la pluma modelada: alcance vertical y ancho
// -----------------------------------------------------------------------------
// Complementa tradeoff_altura.cjs, que sólo cuenta los casos estación-hora con pluma presente en la columna
// legal 0–120 m. Aquí se responde, con el mismo modelo (gaussiano con reflexión, Briggs 1973) y las mismas
// horas de ERA5 (cada 2 h, 8 estaciones):
//   1. ¿En qué fracción de los casos la pluma queda total o parcialmente sobre los 120 m (DAN 151)?
//      Se evalúa la columna extendida 2–400 m y se clasifica cada caso estación-hora en:
//        - sin_pluma: no hay pluma en ninguna cota (la estación no está a sotavento de ninguna chimenea);
//        - solo_sobre_120: la pluma existe sólo sobre 120 m (inalcanzable para el UAV);
//        - nucleo_sobre_120: hay pluma bajo 120 m pero su máximo queda sobre 120 m y la cota de 120 m
//          registra menos de la mitad de ese máximo (el UAV ve sólo una cola de la pluma);
//        - alcanzable: el núcleo (≥ 50 % del máximo de la columna extendida) está en 0–120 m.
//      Se repite con una elevación adicional de la pluma por flotabilidad (Δh = 0, 50, 100 y 200 m sobre la
//      altura física de la chimenea): el modelo base la desprecia (Δh = 0), lo que favorece al UAV.
//   2. ¿Qué ancho tiene la pluma? Ancho a media altura FWHM = 2·sqrt(2 ln 2)·σy a la distancia de cada
//      estación a la chimenea activa más cercana, por clase de estabilidad de Pasquill.
// Salida: IEEE_paper/resultados/pluma_geometria.{json,md}
// Uso: node experimentos/pluma_geometria.cjs
// =============================================================================
const fs = require('fs');
const path = require('path');
const cargarDatos = require('../tests/cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();
const RAIZ = path.resolve(__dirname, '..');

const era5 = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', 'openmeteo_era5_ventanas_2024_2025.json'), 'utf8')).hourly;
const fuentes = Motor.fuentesEmision(datos, cfg);
const destinos = datos.nodos.features.filter((f) => f.properties.category === 'sinca').map((f) => ({ code: f.properties.code, nombre: f.properties.name, coord: f.geometry.coordinates }));
const COTA = 120;
const COL_EXT = Array.from({ length: 200 }, (_, i) => 2 + i * 2); // 2…400 m
const FWHM = 2 * Math.sqrt(2 * Math.log(2));

// --- 1. Alcance vertical -------------------------------------------------------------------------------------
const DELTAS = [0, 50, 100, 200];
function alcance(dh) {
  const F = fuentes.map((f) => ({ ...f, H: f.alturaChimenea + dh }));
  const cuenta = { total: 0, sin_pluma: 0, solo_sobre_120: 0, nucleo_sobre_120: 0, alcanzable: 0, cap_suelo: 0, cap_crucero: 0, cap_tres: 0 };
  for (let i = 0; i < era5.time.length; i += 2) {
    const blh = era5.boundary_layer_height[i];
    if (blh == null || era5.wind_speed_10m[i] < 0.5) continue;
    const clase = Motor.clasePasquill(era5.wind_speed_10m[i], era5.shortwave_radiation[i], era5.cloud_cover[i]);
    const met = { dirDesde: era5.wind_direction_10m[i], u10: era5.wind_speed_10m[i], clase, hMix: Math.max(blh, 10) };
    for (const d of destinos) {
      const col = COL_EXT.map((z) => Motor.concentracion(F, d.coord, z, met));
      const cmaxExt = Math.max(...col);
      cuenta.total++;
      if (cmaxExt <= 1e-12) { cuenta.sin_pluma++; continue; }
      const mide = (niv) => Math.max(...niv.map((z) => Motor.concentracion(F, d.coord, z, met)));
      if (mide([cfg.pluma.altura_toma_sinca_m]) >= 0.5 * cmaxExt) cuenta.cap_suelo++;
      if (mide([120]) >= 0.5 * cmaxExt) cuenta.cap_crucero++;
      if (mide(cfg.perfil_vertical.niveles_m) >= 0.5 * cmaxExt) cuenta.cap_tres++;
      const cmax120 = Math.max(...col.filter((_, k) => COL_EXT[k] <= COTA));
      if (cmax120 <= 1e-12) { cuenta.solo_sobre_120++; continue; }
      if (cmax120 < 0.5 * cmaxExt) cuenta.nucleo_sobre_120++; else cuenta.alcanzable++;
    }
  }
  const conPluma = cuenta.total - cuenta.sin_pluma;
  const pc = (x) => +(100 * x / conPluma).toFixed(1);
  return { dh, ...cuenta, con_pluma: conPluma, pct_solo_sobre_120: pc(cuenta.solo_sobre_120), pct_nucleo_sobre_120: pc(cuenta.nucleo_sobre_120), pct_alcanzable: pc(cuenta.alcanzable), pct_captura_suelo: pc(cuenta.cap_suelo), pct_captura_crucero: pc(cuenta.cap_crucero), pct_captura_perfil: pc(cuenta.cap_tres) };
}
const sensDh = DELTAS.map((dh) => { const r = alcance(dh); console.error(`  Δh = ${dh} m: alcanzable ${r.pct_alcanzable} % de ${r.con_pluma} casos con pluma`); return r; });
const cuenta = sensDh[0];
const conPluma = cuenta.con_pluma;

// --- 2. Ancho de la pluma ------------------------------------------------------------------------------------
const dMin = (coord) => Math.min(...fuentes.map((f) => Motor.haversineM(f.coord, coord)));
const vecino = (d) => Math.min(...destinos.filter((b) => b !== d).map((b) => Motor.haversineM(d.coord, b.coord)));
const anchos = destinos.map((d) => {
  const x = dMin(d.coord);
  const fw = Object.fromEntries(['C', 'D', 'E'].map((c) => [c, +(FWHM * Motor.sigmas(c, x).sy).toFixed(0)]));
  const v = vecino(d);
  return { estacion: d.nombre, distancia_fuente_m: +x.toFixed(0), fwhm_m: fw, vecino_m: +v.toFixed(0), razon_fwhm_D_vecino: +(fw.D / v).toFixed(2) };
});
// Separación entre estaciones: distancia al vecino más cercano y mediana entre todos los pares.
const sep = destinos.map(vecino);
const pares = []; destinos.forEach((a, i) => destinos.slice(i + 1).forEach((b) => pares.push(Motor.haversineM(a.coord, b.coord))));
const med = (v) => { const s = [...v].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

const resultado = {
  casos_estacion_hora: cuenta.total, casos_con_pluma: conPluma, sensibilidad_elevacion_pluma: sensDh,
  anchos, separacion_vecino_mediana_m: +med(sep).toFixed(0), separacion_pares_mediana_m: +med(pares).toFixed(0),
  chimeneas_activas: fuentes.map((f) => ({ nombre: f.nombre, altura_m: f.alturaChimenea })),
};
fs.writeFileSync(path.join(RAIZ, 'IEEE_paper', 'resultados', 'pluma_geometria.json'), JSON.stringify(resultado, null, 1));
const nl = '\n';
const md = ['# Geometría de la pluma modelada: alcance vertical y ancho' + nl,
  `Casos estación-hora (ERA5 2024–2025, cada 2 h, ${destinos.length} estaciones): ${cuenta.total}. Columna extendida 2–400 m; cota máxima del UAV ${COTA} m (DAN 151).` + nl,
  '## Alcance vertical según la elevación de la pluma (Δh sobre la altura física de la chimenea)' + nl,
  '| Δh (m) | Casos con pluma | Sólo sobre 120 m | Núcleo sobre 120 m (cola bajo la cota) | Núcleo alcanzable (0–120 m) | Captura del núcleo: estación (3 m) | Sólo 120 m | Perfil 40/80/120 m |', '|---:|---:|---:|---:|---:|---:|---:|---:|',
  ...sensDh.map((r) => `| ${r.dh} | ${r.con_pluma} | ${r.pct_solo_sobre_120} % | ${r.pct_nucleo_sobre_120} % | ${r.pct_alcanzable} % | ${r.pct_captura_suelo} % | ${r.pct_captura_crucero} % | ${r.pct_captura_perfil} % |`),
  nl + 'Δh = 0 es el modelo base (sin elevación por flotabilidad); los demás valores acotan su efecto. La captura se mide frente al máximo de la columna 2–400 m, sin condicionar a que la pluma esté bajo 120 m (a diferencia de tradeoff_altura).' + nl,
  '## Ancho a media altura de la pluma (FWHM = 2,355·σy) a la distancia de la chimenea activa más cercana' + nl,
  '| Estación | Distancia a la fuente (m) | FWHM clase C (m) | FWHM clase D (m) | FWHM clase E (m) | Vecina más cercana (m) | FWHM(D) / vecina |', '|---|---:|---:|---:|---:|---:|---:|',
  ...anchos.map((a) => `| ${a.estacion} | ${a.distancia_fuente_m} | ${a.fwhm_m.C} | ${a.fwhm_m.D} | ${a.fwhm_m.E} | ${a.vecino_m} | ${a.razon_fwhm_D_vecino} |`),
  nl + `Separación mediana a la estación vecina más cercana: ${resultado.separacion_vecino_mediana_m} m; mediana entre todos los pares: ${resultado.separacion_pares_mediana_m} m.`,
  nl + `Chimeneas activas consideradas: ${fuentes.map((f) => `${f.nombre} (${f.alturaChimenea} m)`).join('; ')}.`];
fs.writeFileSync(path.join(RAIZ, 'IEEE_paper', 'resultados', 'pluma_geometria.md'), md.join(nl) + nl);
console.log(md.join(nl));
