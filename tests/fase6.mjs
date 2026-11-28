// Guardado, opciones, tiendas, coches comprados y sonido (cálculos): node tests/fase6.mjs
import assert from 'node:assert/strict';
import { leeOpciones, guardaOpciones, guarda, carga, borra, nueva, aplica, OPCIONES, CLAVE } from '../systems/guardado.js';
import { ARMAS, COCHES, PRENDAS, TIENDAS, catalogo, compra } from '../systems/tienda.js';
import { Partida } from '../systems/partida.js';
import { pasoCoche } from '../systems/fisicaCoche.js';
import { volumenA, lado, doppler } from '../systems/sonido.js';
import { capas, tempo } from '../systems/musica.js';
const alm = () => { const d = {}; return { d, getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; } }; };
const LIM = { misiones: 5, armas: Object.keys(ARMAS), ropas: PRENDAS.length, coches: Object.keys(COCHES) };
const jug = () => ({ equipa(a) { this.armaId = a; }, vistete(r) { this.ropa = r; } });
// Guardar y cargar devuelve lo mismo
{ const a = alm(), p = new Partida(a), j = jug(); aplica(nueva(), p, j); p.siguiente = 3; p.confianza = 71; p.marcas.chaval_leal = true; j.dinero = 5000; assert(compra('armas', 'subfusil', j).ok); assert(compra('coches', 'berlina', j).ok); compra('ropa', '', j); assert(guarda(a, p, j));
  const p2 = new Partida(a), j2 = jug(); aplica(carga(a, LIM), p2, j2); assert.equal(p2.siguiente, 3); assert.equal(p2.confianza, 71); assert(p2.marcas.chaval_leal); assert.equal(j2.dinero, 1900); assert.deepEqual(j2.inv, j.inv); assert.deepEqual(j2.cargas, { pistola: 12, subfusil: 30 }); borra(a); assert.equal(carga(a, LIM), null); }
// Guardados estropeados no rompen el juego
for (const mal of ['', '{', 'null', '[]', '{"v":99}', '7']) { const a = alm(); a.setItem(CLAVE, mal); assert.equal(carga(a, LIM), null, mal); }
{ const a = alm(); a.setItem(CLAVE, JSON.stringify({ v: 1, siguiente: 99, dinero: -5, armaId: 'bazuca', ropa: 50, decisiones: 3, inv: { armas: ['x'], coches: ['tanque'], ropas: 'no' } })); const g = carga(a, LIM); assert.equal(g.siguiente, 4); assert.equal(g.dinero, 0); assert.equal(g.armaId, 'pistola'); assert.equal(g.ropa, 0); assert.deepEqual(g.inv.armas, ['pistola']); assert.deepEqual(g.inv.coches, []); }
assert.equal(guarda(null, new Partida(null), Object.assign(jug(), nueva())), false); assert.deepEqual(leeOpciones(null), OPCIONES);
{ const a = alm(); guardaOpciones(a, { volumen: 500, musica: 0, sensibilidad: 'x', calidad: 'ultra' }); assert.deepEqual(leeOpciones(a), { volumen: 100, musica: 0, sensibilidad: 1, calidad: 'alta', personaje: null, desbloqueos: [] }); }
// Tiendas: nada gratis, nada sin dinero, nada dos veces
for (const t in TIENDAS) for (const { id } of catalogo(t, { ...nueva(), dinero: 1e5 }, { robo: 2 })) {
  const j = structuredClone({ ...nueva(), dinero: 0 }), a = catalogo(t, j, { robo: 2 }).find(q => q.id === id);
  if (a.accion === 'comprar') { assert(a.precio > 0, id); assert(!compra(t, id, j, { robo: 2 }).ok); assert.equal(j.dinero, 0); j.dinero = a.precio; assert(compra(t, id, j, { robo: 2 }).ok, id); assert.equal(j.dinero, 0); if (!['balas', 'expediente', 'paquetes', 'tabaco'].includes(id)) { const b = catalogo(t, j, { robo: 2 }).find(q => q.id === id); assert.notEqual(b.accion, 'comprar', id); } }
}
assert(!compra('armas', 'inventado', { ...nueva() }).ok);
// Coches comprados: más rápidos que el normal y en orden de precio
{ const v = (f) => { const c = { x: 0, z: 0, th: 0, vx: 0, vz: 0, giro: 0, ficha: f }; for (let i = 0; i < 1200; i++) pasoCoche(c, { gas: 1, dir: 0 }, 1 / 120); return c.v * 3.6; }, l = [v(null), ...Object.values(COCHES).map(v)]; console.log('km/h a los 10 s:', l.map(Math.round).join(', ')); for (let k = 1; k < l.length; k++) assert(l[k] > l[k - 1]); }
// Sonido: baja con la distancia, sale por el lado bueno, y la sirena sube al acercarse
assert(volumenA(5) > volumenA(40)); assert(lado({ x: 0, z: 0, yaw: 0 }, { x: -20, z: 0 }) > .9); assert(lado({ x: 0, z: 0, yaw: 0 }, { x: 20, z: 0 }) < -.9); assert(doppler(20) > 1 && doppler(-20) < 1);
assert.deepEqual(capas(0, true), []); for (let n = 1; n < 5; n++) assert(capas(n + 1, true).length >= capas(n, true).length && tempo(n + 1) > tempo(n)); assert(capas(5, false).length < capas(5, true).length);
console.log('OK fase 6');
