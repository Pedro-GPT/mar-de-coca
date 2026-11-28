// Recorre todas las ramas de las misiones con un mundo falso: node tests/fase5.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Misiones, valida, salidas, Cancelada } from '../systems/misiones.js';
import { Partida } from '../systems/partida.js';
const lee = (f) => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), M = lee('missions/indice.json').map(f => lee('missions/' + f));
class Falso { // responde según una lista de elecciones
  constructor(p, el) { Object.assign(this, { seg: 0, p, el, i: 0, abiertas: [], dinero_: 250, estrellas: 0, visto: [] }); const yo = this; this.mundo = { jug: { get dinero() { return yo.dinero_; }, set dinero(v) { yo.dinero_ = v; } } }; }
  get dinero() { return this.dinero_; }
  _elige(n) { const k = this.el[this.i++] ?? 0; this.abiertas.push(n); return k; }
  decision(n) { this.seg += 8; const o = n.opciones[this._elige(n.opciones.length)]; this.p.aplica(o.efectos, this.mundo); return o; } vender(n) { this.seg += n.n * 25; return this._elige(2) === 0; }
  fin(n) { this.dinero_ += n.pago || 0; }
}
// Duración estimada de cada paso, en segundos (para comprobar que las misiones son cada vez más largas)
const lleva = (f, n, v) => { const d = Math.hypot(n.punto[0] - f.pos[0], n.punto[1] - f.pos[1]); f.pos = n.punto; return d / v; };
const DUR = { ir: (n, f) => 3 + lleva(f, n, n.aPie ? 4.5 : 11), interactuar: (n, f) => 4 + lleva(f, n, 4.5), mantener: (n, f) => n.seg + lleva(f, n, 4.5), esperar: (n) => n.seg, perder: () => 45, combate: (n) => n.rivales.length * 14,
  dialogo: (n) => n.lineas.length * 3.5, llamada: (n) => n.lineas.length * 3.5,
  interior: (n, f) => { f.fuera = f.pos; f.pos = [1820 + n.entra[0], n.entra[1]]; return 0; }, salir: (n, f) => { f.pos = f.fuera; return 0; } };
for (const t of ['mensaje', 'escena', 'interior', 'salir', 'poner', 'final', ...Object.keys(DUR)]) Falso.prototype[t] = function (n) { if (!this.pos) this.pos = [30, 214]; this.seg += DUR[t]?.(n, this) || 0; };
async function ramas(m, inicial) { // enumera todas las combinaciones de elecciones
  const res = []; let el = [];
  for (let k = 0; k < 5000; k++) { const p = new Partida(null); Object.assign(p.marcas, inicial.marcas); p.confianza = inicial.confianza ?? 50; const f = new Falso(p, el), r = await new Misiones(f, p).corre(m); res.push({ r, p, dinero: f.dinero_, juego: f.seg }); const c = f.abiertas.map((n, i) => [el[i] ?? 0, n]); while (c.length && c.at(-1)[0] + 1 >= c.at(-1)[1]) c.pop(); if (!c.length) return res; c.at(-1)[0]++; el = c.map(q => q[0]); }
  throw new Error('demasiadas ramas');
}
assert.equal(M.length, 10); assert(M.at(-1).finales && M.slice(0, -1).every(m => !m.finales), 'solo la última misión tiene finales');
const INI_FINAL = [{ marcas: { traidor: true } }, { confianza: 10 }, { confianza: 80 }, { confianza: 50 }, { confianza: 50, marcas: { chaval_leal: true } }, { confianza: 50, marcas: { chaval_resentido: true } }], media = [];
for (const m of M) {
  valida(m); const al = new Set([m.inicio]), cola = [m.inicio]; while (cola.length) for (const s of salidas(m.pasos[cola.pop()])) if (!al.has(s)) { al.add(s); cola.push(s); }
  for (const id in m.pasos) assert(al.has(id), `${m.id}: paso suelto ${id}`);
  assert(Object.values(m.pasos).some(n => n.tipo === 'dialogo') && Object.values(m.pasos).some(n => n.tipo === 'decision'), m.id);
  for (const n of Object.values(m.pasos)) { if (n.escena) lee(`scenes/datos/${n.escena}.json`); if (n.tipo === 'decision') for (const o of n.opciones) assert(o.resumen && o.texto, m.id); if (n.final) assert(m.finales[n.final], n.final); }
  const ini = m.finales ? INI_FINAL : [{}], sal = {}; let n = 0, jugado = 0;
  for (const i of ini) for (const q of await ramas(m, i)) { n++; jugado += q.juego; const k = q.r.resultado || q.r.final; sal[k] = (sal[k] || 0) + 1; }
  media.push(jugado / n); console.log(m.id, m.titulo, '·', n, 'ramas ·', (jugado / n / 60).toFixed(1), 'min de media ·', JSON.stringify(sal));
  if (m.finales) for (const f of ['trono', 'huida', 'prision', 'ejecucion']) assert(sal[f], 'final inalcanzable: ' + f); else for (const f of ['limpio', 'problemas']) assert(sal[f], m.id + ' sin ' + f);
}
// ¿Se puede llegar a cada camino de la misión 5 jugando de la 1 a la 4?
let max = 50, min = 50, tra = false; { let est = [{ c: 50, t: false }]; for (const m of M.slice(0, -1)) { const nu = new Map(); for (const e of est) for (const q of await ramas(m, { confianza: e.c, marcas: e.t ? { traidor: true } : {} })) nu.set(q.p.confianza + ',' + !!q.p.marcas.traidor, { c: q.p.confianza, t: !!q.p.marcas.traidor }); est = [...nu.values()]; } const s = est.filter(e => !e.t).map(e => e.c); max = Math.max(...s); min = Math.min(...s); tra = est.some(e => e.t); }
for (let k = 4; k < media.length; k++) assert(media[k] > media[k - 1], `la misión ${k + 1} debería durar más que la ${k}`);
console.log('Confianza al llegar a la última misión: de', min, 'a', max); assert(max >= 75 && min <= 25 && tra);
// Cortar una misión
{ const p = new Partida(null), f = new Falso(p, []), x = new Misiones(f, p); f.dialogo = () => new Promise(r => setTimeout(r, 5)); const q = x.corre(M[0]); x.corta(); await assert.rejects(q, Cancelada); }
console.log('OK fase 5');
