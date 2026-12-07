// =============================================================================
// motor.js · Motor de ruteo resiliente para UAV (sin dependencias del DOM)
// -----------------------------------------------------------------------------
// Implementa el modelo de costos descrito en el paper (Sección V):
//   λ(e)       = λ_base + Σ_f λ_f                    (tasa de falla por km)
//   H(e)       = λ(e) · L_km(e)                       (exposición)
//   W(e)       = max(L(e) + β·H(e) − R(e), ε·L(e))    (costo con riesgo)
//   P_falla(e) = 1 − exp(−λ(e) · L_km(e))
//   R(P)       = exp(−Σ_{e∈P} λ(e) · L_km(e))         (resiliencia analítica)
// Restricciones duras: incendio (radio de exclusión), viento > v_max,
// visibilidad < umbral, obstáculos más altos que la cota de vuelo.
// Todos los parámetros provienen de config/parametros.json.
// Funciona en el navegador (window.Motor) y en Node (module.exports) para pruebas.
// =============================================================================
(function (root) {
  'use strict';

  const R_TIERRA = 6371008.8;
  const rad = (g) => (g * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  // ---------------------------------------------------------------------------
  // Geometría
  // ---------------------------------------------------------------------------
  function haversineM(a, b) {
    const dLat = rad(b[1] - a[1]);
    const dLon = rad(b[0] - a[0]);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
    return 2 * R_TIERRA * Math.asin(Math.sqrt(s));
  }

  // Rumbo inicial de a hacia b, en grados desde el norte (0-360).
  function rumbo(a, b) {
    const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]));
    const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]));
    return (deg(Math.atan2(y, x)) + 360) % 360;
  }

  function difAngular(a, b) {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  }

  // Proyección local equirectangular en metros (válida a escala de ~20 km).
  function aMetros(p, latRef) {
    return [p[0] * Math.cos(rad(latRef)) * 111320, p[1] * 110540];
  }

  function distPuntoSegmentoM(p1, p2, p) {
    const [x1, y1] = aMetros(p1, p[1]);
    const [x2, y2] = aMetros(p2, p[1]);
    const [px, py] = aMetros(p, p[1]);
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // Distancia mínima entre dos polilíneas (muestreando vértices de ambas).
  function distLineaLineaM(a, b) {
    let min = Infinity;
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length - 1; j++) min = Math.min(min, distPuntoSegmentoM(b[j], b[j + 1], a[i]));
    }
    for (let i = 0; i < b.length; i++) {
      for (let j = 0; j < a.length - 1; j++) min = Math.min(min, distPuntoSegmentoM(a[j], a[j + 1], b[i]));
    }
    return min;
  }

  function distPuntoLineaM(linea, p) {
    let min = Infinity;
    for (let j = 0; j < linea.length - 1; j++) min = Math.min(min, distPuntoSegmentoM(linea[j], linea[j + 1], p));
    return min;
  }

  function puntoEnAnillo(px, py, anillo) {
    let dentro = false;
    for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
      const xi = anillo[i][0], yi = anillo[i][1], xj = anillo[j][0], yj = anillo[j][1];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }

  function bbox(coords) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const p of coords) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    return [a, b, c, d];
  }

  // Prepara polígonos (Polygon / MultiPolygon) con bbox para consultas rápidas.
  function prepararPoligonos(features) {
    const out = [];
    (features || []).forEach((f) => {
      const g = f.geometry;
      if (!g) return;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      polys.forEach((poly) => out.push({ anillo: poly[0], bbox: bbox(poly[0]), props: f.properties || {} }));
    });
    return out;
  }

  function poligonosEnPunto(polys, p) {
    const res = [];
    for (const q of polys) {
      if (p[0] < q.bbox[0] || p[0] > q.bbox[2] || p[1] < q.bbox[1] || p[1] > q.bbox[3]) continue;
      if (puntoEnAnillo(p[0], p[1], q.anillo)) res.push(q);
    }
    return res;
  }

  // Discretiza una arista en sub-tramos de ≤ paso metros. Devuelve los centros de cada
  // sub-tramo con su largo (para integrar exposiciones) y la lista de puntos para
  // las pruebas de bloqueo (extremos incluidos).
  function muestrasArista(coords, paso = 50) {
    const centros = [];
    const puntos = [coords[0]];
    for (let i = 0; i < coords.length - 1; i++) {
      const a = coords[i], b = coords[i + 1];
      const largo = haversineM(a, b);
      const n = Math.max(4, Math.ceil(largo / paso));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        centros.push({ p: [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], w: largo / n });
        puntos.push([a[0] + ((k + 1) / n) * (b[0] - a[0]), a[1] + ((k + 1) / n) * (b[1] - a[1])]);
      }
    }
    return { centros, puntos };
  }

  // Fracción del largo de la arista donde se cumple la condición.
  function fraccion(centros, cond) {
    let si = 0, total = 0;
    for (const c of centros) { total += c.w; if (cond(c.p)) si += c.w; }
    return total > 0 ? si / total : 0;
  }

  // ---------------------------------------------------------------------------
  // Parámetros derivados
  // ---------------------------------------------------------------------------
  function derivarParametros(cfg, entorno = {}) {
    const uav = cfg.uav;
    const hMix = entorno.hMixM != null ? entorno.hMixM : uav.h_mix_por_defecto_m;
    const autonomiaUtilMin = uav.autonomia_fabricante_min * (1 - uav.reserva_seguridad);
    return {
      hMixM: hMix,
      hMixFuente: entorno.hMixM != null ? 'Open-Meteo (boundary_layer_height)' : 'valor por defecto de configuración',
      zMisionM: uav.techo_legal_agl_m, // cota de tránsito = techo legal; no depende de la capa de mezcla
      autonomiaUtilMin,
      alcanceMaxIdaM: uav.alcance_max_ida_km * 1000,
    };
  }

  // ---------------------------------------------------------------------------
  // Construcción del grafo con factores de amenaza
  // ---------------------------------------------------------------------------
  /**
   * @param {object} datos  GeoJSON cargados: nodos, aristas, manzanas, antenas, obstaculos,
   *                        incendios, viento, niebla, lluvia_metno, aire
   * @param {object} cfg    config/parametros.json
   * @param {object} escenario
   *   activos: { incendio, urbana, sin_cobertura, viento, humedad, niebla, lluvia, obstaculos } (bool)
   *   contingencia: bool (activa el foco simulado de config.contingencia)
   *   hMixM: altura de capa de mezcla observada (opcional)
   */
  function construirGrafo(datos, cfg, escenario) {
    const act = Object.assign({ incendio: true, urbana: true, sin_cobertura: true, viento: true, humedad: true, niebla: true, lluvia: true, obstaculos: true }, escenario.activos || {});
    const lam = cfg.lambdas;
    const alg = cfg.algoritmo;
    const umb = cfg.umbrales;
    const uav = cfg.uav;
    const der = derivarParametros(cfg, { hMixM: escenario.hMixM });

    // Nodos
    const nodos = {};
    const nodosPorCode = {};
    const adj = {};
    datos.nodos.features.forEach((f) => {
      const p = f.properties;
      const n = { id: p.id, code: p.code, name: p.name, category: p.category, city: p.city, coord: f.geometry.coordinates, elevacion: p.elevation_msnm };
      nodos[p.id] = n;
      nodosPorCode[p.code] = n;
      adj[p.id] = [];
    });

    // Capas preparadas
    const manzanas = prepararPoligonos((datos.manzanas?.features || []).filter((f) => (f.properties.density_hab_km2 || 0) > umb.densidad_urbana_hab_km2));
    const antenas = prepararPoligonos(datos.antenas?.features);
    const celdasViento = prepararPoligonos(datos.viento?.features);
    const celdasNiebla = prepararPoligonos(datos.niebla?.features);
    const celdasLluvia = prepararPoligonos(datos.lluvia_metno?.features);
    const incendiosObs = prepararPoligonos((datos.incendios?.features || []).filter((f) => f.properties.exceeds));

    // Obstáculos verticales: conflicto sólo si sobresalen de la cota de vuelo (eje Z).
    const obstaculos = (datos.obstaculos?.features || [])
      .filter((f) => (f.properties.height_m || 0) + uav.margen_vertical_obstaculo_m > der.zMisionM)
      .map((f) => ({ geom: f.geometry, props: f.properties, radio: uav.radio_colision_obstaculo_m }));

    // Fuentes emisoras para la recompensa de muestreo (cono a sotavento).
    const fuentes = datos.nodos.features.filter((f) => f.properties.category === 'emission_source').map((f) => f.geometry.coordinates);
    // Viento para la recompensa a sotavento: el de la meteorología elegida (la misma del modelo de pluma);
    // si no se entrega, el promedio vectorial de las celdas Open-Meteo descargadas.
    const vientoMedio = escenario.viento && Number.isFinite(escenario.viento.dirDesde)
      ? { dirDesde: escenario.viento.dirDesde, vel: escenario.viento.u10 }
      : vientoPromedio(datos.viento?.features);

    const deMedicion = new Set(cfg.categorias_amenaza.medicion);
    const cont = cfg.contingencia;
    const focoCont = escenario.contingencia ? [cont.lon, cont.lat] : null;

    const aristas = [];
    const aristasPorId = {};
    datos.aristas.features.forEach((f) => {
      const p = f.properties;
      const u = p.source, v = p.target;
      if (!nodos[u] || !nodos[v]) return;
      const coords = f.geometry.coordinates;
      const L0 = Number(p.length_m);
      let desvioM = 0;
      const { centros, puntos: pts } = muestrasArista(coords, alg.paso_exposicion_m || 50);
      const factores = {};    // λ_f efectivo = λ_f · fracción expuesta del tramo
      const exposicion = {};  // fracción del tramo expuesta a cada factor
      const bloqueos = [];
      const evasiones = [];
      const exponer = (clave, lambdaF, frac) => {
        if (frac <= 0) return;
        exposicion[clave] = Math.max(exposicion[clave] || 0, frac);
        factores[clave] = lambdaF * exposicion[clave];
      };

      // A1 · Incendio: observado (FIRMS) o foco de contingencia.
      if (act.incendio) {
        const fObs = fraccion(centros, (q) => poligonosEnPunto(incendiosObs, q).length > 0);
        if (fObs > 0) bloqueos.push('Incendio activo (NASA FIRMS)');
        exponer('incendio', lam.incendio, fObs);
        if (focoCont) {
          if (distPuntoLineaM(coords, focoCont) <= cont.radio_m) bloqueos.push(`Incendio de contingencia (≤ ${cont.radio_m} m)`);
          exponer('incendio', lam.incendio, fraccion(centros, (q) => haversineM(q, focoCont) <= cont.radio_penalizacion_m));
        }
      }
      // M4 · Densidad urbana (riesgo en tierra, SORA / DAN 151).
      if (act.urbana) exponer('urbana', lam.urbana, fraccion(centros, (q) => poligonosEnPunto(manzanas, q).length > 0));
      // M5 · Sombra de cobertura C2: fuera del radio de toda antena.
      if (act.sin_cobertura) exponer('sin_cobertura', lam.sin_cobertura, fraccion(centros, (q) => poligonosEnPunto(antenas, q).length === 0));
      // A4 · Niebla: visibilidad bajo umbral => restricción dura (VLOS, DAN 151).
      if (act.niebla) {
        const vis = Math.min(...pts.map((q) => Math.min(Infinity, ...poligonosEnPunto(celdasNiebla, q).map((c) => Number(c.props.value)))));
        if (vis < umb.visibilidad_min_m) bloqueos.push(`Niebla (visibilidad ${Math.round(vis)} m < ${umb.visibilidad_min_m} m)`);
      }
      // A3 · Humedad relativa alta (amenaza a la medición óptica).
      if (act.humedad) {
        exponer('humedad', lam.humedad, fraccion(centros, (q) => poligonosEnPunto(celdasNiebla, q).some((c) => Number(c.props.relative_humidity) > umb.humedad_relativa_pct)));
      }
      // A5 · Lluvia: llovizna penaliza; sobre el umbral es NO-GO (lavado húmedo).
      let lluviaMax = 0;
      if (act.lluvia) {
        lluviaMax = Math.max(0, ...pts.map((q) => Math.max(0, ...poligonosEnPunto(celdasLluvia, q).map((c) => Number(c.props.value) || 0))));
        if (lluviaMax > umb.lluvia_nogo_mm_h) bloqueos.push(`Lluvia ${lluviaMax.toFixed(1)} mm/h (NO-GO, lavado húmedo)`);
        exponer('lluvia', lam.lluvia, fraccion(centros, (q) => poligonosEnPunto(celdasLluvia, q).some((c) => Number(c.props.value) > 0)));
      }
      // A2 · Viento: ráfaga sobre el límite => restricción dura; viento en contra => λ_viento (dirigido).
      let vientoArista = null;
      if (act.viento) {
        const celdas = pts.flatMap((q) => poligonosEnPunto(celdasViento, q));
        if (celdas.length) {
          const peor = celdas.reduce((a, b) => (Number(b.props.value) > Number(a.props.value) ? b : a));
          vientoArista = { rafaga: Number(peor.props.value), vel: Number(peor.props.wind_speed_120m ?? peor.props.wind_speed_10m ?? peor.props.value), dirDesde: Number(peor.props.wind_direction_120m ?? peor.props.wind_direction_10m) };
          if (vientoArista.rafaga > uav.viento_max_ms) bloqueos.push(`Ráfaga ${vientoArista.rafaga.toFixed(1)} m/s > ${uav.viento_max_ms} m/s`);
        }
      }
      // M2 · Obstáculos que sobresalen de la cota de vuelo (chimeneas, torres).
      if (act.obstaculos) {
        obstaculos.forEach((o) => {
          const d = o.geom.type === 'Point' ? distPuntoLineaM(coords, o.geom.coordinates) : distLineaLineaM(coords, o.geom.coordinates);
          if (d > o.radio) return;
          // Si el obstáculo coincide con un extremo del tramo (p. ej. un nodo-chimenea), el UAV
          // no lo cruza: lo rodea a distancia r. Se agrega el arco de evasión (π − 2)·r al largo.
          // Si el obstáculo queda en el interior del tramo, el cruce es una restricción dura.
          const enExtremo = o.geom.type === 'Point' &&
            [coords[0], coords[coords.length - 1]].some((c) => haversineM(c, o.geom.coordinates) <= o.radio);
          if (enExtremo) {
            desvioM += (Math.PI - 2) * o.radio;
            evasiones.push(o.props.name);
          } else {
            bloqueos.push(`Obstáculo ${o.props.height_m} m > cota ${Math.round(der.zMisionM)} m: ${o.props.name}`);
          }
        });
      }

      const L = L0 + desvioM;
      const Lkm = L / 1000;

      // Recompensa de muestreo R(e): tramo dentro del cono a sotavento de una fuente emisora.
      // B(e) = b · L(e) · f_cono(e): proporcional al largo del tramo dentro del cono (no fija por arista).
      let fraccionCono = 0;
      if (vientoMedio) {
        const haciaDonde = (vientoMedio.dirDesde + 180) % 360;
        fraccionCono = fraccion(centros, (q) => fuentes.some((s) => {
          const d = haversineM(s, q);
          return d > 50 && d <= umb.cono_sotavento_km * 1000 && difAngular(rumbo(s, q), haciaDonde) <= umb.cono_sotavento_grados;
        }));
      }
      const recompensa = alg.recompensa_fraccion * L * fraccionCono;

      // Tasa no direccional y componente direccional del viento en contra.
      const lambdaComun = lam.base + Object.values(factores).reduce((a, b) => a + b, 0);
      const rumboUV = rumbo(coords[0], coords[coords.length - 1]);
      const contra = (sentidoRumbo) => {
        if (!vientoArista || !isFinite(vientoArista.dirDesde)) return 0;
        // Componente del viento opuesta al avance: v·cos(Δ) con Δ entre rumbo y dirección "desde".
        const comp = vientoArista.vel * Math.cos(rad(difAngular(sentidoRumbo, vientoArista.dirDesde)));
        return comp >= umb.viento_contra_min_ms ? lam.viento : 0;
      };
      const lambdaUV = lambdaComun + contra(rumboUV);
      const lambdaVU = lambdaComun + contra((rumboUV + 180) % 360);

      // Falla rodeable (el UAV la detecta o el planificador la conoce: incendio, urbana, enlace, viento, bloqueo) frente a
      // falla de la muestra (humedad, llovizna): no se detecta en vuelo ni se evita volviendo al nodo de divergencia.
      const lambdaMed = Object.entries(factores).reduce((x, [k, v]) => (deMedicion.has(k) ? x + v : x), 0);
      const costoW = (lmb) => Math.max(L + alg.beta * lmb * Lkm - recompensa, alg.factor_w_minimo * L);
      const a = {
        id: p.id, source: u, target: v, coords, L, Lkm, L0,
        factores, exposicion, bloqueos, bloqueada: bloqueos.length > 0, evasiones, desvioM,
        recompensa, viento: vientoArista, lluviaMax,
        lambdaUV, lambdaVU,
        W_UV: costoW(lambdaUV), W_VU: costoW(lambdaVU),
        pFallaUV: 1 - Math.exp(-lambdaUV * Lkm), pFallaVU: 1 - Math.exp(-lambdaVU * Lkm),
        lambdaMed, fraccionCono,
        pMed: 1 - Math.exp(-lambdaMed * Lkm),
        pRodUV: 1 - Math.exp(-(lambdaUV - lambdaMed) * Lkm), pRodVU: 1 - Math.exp(-(lambdaVU - lambdaMed) * Lkm),
      };
      aristas.push(a);
      aristasPorId[a.id] = a;
      adj[u].push({ vecino: v, arista: a, sentido: 'UV' });
      adj[v].push({ vecino: u, arista: a, sentido: 'VU' });
    });

    return { nodos, nodosPorCode, aristas, aristasPorId, adj, cfg, escenario, derivados: der, vientoMedio };
  }

  function vientoPromedio(features) {
    if (!features || !features.length) return null;
    let sx = 0, sy = 0, sv = 0;
    features.forEach((f) => {
      const p = f.properties;
      const dir = Number(p.wind_direction_120m ?? p.wind_direction_10m);
      const vel = Number(p.wind_speed_120m ?? p.wind_speed_10m ?? p.value);
      if (!isFinite(dir) || !isFinite(vel)) return;
      sx += vel * Math.sin(rad(dir)); sy += vel * Math.cos(rad(dir)); sv += vel;
    });
    if (sv === 0) return null;
    return { dirDesde: (deg(Math.atan2(sx, sy)) + 360) % 360, vel: sv / features.length };
  }

  // Valores direccionales de una arista según el sentido de recorrido.
  const lambdaEn = (a, sentido) => (sentido === 'UV' ? a.lambdaUV : a.lambdaVU);
  const wEn = (a, sentido) => (sentido === 'UV' ? a.W_UV : a.W_VU);

  // ---------------------------------------------------------------------------
  // Dijkstra con montículo binario
  // ---------------------------------------------------------------------------
  class Monticulo {
    constructor() { this.h = []; }
    get size() { return this.h.length; }
    push(x, p) {
      const h = this.h; h.push({ x, p });
      let i = h.length - 1;
      while (i > 0) { const j = (i - 1) >> 1; if (h[j].p <= h[i].p) break; [h[i], h[j]] = [h[j], h[i]]; i = j; }
    }
    pop() {
      const h = this.h; const top = h[0]; const last = h.pop();
      if (h.length) {
        h[0] = last; let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1; let m = i;
          if (l < h.length && h[l].p < h[m].p) m = l;
          if (r < h.length && h[r].p < h[m].p) m = r;
          if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m;
        }
      }
      return top;
    }
  }

  /**
   * @param costo (arista, sentido) => número ≥ 0, o Infinity para excluir
   * @returns { costo, nodos:[id], pasos:[{arista, sentido}] } | null
   */
  function dijkstra(grafo, origenId, destinoId, costo) {
    const dist = new Map([[origenId, 0]]);
    const previo = new Map();
    const pq = new Monticulo();
    pq.push(origenId, 0);
    while (pq.size) {
      const { x: u, p: du } = pq.pop();
      if (du > dist.get(u)) continue;
      if (u === destinoId) break;
      for (const { vecino, arista, sentido } of grafo.adj[u] || []) {
        const c = costo(arista, sentido);
        if (!isFinite(c)) continue;
        const nd = du + c;
        if (nd < (dist.has(vecino) ? dist.get(vecino) : Infinity)) {
          dist.set(vecino, nd);
          previo.set(vecino, { u, arista, sentido });
          pq.push(vecino, nd);
        }
      }
    }
    if (!dist.has(destinoId)) return null;
    const nodos = [destinoId];
    const pasos = [];
    let cur = destinoId;
    while (cur !== origenId) {
      const pr = previo.get(cur);
      pasos.push({ arista: pr.arista, sentido: pr.sentido });
      cur = pr.u;
      nodos.push(cur);
    }
    return { costo: dist.get(destinoId), nodos: nodos.reverse(), pasos: pasos.reverse() };
  }

  // Funciones de costo de las técnicas basadas en Dijkstra.
  // T1 usa length_m tal como está en infra_edge (sin desvíos ni amenazas), igual que pgr_dijkstra.
  const costoDistancia = (a) => a.L0;
  const costoRiesgo = (a, s) => (a.bloqueada ? Infinity : wEn(a, s));    // T3: W(e) sin aristas bloqueadas

  // ---------------------------------------------------------------------------
  // Evaluación de una ruta
  // ---------------------------------------------------------------------------
  function evaluarRuta(grafo, ruta) {
    if (!ruta) return null;
    const uav = grafo.cfg.uav;
    const der = grafo.derivados;
    let L = 0, H = 0, W = 0, recompensa = 0, Hmed = 0;
    const deMedicion = new Set(grafo.cfg.categorias_amenaza.medicion);
    const factoresTramos = {};
    const exposicionM = {};
    const bloqueos = [];
    ruta.pasos.forEach(({ arista: a, sentido }) => {
      Object.entries(a.exposicion).forEach(([k, fr]) => { exposicionM[k] = (exposicionM[k] || 0) + fr * a.L; });
      const lmb = lambdaEn(a, sentido);
      L += a.L; H += lmb * a.Lkm; W += wEn(a, sentido); recompensa += a.recompensa;
      Object.entries(a.factores).forEach(([k, v]) => { if (deMedicion.has(k)) Hmed += v * a.Lkm; });
      Object.keys(a.factores).forEach((k) => { factoresTramos[k] = (factoresTramos[k] || 0) + 1; });
      const lambdaSinViento = grafo.cfg.lambdas.base + Object.values(a.factores).reduce((x, y) => x + y, 0);
      if (lmb > lambdaSinViento + 1e-12) factoresTramos.viento = (factoresTramos.viento || 0) + 1;
      a.bloqueos.forEach((b) => bloqueos.push({ aristaId: a.id, motivo: b }));
    });
    const tVueloS = L / uav.velocidad_crucero_ms;
    // Ascenso del terreno a lo largo de la ruta (UAV a cota constante sobre el suelo, por lo que su
    // altitud sobre el nivel del mar sigue el relieve). Se toma el desnivel entre nodos consecutivos:
    // es una cota inferior, porque no incluye las ondulaciones dentro de cada arista. En el regreso se
    // asciende lo que la ida descendió, de modo que el ascenso total ida+vuelta es (ascenso + descenso).
    // Tiempo equivalente = ascenso total / velocidad de ascenso, aproximación conservadora porque
    // supone que el ascenso no se solapa con el avance horizontal.
    let ascensoM = 0, descensoM = 0;
    for (let i = 0; i < ruta.nodos.length - 1; i++) {
      const e0 = grafo.nodos[ruta.nodos[i]].elevacion, e1 = grafo.nodos[ruta.nodos[i + 1]].elevacion;
      if (e0 == null || e1 == null) continue;
      if (e1 > e0) ascensoM += e1 - e0; else descensoM += e0 - e1;
    }
    const tAscensoS = uav.velocidad_ascenso_ms ? (ascensoM + descensoM) / uav.velocidad_ascenso_ms : 0;
    // En el destino: perfil vertical (hover en cada nivel + desplazamiento vertical) o hover simple.
    const perfil = grafo.cfg.perfil_vertical ? costoPerfil(grafo.cfg, der.zMisionM) : { niveles: [], tS: uav.t_hover_s };
    const tMisionS = tVueloS + perfil.tS;
    const coords = coordenadasRuta(grafo, ruta);
    return {
      L, Lkm: L / 1000, H, W, recompensa,
      saltos: ruta.pasos.length,
      // Una ruta que cruza una restricción dura no se puede completar: R = 0 (igual que en Monte Carlo,
      // donde las aristas bloqueadas fallan siempre). `resilienciaCondicionada` ignora los bloqueos.
      resiliencia: bloqueos.length ? 0 : Math.exp(-H),
      resilienciaCondicionada: Math.exp(-H),
      pFallaRuta: bloqueos.length ? 1 : 1 - Math.exp(-H),
      // R = R_vuelo · R_medición: amenazas que derriban o abortan el vuelo vs. las que invalidan la muestra.
      resilienciaVuelo: Math.exp(-(H - Hmed)),
      resilienciaMedicion: Math.exp(-Hmed),
      tVueloS, tMisionS,
      // Batería: ida + vuelta a crucero, tiempo de muestreo en el destino y tiempo equivalente de ascenso.
      tDestinoS: perfil.tS,
      ascensoM, descensoM, tAscensoS,
      nivelesPerfil: perfil.niveles,
      ordenPerfil: perfil.orden,
      fraccionBateria: (2 * tVueloS + perfil.tS + tAscensoS) / 60 / der.autonomiaUtilMin,
      factible: L <= der.alcanceMaxIdaM,
      bloqueos,
      atraviesaBloqueo: bloqueos.length > 0,
      factoresTramos,
      // Fracción del largo expuesta a cada factor (p. ej. urbana, sin_cobertura).
      exposicionPct: Object.fromEntries(Object.entries(exposicionM).map(([k, m]) => [k, (100 * m) / L])),
      bvlos: maxDistanciaAOrigen(coords) > uav.limite_vlos_m,
      coords,
    };
  }

  function maxDistanciaAOrigen(coords) {
    return coords.reduce((m, c) => Math.max(m, haversineM(coords[0], c)), 0);
  }

  // Polilínea continua [lon, lat] orientada según el sentido de cada paso.
  function coordenadasRuta(grafo, ruta) {
    const out = [];
    ruta.pasos.forEach(({ arista, sentido }) => {
      const seg = sentido === 'UV' ? arista.coords : [...arista.coords].reverse();
      seg.forEach((c, i) => { if (i > 0 || out.length === 0) out.push(c); });
    });
    if (!out.length) out.push(grafo.nodos[ruta.nodos[0]].coord);
    return out;
  }

  // Probabilidad de falla por arista y por nodo (nodo: máx. de sus aristas incidentes).
  function tablaProbabilidades(grafo) {
    const aristas = grafo.aristas.map((a) => ({
      id: a.id, source: grafo.nodos[a.source].code, target: grafo.nodos[a.target].code,
      L_m: a.L, lambda_uv: a.lambdaUV, lambda_vu: a.lambdaVU,
      p_falla_uv: a.pFallaUV, p_falla_vu: a.pFallaVU,
      factores: Object.keys(a.factores), bloqueada: a.bloqueada, bloqueos: a.bloqueos,
    }));
    const nodos = Object.values(grafo.nodos).map((n) => {
      const ps = (grafo.adj[n.id] || []).map((x) => Math.max(x.arista.pFallaUV, x.arista.pFallaVU));
      return { id: n.id, code: n.code, p_falla: ps.length ? Math.max(...ps) : 0 };
    });
    return { aristas, nodos };
  }

  // ---------------------------------------------------------------------------
  // T1 · k = 2 rutas por distancia (réplica de ruteo/ruta_dijkstra.py con pgr_dijkstra)
  // ---------------------------------------------------------------------------
  // P1 = camino más corto en length_m. P2 = camino más corto con las aristas de P1 multiplicadas
  // por el factor de penalización p. No usa metadata ni amenazas (peor caso).
  function rutasDistancia(grafo, origenId, destinoId) {
    const p1 = dijkstra(grafo, origenId, destinoId, costoDistancia);
    if (!p1) return { rutas: [] };
    const usadas = new Set(p1.pasos.map((x) => x.arista.id));
    const f = grafo.cfg.algoritmo.factor_penalizacion_p;
    const p2 = dijkstra(grafo, origenId, destinoId, (a) => a.L0 * (usadas.has(a.id) ? f : 1));
    const distinta = p2 && p2.pasos.map((x) => x.arista.id).join('-') !== p1.pasos.map((x) => x.arista.id).join('-');
    const rutas = distinta ? [p1, p2] : [p1];
    // Una alternativa que excede el alcance no aporta redundancia: la R del par sólo cuenta si P2 es volable.
    const p2Factible = distinta && p2.pasos.reduce((s, x) => s + x.arista.L, 0) <= grafo.derivados.alcanceMaxIdaM;
    return { rutas, par: p2Factible ? resilienciaPar(p1, p2) : null, p2Factible };
  }

  // ---------------------------------------------------------------------------
  // T2 · Programación lineal entera mixta (MILP) del camino con autonomía
  // ---------------------------------------------------------------------------
  // Variables: x_a ∈ {0,1} por arco dirigido a = (i,j); u_i ∈ [0, N−1] (orden MTZ).
  //   min  Σ_a W_a x_a
  //   s.a. Σ_out(i) x − Σ_in(i) x = 1 (i = s), −1 (i = d), 0 (resto)   conservación de flujo
  //        Σ_out(i) x ≤ 1                                               a lo más una salida por nodo
  //        Σ_a L_a x_a ≤ L_max                                          autonomía de ida
  //        x_a ≤ a_a  (a_a = 0 si la arista está bloqueada)              poda de aristas bloqueadas
  //        u_i − u_j + N·x_ij ≤ N − 1   ∀(i,j), j ≠ s                   eliminación de subciclos (MTZ)
  function formularMILP(grafo, origenId, destinoId) {
    const der = grafo.derivados;
    const arcos = [];
    grafo.aristas.forEach((a) => {
      arcos.push({ a, sentido: 'UV', i: a.source, j: a.target, nombre: `x${a.id}f` });
      arcos.push({ a, sentido: 'VU', i: a.target, j: a.source, nombre: `x${a.id}r` });
    });
    const ids = Object.keys(grafo.nodos).map(Number);
    const N = ids.length;
    const sale = new Map(ids.map((n) => [n, []]));
    const entra = new Map(ids.map((n) => [n, []]));
    arcos.forEach((x) => { sale.get(x.i).push(x); entra.get(x.j).push(x); });

    const lineas = [];
    const suma = (terminos) => {
      // El formato LP admite líneas largas, pero se cortan para legibilidad del modelo exportado.
      const out = [];
      for (let k = 0; k < terminos.length; k += 8) out.push('   ' + terminos.slice(k, k + 8).join(' '));
      return out.join('\n');
    };
    const coef = (c, v, primero) => `${c < 0 ? '-' : primero ? '' : '+'} ${Math.abs(c).toFixed(6)} ${v}`;

    lineas.push('Minimize');
    lineas.push(' obj:');
    lineas.push(suma(arcos.map((x, k) => coef(wEn(x.a, x.sentido), x.nombre, k === 0))));
    lineas.push('Subject To');
    ids.forEach((n) => {
      const t = [...sale.get(n).map((x) => `+ ${x.nombre}`), ...entra.get(n).map((x) => `- ${x.nombre}`)];
      if (!t.length) return;
      const rhs = n === origenId ? 1 : n === destinoId ? -1 : 0;
      lineas.push(` flujo_${n}:`);
      lineas.push(suma(t) + ` = ${rhs}`);
      if (sale.get(n).length) {
        lineas.push(` salida_${n}:`);
        lineas.push(suma(sale.get(n).map((x) => `+ ${x.nombre}`)) + ' <= 1');
      }
    });
    lineas.push(' autonomia:');
    lineas.push(suma(arcos.map((x, k) => coef(x.a.L, x.nombre, k === 0))) + ` <= ${der.alcanceMaxIdaM.toFixed(3)}`);
    arcos.forEach((x) => {
      if (x.j === origenId) return;
      lineas.push(` mtz_${x.nombre}: u${x.i} - u${x.j} + ${N} ${x.nombre} <= ${N - 1}`);
    });
    lineas.push('Bounds');
    arcos.forEach((x) => lineas.push(` 0 <= ${x.nombre} <= ${x.a.bloqueada ? 0 : 1}`));
    ids.forEach((n) => lineas.push(n === origenId ? ` u${n} = 0` : ` 0 <= u${n} <= ${N - 1}`));
    lineas.push('Binary');
    lineas.push(suma(arcos.map((x) => x.nombre)));
    lineas.push('End');

    return {
      lp: lineas.join('\n'),
      arcos,
      tamano: {
        variablesBinarias: arcos.length,
        variablesContinuas: N,
        restricciones: lineas.filter((l) => /^ (flujo|salida|autonomia|mtz)_?/.test(l)).length,
        aristasPodadas: grafo.aristas.filter((a) => a.bloqueada).length,
      },
    };
  }

  /**
   * Resuelve el MILP con HiGHS (highs-js, WebAssembly).
   * @param highs instancia devuelta por el cargador de highs-js
   * @returns { ruta|null, estado, objetivo, tamano }
   */
  function resolverMILP(highs, grafo, origenId, destinoId, opciones = {}) {
    const modelo = formularMILP(grafo, origenId, destinoId);
    const res = highs.solve(modelo.lp, { output_flag: false, mip_rel_gap: 0, time_limit: opciones.limiteSegundos || 20 });
    const estado = res.Status;
    if (estado !== 'Optimal') return { ruta: null, estado, objetivo: null, tamano: modelo.tamano };

    // Reconstrucción del camino siguiendo los arcos con x = 1 desde el origen.
    const usados = new Map();
    modelo.arcos.forEach((x) => { if (res.Columns[x.nombre] && res.Columns[x.nombre].Primal > 0.5) usados.set(x.i, x); });
    const nodos = [origenId];
    const pasos = [];
    let cur = origenId;
    while (cur !== destinoId) {
      const x = usados.get(cur);
      if (!x || pasos.length > modelo.arcos.length) return { ruta: null, estado: 'Reconstrucción inválida', objetivo: res.ObjectiveValue, tamano: modelo.tamano };
      pasos.push({ arista: x.a, sentido: x.sentido });
      nodos.push(x.j);
      cur = x.j;
    }
    return { ruta: { costo: res.ObjectiveValue, nodos, pasos }, estado, objetivo: res.ObjectiveValue, tamano: modelo.tamano };
  }

  // ---------------------------------------------------------------------------
  // T4 · Rutas disímiles por penalización iterativa (Akgün, Erkut y Batta, 2000)
  // ---------------------------------------------------------------------------
  const claveRuta = (r) => r.pasos.map((p) => p.arista.id).join('-');
  const costoWRuta = (r) => r.pasos.reduce((s, p) => s + wEn(p.arista, p.sentido), 0);

  // Celdas de una grilla de lado `celda` m cuyo centro está a ≤ radio de la polilínea.
  function celdasBuffer(coords, radio, marco) {
    const { lon0, lat0, mx, my, celda } = marco;
    const set = new Set();
    for (let s = 0; s < coords.length - 1; s++) {
      const a = coords[s], b = coords[s + 1];
      const xa = (a[0] - lon0) * mx, ya = (a[1] - lat0) * my;
      const xb = (b[0] - lon0) * mx, yb = (b[1] - lat0) * my;
      const c0 = Math.floor((Math.min(xa, xb) - radio) / celda), c1 = Math.floor((Math.max(xa, xb) + radio) / celda);
      const f0 = Math.floor((Math.min(ya, yb) - radio) / celda), f1 = Math.floor((Math.max(ya, yb) + radio) / celda);
      const dx = xb - xa, dy = yb - ya, l2 = dx * dx + dy * dy;
      for (let c = c0; c <= c1; c++) {
        const px = (c + 0.5) * celda;
        for (let f = f0; f <= f1; f++) {
          const py = (f + 0.5) * celda;
          const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - xa) * dx + (py - ya) * dy) / l2));
          if (Math.hypot(px - (xa + t * dx), py - (ya + t * dy)) <= radio) set.add(c * 100003 + f);
        }
      }
    }
    return set;
  }

  // Disimilitud espacial D_buf = 1 − |B1 ∩ B2| / |B1 ∪ B2| entre los buffers de radio r.
  function disimilitudBuffer(b1, b2) {
    let inter = 0;
    const [chico, grande] = b1.size < b2.size ? [b1, b2] : [b2, b1];
    chico.forEach((c) => { if (grande.has(c)) inter++; });
    const union = b1.size + b2.size - inter;
    return union === 0 ? 0 : 1 - inter / union;
  }

  // Confiabilidad exacta del par con tramo común E_C: R = S(E_C)·[1 − (1 − S(E_1))(1 − S(E_2))].
  function resilienciaPar(r1, r2) {
    // Cada arista tiene una tasa rodeable (λ − λ_med, o bloqueo) y una tasa de falla de la muestra (λ_med). Con información
    // perfecta de las fallas rodeables, la ruta usada es P1 si ninguna de sus aristas cae y, si no, P2 si ninguna de las suyas
    // cae; la humedad no se observa, de modo que invalida la muestra de la ruta que se use.
    const info = (r) => new Map(r.pasos.map((p) => [p.arista.id, { a: p.arista, rod: lambdaEn(p.arista, p.sentido) - p.arista.lambdaMed, med: p.arista.lambdaMed }]));
    const lam1 = info(r1), lam2 = info(r2);
    let hC = 0, h1 = 0, h2 = 0, mC = 0, m1 = 0, m2 = 0, LC = 0, bC = false, b1 = false, b2 = false;
    lam1.forEach((v, id) => {
      if (lam2.has(id)) { hC += Math.max(v.rod, lam2.get(id).rod) * v.a.Lkm; mC += v.med * v.a.Lkm; LC += v.a.L; if (v.a.bloqueada) bC = true; }
      else { h1 += v.rod * v.a.Lkm; m1 += v.med * v.a.Lkm; if (v.a.bloqueada) b1 = true; }
    });
    lam2.forEach((v, id) => { if (!lam1.has(id)) { h2 += v.rod * v.a.Lkm; m2 += v.med * v.a.Lkm; if (v.a.bloqueada) b2 = true; } });
    // Una arista bloqueada tiene supervivencia 0 (restricción dura), igual que en la simulación.
    const SC = bC ? 0 : Math.exp(-hC), S1 = b1 ? 0 : Math.exp(-h1), S2 = b2 ? 0 : Math.exp(-h2);
    const Mc = Math.exp(-mC), M1 = Math.exp(-m1), M2 = Math.exp(-m2);
    const union = new Set([...lam1.keys(), ...lam2.keys()]).size;
    let comunes = 0; lam1.forEach((_, id) => { if (lam2.has(id)) comunes++; });
    return {
      R: SC * Mc * (S1 * M1 + (1 - S1) * S2 * M2),
      SC, S1, S2, Mc, M1, M2,
      largoComunM: LC,
      jaccardAristas: union ? 1 - comunes / union : 0,
    };
  }

  // Regla de no retorno de la conmutación reactiva. Para cada arista i de P1 donde puede descubrirse la falla (después del
  // tramo común) indica si el UAV puede volver al nodo de divergencia y seguir por P2 con la batería que queda.
  //   'tiempo' (base): (L2 + 2x + L2)/v_c + t_perfil + (Σ|Δz| de P2 + Σ|Δz| del desvío)/v_a <= autonomía útil,
  //                    el mismo modelo de tiempo con que se define la factibilidad de la ruta (x: ida hasta la falla desde la divergencia).
  //   'lmax' (sensibilidad conservadora): L2 + 2x <= L_max.
  function reglaRetorno(grafo, r1, r2) {
    const cfg = grafo.cfg, uav = cfg.uav, der = grafo.derivados;
    let k = 0;
    while (k < r1.nodos.length && k < r2.nodos.length && r1.nodos[k] === r2.nodos[k]) k++;
    const comunes = Math.max(0, k - 1);
    const acum = [0];
    r1.pasos.forEach((p) => acum.push(acum[acum.length - 1] + p.arista.L));
    const L2 = r2.pasos.reduce((x, p) => x + p.arista.L, 0);
    const modo = (cfg.politica_reactiva && cfg.politica_reactiva.regla_no_retorno) || 'tiempo';
    const permite = r1.pasos.map(() => false);
    if (modo === 'lmax') {
      for (let i = comunes; i < r1.pasos.length; i++) permite[i] = L2 + 2 * (acum[i] - acum[comunes]) <= der.alcanceMaxIdaM;
    } else {
      const perfilS = (cfg.perfil_vertical ? costoPerfil(cfg, der.zMisionM) : { tS: uav.t_hover_s }).tS;
      const cambioZ = (nodos, a, b) => {
        let t = 0;
        for (let i = a; i < b; i++) { const e0 = grafo.nodos[nodos[i]].elevacion, e1 = grafo.nodos[nodos[i + 1]].elevacion; if (e0 != null && e1 != null) t += Math.abs(e1 - e0); }
        return t;
      };
      const base = (2 * L2) / uav.velocidad_crucero_ms + perfilS + (uav.velocidad_ascenso_ms ? cambioZ(r2.nodos, 0, r2.nodos.length - 1) / uav.velocidad_ascenso_ms : 0);
      const tUtil = der.autonomiaUtilMin * 60;
      for (let i = comunes; i < r1.pasos.length; i++) {
        const d = acum[i] - acum[comunes];
        const extra = (2 * d) / uav.velocidad_crucero_ms + (uav.velocidad_ascenso_ms ? cambioZ(r1.nodos, comunes, i) / uav.velocidad_ascenso_ms : 0);
        permite[i] = base + extra <= tUtil;
      }
    }
    return { comunes, acum, L2, permite };
  }

  // Probabilidad de éxito del par con la política reactiva (detección al llegar, regla de no retorno `reglaRetorno`),
  // exacta bajo fallas independientes por arista (la misma regla que `exitoReactivo` aplica en Monte Carlo).
  // El UAV vuela P1; si la primera arista con falla rodeable es la i-ésima y está después del tramo común, vuelve al nodo de
  // divergencia y sigue por P2, lo que exige que la regla de no retorno lo permita y que P2 no tenga fallas rodeables.
  // Las aristas de P2 que P1 ya recorrió sin caída sobreviven con certeza; la que cayó, no; las demás son independientes.
  // La falla de la muestra (humedad, llovizna) no se observa: invalida la muestra de la ruta que finalmente se vuela.
  function resilienciaReactivaPar(grafo, r1, r2) {
    const S = (a) => 1 - pRodMuestreo(a);
    const SM = (a) => 1 - pMedMuestreo(a);
    const ids1 = r1.pasos.map((p) => p.arista.id);
    const s1 = r1.pasos.map((p) => S(p.arista));
    const M1 = r1.pasos.reduce((x, p) => x * SM(p.arista), 1);
    const M2 = r2.pasos.reduce((x, p) => x * SM(p.arista), 1);
    const reg = reglaRetorno(grafo, r1, r2);
    let previa = 1; // probabilidad de que P1[0..i-1] no tenga fallas rodeables
    let R = 0;
    for (let i = 0; i < r1.pasos.length; i++) {
      if (i >= reg.comunes && reg.permite[i]) {
        const antes = new Set(ids1.slice(0, i));
        let p2 = 1;
        r2.pasos.forEach((q) => {
          if (antes.has(q.arista.id)) return;
          p2 *= q.arista.id === ids1[i] ? 0 : S(q.arista);
        });
        R += previa * (1 - s1[i]) * p2 * M2;
      }
      previa *= s1[i];
    }
    return R + previa * M1; // + P1 sin fallas rodeables
  }

  /**
   * Genera candidatas con M iteraciones de penalización multiplicativa (factor p) sobre W(e),
   * filtra por autonomía y tolerancia de costo, y elige como alternativa la candidata con mayor
   * disimilitud de buffers respecto de la primaria (la de menor W).
   */
  function rutasDisimiles(grafo, origenId, destinoId, opciones = {}) {
    const alg = grafo.cfg.algoritmo;
    const der = grafo.derivados;
    const pen = new Map();
    const vistas = new Set();
    const candidatas = [];
    for (let it = 0; it < alg.iteraciones_ipm; it++) {
      const r = dijkstra(grafo, origenId, destinoId, (a, s) => (a.bloqueada ? Infinity : wEn(a, s) * (pen.get(a.id) || 1)));
      if (!r) break;
      const k = claveRuta(r);
      if (!vistas.has(k)) { vistas.add(k); candidatas.push({ ruta: r, W: costoWRuta(r), L: r.pasos.reduce((s, p) => s + p.arista.L, 0), iteracion: it + 1 }); }
      r.pasos.forEach((p) => pen.set(p.arista.id, (pen.get(p.arista.id) || 1) * alg.factor_penalizacion_p));
    }
    if (!candidatas.length) return { rutas: [], candidatas: 0, filtradas: 0 };

    const factibles = candidatas.filter((c) => c.L <= der.alcanceMaxIdaM);
    const base = factibles.length ? factibles : candidatas;
    const primaria = base.reduce((a, b) => (b.W < a.W ? b : a));
    const admisibles = base.filter((c) => c !== primaria && c.W <= (1 + alg.tolerancia_costo) * primaria.W);

    // Marco local para la grilla de buffers (celda de 25 m).
    const lat0 = grafo.nodos[origenId].coord[1];
    const marco = { lon0: grafo.nodos[origenId].coord[0], lat0, mx: Math.cos(rad(lat0)) * 111320, my: 110540, celda: 25 };
    const bufP = celdasBuffer(coordenadasRuta(grafo, primaria.ruta), alg.radio_buffer_m, marco);
    // Criterio de selección de P2 (config algoritmo.criterio_p2):
    //   'dbuf'      máxima disimilitud de buffers (Akgün et al.: dispersión espacial pura)
    //   'rpar'      máxima resiliencia analítica del par R(P1, P2)
    //   'rpar_dmin' máxima R(P1, P2) entre las candidatas con D_buf ≥ d_buf_minimo (si no hay, máxima D_buf)
    //   'rreac'     máxima probabilidad de éxito con la política reactiva (considera el punto de no retorno)
    const criterio = opciones.criterio || alg.criterio_p2 || 'dbuf';
    const evaluadas = admisibles.map((c) => ({
      c,
      D: disimilitudBuffer(bufP, celdasBuffer(coordenadasRuta(grafo, c.ruta), alg.radio_buffer_m, marco)),
      par: resilienciaPar(primaria.ruta, c.ruta),
      Rreac: criterio === 'rreac' ? resilienciaReactivaPar(grafo, primaria.ruta, c.ruta) : 0,
    }));
    const porD = (a, b) => (b.D > a.D + 1e-9 || (Math.abs(b.D - a.D) <= 1e-9 && b.par.R > a.par.R) ? b : a);
    const porR = (a, b) => (b.par.R > a.par.R + 1e-12 || (Math.abs(b.par.R - a.par.R) <= 1e-12 && b.D > a.D) ? b : a);
    const porRreac = (a, b) => (b.Rreac > a.Rreac + 1e-12 || (Math.abs(b.Rreac - a.Rreac) <= 1e-12 && b.D > a.D) ? b : a);
    let mejor = null;
    if (evaluadas.length) {
      if (criterio === 'rpar') mejor = evaluadas.reduce(porR);
      else if (criterio === 'rreac') mejor = evaluadas.reduce(porRreac);
      else if (criterio === 'rpar_dmin') {
        const conD = evaluadas.filter((x) => x.D >= alg.d_buf_minimo);
        mejor = conD.length ? conD.reduce(porR) : evaluadas.reduce(porD);
      } else mejor = evaluadas.reduce(porD);
    }

    // Peor caso de conmutación tardía: la falla de P1 se detecta al inicio de su último tramo
    // exclusivo, el UAV vuelve por P1 hasta el nodo de divergencia y sigue por P2.
    let conmutacion = null;
    if (mejor) {
      const r1 = primaria.ruta, r2 = mejor.c.ruta;
      let k = 0;
      while (k < r1.nodos.length && k < r2.nodos.length && r1.nodos[k] === r2.nodos[k]) k++;
      const exclusivo1 = r1.pasos.slice(k - 1);
      const idaHastaUltimo = exclusivo1.slice(0, -1).reduce((s, p) => s + p.arista.L, 0);
      const L2 = r2.pasos.reduce((s, p) => s + p.arista.L, 0);
      const peorM = L2 + 2 * idaHastaUltimo;
      conmutacion = {
        nodoDivergencia: r1.nodos[k - 1], tempranaM: L2, peorCasoM: peorM, peorCasoFactible: peorM <= der.alcanceMaxIdaM,
        // Distancia máxima que se puede avanzar por el tramo exclusivo de P1 y aún volver a la
        // divergencia y completar P2 dentro de L_max: (L_max − L(P2)) / 2.
        puntoNoRetornoM: Math.max(0, (der.alcanceMaxIdaM - L2) / 2),
      };
      // Punto de no retorno con la regla vigente: distancia máxima x desde la divergencia hasta donde puede descubrirse la
      // falla y aún completar la misión por P2 (la mayor x entre las aristas permitidas).
      const reg = reglaRetorno(grafo, r1, r2);
      let xMax = 0;
      reg.permite.forEach((ok, i) => { if (ok && i >= reg.comunes) xMax = Math.max(xMax, reg.acum[i] - reg.acum[reg.comunes]); });
      conmutacion.puntoNoRetornoReglaM = xMax;
      conmutacion.reglaNoRetorno = (grafo.cfg.politica_reactiva && grafo.cfg.politica_reactiva.regla_no_retorno) || 'tiempo';
    }

    return {
      criterio,
      conmutacion,
      rutas: mejor ? [primaria.ruta, mejor.c.ruta] : [primaria.ruta],
      Dbuf: mejor ? mejor.D : 0,
      par: mejor ? mejor.par : null,
      candidatas: candidatas.length,
      factibles: factibles.length,
      admisibles: admisibles.length,
      primariaFactible: factibles.length > 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Simulación estocástica de fallas (Monte Carlo)
  // ---------------------------------------------------------------------------
  // Generador pseudoaleatorio reproducible (mulberry32): misma semilla, mismos resultados.
  function crearRng(semilla) {
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Probabilidad de falla usada al muestrear una arista. Una arista es un único objeto físico,
  // así que se muestrea una vez por escenario con el λ del sentido más desfavorable.
  // Las aristas bloqueadas (restricción dura) fallan con probabilidad 1.
  const pFallaMuestreo = (a) => (a.bloqueada ? 1 : Math.max(a.pFallaUV, a.pFallaVU));
  // Componentes: falla rodeable (bloqueo, incendio, urbana, enlace, viento) y falla de la muestra (humedad, llovizna).
  const pRodMuestreo = (a) => (a.bloqueada ? 1 : Math.max(a.pRodUV, a.pRodVU));
  const pMedMuestreo = (a) => (a.bloqueada ? 0 : a.pMed);

  /**
   * Un escenario de fallas: para cada arista se sortea u ∈ [0, 100) y la arista falla si
   * u < 100·P_falla(e). Devuelve el conjunto de ids de aristas caídas.
   */
  function sortearFallas(grafo, rng) {
    const caidas = new Set();
    caidas.med = new Set();
    grafo.aristas.forEach((a) => {
      if (rng() < pRodMuestreo(a)) caidas.add(a.id);
      if (rng() < pMedMuestreo(a)) caidas.med.add(a.id);
    });
    return caidas;
  }

  // Primer nodo donde P2 se separa de P1 (punto de conmutación a la ruta de contingencia).
  function nodoDivergencia(r1, r2) {
    let k = 0;
    while (k < r1.nodos.length && k < r2.nodos.length && r1.nodos[k] === r2.nodos[k]) k++;
    return k > 0 ? r1.nodos[k - 1] : r1.nodos[0];
  }

  /**
   * Resultado de una técnica frente a un escenario de fallas.
   * Política de conmutación (T4): se vuela P1; si P1 tiene una arista caída y P2 está intacta,
   * la misión se completa por P2 (el cambio ocurre en el nodo de divergencia, antes del tramo
   * exclusivo dañado). Si la caída está en el tramo común, ambas fallan.
   */
  function evaluarEscenario(rutas, caidas, factibles) {
    if (!rutas.length || !factibles[0]) return { exito: false, ruta: null, motivo: rutas.length ? 'fuera de alcance' : 'sin ruta' };
    const caidasEn = (r) => r.pasos.filter((p) => caidas.has(p.arista.id)).map((p) => p.arista.id);
    const med = caidas.med || new Set();
    const muestraOk = (r) => !r.pasos.some((p) => med.has(p.arista.id));
    const c1 = caidasEn(rutas[0]);
    if (!c1.length) return muestraOk(rutas[0]) ? { exito: true, ruta: 0, motivo: 'P1 intacta' } : { exito: false, ruta: null, motivo: 'muestra invalidada (humedad o llovizna)' };
    if (rutas[1] && factibles[1]) {
      const c2 = caidasEn(rutas[1]);
      if (!c2.length) return muestraOk(rutas[1]) ? { exito: true, ruta: 1, motivo: 'conmuta a P2', divergencia: nodoDivergencia(rutas[0], rutas[1]), caidasP1: c1 } : { exito: false, ruta: null, motivo: 'muestra invalidada (humedad o llovizna)' };
      return { exito: false, ruta: null, motivo: 'P1 y P2 caídas', caidasP1: c1, caidasP2: c2 };
    }
    return { exito: false, ruta: null, motivo: 'P1 caída', caidasP1: c1 };
  }

  // Intervalo de confianza de Wilson al 95 % para una proporción.
  function wilson(exitos, n, z = 1.96) {
    if (!n) return [0, 0];
    const p = exitos / n, z2 = z * z;
    const c = (p + z2 / (2 * n)) / (1 + z2 / n);
    const m = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
    return [Math.max(0, c - m), Math.min(1, c + m)];
  }


  // Política de conmutación ejecutable (detección al llegar): el UAV vuela P1 y descubre una arista caída
  // sólo al alcanzarla. Si cae en el tramo común (hasta el nodo de divergencia) la misión falla; si cae en
  // el tramo exclusivo, vuelve a la divergencia (distancia d) y sigue por P2, lo que exige P2 intacta y
  // L(P2) + 2d <= L_max. La política ideal (`exito`) conmuta con información perfecta antes del despegue.
  function prepararReactivo(grafo, t, indice) {
    if (!t.rutas[1] || !t.factibles[1] || !t.factibles[0]) return null;
    const reg = reglaRetorno(grafo, t.rutas[0], t.rutas[1]);
    return { comunes: reg.comunes, permite: reg.permite };
  }
  // p1, p2: índices de las aristas; rod, med: estado de falla rodeable y de falla de la muestra por arista.
  function exitoReactivo(rx, p1, p2, rod, med) {
    const sinMuestra = (ruta) => { for (let q = 0; q < ruta.length; q++) if (med[ruta[q]]) return false; return true; };
    let i = 0;
    for (; i < p1.length; i++) if (rod[p1[i]]) break;
    if (i === p1.length) return sinMuestra(p1);
    if (!rx || i < rx.comunes || !rx.permite[i]) return false;
    for (let q = 0; q < p2.length; q++) if (rod[p2[q]]) return false;
    return sinMuestra(p2);
  }

  /**
   * Monte Carlo sobre N escenarios comunes a todas las técnicas (variables aleatorias comunes).
   * Sólo se sortean las aristas que aparecen en alguna ruta evaluada: el estado de las demás no
   * influye en el resultado, por lo que la estimación es equivalente y mucho más rápida.
   * @param tecnicas [{ id, rutas:[ruta], factibles:[bool] }]
   */
  function monteCarlo(grafo, tecnicas, N, semilla) {
    const rng = crearRng(semilla);
    const indice = new Map();
    const probs = [], probsMed = [];
    tecnicas.forEach((t) => t.rutas.forEach((r) => r.pasos.forEach(({ arista: a }) => {
      if (!indice.has(a.id)) { indice.set(a.id, probs.length); probs.push(pRodMuestreo(a)); probsMed.push(pMedMuestreo(a)); }
    })));
    const prep = tecnicas.map((t) => ({
      id: t.id,
      rutas: t.rutas.map((r, k) => (t.factibles[k] ? Int32Array.from(r.pasos.map((p) => indice.get(p.arista.id))) : null)),
      exitos: 0, conmutaciones: 0, reactivos: 0, rx: prepararReactivo(grafo, t, indice), vec: t.guardar ? new Uint8Array(N) : null, vecR: t.guardar ? new Uint8Array(N) : null,
    }));
    const caida = new Uint8Array(probs.length), caidaMed = new Uint8Array(probs.length);
    const intacta = (idx, est) => { for (let q = 0; q < idx.length; q++) if (est[idx[q]]) return false; return true; };
    for (let k = 0; k < N; k++) {
      for (let q = 0; q < probs.length; q++) { caida[q] = rng() < probs[q] ? 1 : 0; caidaMed[q] = rng() < probsMed[q] ? 1 : 0; }
      prep.forEach((t) => {
        const [p1, p2] = t.rutas;
        if (!p1) return;
        // Política ideal: conoce las fallas rodeables y elige la ruta sin ellas; la falla de la muestra no se observa.
        if (intacta(p1, caida)) { if (intacta(p1, caidaMed)) { t.exitos++; if (t.vec) t.vec[k] = 1; } }
        else if (p2 && intacta(p2, caida) && intacta(p2, caidaMed)) { t.exitos++; t.conmutaciones++; if (t.vec) t.vec[k] = 1; }
        if (exitoReactivo(t.rx, p1, p2, caida, caidaMed)) { t.reactivos++; if (t.vecR) t.vecR[k] = 1; }
      });
    }
    const out = {};
    prep.forEach((t) => {
      out[t.id] = { exito: t.exitos / N, ic95: wilson(t.exitos, N), conmutaciones: t.conmutaciones / N, exitoReactivo: t.reactivos / N, ic95Reactivo: wilson(t.reactivos, N), vec: t.vec, vecR: t.vecR, N, semilla, aristasSorteadas: probs.length };
    });
    return out;
  }

  // ---------------------------------------------------------------------------
  // Modelo de pluma gaussiana (dispersión vertical y horizontal de contaminantes)
  // ---------------------------------------------------------------------------
  // C(x,y,z) = Q / (2π·u·σy·σz) · exp(−y²/2σy²) · Σ_k [exp(−(z−H+2kh)²/2σz²) + exp(−(z+H+2kh)²/2σz²)]
  // con reflexión en el suelo y en el tope de la capa de mezcla h (método de imágenes, k = −3…3).
  // Si la altura efectiva de la pluma H es ≥ h, la pluma queda sobre la inversión: no se mezcla
  // hacia el suelo (C = 0 bajo h) y sólo se refleja en el tope de la capa (desde arriba).
  // σy, σz: Briggs (1973), terreno abierto, clases de estabilidad de Pasquill A–F.
  // u(z) = u10·(z/10)^p con exponente p por clase (U.S. EPA, ISC3).
  const BRIGGS = {
    A: { ay: 0.22, az: 0.20, bz: 0, tipo: 'lin', p: 0.07 },
    B: { ay: 0.16, az: 0.12, bz: 0, tipo: 'lin', p: 0.07 },
    C: { ay: 0.11, az: 0.08, bz: 0.0002, tipo: 'raiz', p: 0.10 },
    D: { ay: 0.08, az: 0.06, bz: 0.0015, tipo: 'raiz', p: 0.15 },
    E: { ay: 0.06, az: 0.03, bz: 0.0003, tipo: 'inv', p: 0.35 },
    F: { ay: 0.04, az: 0.016, bz: 0.0003, tipo: 'inv', p: 0.55 },
  };

  function sigmas(clase, x) {
    const c = BRIGGS[clase];
    const sy = c.ay * x / Math.sqrt(1 + 0.0001 * x);
    const sz = c.tipo === 'lin' ? c.az * x : c.tipo === 'raiz' ? c.az * x / Math.sqrt(1 + c.bz * x) : c.az * x / (1 + c.bz * x);
    return { sy, sz };
  }

  const vientoEnAltura = (u10, z, clase) => Math.max(0.5, u10 * Math.pow(Math.max(z, 10) / 10, BRIGGS[clase].p));

  /**
   * Clase de estabilidad de Pasquill a partir de viento a 10 m, radiación de onda corta (W/m²)
   * y nubosidad (%). Las clases intermedias (A-B, B-C, C-D) se asignan a la más estable.
   */
  function clasePasquill(u10, radiacion, nubosidad) {
    const iv = u10 < 2 ? 0 : u10 < 3 ? 1 : u10 < 5 ? 2 : u10 < 6 ? 3 : 4;
    if (radiacion > 0) {
      const fila = radiacion > 600 ? ['A', 'B', 'B', 'C', 'C'] : radiacion > 300 ? ['B', 'B', 'C', 'D', 'D'] : ['B', 'C', 'C', 'D', 'D'];
      return fila[iv];
    }
    const fila = nubosidad >= 50 ? ['E', 'E', 'D', 'D', 'D'] : ['F', 'F', 'E', 'D', 'D'];
    return fila[iv];
  }

  // Coordenadas viento-relativas del receptor respecto de una fuente: x a favor del viento, y transversal.
  function coordViento(fuente, receptor, dirDesde) {
    const lat0 = fuente[1];
    const dx = (receptor[0] - fuente[0]) * Math.cos(rad(lat0)) * 111320;
    const dy = (receptor[1] - fuente[1]) * 110540;
    const hacia = rad((dirDesde + 180) % 360); // rumbo hacia donde sopla, desde el norte
    const ex = Math.sin(hacia), ey = Math.cos(hacia);
    return { x: dx * ex + dy * ey, y: -dx * ey + dy * ex };
  }

  /**
   * Concentración relativa (unidades de Q) en un receptor a altura z (m AGL).
   * @param fuentes [{ coord:[lon,lat], H: altura efectiva (m), Q: emisión relativa }]
   * @param met { dirDesde (°), u10 (m/s), clase (A–F), hMix (m) }
   */
  function concentracion(fuentes, receptor, z, met) {
    let c = 0;
    for (const f of fuentes) {
      const { x, y } = coordViento(f.coord, receptor, met.dirDesde);
      if (x <= 1) continue;
      const { sy, sz } = sigmas(met.clase, x);
      const u = vientoEnAltura(met.u10, f.H, met.clase);
      const h = met.hMix;
      const lateral = Math.exp(-(y * y) / (2 * sy * sy));
      if (lateral < 1e-12) continue;
      let vertical = 0;
      if (f.H < h) {
        if (z > h) continue; // sobre la inversión no llega la pluma emitida bajo ella
        for (let k = -3; k <= 3; k++) {
          vertical += Math.exp(-((z - f.H + 2 * k * h) ** 2) / (2 * sz * sz)) + Math.exp(-((z + f.H + 2 * k * h) ** 2) / (2 * sz * sz));
        }
      } else {
        if (z < h) continue; // la inversión impide que la pluma descienda
        vertical = Math.exp(-((z - f.H) ** 2) / (2 * sz * sz)) + Math.exp(-((z + f.H - 2 * h) ** 2) / (2 * sz * sz));
      }
      c += (f.Q / (2 * Math.PI * u * sy * sz)) * lateral * vertical;
    }
    return c;
  }

  // Perfil vertical C(z) en un punto, para una lista de alturas.
  function perfilVertical(fuentes, punto, alturas, met) {
    return alturas.map((z) => ({ z, c: concentracion(fuentes, punto, z, met) }));
  }

  // Transecto horizontal: C a la cota de vuelo a lo largo de una ruta, cada `paso` metros.
  function transecto(fuentes, coords, z, met, paso = 100) {
    const out = [];
    let acum = 0;
    for (let i = 0; i < coords.length - 1; i++) {
      const a = coords[i], b = coords[i + 1];
      const largo = haversineM(a, b);
      const n = Math.max(1, Math.ceil(largo / paso));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const p = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
        out.push({ d: acum + t * largo, c: concentracion(fuentes, p, z, met) });
      }
      acum += largo;
    }
    const fin = coords[coords.length - 1];
    out.push({ d: acum, c: concentracion(fuentes, fin, z, met) });
    return out;
  }

  // Fuentes de emisión a partir de los obstáculos tipo chimenea y la configuración de la pluma.
  function fuentesEmision(datos, cfg) {
    const pl = cfg.pluma;
    const inactivas = new Set((pl.fuentes_inactivas || []).map((x) => x.nombre));
    return (datos.obstaculos?.features || [])
      .filter((f) => f.properties.obstacle_type === 'chimney' && f.geometry.type === 'Point' && !inactivas.has(f.properties.name))
      .map((f) => ({
        nombre: f.properties.name,
        coord: f.geometry.coordinates,
        alturaChimenea: f.properties.height_m,
        H: f.properties.height_m + pl.elevacion_pluma_m,
        Q: pl.emision_relativa,
      }));
  }

  // Estadísticos simples de dispersión espacial.
  function coefVariacion(xs) {
    const v = xs.filter((x) => Number.isFinite(x));
    if (v.length < 2) return null;
    const m = v.reduce((a, b) => a + b, 0) / v.length;
    if (m <= 0) return null;
    const s = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1));
    return s / m;
  }

  /**
   * Valor de medición de una ruta (C5): cuánto recorre dentro de la pluma modelada a la cota de vuelo.
   *   cRef: concentración máxima de referencia en el área (misma meteorología), para normalizar.
   *   kmPluma:      km-equivalentes de pluma = ∫ C(s) ds / cRef / 1000.
   *   fraccionPluma: fracción del largo con C ≥ 10 % de cRef.
   */
  function valorMedicion(fuentes, coords, z, met, cRef) {
    const tr = transecto(fuentes, coords, z, met, 50);
    let integral = 0, enPluma = 0, total = 0;
    for (let i = 1; i < tr.length; i++) {
      const ds = tr[i].d - tr[i - 1].d;
      const c = (tr[i].c + tr[i - 1].c) / 2;
      integral += c * ds; total += ds;
      if (c >= 0.1 * cRef) enPluma += ds;
    }
    return { kmPluma: cRef > 0 ? integral / cRef / 1000 : 0, fraccionPluma: total > 0 ? enPluma / total : 0 };
  }

  // Concentración máxima a la cota z en una grilla sobre el área de estudio (referencia de normalización).
  function concentracionReferencia(fuentes, bbox, z, met, n = 60) {
    const [lon0, lat0, lon1, lat1] = bbox;
    let max = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      max = Math.max(max, concentracion(fuentes, [lon0 + ((j + 0.5) * (lon1 - lon0)) / n, lat0 + ((i + 0.5) * (lat1 - lat0)) / n], z, met));
    }
    return max;
  }

  // Tiempo y energía del perfil vertical en el destino: ascenso/descenso entre niveles y hover en cada uno.
  function costoPerfil(cfg, zMision) {
    const pv = cfg.perfil_vertical;
    const niveles = pv.niveles_m.filter((z) => z <= zMision + 1e-9);
    if (!pv.activo || !niveles.length) return { niveles: [], tS: cfg.uav.t_hover_s, orden: 'hover' };
    // Llega a z_misión, desciende SIN medir hasta el nivel más bajo y mide en ASCENSO (de abajo hacia
    // arriba), porque en descenso el UAV atraviesa su propia estela de rotor y sobreestima la
    // concentración en un gradiente (Hedworth et al., 2022). Termina en z_misión para el regreso.
    const ascendentes = [...niveles].sort((a, b) => a - b);
    const recorridoVertical = 2 * (zMision - ascendentes[0]);
    return { niveles: ascendentes, tS: ascendentes.length * pv.t_hover_nivel_s + recorridoVertical / pv.velocidad_vertical_ms, orden: 'ascenso' };
  }

  /**
   * Monte Carlo con eventos zonales (amenazas espacialmente correlacionadas, p. ej. incendios o bancos
   * de niebla): en cada escenario, además de las fallas independientes por arista, cae un evento circular
   * de radio r (sorteado de `radios`) con centro uniforme en el área de estudio; fallan todas las aristas
   * a distancia ≤ r del centro. Las rutas se planifican sin conocer el evento (comparación justa).
   */
  function poisson(rng, mu) {
    if (mu <= 0) return 0;
    const lim = Math.exp(-mu);
    let k = 0, p = 1;
    do { k++; p *= rng(); } while (p > lim);
    return k - 1;
  }

  function monteCarloZonal(grafo, tecnicas, N, semilla, radios, opciones = {}) {
    const mediaEventos = opciones.mediaEventos != null ? opciones.mediaEventos : ((grafo.cfg.simulacion && grafo.cfg.simulacion.eventos_zonales_media) ?? 1);
    const rng = crearRng(semilla);
    const coordsN = Object.values(grafo.nodos).map((n) => n.coord);
    const lon0 = Math.min(...coordsN.map((c) => c[0])), lon1 = Math.max(...coordsN.map((c) => c[0]));
    const lat0 = Math.min(...coordsN.map((c) => c[1])), lat1 = Math.max(...coordsN.map((c) => c[1]));
    const indice = new Map();
    const aristas = [];
    tecnicas.forEach((t) => t.rutas.forEach((r) => r.pasos.forEach(({ arista: a }) => {
      if (!indice.has(a.id)) { indice.set(a.id, aristas.length); aristas.push(a); }
    })));
    const probs = aristas.map(pRodMuestreo), probsMed = aristas.map(pMedMuestreo);
    const prep = tecnicas.map((t) => ({
      id: t.id,
      rutas: t.rutas.map((r, k) => (t.factibles[k] ? Int32Array.from(r.pasos.map((p) => indice.get(p.arista.id))) : null)),
      exitos: 0, conmutaciones: 0, reactivos: 0, rx: prepararReactivo(grafo, t, indice), vec: t.guardar ? new Uint8Array(N) : null, vecR: t.guardar ? new Uint8Array(N) : null,
    }));
    const caida = new Uint8Array(aristas.length), caidaMed = new Uint8Array(aristas.length);
    const intacta = (idx, est) => { for (let q = 0; q < idx.length; q++) if (est[idx[q]]) return false; return true; };
    for (let k = 0; k < N; k++) {
      // Eventos zonales: número Poisson por escenario, cada uno con centro uniforme y radio sorteado; son fallas rodeables.
      const nEv = poisson(rng, mediaEventos);
      const eventos = [];
      for (let e = 0; e < nEv; e++) eventos.push({ centro: [lon0 + rng() * (lon1 - lon0), lat0 + rng() * (lat1 - lat0)], radio: radios[Math.floor(rng() * radios.length)] });
      for (let q = 0; q < aristas.length; q++) {
        caida[q] = rng() < probs[q] || eventos.some((ev) => distPuntoLineaM(aristas[q].coords, ev.centro) <= ev.radio) ? 1 : 0;
        caidaMed[q] = rng() < probsMed[q] ? 1 : 0;
      }
      prep.forEach((t) => {
        const [p1, p2] = t.rutas;
        if (!p1) return;
        if (intacta(p1, caida)) { if (intacta(p1, caidaMed)) { t.exitos++; if (t.vec) t.vec[k] = 1; } }
        else if (p2 && intacta(p2, caida) && intacta(p2, caidaMed)) { t.exitos++; t.conmutaciones++; if (t.vec) t.vec[k] = 1; }
        if (exitoReactivo(t.rx, p1, p2, caida, caidaMed)) { t.reactivos++; if (t.vecR) t.vecR[k] = 1; }
      });
    }
    const out = {};
    prep.forEach((t) => { out[t.id] = { exito: t.exitos / N, ic95: wilson(t.exitos, N), conmutaciones: t.conmutaciones / N, exitoReactivo: t.reactivos / N, ic95Reactivo: wilson(t.reactivos, N), vec: t.vec, vecR: t.vecR, N, semilla, radios, mediaEventos }; });
    return out;
  }

  const Motor = {
    haversineM, rumbo, distPuntoSegmentoM, puntoEnAnillo,
    derivarParametros, construirGrafo, dijkstra, evaluarRuta, coordenadasRuta, tablaProbabilidades,
    costoDistancia, costoRiesgo, lambdaEn, wEn,
    rutasDistancia, formularMILP, resolverMILP, rutasDisimiles, resilienciaPar, resilienciaReactivaPar, disimilitudBuffer, celdasBuffer,
    BRIGGS, sigmas, clasePasquill, coordViento, concentracion, perfilVertical, transecto, fuentesEmision, coefVariacion, costoPerfil, valorMedicion, concentracionReferencia,
    crearRng, sortearFallas, evaluarEscenario, monteCarlo, monteCarloZonal, wilson, nodoDivergencia, pFallaMuestreo, pRodMuestreo, pMedMuestreo, reglaRetorno, poisson,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Motor;
  else root.Motor = Motor;
})(typeof window !== 'undefined' ? window : globalThis);
