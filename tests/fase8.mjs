// Carnet por puntos y campaña de 10 misiones (cálculos): node tests/fase8.mjs
import assert from 'node:assert/strict';
import { CARNET, PERDIDA, accidente, retirado, texto } from '../systems/carnet.js';
import { catalogo, compra } from '../systems/tienda.js';
import { DELITOS } from '../systems/busqueda.js';
import { PENAS } from '../systems/partida.js';
import { Partida } from '../systems/partida.js';
import { guarda, carga, nueva, aplica } from '../systems/guardado.js';
// Un choque quita 2; varios golpes del mismo accidente cuentan una vez; si se agrava (atropello), se cobra la diferencia
{ const j = { puntos: 12 }; assert.equal(accidente(j, 'choque', 0), 2); assert.equal(accidente(j, 'choque', 1), 0); assert.equal(j.puntos, 10);
  assert.equal(accidente(j, 'atropello', 1.5), 2); assert.equal(j.puntos, 8); assert.equal(accidente(j, 'choque', 10), 2); assert.equal(j.puntos, 6); }
// Con 0 te lo retiran; nunca baja de 0
{ const j = { puntos: 3 }; accidente(j, 'atropello', 0); assert.equal(j.puntos, 0); assert(retirado(j)); assert.equal(texto(j), 'Carnet retirado'); accidente(j, 'policia', 9); assert.equal(j.puntos, 0); }
// La policía lo trata como delito leve
assert(DELITOS.sinCarnet > 0 && PENAS.sinCarnet);
// Autoescuela: curso (+6, máx. 15) o carnet nuevo si te lo retiraron
{ const j = { ...structuredClone(nueva()), dinero: 5000 }; assert.equal(j.puntos, CARNET.inicial);
  assert.equal(catalogo('autoescuela', j)[0].id, 'curso'); compra('autoescuela', 'curso', j); assert.equal(j.puntos, CARNET.max); assert.equal(catalogo('autoescuela', j)[0].accion, 'puesto');
  j.puntos = 0; const l = catalogo('autoescuela', j); assert.deepEqual(l.map(a => a.id), ['nuevo']); compra('autoescuela', 'nuevo', j); assert.equal(j.puntos, CARNET.nuevo.puntos); assert.equal(j.dinero, 5000 - CARNET.curso.precio - CARNET.nuevo.precio); }
// Se guarda; un valor raro se corrige
{ const d = {}, al = { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; } }, p = new Partida(al), j = { equipa() { }, vistete() { } }; aplica(nueva(), p, j); j.puntos = 4; guarda(al, p, j);
  const LIM = { misiones: 10, armas: ['pistola'], ropas: 6, coches: [] }; assert.equal(carga(al, LIM).puntos, 4);
  const o = JSON.parse(d.mdc_partida); o.puntos = 99; d.mdc_partida = JSON.stringify(o); assert.equal(carga(al, LIM).puntos, 15); delete o.puntos; d.mdc_partida = JSON.stringify(o); assert.equal(carga(al, LIM).puntos, 12);
  o.siguiente = 9; d.mdc_partida = JSON.stringify(o); assert.equal(carga(al, LIM).siguiente, 9, 'se puede guardar en la misión 10'); }
console.log('pérdidas por accidente:', JSON.stringify(PERDIDA));
console.log('OK fase 8');
