// Carga los mismos GeoJSON que el sitio web, para pruebas del motor en Node.
const fs = require('fs');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..');
const leer = (r) => JSON.parse(fs.readFileSync(path.join(RAIZ, r), 'utf8'));
module.exports = function cargarDatos() {
  return {
    cfg: leer('config/parametros.json'),
    datos: {
      nodos: leer('infraestructura/nodos.geojson'),
      aristas: leer('infraestructura/aristas.geojson'),
      manzanas: leer('metadata/ine_manzanas.geojson'),
      antenas: leer('metadata/osm_antenas.geojson'),
      obstaculos: leer('metadata/osm_obstaculos.geojson'),
      incendios: leer('amenazas/firms_incendios.geojson'),
      viento: leer('amenazas/openmeteo_viento.geojson'),
      niebla: leer('amenazas/openmeteo_niebla.geojson'),
      lluvia_metno: leer('amenazas/metno_lluvia.geojson'),
    },
  };
};

// Carga sitio_web/motor.js tal como lo ve el navegador (script clásico con window).
module.exports.cargarMotor = function cargarMotor() {
  const vm = require('vm');
  const ctx = { window: {}, console, Math, Map, Set };
  vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'sitio_web/motor.js'), 'utf8'), ctx);
  return ctx.window.Motor;
};

// Meteorología típica (régimen de viento más frecuente ERA5 2024–2025), igual que el modo "Típica" del sitio.
module.exports.meteorologiaTipica = function meteorologiaTipica() {
  const r = leer('sitio_web/data/atmosfera_resumen.json').capa_limite.viento_tipico;
  return { dirDesde: r.dir_desde, u10: r.u10_mediana, clase: r.clase_modal, hMix: r.hmix_mediana };
};
