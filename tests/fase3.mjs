// Pruebas sin render de percepción, búsqueda y rutas: node tests/fase3.mjs
import assert from 'node:assert/strict';
import { Colisiones } from '../systems/colisiones.js';
import { ve, enCono, ritmoSospecha } from '../systems/percepcion.js';
import { Busqueda } from '../systems/busqueda.js';
import { siguiente, carril, pilota, pos } from '../systems/rutas.js';
import { pasoCoche } from '../systems/fisicaCoche.js';
const col = new Colisiones(), o = { x: 0, y: 1.7, z: 0, th: 0 };
assert.equal(ve(o, { x: 0, y: 1.3, z: 10 }, 18, .6, col), 10); assert.equal(ve(o, { x: 0, y: 1.3, z: -10 }, 18, .6, col), null, 'a la espalda no'); assert.equal(ve(o, { x: 0, y: 1.3, z: 20 }, 18, .6, col), null, 'lejos no'); assert.equal(enCono({ ...o, th: Math.PI - .1 }, { x: -1, z: -9 }, 18, .4) > 9, true, 'cruce de ±180°');
col.caja(0, 5, 4, 1, 1); assert.equal(ve(o, { x: 0, y: .75, z: 5.8 }, 18, .6, col), null, 'agachado tras un muro bajo no'); assert(ve(o, { x: 0, y: 1.6, z: 10 }, 18, .6, col) != null, 'de pie sí');
assert(ritmoSospecha(1, 2, 18) > ritmoSospecha(1, 15, 18));
const b = new Busqueda(), e = (x = {}) => ({ visto: false, oculto: false, ropa: 0, coche: null, pos: { x: 0, z: 0 }, huye: true, ...x }), pasa = (s, x) => { for (let i = 0; i < s * 20; i++) b.paso(.05, e(x)); };
assert.equal(b.estrellas, 0); b.delito('sospechoso'); assert.equal(b.estrellas, 1); b.delito('agredirPolicia'); assert.equal(b.estrellas, 2); b.delito('matarPolicia'); assert.equal(b.estrellas, 4); b.delito('matarPolicia'); assert.equal(b.estrellas, 5);
pasa(60, { visto: true }); assert.equal(b.estrellas, 5, 'visto no baja');
const baja = (x) => { const s = b.estrellas; let t = 0; while (b.estrellas === s && t < 200) { b.paso(.05, e(x)); t += .05; } return t; };
b.calor = 70; b.tSin = 0; const normal = baja(); b.calor = 70; b.tSin = 0; const oculto = baja({ oculto: true }); b.calor = 70; b.tSin = 0; const disf = baja({ ropa: 1 }); console.log('3→2 estrellas (s): normal', normal.toFixed(1), 'oculto', oculto.toFixed(1), 'disfraz', disf.toFixed(1)); assert(oculto < normal && disf < normal);
b.calor = 70; b.paso(.1, e({ visto: true, ropa: 1 })); assert(!b.disfrazado(1, null), 'si te ven con la ropa nueva, ya la conocen'); assert(b.disfrazado(2, null)); assert(b.disfrazado(1, {}), 'coche que no conocen');
pasa(400); assert.equal(b.estrellas, 0);
b.calor = 26; pasa(2000, { visto: true }); assert.equal(b.estrellas, 4, 'huir a la vista no llega a 5');
// IA: por las calles hasta un cruce lejano
let n = [0, 0], k = 0; while ((n[0] !== 6 || n[1] !== 5) && k++ < 30) n = siguiente(n, [6, 5]); assert.equal(k, 11);
const c = { x: -280, z: -280, th: 2, vx: 0, vz: 0, giro: 0, v: 0 }; let cru = [0, 0], de = null, t = 0; const D = [4, 4];
while (t < 90 && Math.hypot(c.x - pos(D).x, c.z - pos(D).z) > 14) { if (Math.hypot(pos(cru).x - c.x, pos(cru).z - c.z) < 13) { de = cru; cru = siguiente(cru, D) || D; } pasoCoche(c, pilota(c, de ? carril(de, cru, 4) : pos(cru), 21, 1 / 60), 1 / 60); t += 1 / 60; }
console.log('patrulla: 640 m por calles en', t.toFixed(0), 's'); assert(t < 70);
console.log('OK fase 3');
