// Pruebas del motor de ruteo (sitio_web/motor.js) sobre los datos reales del proyecto.
// Uso: node tests/test_motor.cjs
const assert = require('assert');
const cargarDatos = require('./cargar_datos.cjs');
const Motor = cargarDatos.cargarMotor();
const { cfg, datos } = cargarDatos();

let fallas = 0;
function prueba(nombre, fn) {
  try { fn(); console.log(`  ok   ${nombre}`); }
  catch (e) { fallas++; console.log(`  FALLA ${nombre}\n       ${e.message}`); }
}
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

const NOMINAL = { activos: { incendio: false, viento: false, humedad: false, niebla: false, lluvia: false } };
const CONTINGENCIA = { contingencia: true, activos: { humedad: false, niebla: false } };
const gNom = Motor.construirGrafo(datos, cfg, NOMINAL);
const gCont = Motor.construirGrafo(datos, cfg, CONTINGENCIA);
const id = (g, code) => g.nodosPorCode[code].id;

console.log('Fórmulas');
prueba('P_falla(e) = 1 − exp(−λ·L_km) en todas las aristas', () => {
  gCont.aristas.forEach((a) => {
    assert(cerca(a.pFallaUV, 1 - Math.exp(-a.lambdaUV * a.Lkm)));
    assert(cerca(a.pFallaVU, 1 - Math.exp(-a.lambdaVU * a.Lkm)));
  });
});
prueba('λ(e) ≥ λ_base y W(e) > 0 en todas las aristas', () => {
  gCont.aristas.forEach((a) => {
    assert(a.lambdaUV >= cfg.lambdas.base && a.lambdaVU >= cfg.lambdas.base);
    assert(a.W_UV > 0 && a.W_VU > 0);
  });
});
prueba('R(P) = exp(−Σλ·L_km) y coincide con Π(1 − P_falla(e))', () => {
  const r = Motor.dijkstra(gCont, id(gCont, 'base_scer'), id(gCont, 'sinca_ventanas'), Motor.costoRiesgo);
  const ev = Motor.evaluarRuta(gCont, r);
  const prod = r.pasos.reduce((acc, { arista: a, sentido }) => acc * (1 - (sentido === 'UV' ? a.pFallaUV : a.pFallaVU)), 1);
  assert(cerca(ev.resiliencia, prod, 1e-12), `${ev.resiliencia} vs ${prod}`);
});
prueba('Cota de vuelo z = min(techo legal, f·h_mix)', () => {
  const z = Math.min(cfg.uav.techo_legal_agl_m, cfg.uav.fraccion_hmix * cfg.uav.h_mix_por_defecto_m);
  assert.strictEqual(gNom.derivados.zMisionM, z);
  const gBajo = Motor.construirGrafo(datos, cfg, { ...NOMINAL, hMixM: 100 });
  assert.strictEqual(gBajo.derivados.zMisionM, 80);
});

console.log('Dijkstra');
prueba('T1 obtiene la ruta de menor longitud (comparada con T3)', () => {
  ['sinca_quintero', 'sinca_la_greda', 'sinca_ventanas', 'sinca_campiche'].forEach((c) => {
    const l1 = Motor.evaluarRuta(gNom, Motor.dijkstra(gNom, id(gNom, 'base_scer'), id(gNom, c), Motor.costoDistancia)).L;
    const l3 = Motor.evaluarRuta(gNom, Motor.dijkstra(gNom, id(gNom, 'base_scer'), id(gNom, c), Motor.costoRiesgo)).L;
    assert(l1 <= l3 + 1e-6, `${c}: ${l1} > ${l3}`);
  });
});
prueba('T3 nunca usa aristas bloqueadas', () => {
  Object.values(gCont.nodos).filter((n) => n.category === 'sinca').forEach((n) => {
    const r = Motor.dijkstra(gCont, id(gCont, 'base_scer'), n.id, Motor.costoRiesgo);
    if (r) assert(r.pasos.every((p) => !p.arista.bloqueada), n.code);
  });
});

console.log('Caso de demostración (incendio en el istmo)');
prueba('T1 cruza el foco de incendio y T3 lo evita con mayor resiliencia', () => {
  const o = id(gCont, 'base_scer'), d = id(gCont, 'sinca_ventanas');
  const e1 = Motor.evaluarRuta(gCont, Motor.dijkstra(gCont, o, d, Motor.costoDistancia));
  const e3 = Motor.evaluarRuta(gCont, Motor.dijkstra(gCont, o, d, Motor.costoRiesgo));
  assert(e1.bloqueos.some((b) => b.motivo.startsWith('Incendio')), 'T1 debería cruzar el incendio');
  assert(!e3.atraviesaBloqueo && e3.factible, 'T3 debería ser factible');
  assert(e3.resiliencia > e1.resiliencia, `${e3.resiliencia} <= ${e1.resiliencia}`);
});
prueba('Puchuncaví queda fuera de alcance (control negativo)', () => {
  const ev = Motor.evaluarRuta(gNom, Motor.dijkstra(gNom, id(gNom, 'base_scer'), id(gNom, 'sinca_puchuncavi'), Motor.costoDistancia));
  assert(!ev.factible && ev.L > cfg.uav.alcance_max_ida_km * 1000);
});

console.log('T4 · Rutas disímiles (Akgün)');
prueba('El par de T4 es factible, sin bloqueos y con P1 = ruta de menor W', () => {
  const o = id(gCont, 'base_scer'), d = id(gCont, 'sinca_la_greda');
  const r = Motor.rutasDisimiles(gCont, o, d);
  assert.strictEqual(r.rutas.length, 2, 'debería haber alternativa');
  const t3 = Motor.dijkstra(gCont, o, d, Motor.costoRiesgo);
  assert(cerca(Motor.evaluarRuta(gCont, r.rutas[0]).W, Motor.evaluarRuta(gCont, t3).W, 1e-6), 'P1 debe ser el óptimo en W');
  r.rutas.forEach((ru) => {
    const ev = Motor.evaluarRuta(gCont, ru);
    assert(ev.factible && !ev.atraviesaBloqueo);
  });
  const W1 = Motor.evaluarRuta(gCont, r.rutas[0]).W, W2 = Motor.evaluarRuta(gCont, r.rutas[1]).W;
  assert(W2 <= (1 + cfg.algoritmo.tolerancia_costo) * W1 + 1e-6, 'P2 dentro de la tolerancia de costo');
  assert(r.Dbuf > 0 && r.Dbuf <= 1);
});
prueba('R(P1,P2) ≥ max(R(P1), R(P2)) y cumple la fórmula con tramo común', () => {
  const o = id(gNom, 'base_scer'), d = id(gNom, 'sinca_ventanas');
  const r = Motor.rutasDisimiles(gNom, o, d);
  const [e1, e2] = r.rutas.map((x) => Motor.evaluarRuta(gNom, x));
  const p = r.par;
  assert(p.R >= Math.max(e1.resiliencia, e2.resiliencia) - 1e-12);
  assert(cerca(p.R, p.SC * (1 - (1 - p.S1) * (1 - p.S2)), 1e-12));
});
prueba('D_buf: idéntica = 0, disjunta = 1', () => {
  const lat0 = -32.78;
  const marco = { lon0: -71.5, lat0, mx: Math.cos(lat0 * Math.PI / 180) * 111320, my: 110540, celda: 25 };
  const a = Motor.celdasBuffer([[-71.50, -32.78], [-71.49, -32.78]], 200, marco);
  const b = Motor.celdasBuffer([[-71.50, -32.70], [-71.49, -32.70]], 200, marco);
  assert.strictEqual(Motor.disimilitudBuffer(a, a), 0);
  assert.strictEqual(Motor.disimilitudBuffer(a, b), 1);
});

console.log('Monte Carlo');
prueba('La tasa de éxito Monte Carlo cae en el IC 95 % de la resiliencia analítica (T3 y par T4)', () => {
  const o = id(gCont, 'base_scer'), d = id(gCont, 'sinca_la_greda');
  const r3 = Motor.dijkstra(gCont, o, d, Motor.costoRiesgo);
  const ak = Motor.rutasDisimiles(gCont, o, d);
  const mc = Motor.monteCarlo(gCont, [
    { id: 't3', rutas: [r3], factibles: [true] },
    { id: 't4', rutas: ak.rutas, factibles: [true, true] },
  ], 40000, 7);
  const R3 = Motor.evaluarRuta(gCont, r3).resiliencia;
  // IC ampliado (z = 3) para que la prueba no falle por azar.
  [['t3', R3], ['t4', ak.par.R]].forEach(([k, R]) => {
    const [a, b] = Motor.wilson(Math.round(mc[k].exito * 40000), 40000, 3);
    assert(R >= a && R <= b, `${k}: R=${R} fuera de [${a}, ${b}]`);
  });
});
prueba('Una ruta que cruza una arista bloqueada falla en todos los escenarios', () => {
  const o = id(gCont, 'base_scer'), d = id(gCont, 'sinca_la_greda');
  const r1 = Motor.dijkstra(gCont, o, d, Motor.costoDistancia);
  const mc = Motor.monteCarlo(gCont, [{ id: 't1', rutas: [r1], factibles: [true] }], 2000, 1);
  assert.strictEqual(mc.t1.exito, 0);
});
prueba('Misma semilla, mismo resultado (reproducibilidad)', () => {
  const o = id(gNom, 'base_scer'), d = id(gNom, 'sinca_ventanas');
  const t = [{ id: 'x', rutas: [Motor.dijkstra(gNom, o, d, Motor.costoRiesgo)], factibles: [true] }];
  assert.strictEqual(Motor.monteCarlo(gNom, t, 5000, 42).x.exito, Motor.monteCarlo(gNom, t, 5000, 42).x.exito);
});

console.log('Modelo de pluma gaussiana');
const F0 = [{ coord: [-71.48, -32.75], H: 100, Q: 1 }];
const MET = { dirDesde: 225, u10: 4, clase: 'D', hMix: 5000 };
const aSotavento = (dist, rumbo) => {
  const r = (rumbo * Math.PI) / 180, lat0 = -32.75;
  return [-71.48 + (dist * Math.sin(r)) / (Math.cos((lat0 * Math.PI) / 180) * 111320), lat0 + (dist * Math.cos(r)) / 110540];
};
prueba('Sin aporte a barlovento (receptor contra el viento)', () => {
  assert.strictEqual(Motor.concentracion(F0, aSotavento(2000, 225), 50, MET), 0);
});
prueba('Simetría lateral respecto del eje de la pluma', () => {
  const a = Motor.concentracion(F0, aSotavento(2000, 45 + 5), 50, MET), b = Motor.concentracion(F0, aSotavento(2000, 45 - 5), 50, MET);
  assert(Math.abs(a - b) / a < 1e-3, `${a} vs ${b}`);
});
prueba('Con capa de mezcla alta coincide con la fórmula analítica con reflexión en suelo', () => {
  const x = 2000, z = 30, { sy, sz } = Motor.sigmas('D', x);
  const u = 4 * Math.pow(100 / 10, Motor.BRIGGS.D.p);
  const esperado = (1 / (2 * Math.PI * u * sy * sz)) * (Math.exp(-((z - 100) ** 2) / (2 * sz * sz)) + Math.exp(-((z + 100) ** 2) / (2 * sz * sz)));
  const c = Motor.concentracion(F0, aSotavento(x, 45), z, MET);
  assert(Math.abs(c - esperado) / esperado < 2e-2, `${c} vs ${esperado}`);
});
prueba('Pluma emitida sobre la capa de mezcla no llega al suelo; bajo ella no sale sobre el tope', () => {
  const p = aSotavento(3000, 45);
  assert.strictEqual(Motor.concentracion(F0, p, 3, { ...MET, hMix: 60 }), 0);
  assert(Motor.concentracion(F0, p, 100, { ...MET, hMix: 60 }) > 0);
  assert.strictEqual(Motor.concentracion(F0, p, 150, { ...MET, hMix: 120 }), 0);
});
prueba('Clases de Pasquill: día con sol fuerte y viento débil = A; noche despejada y calma = F', () => {
  assert.strictEqual(Motor.clasePasquill(1.5, 800, 0), 'A');
  assert.strictEqual(Motor.clasePasquill(1.5, 0, 10), 'F');
  assert.strictEqual(Motor.clasePasquill(7, 0, 90), 'D');
});
prueba('El perfil vertical consume tiempo y batería en el destino', () => {
  const o = id(gNom, 'base_scer'), d = id(gNom, 'sinca_quintero');
  const ev = Motor.evaluarRuta(gNom, Motor.dijkstra(gNom, o, d, Motor.costoRiesgo));
  assert.deepStrictEqual(ev.nivelesPerfil, cfg.perfil_vertical.niveles_m.filter((z) => z <= gNom.derivados.zMisionM));
  assert(ev.tDestinoS > cfg.uav.t_hover_s);
});
prueba('T4: punto de no retorno = (L_max − L(P2)) / 2', () => {
  const r = Motor.rutasDisimiles(gCont, id(gCont, 'base_scer'), id(gCont, 'sinca_la_greda'));
  const L2 = Motor.evaluarRuta(gCont, r.rutas[1]).L;
  assert(cerca(r.conmutacion.puntoNoRetornoM, Math.max(0, (gCont.derivados.alcanceMaxIdaM - L2) / 2), 1e-6));
});

(async () => {
  console.log('T2 · MILP (HiGHS)');
  const highs = await require('highs')();
  for (const [nombre, g] of [['nominal', gNom], ['contingencia', gCont]]) {
    prueba(`${nombre}: el MILP iguala el costo W de T3 cuando T3 es factible`, () => {
      ['sinca_quintero', 'sinca_la_greda', 'sinca_ventanas'].forEach((c) => {
        const o = id(g, 'base_scer'), d = id(g, c);
        const e3 = Motor.evaluarRuta(g, Motor.dijkstra(g, o, d, Motor.costoRiesgo));
        if (!e3.factible) return;
        const m = Motor.resolverMILP(highs, g, o, d);
        assert.strictEqual(m.estado, 'Optimal', c);
        const e2 = Motor.evaluarRuta(g, m.ruta);
        assert(cerca(e2.W, e3.W, 1e-3 * e3.W), `${c}: ${e2.W} vs ${e3.W}`);
        assert(e2.L <= g.derivados.alcanceMaxIdaM + 1e-6 && !e2.atraviesaBloqueo);
      });
    });
  }
  prueba('El MILP declara infactible un destino fuera de alcance (Puchuncaví)', () => {
    const m = Motor.resolverMILP(highs, gNom, id(gNom, 'base_scer'), id(gNom, 'sinca_puchuncavi'));
    assert.strictEqual(m.estado, 'Infeasible');
  });
  prueba('El MILP respeta L_max cuando el óptimo sin restricción lo excede', () => {
    const cfg2 = JSON.parse(JSON.stringify(cfg));
    cfg2.uav.alcance_max_ida_km = 8.0;
    const g = Motor.construirGrafo(datos, cfg2, NOMINAL);
    const o = id(g, 'base_scer'), d = id(g, 'sinca_ventanas');
    const e3 = Motor.evaluarRuta(g, Motor.dijkstra(g, o, d, Motor.costoRiesgo));
    const m = Motor.resolverMILP(highs, g, o, d);
    assert(e3.L > 8000, 'precondición: T3 excede 8 km');
    assert.strictEqual(m.estado, 'Optimal');
    const e2 = Motor.evaluarRuta(g, m.ruta);
    assert(e2.L <= 8000 + 1e-6 && e2.W >= e3.W - 1e-6, `${e2.L} m, W ${e2.W} vs ${e3.W}`);
  });

  console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
  process.exit(fallas ? 1 : 0);
})();
