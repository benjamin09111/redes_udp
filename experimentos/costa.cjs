// =============================================================================
// costa.cjs · Máscara de tierra a partir de la línea de costa de OpenStreetMap (natural=coastline)
// -----------------------------------------------------------------------------
// OSM orienta cada vía de costa con la tierra a su izquierda. Un punto es tierra si su distancia con signo a la
// costa es positiva: se busca el segmento más cercano y se proyecta el vector al punto sobre la normal izquierda
// del segmento o, si el punto más cercano es un vértice, sobre la pseudo-normal del vértice (suma de las normales
// de los dos segmentos adyacentes), que evita el error del signo en vértices convexos.
// Datos: datos/costa/osm_coastline.json (Overpass API, descargado el 2026-12-06; ODbL).
// =============================================================================
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const bruto = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', 'costa', 'osm_coastline.json'), 'utf8'));
const LAT0 = -32.76;
const KX = 111320 * Math.cos((LAT0 * Math.PI) / 180), KY = 110540;
const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

// Segmentos [ax, ay, bx, by, nx, ny, nAx, nAy, nBx, nBy] con la normal izquierda y las pseudo-normales de sus extremos.
const segmentos = [];
bruto.elements.filter((e) => e.type === 'way' && e.geometry && e.geometry.length > 1).forEach((w) => {
  const P = w.geometry.map((g) => [g.lon * KX, g.lat * KY]);
  const N = [];
  for (let i = 0; i < P.length - 1; i++) N.push(norm(-(P[i + 1][1] - P[i][1]), P[i + 1][0] - P[i][0]));
  for (let i = 0; i < P.length - 1; i++) {
    const nA = i > 0 ? norm(N[i - 1][0] + N[i][0], N[i - 1][1] + N[i][1]) : N[i];
    const nB = i < N.length - 1 ? norm(N[i][0] + N[i + 1][0], N[i][1] + N[i + 1][1]) : N[i];
    segmentos.push([P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], N[i][0], N[i][1], nA[0], nA[1], nB[0], nB[1]]);
  }
});

/** @returns {boolean} true si (lon, lat) queda en tierra según la costa de OSM. */
function esTierra(lon, lat) {
  const px = lon * KX, py = lat * KY;
  let mejor = Infinity, signo = 0;
  for (const [ax, ay, bx, by, nx, ny, nax, nay, nbx, nby] of segmentos) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
    const qx = ax + t * dx, qy = ay + t * dy;
    const d = Math.hypot(px - qx, py - qy);
    if (d < mejor) {
      mejor = d;
      const [mx, my] = t <= 0 ? [nax, nay] : t >= 1 ? [nbx, nby] : [nx, ny];
      signo = (px - qx) * mx + (py - qy) * my;
    }
  }
  return signo > 0;
}

module.exports = { esTierra, nSegmentos: segmentos.length };
