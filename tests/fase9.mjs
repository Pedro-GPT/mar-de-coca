// Robo de casas, misiones secundarias y cárcel jugable (cálculos): node tests/fase9.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CASAS, OBJETOS, SITIOS, MAX_BOTIN, plan, coger, valorBotin, CAJA, pista, BOLSA } from '../systems/robo.js';
import { CARCEL, Condena, tiempo, reloj } from '../systems/carcel.js';
import { Misiones, valida, salidas } from '../systems/misiones.js';
import { Partida } from '../systems/partida.js';
import { catalogo, compra } from '../systems/tienda.js';
import { nueva } from '../systems/guardado.js';
const lee = (f) => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
// ---- Robo ----
for (let i = 0; i < 200; i++) { let s = i * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280, p = plan(r); assert(p.objetos.length >= 3 && p.objetos.every(o => SITIOS[o.id] && OBJETOS[o.id])); assert(new Set(p.objetos.map(o => o.id)).size === p.objetos.length); }
{ const j = { dinero: 0, inv: {} }; const p = plan(() => .1); for (const o of p.objetos) coger(j, o); assert(j.inv.botin.length <= MAX_BOTIN); assert(j.dinero > 0, 'la cartera da dinero al momento');
  for (let k = 0; k < 6; k++) coger(j, { id: 'tv', nombre: 'el televisor', valor: 100 }); assert.equal(j.inv.botin.length, MAX_BOTIN, 'no caben más de ' + MAX_BOTIN);
  const t = { ...structuredClone(nueva()), dinero: 0 }; t.inv.botin = j.inv.botin; const v = catalogo('negro', t).find(a => a.id === 'botin'); assert.equal(v.precio, valorBotin(j.inv.botin)); assert(compra('negro', 'botin', t).ok); assert.equal(t.dinero, v.precio); assert.equal(t.inv.botin.length, 0); assert(!compra('negro', 'botin', t).ok, 'sin botín no se vende nada'); }
assert(CASAS.length >= 6);
{ const j = { dinero: 0, inv: { bolsa: true } }; for (let k = 0; k < 20; k++) coger(j, { id: 'tv', nombre: 'el televisor', valor: 100 }); assert.equal(j.inv.botin.length, BOLSA.cabe, 'con bolsa caben ' + BOLSA.cabe); }
// Caja fuerte: pistas cifra a cifra y, buscando a medias, siempre se abre dentro de los intentos
assert.deepEqual(pista('472', '472'), ['=', '=', '=']); assert.deepEqual(pista('472', '590'), ['-', '-', '+']);
for (let n = 0; n < 1000; n++) { const c = String(n).padStart(3, '0'); let lo = [0, 0, 0], hi = [9, 9, 9], k = 0, ok = false;
  while (k < CAJA.intentos && !ok) { const v = lo.map((a, i) => Math.floor((a + hi[i]) / 2)), s = pista(c, v.join('')); k++; ok = s.every(x => x === '='); s.forEach((x, i) => { if (x === '+') lo[i] = v[i] + 1; if (x === '-') hi[i] = v[i] - 1; }); }
  assert(ok, 'caja imposible: ' + c); }
{ let con = 0; for (let i = 0; i < 400; i++) { const p = plan(); if (p.caja) { con++; assert(p.caja.dinero >= 1200 && p.caja.dinero <= 1800 && p.caja.codigo.length === 3); } } assert(con > 120 && con < 320, 'cajas: ' + con); }
// ---- Condena ----
assert.equal(tiempo(0), CARCEL.min); assert.equal(tiempo(1e4), CARCEL.max); assert(tiempo(60) > tiempo(20)); assert.equal(reloj(125), '2:05');
{ const c = new Condena(40); const t0 = c.resta; c.suma(-30); assert.equal(c.resta, t0 - 30); c.suma(-1e4); assert.equal(c.resta, 5, 'nunca se sale en el acto'); assert(!c.paso(1)); assert(c.paso(10)); }
// ---- Misiones libres: todas las ramas terminan (el "ir" con tiempo puede fallar) ----
class Falso {
  constructor(p, el) { Object.assign(this, { p, el, i: 0, abiertas: [], dinero_: 1000, estrellas: 0 }); const yo = this; this.carcel = { activa: true, condena: new Condena(40) }; this.mundo = { jug: { get dinero() { return yo.dinero_; }, set dinero(v) { yo.dinero_ = v; } }, carcel: this.carcel }; }
  get dinero() { return this.dinero_; }
  _elige(n) { const k = this.el[this.i++] ?? 0; this.abiertas.push(n); return k; }
  decision(n) { const o = n.opciones[this._elige(n.opciones.length)]; this.p.aplica(o.efectos, this.mundo); return o; } vender() { return this._elige(2) === 0; }
  ir(n) { return n.fallo ? this._elige(2) === 0 : true; } fin() { }
}
for (const t of ['dialogo', 'llamada', 'mensaje', 'charla', 'tener', 'escena', 'interactuar', 'mantener', 'esperar', 'perder', 'combate', 'interior', 'salir', 'poner', 'final']) Falso.prototype[t] ||= () => { }; Falso.prototype.pelea ||= function () { return this._elige(2) === 0; };
async function ramas(m, marcas = {}) {
  const res = []; let el = [];
  for (let k = 0; k < 3000; k++) { const p = new Partida(null); Object.assign(p.marcas, marcas); const f = new Falso(p, el), r = await new Misiones(f, p).corre(m); res.push({ r, p, f }); const c = f.abiertas.map((n, i) => [el[i] ?? 0, n]); while (c.length && c.at(-1)[0] + 1 >= c.at(-1)[1]) c.pop(); if (!c.length) return res; c.at(-1)[0]++; el = c.map(q => q[0]); }
  throw new Error('demasiadas ramas');
}
for (const dir of ['secundarias', 'carcel']) {
  const L = lee(`missions/${dir}/indice.json`).map(f => lee(`missions/${dir}/${f}`)); assert(L.length >= 4, dir);
  for (const m of L) {
    valida(m); assert(m.libre && m.punto?.length === 2, m.id); assert(dir === 'carcel' ? m.carcel && m.punto[0] > 2000 : m.secundaria && m.punto[0] < 1000, m.id);
    const al = new Set([m.inicio]), cola = [m.inicio]; while (cola.length) for (const s of salidas(m.pasos[cola.pop()])) if (!al.has(s)) { al.add(s); cola.push(s); } for (const id in m.pasos) assert(al.has(id), `${m.id}: paso suelto ${id}`);
    for (const n of Object.values(m.pasos)) assert(!['dialogo', 'escena'].includes(n.tipo) || dir !== 'carcel', `${m.id}: en la cárcel no hay escenas de calle`);
    const R = [...await ramas(m), ...await ramas(m, { c_respeto: true })], sal = {}; for (const q of R) sal[q.r.resultado] = (sal[q.r.resultado] || 0) + 1;
    console.log(`${dir}/${m.id} «${m.titulo}» · ${R.length} ramas ·`, JSON.stringify(sal)); assert(sal.limpio, m.id + ' sin final bueno');
    if (m.id === 'c_fuga') { assert(R.some(q => q.p.marcas.fugado), 'la fuga se puede completar'); assert((await ramas(m)).every(q => !q.p.marcas.fugado), 'sin respeto no hay fuga'); }
    if (dir === 'carcel') assert(R.some(q => q.f.carcel.condena.resta !== q.f.carcel.condena.total) || m.id === 'c_fuga', m.id + ' no cambia la condena');
  }
}
console.log('OK fase 9');
