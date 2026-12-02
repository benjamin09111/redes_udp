// =============================================================================
// mision.js · Ejecución de misiones, escenario de amenazas y panel de resultados
// -----------------------------------------------------------------------------
// Todo se calcula en vivo con sitio_web/motor.js sobre los GeoJSON cargados.
// No hay rutas ni métricas precalculadas: lo que se muestra es lo que el motor obtiene.
// Depende de globales definidos en app.js (mapa, capas Leaflet, datosCargados, etc.),
// que se usan sólo dentro de funciones, por lo que este archivo puede cargarse antes.
// =============================================================================
const Mision = (() => {
  'use strict';

  const estado = {
    cfg: null,
    grafo: null,
    resultado: null,
  };

  // ---------------------------------------------------------------------------
  // Factores del escenario (orden y etiquetas de la interfaz)
  // ---------------------------------------------------------------------------
  const FACTORES = [
    { id: 'incendio', etiqueta: 'Incendio (FIRMS + contingencia)', lambda: 'incendio', tipo: 'Dura en el foco, λ en la zona de humo' },
    { id: 'urbana', etiqueta: 'Manzanas densas (INE)', lambda: 'urbana', tipo: 'λ (riesgo en tierra, SORA)' },
    { id: 'sin_cobertura', etiqueta: 'Sombra de cobertura C2', lambda: 'sin_cobertura', tipo: 'λ (pérdida de enlace)' },
    { id: 'viento', etiqueta: 'Viento (Open-Meteo)', lambda: 'viento', tipo: 'Dura si ráfaga > v_max, λ con viento en contra' },
    { id: 'humedad', etiqueta: 'Humedad relativa alta', lambda: 'humedad', tipo: 'λ (sesgo del sensor óptico)' },
    { id: 'niebla', etiqueta: 'Niebla costera', lambda: null, tipo: 'Dura si visibilidad < umbral (VLOS)' },
    { id: 'lluvia', etiqueta: 'Lluvia (MET Norway)', lambda: 'lluvia', tipo: 'Dura sobre umbral (lavado), λ bajo él' },
    { id: 'obstaculos', etiqueta: 'Obstáculos sobre la cota de vuelo', lambda: null, tipo: 'Dura (colisión) o desvío' },
  ];

  // Los escenarios (presets de factores) se definen en config/parametros.json → "escenarios".

  // ---------------------------------------------------------------------------
  // Técnicas de ruteo. Cada una devuelve { rutas: [ruta, ...] } usando el motor.
  // ---------------------------------------------------------------------------
  const TECNICAS = [
    {
      id: 't1', corto: 'T1', nombre: 'Dijkstra por distancia (k=2)',
      descripcion: 'Línea base (peor caso): costo = length_m, sin metadata ni amenazas. P₂ penaliza ×p las aristas de P₁. Equivale a pgr_dijkstra en la BD.',
      color: '#dc2626', colorAlt: '#f97316', dash: '8 6', dashAlt: '3 6', peso: 3.5,
      calcular: (g, o, d) => { const r = Motor.rutasDistancia(g, o, d); return { rutas: r.rutas, info: r }; },
    },
    {
      id: 't2', corto: 'T2', nombre: 'MILP exacto (HiGHS)',
      descripcion: 'Camino de costo W mínimo con autonomía L ≤ L_max, poda de bloqueadas y MTZ. Resuelto con HiGHS (WebAssembly).',
      color: '#1d4ed8', dash: '2 6', peso: 5,
      calcular: (g, o, d) => {
        if (!estado.highs) return { rutas: [], info: { estado: estado.errorSolver ? 'Solver no disponible' : 'Cargando solver' } };
        const r = Motor.resolverMILP(estado.highs, g, o, d);
        return { rutas: r.ruta ? [r.ruta] : [], info: r };
      },
    },
    {
      id: 't3', corto: 'T3', nombre: 'Dijkstra multicriterio',
      descripcion: 'Costo con riesgo W(e) = L + β·λ·L_km − R(e), aristas bloqueadas excluidas.',
      color: '#059669', dash: null, peso: 4.5,
      calcular: (g, o, d) => ({ rutas: [Motor.dijkstra(g, o, d, Motor.costoRiesgo)].filter(Boolean) }),
    },
    {
      id: 't4', corto: 'T4', nombre: 'Rutas disímiles (Akgün)',
      descripcion: 'M iteraciones de penalización sobre W(e) (Akgün et al., 2000); P₁ = menor W; P₂ = candidata admisible que maximiza R(P₁, P₂). Se informa la disimilitud de buffers de 200 m.',
      color: '#7c3aed', colorAlt: '#a855f7', dash: null, dashAlt: '10 6', peso: 4,
      calcular: (g, o, d) => {
        const r = Motor.rutasDisimiles(g, o, d);
        return { rutas: r.rutas, info: r };
      },
    },
  ];

  // ---------------------------------------------------------------------------
  // Utilidades de formato
  // ---------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const setTxt = (id, t) => { const el = $(id); if (el) el.textContent = t; };
  const setHtml = (id, h) => { const el = $(id); if (el) el.innerHTML = h; };
  const num = (x, dec = 2) => Number(x).toFixed(dec).replace('.', ',');
  const fmtKm = (m) => `${num(m / 1000)} km`;
  const fmtPct = (p, dec = 1) => `${num(p * 100, dec)} %`;
  const fmtTiempo = (s) => {
    const t = Math.round(s);
    return `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, '0')} s`;
  };
  const escHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // ---------------------------------------------------------------------------
  // Configuración y grafo
  // ---------------------------------------------------------------------------
  // HiGHS se carga una sola vez (sitio_web/vendor/highs.js + highs.wasm, sin red).
  function cargarSolver() {
    if (estado.promesaSolver) return estado.promesaSolver;
    estado.promesaSolver = (typeof Module === 'function'
      ? Module({ locateFile: (f) => `vendor/${f}` })
      : Promise.reject(new Error('vendor/highs.js no está cargado')))
      .then((h) => { estado.highs = h; return h; })
      .catch((e) => { estado.errorSolver = e; console.error('No se pudo cargar HiGHS:', e); return null; });
    return estado.promesaSolver;
  }

  function configurar(parametros) {
    if (!parametros || !parametros.uav) {
      throw new Error('config/parametros.json no está disponible o no tiene la sección "uav".');
    }
    estado.cfgBase = JSON.parse(JSON.stringify(parametros));
    estado.cfg = JSON.parse(JSON.stringify(parametros));
  }

  // Preferencias del usuario (L_max, β) sobre los valores por defecto de config/parametros.json.
  function aplicarPreferencias() {
    const cfg = JSON.parse(JSON.stringify(estado.cfgBase));
    const lmax = parseFloat($('input-lmax')?.value), beta = parseFloat($('input-beta')?.value);
    if (Number.isFinite(lmax) && lmax > 0) cfg.uav.alcance_max_ida_km = lmax;
    if (Number.isFinite(beta) && beta >= 0) cfg.algoritmo.beta = beta;
    estado.cfg = cfg;
  }

  function restablecerPreferencias() {
    const b = estado.cfgBase;
    if ($('input-lmax')) $('input-lmax').value = b.uav.alcance_max_ida_km;
    if ($('input-beta')) $('input-beta').value = b.algoritmo.beta;
    const sel = $('select-escenario');
    if (sel) sel.value = 'contingencia';
    if ($('select-met')) $('select-met').value = 'tipica';
  }

  function escenarioDesdeUI() {
    const sel = $('select-escenario');
    const clave = sel ? sel.value : 'contingencia';
    const base = estado.cfg.escenarios[clave] || estado.cfg.escenarios.contingencia;
    const activos = { ...base.activos };
    FACTORES.forEach((f) => {
      const chk = $(`check-factor-${f.id}`);
      if (chk) activos[f.id] = chk.checked;
    });
    const hmix = parseFloat($('input-hmix')?.value);
    // La recompensa a sotavento usa el mismo viento que el modelo de pluma (panel de meteorología).
    const dir = parseFloat($('input-met-dir')?.value), u = parseFloat($('input-met-u')?.value);
    return {
      clave, activos, contingencia: base.contingencia && activos.incendio,
      hMixM: Number.isFinite(hmix) && hmix > 0 ? hmix : undefined,
      viento: Number.isFinite(dir) ? { dirDesde: dir, u10: Number.isFinite(u) ? u : 3 } : undefined,
    };
  }

  function reconstruirGrafo() {
    if (estado.cfgBase) aplicarPreferencias();
    const t0 = performance.now();
    estado.grafo = Motor.construirGrafo(datosCargados, estado.cfg, escenarioDesdeUI());
    estado.msConstruccion = performance.now() - t0;
    sincronizarGrafoLegado(estado.grafo);
    dibujarEscenario();
    dibujarPFalla();
    dibujarPluma();
    actualizarResumenEscenario();
    actualizarHud();
  }

  // Estructuras que usan los módulos de visualización de app.js.
  function sincronizarGrafoLegado(g) {
    grafoNodos = g.nodos;
    grafoNodosPorCode = g.nodosPorCode;
  }

  // Las 8 estaciones SINCA ordenadas por la ruta más corta desde el origen por defecto.
  function destinosEvaluacion() {
    const g = estado.grafo;
    const o = g.nodosPorCode[estado.cfg.algoritmo.origen_default];
    return Object.values(g.nodos)
      .filter((n) => n.category === 'sinca')
      .map((n) => {
        const ev = Motor.evaluarRuta(g, Motor.dijkstra(g, o.id, n.id, Motor.costoDistancia));
        return { code: n.code, name: n.name, L: ev ? ev.L : Infinity, factible: ev ? ev.factible : false };
      })
      .sort((a, b) => a.L - b.L);
  }

  // ---------------------------------------------------------------------------
  // Controles del panel lateral
  // ---------------------------------------------------------------------------
  function inicializarControles() {
    const cfg = estado.cfg;

    // Técnicas
    const lista = $('lista-tecnicas');
    if (lista) {
      lista.innerHTML = TECNICAS.map((t) => `
        <label class="check-item" title="${escHtml(t.descripcion)}">
          <input type="checkbox" id="check-tecnica-${t.id}" checked>
          <span><span style="display:inline-block;width:18px;height:0;border-top:3px ${t.dash ? 'dashed' : 'solid'} ${t.color};vertical-align:middle;margin-right:6px;"></span>${t.corto} · ${escHtml(t.nombre)}</span>
        </label>`).join('');
      TECNICAS.forEach((t) => $(`check-tecnica-${t.id}`).addEventListener('change', () => { if (estado.resultado) dibujarResultado(); }));
    }

    // Factores del escenario
    const listaF = $('lista-factores');
    if (listaF) {
      listaF.innerHTML = FACTORES.map((f) => {
        const lam = f.lambda ? ` · λ=${num(cfg.lambdas[f.lambda], f.lambda === 'incendio' ? 1 : 3)}` : '';
        return `
        <label class="check-item" title="${escHtml(f.tipo)}">
          <input type="checkbox" id="check-factor-${f.id}">
          <span>${escHtml(f.etiqueta)}${lam}</span>
        </label>`;
      }).join('');
    }

    const sel = $('select-escenario');
    const aplicarPreset = () => {
      const esc = cfg.escenarios[sel.value];
      FACTORES.forEach((f) => { const c = $(`check-factor-${f.id}`); if (c) c.checked = !!esc.activos[f.id]; });
      setTxt('escenario-descripcion', esc.descripcion);
    };
    if (sel) {
      aplicarPreset();
      sel.addEventListener('change', () => { aplicarPreset(); alCambiarEscenario(); });
    }
    FACTORES.forEach((f) => { const c = $(`check-factor-${f.id}`); if (c) c.addEventListener('change', alCambiarEscenario); });

    const chkBloq = $('check-ver-bloqueos');
    if (chkBloq) chkBloq.addEventListener('change', () => {
      if (chkBloq.checked) mapa.addLayer(layerEscenarioSimulado); else mapa.removeLayer(layerEscenarioSimulado);
    });

    restablecerPreferencias();
    const b = estado.cfgBase;
    setHtml('texto-defaults', `Por defecto: L<sub>max</sub> = ${num(b.uav.alcance_max_ida_km, 1)} km (55 min − 20 % de reserva), β = ${b.algoritmo.beta.toLocaleString('es-CL')} m, escenario de contingencia, todos sus factores activos, meteorología típica. Origen: ${escHtml(b.algoritmo.origen_default)}.`);
    $('input-lmax')?.addEventListener('change', alCambiarEscenario);
    $('input-beta')?.addEventListener('change', alCambiarEscenario);
    $('btn-reset-preferencias')?.addEventListener('click', () => {
      restablecerPreferencias();
      $('select-escenario').dispatchEvent(new Event('change'));
      aplicarMeteorologia();
    });
    $('check-ver-pfalla')?.addEventListener('change', dibujarPFalla);
    $('check-ver-pluma')?.addEventListener('change', dibujarPluma);
    const redibujarMet = () => { dibujarPluma(); if (estado.resultado) dibujarResultado(); };
    $('input-hmix')?.addEventListener('change', alCambiarEscenario);
    $('select-clase-pasquill')?.addEventListener('change', redibujarMet);
    $('input-met-dir')?.addEventListener('change', alCambiarEscenario);
    $('input-met-u')?.addEventListener('change', alCambiarEscenario);
    $('select-met')?.addEventListener('change', () => { aplicarMeteorologia(); alCambiarEscenario(); });
    aplicarMeteorologia();
    $('btn-sortear-fallas')?.addEventListener('click', sortearUnEscenario);
    $('btn-monte-carlo')?.addEventListener('click', correrMonteCarlo);

    // Ahora que los checkboxes existen, reconstruir con el escenario de la interfaz.
    reconstruirGrafo();
  }

  function alCambiarEscenario() {
    reconstruirGrafo();
    if (estado.resultado) ejecutar();
  }

  // ---------------------------------------------------------------------------
  // Muestreo atmosférico: meteorología, perfil vertical (eje Z), transecto (eje X)
  // ---------------------------------------------------------------------------
  // Viento observado: promedio vectorial de las celdas Open-Meteo de la última descarga.
  function vientoObservado() {
    const feats = (datosCargados.viento?.features || []).map((f) => f.properties);
    let sx = 0, sy = 0, su = 0, n = 0;
    feats.forEach((p) => {
      const d = Number(p.wind_direction_10m), u = Number(p.wind_speed_10m ?? p.value);
      if (!Number.isFinite(d) || !Number.isFinite(u)) return;
      sx += u * Math.sin((d * Math.PI) / 180); sy += u * Math.cos((d * Math.PI) / 180); su += u; n++;
    });
    if (!n) return null;
    return { dirDesde: ((Math.atan2(sx, sy) * 180) / Math.PI + 360) % 360, u10: su / n, fecha: (feats[0].observed_at || '').slice(0, 16).replace('T', ' ') };
  }

  const vientoTipico = () => datosCargados.atmosfera_resumen?.capa_limite?.viento_tipico || null;

  // Rellena los controles según la meteorología elegida (observada / típica); "personalizada" no los toca.
  function aplicarMeteorologia() {
    const modo = $('select-met')?.value || 'tipica';
    const dir = $('input-met-dir'), u = $('input-met-u'), clase = $('select-clase-pasquill'), hmix = $('input-hmix');
    const editable = modo === 'personalizada';
    [dir, u].forEach((el) => { if (el) el.disabled = !editable; });
    if (modo === 'observada') {
      const v = vientoObservado();
      if (v) { dir.value = Math.round(v.dirDesde); u.value = v.u10.toFixed(1); }
      clase.value = estado.cfg.pluma.clase_estabilidad_defecto;
      hmix.value = estado.cfg.uav.h_mix_por_defecto_m;
    } else if (modo === 'tipica') {
      const t = vientoTipico();
      if (t) { dir.value = t.dir_desde; u.value = t.u10_mediana; clase.value = t.clase_modal; hmix.value = Math.round(t.hmix_mediana); }
    }
  }

  function meteorologia() {
    const g = estado.grafo;
    const modo = $('select-met')?.value || 'tipica';
    const dir = parseFloat($('input-met-dir')?.value), u = parseFloat($('input-met-u')?.value);
    const t = vientoTipico(), o = vientoObservado();
    return {
      dirDesde: Number.isFinite(dir) ? dir : 225,
      u10: Number.isFinite(u) && u > 0 ? u : 3,
      clase: $('select-clase-pasquill')?.value || estado.cfg.pluma.clase_estabilidad_defecto,
      hMix: g.derivados.hMixM,
      fuente: modo === 'tipica' && t ? `régimen típico ERA5 2024–2025 (sector más frecuente, ${num(t.frecuencia_pct, 1)} % de las horas)`
        : modo === 'observada' && o ? `Open-Meteo, ${o.fecha} UTC` : 'personalizada',
    };
  }

  function fuentesPluma() {
    if (!estado.fuentes) estado.fuentes = Motor.fuentesEmision(datosCargados, estado.cfg);
    return estado.fuentes;
  }

  // Gráfico de líneas en SVG (sin dependencias). serie: [{x, y}]
  function graficoSVG({ serie, xLabel, yLabel, xMax, yMax, lineasH = [], puntos = [], ancho = 210, alto = 170 }) {
    const m = { l: 30, r: 6, t: 8, b: 26 };
    const W = ancho - m.l - m.r, H = alto - m.t - m.b;
    const X = (x) => m.l + (xMax > 0 ? (x / xMax) * W : 0);
    const Y = (y) => m.t + H - (yMax > 0 ? (y / yMax) * H : 0);
    const path = serie.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
    const ticks = (max, n) => Array.from({ length: n + 1 }, (_, i) => (max * i) / n);
    const fmtT = (v) => (v >= 10 ? Math.round(v) : v.toFixed(1)).toString().replace('.', ',');
    return `<svg viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${escHtml(yLabel)} vs ${escHtml(xLabel)}">
      ${ticks(yMax, 4).map((v) => `<line x1="${m.l}" x2="${m.l + W}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e2e8f0"/><text x="${m.l - 3}" y="${Y(v) + 3}" text-anchor="end">${fmtT(v)}</text>`).join('')}
      ${ticks(xMax, 4).map((v) => `<text x="${X(v)}" y="${m.t + H + 11}" text-anchor="middle">${fmtT(v)}</text>`).join('')}
      ${lineasH.filter((l) => l.y <= yMax).map((l) => `<line x1="${m.l}" x2="${m.l + W}" y1="${Y(l.y)}" y2="${Y(l.y)}" stroke="${l.color}" stroke-dasharray="4 3"/><text x="${m.l + W - 2}" y="${Y(l.y) - 2}" text-anchor="end" style="fill:${l.color}">${escHtml(l.texto)}</text>`).join('')}
      <path d="${path}" fill="none" stroke="#7c3aed" stroke-width="2"/>
      ${puntos.filter((p) => p.y <= yMax).map((p) => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3" fill="${p.color || '#0369a1'}" stroke="#fff"/>`).join('')}
      <text x="${m.l + W / 2}" y="${alto - 3}" text-anchor="middle">${escHtml(xLabel)}</text>
      <text x="9" y="${m.t + H / 2}" text-anchor="middle" transform="rotate(-90 9 ${m.t + H / 2})">${escHtml(yLabel)}</text>
    </svg>`;
  }

  function dibujarAtmosfera(ref) {
    const bloque = $('bloque-atmosfera');
    if (!bloque) return;
    if (!ref) { bloque.style.display = 'none'; return; }
    bloque.style.display = 'block';
    const g = estado.grafo;
    const cfg = estado.cfg;
    const met = meteorologia();
    const fuentes = fuentesPluma();
    const nD = estado.resultado.destino;
    const ev = ref.principal.ev;
    const zRef = cfg.pluma.altura_toma_sinca_m;
    const zMision = g.derivados.zMisionM;
    setTxt('badge-atmosfera', `viento ${num(met.u10, 1)} m/s desde ${Math.round(met.dirDesde)}° · clase ${met.clase}`);

    // ---- Eje Z: perfil vertical en el destino ----
    const zTope = Math.max(150, Math.min(400, met.hMix + 30));
    const alturas = [];
    for (let z = 1; z <= zTope; z += 2) alturas.push(z);
    const perfil = Motor.perfilVertical(fuentes, nD.coord, alturas, met);
    const cmax = Math.max(...perfil.map((p) => p.c));
    const niveles = ev.nivelesPerfil.length ? ev.nivelesPerfil : [zMision];
    const cNivel = (z) => Motor.concentracion(fuentes, nD.coord, z, met);
    const cSuelo = cNivel(zRef);
    const umbral = cmax * 1e-3;
    if (cmax <= 1e-12) {
      setHtml('grafico-perfil', graficoSVG({ serie: [{ x: 0, y: 0 }, { x: 0, y: zTope }], xLabel: 'C relativa', yLabel: 'altura (m)', xMax: 1, yMax: zTope, lineasH: [{ y: zMision, texto: 'z misión', color: '#0369a1' }, { y: met.hMix, texto: 'h_mix', color: '#ea580c' }] }));
    } else {
      setHtml('grafico-perfil', graficoSVG({
        serie: perfil.map((p) => ({ x: p.c / cmax, y: p.z })),
        xLabel: 'C / C máx', yLabel: 'altura (m)', xMax: 1, yMax: zTope,
        lineasH: [{ y: zMision, texto: `z misión ${Math.round(zMision)} m`, color: '#0369a1' }, { y: met.hMix, texto: `h_mix ${Math.round(met.hMix)} m`, color: '#ea580c' }],
        puntos: [{ x: cSuelo / cmax, y: zRef, color: '#15803d' }, ...niveles.map((z) => ({ x: cNivel(z) / cmax, y: z }))],
      }));
    }

    // Anclaje con la medición SINCA de superficie (si el destino es una estación con SO2).
    const estSinca = (datosCargados.aire?.features || []).find((f) => f.properties.node_code === nD.code);
    const so2 = estSinca ? (estSinca.properties.measurements || []).find((m) => m.pollutant === 'SO2') : null;
    let textoZ;
    if (cmax <= 1e-12) {
      textoZ = `Con viento desde ${Math.round(met.dirDesde)}°, ${escHtml(nD.name)} no queda a sotavento de ninguna chimenea activa: el modelo no predice aporte industrial directo en la columna (sólo fondo).`;
    } else if (cSuelo <= umbral) {
      textoZ = `<strong>La pluma pasa sólo en altura:</strong> a ${zRef} m (toma SINCA) el modelo da ≈ 0, pero a ${niveles.map((z) => `${z} m`).join(', ')} alcanza ${niveles.map((z) => fmtPct(cNivel(z) / cmax, 0)).join(', ')} del máximo. Una estación de suelo no registraría este episodio.`;
    } else {
      const razones = niveles.map((z) => `${z} m: ×${num(cNivel(z) / cSuelo, 2)}`).join(' · ') + ' (medido en ascenso)';
      const ancla = so2 ? ` Con SO₂ = ${num(so2.value, 1)} µg/m³N medido en superficie (${(so2.observed_at || '').slice(0, 16).replace('T', ' ')}), la estimación modelada es ${niveles.map((z) => `${num((so2.value * cNivel(z)) / cSuelo, 1)} µg/m³N a ${z} m`).join(', ')}.` : '';
      textoZ = `Razón C(z)/C(${zRef} m) en los niveles de muestreo: ${razones}.${ancla}`;
    }

    // ---- Eje X: transecto a la cota de vuelo ----
    const tr = Motor.transecto(fuentes, ev.coords, zMision, met, 100);
    const tmax = Math.max(...tr.map((p) => p.c));
    let textoX;
    if (tmax <= 1e-12) {
      setHtml('grafico-transecto', graficoSVG({ serie: tr.map((p) => ({ x: p.d / 1000, y: 0 })), xLabel: 'distancia (km)', yLabel: 'C relativa', xMax: ev.Lkm, yMax: 1 }));
      textoX = 'La ruta no cruza la pluma modelada a la cota de vuelo con esta meteorología.';
    } else {
      setHtml('grafico-transecto', graficoSVG({ serie: tr.map((p) => ({ x: p.d / 1000, y: p.c / tmax })), xLabel: 'distancia (km)', yLabel: 'C / C máx', xMax: ev.Lkm, yMax: 1 }));
      const enPluma = tr.filter((p) => p.c >= 0.1 * tmax).length / tr.length;
      textoX = `A lo largo de la ruta (z = ${Math.round(zMision)} m) la concentración modelada tiene CV = ${num(Motor.coefVariacion(tr.map((p) => p.c)), 2)}; el ${fmtPct(enPluma, 0)} del recorrido está sobre el 10 % del máximo. El muestreo en tránsito aporta información que un punto fijo no captura.`;
    }
    setHtml('texto-atmosfera', `${textoZ}<br>${textoX}<br><em>Modelo gaussiano (Briggs, Pasquill ${met.clase}) con ${fuentes.length} chimeneas activas, emisión relativa igual y reflexión en suelo y capa de mezcla. Viento: ${escHtml(met.fuente)}. Valores relativos: indican forma y ubicación de la pluma, no niveles absolutos.</em>`);

    // ---- Evidencia histórica (SINCA 2024–2025 + ERA5) ----
    const ev2 = datosCargados.atmosfera_resumen;
    if (ev2) {
      const h = ev2.horizontal;
      const v = ev2.vertical[estSinca ? estSinca.properties.station_name : ''] || null;
      setHtml('evidencia-historica', `<strong>Evidencia histórica (${escHtml(ev2.periodo.slice(0, 10))} a ${escHtml(ev2.periodo.slice(-16, -6))}):</strong>
        <table class="tabla-evidencia"><thead><tr><th></th><th>CV espacial</th><th>máx/mín</th><th>r entre pares</th><th>long. corr.</th></tr></thead><tbody>
        ${Object.entries(h).map(([c, x]) => `<tr><td>${c}</td><td>${num(x.cv_espacial_mediana, 2)}</td><td>${num(x.razon_max_min_mediana, 1)}</td><td>${num(x.pearson_mediana, 2)}</td><td>${num(x.longitud_correlacion_km, 1)} km</td></tr>`).join('')}
        </tbody></table>
        Capa de mezcla (ERA5): mediana ${Math.round(ev2.capa_limite.hmix_m.mediana)} m; bajo la chimenea más alta el ${num(ev2.capa_limite.pct_hmix_bajo_chimenea_mas_alta, 0)} % de las horas.
        ${v ? `En ${escHtml(estSinca.properties.station_name)}, la concentración modelada a 120 m supera el doble de la de superficie el ${num(v.pct_horas_altura_mayor_2x_suelo, 1)} % de las horas, y la pluma está sólo en altura el ${num(v.pct_horas_pluma_solo_en_altura, 1)} %.` : ''}`);
    }
  }

  // Capa de pluma modelada a la cota de vuelo (grilla en canvas).
  function dibujarPluma() {
    if (!estado.capaPluma) estado.capaPluma = L.layerGroup();
    const capa = estado.capaPluma;
    capa.clearLayers();
    const chk = $('check-ver-pluma');
    if (!chk || !chk.checked || !estado.grafo) { mapa.removeLayer(capa); return; }
    const met = meteorologia();
    const fuentes = fuentesPluma();
    const z = estado.grafo.derivados.zMisionM;
    const [lat0, lon0, lat1, lon1] = [-32.84, -71.58, -32.68, -71.36];
    const n = 80;
    const celdas = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const lat = lat0 + ((i + 0.5) * (lat1 - lat0)) / n, lon = lon0 + ((j + 0.5) * (lon1 - lon0)) / n;
      celdas.push({ i, j, c: Motor.concentracion(fuentes, [lon, lat], z, met) });
    }
    const cmax = Math.max(...celdas.map((c) => c.c));
    if (cmax <= 0) { capa.addTo(mapa); return; }
    const render = estado.rendererPluma || (estado.rendererPluma = L.canvas({ padding: 0.2 }));
    celdas.filter((c) => c.c > cmax * 0.01).forEach((c) => {
      const t = Math.log10(c.c / cmax) / 2 + 1; // 0 en 1 % del máximo, 1 en el máximo
      const color = t > 0.75 ? '#7f1d1d' : t > 0.5 ? '#dc2626' : t > 0.25 ? '#f97316' : '#facc15';
      const b = [[lat0 + (c.i * (lat1 - lat0)) / n, lon0 + (c.j * (lon1 - lon0)) / n], [lat0 + ((c.i + 1) * (lat1 - lat0)) / n, lon0 + ((c.j + 1) * (lon1 - lon0)) / n]];
      L.rectangle(b, { renderer: render, stroke: false, fillColor: color, fillOpacity: 0.15 + 0.35 * t, interactive: false }).addTo(capa);
    });
    capa.addTo(mapa);
  }

  // ---------------------------------------------------------------------------
  // Probabilidad de falla por arista (capa coloreada)
  // ---------------------------------------------------------------------------
  const ESCALA_PFALLA = [
    [0.001, '#22c55e', '< 0,1 %'],
    [0.01, '#eab308', '0,1 – 1 %'],
    [0.05, '#f97316', '1 – 5 %'],
    [0.2, '#dc2626', '5 – 20 %'],
    [1.01, '#7f1d1d', '≥ 20 %'],
  ];
  const colorPFalla = (p) => ESCALA_PFALLA.find(([lim]) => p < lim)[1];

  function dibujarPFalla() {
    if (!estado.capaPfalla) estado.capaPfalla = L.layerGroup();
    const capa = estado.capaPfalla;
    capa.clearLayers();
    const chk = $('check-ver-pfalla');
    if (!chk || !chk.checked) { mapa.removeLayer(capa); return; }
    const g = estado.grafo;
    g.aristas.forEach((a) => {
      const p = Motor.pFallaMuestreo(a);
      L.polyline(a.coords.map((c) => [c[1], c[0]]), { color: a.bloqueada ? '#111827' : colorPFalla(p), weight: 3, opacity: 0.85, dashArray: a.bloqueada ? '3 4' : null })
        .bindTooltip(`Arista ${a.id} · ${fmtKm(a.L)}<br>λ = ${num(Math.max(a.lambdaUV, a.lambdaVU), 4)} /km<br>P<sub>falla</sub> = ${a.bloqueada ? '1 (bloqueada)' : fmtPct(p, 3)}${Object.keys(a.exposicion).length ? `<br>Factores: ${Object.entries(a.exposicion).map(([k, f]) => `${k} (${Math.round(f * 100)} %)`).join(', ')}` : ''}`)
        .addTo(capa);
    });
    capa.addTo(mapa);
  }

  // ---------------------------------------------------------------------------
  // Simulación de fallas: un escenario y Monte Carlo
  // ---------------------------------------------------------------------------
  function tecnicasParaSimular() {
    if (!estado.resultado) return [];
    return estado.resultado.resultados
      .filter((r) => tecnicaVisible(r.tecnica) && r.evals.length)
      .map((r) => ({ id: r.tecnica.id, tecnica: r.tecnica, rutas: r.evals.map((e) => e.ruta), factibles: r.evals.map((e) => e.ev.factible) }));
  }

  function leerSemilla() {
    const v = parseInt($('input-mc-semilla')?.value, 10);
    return Number.isFinite(v) ? v : 2026;
  }

  function sortearUnEscenario() {
    const tecs = tecnicasParaSimular();
    if (!tecs.length) return;
    const g = estado.grafo;
    estado.contadorSorteo = (estado.contadorSorteo || 0) + 1;
    const semilla = leerSemilla() * 7919 + estado.contadorSorteo;
    const caidas = Motor.sortearFallas(g, Motor.crearRng(semilla));

    if (!estado.capaFallas) estado.capaFallas = L.layerGroup().addTo(mapa);
    const capa = estado.capaFallas;
    capa.clearLayers();
    caidas.forEach((id) => {
      const a = g.aristasPorId[id];
      L.polyline(a.coords.map((c) => [c[1], c[0]]), { color: '#dc2626', weight: 7, opacity: 0.75 })
        .bindTooltip(`Arista ${id} caída${a.bloqueada ? ' (bloqueada)' : ` · P<sub>falla</sub> = ${fmtPct(Motor.pFallaMuestreo(a), 3)}`}`)
        .addTo(capa);
    });

    const filas = tecs.map((t) => {
      const r = Motor.evaluarEscenario(t.rutas, caidas, t.factibles);
      if (r.divergencia != null) {
        const n = g.nodos[r.divergencia];
        L.marker([n.coord[1], n.coord[0]], {
          icon: L.divIcon({ className: '', html: '<div style="background:#7c3aed;color:#fff;font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.3)">Conmutación a P₂</div>', iconAnchor: [0, 24] }),
        }).bindTooltip(`T4 cambia a la ruta de contingencia en ${escHtml(n.name)}`).addTo(capa);
      }
      return `<strong>${t.tecnica.corto}</strong>: <span class="${r.exito ? 'text-good' : 'text-bad'}">${r.exito ? 'completa' : 'falla'}</span> (${escHtml(r.motivo)})`;
    });
    setHtml('resultado-fallas', `Escenario #${estado.contadorSorteo} (semilla ${semilla}): <strong>${caidas.size}</strong> de ${g.aristas.length} aristas caídas.<br>${filas.join('<br>')}`);
  }

  function correrMonteCarlo() {
    const tecs = tecnicasParaSimular();
    if (!tecs.length) return;
    const N = Math.max(100, Math.min(200000, parseInt($('input-mc-n')?.value, 10) || 10000));
    const semilla = leerSemilla();
    const t0 = performance.now();
    const res = Motor.monteCarlo(estado.grafo, tecs, N, semilla);
    const ms = performance.now() - t0;
    estado.mc = { res, N, semilla, ms };
    if (estado.capaFallas) estado.capaFallas.clearLayers();
    dibujarResultado();
    const resultados = estado.resultado.resultados;
    const lineas = tecs.map((t) => {
      const m = res[t.id];
      const r = resultados.find((x) => x.tecnica.id === t.id);
      const ra = resilienciaTecnica(r);
      const bloqueo = r.principal && r.principal.ev.atraviesaBloqueo;
      return `<strong>${t.tecnica.corto}</strong>: éxito ${fmtPct(m.exito)} [IC 95 %: ${fmtPct(m.ic95[0])} – ${fmtPct(m.ic95[1])}] · R analítica ${num(ra, 4)}${bloqueo ? ' (cruza un bloqueo: falla siempre)' : ''}${m.conmutaciones ? ` · conmutó a P₂ en ${fmtPct(m.conmutaciones)}` : ''}`;
    });
    setHtml('resultado-fallas', `Monte Carlo: N = ${N.toLocaleString('es-CL')} escenarios, semilla ${semilla}, ${num(ms, 0)} ms. Mismos escenarios para todas las técnicas.<br>${lineas.join('<br>')}`);
  }

  function actualizarResumenEscenario() {
    const g = estado.grafo;
    const esc = escenarioDesdeUI();
    const bloqueadas = g.aristas.filter((a) => a.bloqueada).length;
    const evasiones = g.aristas.filter((a) => a.desvioM > 0).length;
    const nActivos = Object.values(esc.activos).filter(Boolean).length;
    setTxt('badge-w-count', `${nActivos} activos`);
    setHtml('resumen-escenario', `
      Aristas bloqueadas: <strong>${bloqueadas}</strong> de ${g.aristas.length} ·
      con desvío por obstáculo: <strong>${evasiones}</strong><br>
      Cota de vuelo z = min(${g.cfg.uav.techo_legal_agl_m} m, ${g.cfg.uav.fraccion_hmix}·h<sub>mix</sub>) = <strong>${Math.round(g.derivados.zMisionM)} m AGL</strong>
      (h<sub>mix</sub> = ${Math.round(g.derivados.hMixM)} m, ${escHtml(g.derivados.hMixFuente)})<br>
      Grafo construido en ${num(estado.msConstruccion, 0)} ms
      <div class="leyenda-pfalla"><span>P<sub>falla</sub>:</span>${ESCALA_PFALLA.map(([, c, t]) => `<span style="display:inline-flex;align-items:center;gap:3px"><span style="width:10px;height:10px;border-radius:2px;background:${c}"></span>${t}</span>`).join('')}</div>`);
  }

  // Zonas de exclusión y aristas bloqueadas del escenario.
  function dibujarEscenario() {
    layerEscenarioSimulado.clearLayers();
    const g = estado.grafo;
    const cfg = g.cfg;
    const esc = escenarioDesdeUI();

    if (esc.contingencia) {
      const c = cfg.contingencia;
      L.circle([c.lat, c.lon], { radius: c.radio_penalizacion_m, color: '#ea580c', weight: 1.5, dashArray: '4 4', fillColor: '#fb923c', fillOpacity: 0.12, interactive: false })
        .addTo(layerEscenarioSimulado);
      L.circle([c.lat, c.lon], { radius: c.radio_m, color: '#b91c1c', weight: 2, fillColor: '#dc2626', fillOpacity: 0.35 })
        .bindTooltip(`<b>${escHtml(c.nombre)}</b><br>Exclusión: ${c.radio_m} m (restricción dura)<br>Zona de humo: ${c.radio_penalizacion_m} m (λ = ${cfg.lambdas.incendio} /km)`)
        .addTo(layerEscenarioSimulado);
    }

    if (esc.activos.obstaculos) {
      (datosCargados.obstaculos?.features || [])
        .filter((f) => f.geometry.type === 'Point' && (f.properties.height_m || 0) + cfg.uav.margen_vertical_obstaculo_m > g.derivados.zMisionM)
        .forEach((f) => {
          const [lon, lat] = f.geometry.coordinates;
          L.circle([lat, lon], { radius: cfg.uav.radio_colision_obstaculo_m, color: '#7f1d1d', weight: 1.5, fillColor: '#7f1d1d', fillOpacity: 0.3 })
            .bindTooltip(`<b>${escHtml(f.properties.name)}</b><br>Altura ${f.properties.height_m} m &gt; cota ${Math.round(g.derivados.zMisionM)} m − margen<br>Radio de colisión ${cfg.uav.radio_colision_obstaculo_m} m`)
            .addTo(layerEscenarioSimulado);
        });
    }

    g.aristas.filter((a) => a.bloqueada).forEach((a) => {
      L.polyline(a.coords.map((c) => [c[1], c[0]]), { color: '#991b1b', weight: 2, opacity: 0.55, dashArray: '2 5' })
        .bindTooltip(`<b>Arista ${a.id} bloqueada</b><br>${a.bloqueos.map(escHtml).join('<br>')}`)
        .addTo(layerEscenarioSimulado);
    });
  }

  // ---------------------------------------------------------------------------
  // Ejecución de la misión
  // ---------------------------------------------------------------------------
  async function ejecutar() {
    await cargarSolver();
    const g = estado.grafo;
    const origenCode = $('select-origen')?.value;
    const destinoCode = $('select-destino')?.value;
    const nO = g.nodosPorCode[origenCode];
    const nD = g.nodosPorCode[destinoCode];
    if (!nO || !nD) return;
    if (origenCode === destinoCode) {
      alert('El origen y el destino deben ser diferentes.');
      return;
    }

    const resultados = TECNICAS.map((t) => {
      const t0 = performance.now();
      const out = t.calcular(g, nO.id, nD.id);
      const ms = performance.now() - t0;
      const evals = out.rutas.map((r) => ({ ruta: r, ev: Motor.evaluarRuta(g, r) }));
      return { tecnica: t, ms, evals, principal: evals[0] || null, info: out.info || null };
    });

    estado.resultado = { origen: nO, destino: nD, resultados };
    estado.mc = null;
    estado.contadorSorteo = 0;
    if (estado.capaFallas) estado.capaFallas.clearLayers();
    setHtml('resultado-fallas', '');
    dibujarResultado();
  }

  // Estado operacional de una ruta evaluada.
  function estadoRuta(ev) {
    if (!ev) return { clase: 'bad', texto: 'Sin ruta' };
    if (ev.atraviesaBloqueo) return { clase: 'bad', texto: 'Cruza bloqueo' };
    if (!ev.factible) return { clase: 'bad', texto: 'Fuera de alcance' };
    return { clase: 'good', texto: 'Factible' };
  }

  // Resiliencia de la técnica: R(P) de la ruta, o R(P1, P2) del par si la técnica entrega dos rutas.
  const resilienciaTecnica = (r) => (r.info && r.info.par ? r.info.par.R : r.principal ? r.principal.ev.resiliencia : null);

  // La técnica recomendada es la de mayor resiliencia entre las que entregan una ruta primaria
  // factible que no cruza restricciones duras.
  function mejorResultado(resultados) {
    const validos = resultados.filter((r) => r.principal && estadoRuta(r.principal.ev).clase === 'good');
    if (!validos.length) return null;
    return validos.reduce((a, b) => (resilienciaTecnica(b) > resilienciaTecnica(a) + 1e-12 ? b : a));
  }

  function tecnicaVisible(t) {
    const c = $(`check-tecnica-${t.id}`);
    return !c || c.checked;
  }

  function dibujarResultado() {
    const { origen: nO, destino: nD, resultados } = estado.resultado;
    const g = estado.grafo;
    const cfg = g.cfg;

    layerRutasDijkstra.clearLayers();
    layerRutasResiliente.clearLayers();
    layerMarcadoresExtremos.clearLayers();
    layerBuffersAkgun.clearLayers();
    corredores.length = 0;

    const visibles = resultados.filter((r) => tecnicaVisible(r.tecnica));
    const mejor = mejorResultado(visibles);
    const limites = L.featureGroup();

    visibles.forEach((r) => {
      r.evals.forEach(({ ev }, k) => {
        const t = r.tecnica;
        const latlngs = ev.coords.map((c) => [c[1], c[0]]);
        const capa = k === 0 ? layerRutasDijkstra : layerRutasResiliente;
        if (t.id === 't4') dibujarCorredor(latlngs, k === 0 ? t.color : t.colorAlt);
        const linea = L.polyline(latlngs, { color: k === 0 ? t.color : (t.colorAlt || t.color), weight: t.peso, opacity: 0.92, dashArray: k === 0 ? (t.dash || null) : (t.dashAlt || '10 6') })
          .bindPopup(popupRuta(t, ev, r.ms, k))
          .addTo(capa);
        limites.addLayer(linea);
        // Marcar los tramos que cruzan una restricción dura.
        ev.bloqueos.forEach((b) => {
          const a = g.aristasPorId[b.aristaId];
          const mid = a.coords[Math.floor(a.coords.length / 2)];
          L.circleMarker([mid[1], mid[0]], { radius: 7, color: '#ffffff', weight: 2, fillColor: '#991b1b', fillOpacity: 1 })
            .bindTooltip(`${t.corto} cruza: ${escHtml(b.motivo)}`)
            .addTo(capa);
        });
      });
    });

    // Referencia pgr_dijkstra de la BD (peor caso), sólo si coincide con la red actual.
    const t1 = visibles.find((r) => r.tecnica.id === 't1');
    const v = verificarPgRouting(t1);
    if (v && v.estado === 'coincide') {
      v.feats.forEach((f) => L.geoJSON(f, { style: { color: '#111827', weight: 1.5, opacity: 0.9, dashArray: '1 5' } })
        .bindTooltip(`<b>Referencia pgr_dijkstra (PostgreSQL), k=${f.properties.k}</b><br>Peor caso: costo = longitud; no considera metadata ni amenazas.<br>${fmtKm(f.properties.longitud_m)}`)
        .addTo(layerRutasDijkstra));
    }

    L.circleMarker([nO.coord[1], nO.coord[0]], { radius: 8, color: '#ffffff', weight: 2, fillColor: '#15803d', fillOpacity: 1 })
      .bindTooltip(`Origen: ${escHtml(nO.name)}`).addTo(layerMarcadoresExtremos);
    L.circleMarker([nD.coord[1], nD.coord[0]], { radius: 8, color: '#ffffff', weight: 2, fillColor: '#b91c1c', fillOpacity: 1 })
      .bindTooltip(`Destino: ${escHtml(nD.name)}`).addTo(layerMarcadoresExtremos);

    if (limites.getLayers().length) {
      // Deja libre el espacio que ocupa la ventana de resultados (a la izquierda del mapa).
      const v = $('ventana-resultados-uav');
      const izq = v && v.style.display !== 'none' ? v.offsetLeft + v.offsetWidth + 30 : 50;
      mapa.fitBounds(limites.getBounds(), { paddingTopLeft: [Math.max(izq, 480), 60], paddingBottomRight: [60, 60] });
    }

    const ref = mejor || visibles.find((r) => r.principal) || null;
    const nodosRuta = ref ? ref.principal.ruta.nodos : [nO.id, nD.id];
    actualizarVisualizacionNodos(nodosRuta);

    llenarTabla(visibles, mejor);
    llenarMetricas(ref, mejor);
    prepararExportacion(ref);
    dibujarAtmosfera(ref);
    dibujarDivergencia(visibles);
    mostrarModalSiInalcanzable(resultados);
    abrirVentana();
  }

  // Corredor de radio r alrededor de una ruta de T4. Leaflet dibuja grosores en píxeles,
  // así que el grosor se recalcula con la escala del mapa en cada zoom.
  const corredores = [];
  function metrosPorPixel() {
    const lat = mapa.getCenter().lat;
    return (40075016.686 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, mapa.getZoom() + 8);
  }
  function ajustarCorredores() {
    const r = estado.cfg.algoritmo.radio_buffer_m;
    const w = (2 * r) / metrosPorPixel();
    corredores.forEach((c) => c.setStyle({ weight: w }));
  }
  function dibujarCorredor(latlngs, color) {
    const c = L.polyline(latlngs, { color, opacity: 0.13, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(layerBuffersAkgun);
    corredores.push(c);
    if (!estado.zoomEnlazado) { mapa.on('zoomend', ajustarCorredores); estado.zoomEnlazado = true; }
    ajustarCorredores();
  }

  // Nodo de divergencia de T4 (punto de decisión de la conmutación P1 → P2).
  function dibujarDivergencia(visibles) {
    const t4 = visibles.find((r) => r.tecnica.id === 't4');
    const c = t4 && t4.info && t4.info.conmutacion;
    if (!c) return;
    const n = estado.grafo.nodos[c.nodoDivergencia];
    L.marker([n.coord[1], n.coord[0]], {
      icon: L.divIcon({ className: '', html: '<div style="width:14px;height:14px;background:#7c3aed;border:2px solid #fff;transform:rotate(45deg);box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }),
    }).bindTooltip(`<b>Nodo de divergencia de T4</b><br>${escHtml(n.name)}<br>Si P₁ falla más adelante, el UAV continúa por P₂ desde aquí.`).addTo(layerRutasResiliente);
  }

  function popupRuta(t, ev, ms, k) {
    const filas = [
      ['Técnica', `${t.corto} · ${t.nombre}${k > 0 ? ` (alternativa ${k + 1})` : ''}`],
      ['Longitud', fmtKm(ev.L)],
      ['Saltos', ev.saltos],
      ['Exposición H = Σλ·L', num(ev.H, 4)],
      ['Resiliencia R(P)', num(ev.resiliencia, 4)],
      ['· R vuelo / R medición', `${num(ev.resilienciaVuelo, 4)} / ${num(ev.resilienciaMedicion, 4)}`],
      ['Tiempo de vuelo', fmtTiempo(ev.tVueloS)],
      ['Ascenso / descenso del terreno', `${Math.round(ev.ascensoM)} m / ${Math.round(ev.descensoM)} m`],
      ['Cómputo', `${num(ms, 1)} ms`],
      ['Estado', estadoRuta(ev).texto],
    ];
    return `<table class="pop">${filas.map(([a, b]) => `<tr><th>${escHtml(a)}</th><td>${escHtml(b)}</td></tr>`).join('')}</table>`;
  }

  function llenarTabla(visibles, mejor) {
    const filas = visibles.map((r) => {
      const ev = r.principal?.ev;
      const est = estadoRuta(ev);
      const destacado = mejor && r === mejor;
      const clsEst = est.clase === 'good' ? 'text-good' : 'text-danger';
      return `<tr${destacado ? ' class="tr-resiliencia-highlight"' : ''}>
        <td title="${escHtml(r.tecnica.descripcion)}"><span style="display:inline-block;width:14px;border-top:3px ${r.tecnica.dash ? 'dashed' : 'solid'} ${r.tecnica.color};vertical-align:middle;margin-right:4px;"></span><strong>${r.tecnica.corto}</strong> ${escHtml(r.tecnica.nombre)}${destacado ? ' ★' : ''}</td>
        <td>${ev ? num(ev.Lkm) : '—'}</td>
        <td class="font-bold">${resilienciaTecnica(r) != null ? num(resilienciaTecnica(r), 4) : '—'}${r.info && r.info.par ? '<br><small>(par)</small>' : ''}</td>
        <td class="${clsEst}">${ev ? est.texto : escHtml((r.info && r.info.estado) || est.texto)}</td>
        <td>${celdaMC(r.tecnica.id)}</td>
        <td>${num(r.ms, 2)}</td>
      </tr>`;
    });
    setHtml('tabla-tecnicas-body', filas.join(''));
    setTxt('badge-comparativa-tipo', mejor ? `Más resiliente: ${mejor.tecnica.corto}` : 'Ninguna factible');
    const cfg = estado.cfg;
    setHtml('nota-tecnicas', `R(P) = exp(−Σ λ(e)·L<sub>km</sub>(e)); para el par de T4, R(P₁,P₂) = S(E<sub>C</sub>)·[1 − (1 − S(E₁))(1 − S(E₂))].
      ★ = mayor resiliencia entre técnicas con ruta primaria factible (L ≤ ${num(cfg.uav.alcance_max_ida_km, 1)} km) que no cruza restricciones duras.
      ${detalleTecnicas(visibles)}`);
    const bloque = $('bloque-resiliencia-comparativa');
    if (bloque) bloque.style.display = 'block';

    // Diferencial de resiliencia entre el par propuesto (T4) y el par Dijkstra por distancia (T1).
    const t1 = visibles.find((r) => r.tecnica.id === 't1'), t4 = visibles.find((r) => r.tecnica.id === 't4');
    const badge = $('val-delta-r');
    if (badge) {
      const volable = (r) => r && r.principal && r.principal.ev.factible;
      if (t1 && t4 && volable(t1) && volable(t4)) {
        const dR = resilienciaTecnica(t4) - resilienciaTecnica(t1);
        const ok1 = t1.principal && estadoRuta(t1.principal.ev).clase === 'good';
        badge.textContent = `${dR >= 0 ? '+' : '−'}${num(Math.abs(dR), 4)}`;
        badge.classList.toggle('negativo', dR < 0);
        badge.title = `R(T4) = ${num(resilienciaTecnica(t4), 4)}, R(T1) = ${num(resilienciaTecnica(t1), 4)}${ok1 ? '' : ' · además T1 cruza un bloqueo o excede el alcance'}`;
      } else {
        badge.textContent = '—';
      }
    }
  }

  function celdaMC(idTec) {
    const m = estado.mc && estado.mc.res[idTec];
    if (!m) return '—';
    return `<span title="IC 95 % (Wilson): ${fmtPct(m.ic95[0])} – ${fmtPct(m.ic95[1])}${m.conmutaciones ? ` · conmutó a P₂ en ${fmtPct(m.conmutaciones)} de los escenarios` : ''}">${fmtPct(m.exito)}</span>`;
  }

  // Compara T1 con las rutas de pgr_dijkstra guardadas en la BD (sitio_web/data/ruta_dijkstra.geojson).
  function verificarPgRouting(t1) {
    const fc = datosCargados.rutas_pgrouting;
    const { origen, destino } = estado.resultado;
    if (!fc || !t1 || !t1.evals.length) return null;
    const feats = fc.features.filter((f) => f.properties.destino === destino.code && (f.properties.origen || 'base_scer') === origen.code);
    if (!feats.length) return { estado: 'sin_referencia' };
    const coincide = feats.every((f) => {
      const r = t1.evals[f.properties.k - 1];
      return r && JSON.stringify(r.ruta.pasos.map((p) => p.arista.id)) === JSON.stringify(f.properties.aristas);
    });
    return { estado: coincide ? 'coincide' : 'distinta', generado: fc.etl && fc.etl.generado, feats };
  }

  function detalleTecnicas(visibles) {
    const partes = [];
    const t1 = visibles.find((r) => r.tecnica.id === 't1');
    if (t1 && t1.evals.length) {
      const v = verificarPgRouting(t1);
      const [p1, p2] = t1.evals.map((e) => e.ev);
      let txt = `<strong>T1:</strong> P₁ = ${fmtKm(p1.L)} (R = ${num(p1.resiliencia, 4)})${p2 ? `, P₂ = ${fmtKm(p2.L)} (R = ${num(p2.resiliencia, 4)})` : ''}; costo = length_m, P₂ con aristas de P₁ ×${estado.cfg.algoritmo.factor_penalizacion_p}.`;
      if (v && v.estado === 'coincide') txt += ` <span class="text-good">✓ Idéntica arista por arista a pgr_dijkstra en PostgreSQL (BD generada ${escHtml((v.generado || '').slice(0, 10))}).</span>`;
      else if (v && v.estado === 'distinta') txt += ` <span class="text-warning">⚠ La referencia pgr_dijkstra guardada (${escHtml((v.generado || '').slice(0, 10))}) es de una versión anterior de la red: regenerar con <code>python main.py --sin-descarga</code>.</span>`;
      partes.push(txt);
    }
    const t2 = visibles.find((r) => r.tecnica.id === 't2');
    if (t2 && t2.info && t2.info.tamano) {
      const z = t2.info.tamano;
      partes.push(`<strong>T2:</strong> estado HiGHS <em>${escHtml(t2.info.estado)}</em>; ${z.variablesBinarias} variables binarias, ${z.variablesContinuas} continuas (MTZ), ${z.restricciones} restricciones, ${z.aristasPodadas} aristas podadas.`);
    }
    const t4 = visibles.find((r) => r.tecnica.id === 't4');
    if (t4 && t4.info) {
      const i = t4.info;
      if (i.par) {
        const [p1, p2] = t4.evals.map((e) => e.ev);
        partes.push(`<strong>T4:</strong> ${i.candidatas} candidatas en ${estado.cfg.algoritmo.iteraciones_ipm} iteraciones, ${i.admisibles} dentro de +${Math.round(estado.cfg.algoritmo.tolerancia_costo * 100)} % del costo.
          P₁ = ${fmtKm(p1.L)} (R = ${num(p1.resiliencia, 4)}), P₂ = ${fmtKm(p2.L)} (R = ${num(p2.resiliencia, 4)}).
          D<sub>buf</sub> = ${num(i.Dbuf, 3)} (buffers de ${estado.cfg.algoritmo.radio_buffer_m} m), tramo común ${fmtKm(i.par.largoComunM)}.
          <br><strong>Criterio de selección:</strong> P₂ = candidata (L ≤ L<sub>max</sub>, W ≤ (1 + ${estado.cfg.algoritmo.tolerancia_costo})·W*) que maximiza R(P₁, P₂). Se despega por P₁ (menor costo W) y se conmuta a P₂ en el nodo de divergencia ◆ si una amenaza invalida el tramo exclusivo de P₁.
          Conmutación temprana: ${fmtKm(i.conmutacion.tempranaM)}; peor caso (falla detectada al inicio del último tramo de P₁ y regreso a la divergencia): ${fmtKm(i.conmutacion.peorCasoM)}
          <span class="${i.conmutacion.peorCasoFactible ? 'text-good' : 'text-bad'}">${i.conmutacion.peorCasoFactible ? '≤' : '>'} L<sub>max</sub> = ${num(estado.cfg.uav.alcance_max_ida_km, 1)} km</span>.
          <strong>Punto de no retorno:</strong> la conmutación es factible sólo si se decide antes de avanzar ${Math.round(i.conmutacion.puntoNoRetornoM)} m por el tramo exclusivo de P₁; después, la única opción segura es regresar a la base.`);
      } else if (i.candidatas) {
        partes.push(`<strong>T4:</strong> ${i.candidatas} candidatas, ninguna alternativa factible dentro de +${Math.round(estado.cfg.algoritmo.tolerancia_costo * 100)} % del costo: se entrega sólo P₁.`);
      }
    }
    return partes.length ? `<br>${partes.join('<br>')}` : '';
  }

  // Métricas de cabecera: se muestran para la técnica recomendada (o la primera disponible).
  function llenarMetricas(ref, mejor) {
    const { origen: nO, destino: nD } = estado.resultado;
    setTxt('ventana-origen-lbl', nO.name);
    setTxt('ventana-destino-lbl', nD.name);
    setTxt('ventana-titulo', ref ? `Resultados · ruta mostrada: ${ref.tecnica.corto} ${ref.tecnica.nombre}${mejor ? '' : ' (no factible)'}` : 'Resultados · sin ruta');
    estado.evRef = ref ? ref.principal.ev : null;
    estado.parRef = ref && ref.info && ref.info.par ? ref.info.par : null;
    actualizarPie();
  }

  // Pie del mapa, HUD y evaluación operacional de la ruta de referencia.
  function actualizarPie() {
    const g = estado.grafo;
    if (!g) return;
    const cfg = g.cfg;
    const uav = cfg.uav;
    const der = g.derivados;
    const ev = estado.evRef;
    actualizarHud();
    setTxt('ventana-dron-modelo', uav.modelo);
    setTxt('ventana-dron-altitud', `${Math.round(der.zMisionM)} m AGL`);
    setTxt('mapa-footer-altitud', `${Math.round(der.zMisionM)} m AGL`);
    setTxt('mapa-footer-vel', `${num(uav.velocidad_crucero_ms, 0)} m/s`);
    setTxt('lbl-autonomia', `Autonomía útil (${num(der.autonomiaUtilMin, 0)} min):`);

    if (!ev) {
      ['res-km', 'res-tiempo', 'res-saltos', 'res-resiliencia', 'mapa-footer-km', 'mapa-footer-tiempo', 'mapa-footer-saltos'].forEach((id) => setTxt(id, '—'));
      ['res-bateria', 'res-alcance', 'res-regimen-legal', 'mapa-footer-alcance', 'mapa-footer-bateria', 'mapa-footer-legal'].forEach((id) => setHtml(id, '—'));
      const banner = $('alerta-bvlos-banner'); if (banner) banner.style.display = 'none';
      return;
    }

    const kmTxt = fmtKm(ev.L);
    setTxt('res-km', kmTxt); setTxt('mapa-footer-km', kmTxt);
    setTxt('res-tiempo', fmtTiempo(ev.tVueloS)); setTxt('mapa-footer-tiempo', fmtTiempo(ev.tVueloS));
    setTxt('res-saltos', `${ev.saltos} saltos`); setTxt('mapa-footer-saltos', `${ev.saltos}`);
    setHtml('res-resiliencia', estado.parRef ? `${num(estado.parRef.R, 4)} <small>(par P₁, P₂)</small>` : num(ev.resiliencia, 4));

    // Alcance: largo de ida contra L_max.
    const okAlc = ev.factible;
    const txtAlc = `${num(ev.Lkm, 2)} / ${num(uav.alcance_max_ida_km, 1)} km de ida`;
    setHtml('res-alcance', `<span class="${okAlc ? 'text-good' : 'text-bad'}">${okAlc ? 'Dentro de alcance' : 'Excede alcance'} (${txtAlc})</span>`);
    setHtml('mapa-footer-alcance', `<span class="${okAlc ? 'badge-status-ok' : 'badge-status-danger'}">${txtAlc}</span>`);

    // Batería: ida + hover + vuelta sobre la autonomía útil.
    const frac = ev.fraccionBateria;
    const usoMin = frac * der.autonomiaUtilMin;
    const resto = Math.max(0, 1 - frac);
    const clsB = frac > 1 ? 'danger' : resto < 0.2 ? 'warning' : 'ok';
    const txtB = `${num(usoMin, 1)} / ${num(der.autonomiaUtilMin, 0)} min (ida, ${ev.nivelesPerfil.length ? `perfil de ${ev.nivelesPerfil.length} niveles` : `hover ${uav.t_hover_s} s`}, vuelta y ascenso del terreno: ${num(ev.tAscensoS / 60, 1)} min)`;
    setHtml('res-bateria', `<span class="${clsB === 'danger' ? 'text-bad' : clsB === 'warning' ? 'text-warning' : 'text-good'}">${txtB}</span>`);
    setHtml('mapa-footer-bateria', `<span class="badge-status-${clsB}">${Math.round(resto * 100)} % restante</span>`);

    const fill = $('hud-battery-fill');
    if (fill) {
      fill.style.width = `${Math.round(resto * 100)}%`;
      fill.className = `hud-battery-bar${clsB === 'danger' ? ' danger' : clsB === 'warning' ? ' warn' : ''}`;
    }
    setTxt('hud-battery-pct', `${Math.round(resto * 100)}%`);
    setTxt('hud-battery-time', `(${num(Math.max(0, der.autonomiaUtilMin - usoMin), 1)} min útiles)`);

    // Régimen DGAC: BVLOS si algún punto queda a más de 500 m del piloto en el origen.
    const vlos = uav.limite_vlos_m;
    const reg = ev.bvlos
      ? `<span class="badge-status-danger">BVLOS: requiere autorización DGAC (&gt; ${vlos} m)</span>`
      : `<span class="badge-status-ok">VLOS (≤ ${vlos} m)</span>`;
    setHtml('res-regimen-legal', reg);
    setHtml('mapa-footer-legal', reg);
    const badge = $('hud-regimen-badge');
    if (badge) {
      badge.textContent = ev.bvlos ? `BVLOS (> ${vlos} m) · DGAC` : `VLOS (≤ ${vlos} m)`;
      badge.className = `hud-badge ${ev.bvlos ? 'badge-bvlos' : 'badge-vlos'}`;
    }
    const banner = $('alerta-bvlos-banner');
    if (banner) banner.style.display = ev.bvlos ? 'flex' : 'none';
    setHtml('alerta-bvlos-desc', `La ruta se aleja más de ${vlos} m del piloto (DAN 151). Requiere autorización especial de la DGAC con análisis de riesgo SORA y enlace C2 redundante.`);
  }

  function actualizarHud() {
    const g = estado.grafo;
    if (!g) return;
    setHtml('hud-altitud', `${Math.round(g.derivados.zMisionM)} m AGL <small>(z misión)</small>`);
    setHtml('hud-velocidad', `${num(g.cfg.uav.velocidad_crucero_ms, 0)} m/s <small>(crucero)</small>`);
  }

  // Modal cuando ninguna ruta (ni siquiera la más corta) cabe en el alcance de ida.
  function mostrarModalSiInalcanzable(resultados) {
    const modal = $('modal-inadmisible-energia');
    if (!modal) return;
    const t1 = resultados.find((r) => r.tecnica.id === 't1');
    const ev = t1?.principal?.ev;
    if (!ev || ev.factible) return;
    const cfg = estado.cfg;
    const der = estado.grafo.derivados;
    const { destino: nD } = estado.resultado;
    const tIdaVuelta = (2 * ev.tVueloS + ev.tDestinoS) / 60;
    setHtml('modal-inadmisible-contenido', `
      <p>Incluso la ruta más corta hacia <strong>${escHtml(nD.name)}</strong> mide <strong>${fmtKm(ev.L)}</strong>,
      más que el alcance máximo de ida del UAV (<strong>L<sub>max</sub> = ${num(cfg.uav.alcance_max_ida_km, 1)} km</strong>,
      con ${Math.round(cfg.uav.reserva_seguridad * 100)} % de reserva).</p>
      <div class="inadmisible-stats-grid">
        <div class="inadmisible-stat-item"><span>Ruta más corta (ida):</span><strong class="text-danger">${fmtKm(ev.L)}</strong></div>
        <div class="inadmisible-stat-item"><span>Alcance máximo de ida:</span><strong class="text-good">${num(cfg.uav.alcance_max_ida_km, 2)} km</strong></div>
        <div class="inadmisible-stat-item"><span>Ida, muestreo y vuelta:</span><strong class="text-danger">${num(tIdaVuelta, 1)} min</strong></div>
        <div class="inadmisible-stat-item"><span>Autonomía útil:</span><strong class="text-good">${num(der.autonomiaUtilMin, 1)} min</strong></div>
      </div>
      <p class="inadmisible-note"><em>Se muestran igualmente las rutas en el mapa para análisis, marcadas como fuera de alcance.</em></p>`);
    modal.style.display = 'flex';
  }

  function abrirVentana() {
    const v = $('ventana-resultados-uav');
    if (v) { v.style.display = 'block'; v.classList.remove('minimizada'); }
    const b = $('btn-abrir-ventana-resultados');
    if (b) b.style.display = 'flex';
  }

  // Secuencia de saltos real (largo y tiempos por arista) para el exportador CSV de app.js.
  function prepararExportacion(ref) {
    if (!ref) { ultimaMisionEjecutada = null; return; }
    const g = estado.grafo;
    const uav = g.cfg.uav;
    const { ruta, ev } = ref.principal;
    let acum = 0;
    const saltos = ruta.pasos.map(({ arista: a, sentido }, i) => {
      acum += a.L;
      const nDest = g.nodos[ruta.nodos[i + 1]];
      const lmb = Motor.lambdaEn(a, sentido);
      return {
        salto: i + 1,
        ruta: `${ref.tecnica.corto} ${ref.tecnica.nombre}`,
        origenId: g.nodos[ruta.nodos[i]].code,
        destinoId: nDest.code,
        nombre: nDest.name,
        categoria: nDest.category,
        lat: nDest.coord[1],
        lon: nDest.coord[0],
        altitud_agl: Math.round(g.derivados.zMisionM),
        longitud_tramo_m: a.L,
        distancia_acum_km: acum / 1000,
        tiempo_acum_min: acum / uav.velocidad_crucero_ms / 60,
        velocidad_ms: uav.velocidad_crucero_ms,
        modo: 'Crucero',
        riesgo: `λ=${lmb.toFixed(4)} /km · P_falla=${(1 - Math.exp(-lmb * a.Lkm)).toFixed(4)}${a.bloqueada ? ' · BLOQUEADA' : ''}`,
      };
    });
    ultimaMisionEjecutada = {
      origenNombre: estado.resultado.origen.name,
      destinoNombre: estado.resultado.destino.name,
      destinoCode: estado.resultado.destino.code,
      distanciaKm: ev.Lkm,
      saltos,
    };
  }

  return {
    get cfg() { return estado.cfg; },
    get grafo() { return estado.grafo; },
    get resultado() { return estado.resultado; },
    TECNICAS, FACTORES,
    configurar, cargarSolver, verificarPgRouting, reconstruirGrafo, inicializarControles, destinosEvaluacion,
    ejecutar, actualizarPie, correrMonteCarlo, sortearUnEscenario,
  };
})();
