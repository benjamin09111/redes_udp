// Verifica que T1 del motor web (sitio_web/motor.js) es idéntica, arista por arista, a las rutas
// k=1 y k=2 que calcula pgr_dijkstra en PostgreSQL (ruteo/ruta_dijkstra.py →
// sitio_web/data/ruta_dijkstra.geojson). Garantiza que el simulador y la base usan "la misma balanza".
//
// Requisito: haber regenerado la BD con la red actual:  python main.py --sin-descarga
// Uso: npm run test:pgrouting
const fs = require('fs');
const path = require('path');
const cargarDatos = require('./cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();

const ref = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'sitio_web', 'data', 'ruta_dijkstra.geojson'), 'utf8'));
const g = Motor.construirGrafo(datos, cfg, { activos: {} });
let fallas = 0;
console.log(`Referencia pgr_dijkstra generada: ${ref.etl.generado} · red actual: ${Object.keys(g.nodos).length} nodos, ${g.aristas.length} aristas`);
const porDestino = {};
ref.features.forEach((f) => { (porDestino[f.properties.destino] ||= {})[f.properties.k] = f.properties; });
Object.entries(porDestino).forEach(([code, ks]) => {
  const o = g.nodosPorCode[ks[1].origen || cfg.algoritmo.origen_default].id;
  const d = g.nodosPorCode[code] && g.nodosPorCode[code].id;
  const r = d != null ? Motor.rutasDistancia(g, o, d) : { rutas: [] };
  [1, 2].forEach((k) => {
    if (!ks[k]) return;
    const js = r.rutas[k - 1] ? r.rutas[k - 1].pasos.map((p) => p.arista.id) : [];
    const Ljs = r.rutas[k - 1] ? r.rutas[k - 1].pasos.reduce((s, p) => s + p.arista.L0, 0) : NaN;
    const ok = JSON.stringify(js) === JSON.stringify(ks[k].aristas) && Math.abs(Ljs - ks[k].longitud_m) < 0.2;
    if (!ok) fallas++;
    console.log(`  ${ok ? 'ok   ' : 'FALLA'} ${code.padEnd(22)} k=${k}  pgr_dijkstra ${ks[k].longitud_m.toFixed(1)} m · motor ${Ljs.toFixed(1)} m`);
  });
});
if (fallas) {
  console.log(`\n${fallas} ruta(s) distintas. Si la referencia es anterior a la red actual, regenerar con: python main.py --sin-descarga`);
  process.exit(1);
}
console.log('\nT1 del simulador = pgr_dijkstra en PostgreSQL para todas las estaciones (k = 1 y k = 2).');
