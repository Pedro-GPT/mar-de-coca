// Cala Negra · modo historia, armas blancas, fabricar y personajes (cálculos): node tests/fase10.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FASES, DIAS, CAPITULOS, TUNEL, SITIO, nuevoEstado, avanza, siguienteFase, cava, pillado, guardiaEn, teOye, seAcerca, herramienta, finalTunel, FINALES } from '../systems/historia.js';
import { RECETAS, MATERIALES, fabricar, falta, recoge } from '../systems/fabricar.js';
import { ARMAS } from '../systems/tienda.js';
import { elegido, desbloqueado, nuevosDesbloqueos } from '../systems/personajes.js';
import { Misiones, valida, salidas } from '../systems/misiones.js';
import { Partida } from '../systems/partida.js';
import { atraco } from '../systems/atraco.js';
const lee = (f) => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
// ---- Días y fases ----
{ const e = nuevoEstado(); let dias = 0, r; for (let k = 0; k < 1e5 && r !== 'condena'; k++) { r = avanza(e, 1); if (r === 'dia') dias++; } assert.equal(e.final, 'condena'); assert.equal(dias, DIAS - 1); }
{ const e = nuevoEstado(); e.fase = 2; assert.equal(siguienteFase(e), 'dia'); assert.equal(e.dia, 2); assert.equal(e.fase, 0); }
// ---- Túnel y ronda ----
{ const e = nuevoEstado(); cava(e, 10, null); assert.equal(e.tunel, 0, 'sin herramienta no se cava'); cava(e, 10, 'cuchara'); const c = e.tunel; cava(e, 10, 'pala'); assert(e.tunel - c > c, 'la pala cava más que la cuchara');
  pillado(e); assert.equal(e.pillado, 1); pillado(e); pillado(e); assert.equal(e.final, 'traslado'); }
{ let oye = 0, libre = 0; for (let t = 0; t < TUNEL.guardia.periodo; t += .1) teOye(t) ? oye++ : libre++; assert(oye > 0 && libre > oye * 3, 'hay huecos para cavar sin que te oigan'); for (let t = 0; t < 60; t += .1) if (teOye(t)) assert(seAcerca(t), 'antes de oírte, se le oye acercarse'); }
assert.equal(guardiaEn(TUNEL.guardia.cruce + 1), null);
assert.equal(herramienta({ materiales: {} }), null); assert.equal(herramienta({ materiales: { cuchara: 1 } }), 'cuchara'); assert.equal(herramienta({ materiales: { cuchara: 1 }, herramientas: ['pala'] }), 'pala');
assert.equal(finalTunel({ h_juntos: true }), 'juntos'); assert.equal(finalTunel({}), 'solo'); for (const k of ['juntos', 'solo', 'camion', 'condena', 'traslado', 'motin', 'alcaide']) assert(FINALES[k]);
// ---- Fabricar ----
{ const inv = { materiales: {}, armas: ['punos'], herramientas: [] }; assert(!fabricar(inv, 'pincho').ok); recoge(inv, 'cuchara'); recoge(inv, 'cinta'); assert.deepEqual(falta(inv, 'pincho'), []); assert(fabricar(inv, 'pincho').ok); assert(inv.armas.includes('pincho')); assert.equal(inv.materiales.cuchara, 0); assert(!fabricar(inv, 'pincho').ok, 'no se fabrica dos veces');
  recoge(inv, 'sabana'); assert(falta(inv, 'cuerda').length); recoge(inv, 'sabana'); assert(fabricar(inv, 'cuerda').ok); assert(inv.herramientas.includes('cuerda')); }
for (const id in RECETAS) { for (const m in RECETAS[id].pide) assert(MATERIALES[m], m); if (RECETAS[id].tipo === 'arma') assert(ARMAS[id]?.blanca, id + ' tiene ficha de arma blanca'); }
for (const k in ARMAS) if (ARMAS[k].blanca) assert(ARMAS[k].alcance > 1 && ARMAS[k].dano > 0 && ARMAS[k].cad > 0, k);
// ---- Personajes ----
{ const L = lee('models/personajes.json'); assert.equal(L[0].id, 'pedro'); const mil = L.find(p => p.id === 'militar'); assert(mil?.desbloqueo?.mision && mil.especial);
  assert.equal(elegido(L, 'militar', []).id, 'pedro', 'bloqueado: se usa Pedro'); assert.equal(elegido(L, 'militar', ['militar']).id, 'militar'); assert.equal(elegido(L, 'nadie', []).id, 'pedro');
  assert.deepEqual(nuevosDesbloqueos(L, [], mil.desbloqueo.mision - 1), []); assert.deepEqual(nuevosDesbloqueos(L, [], mil.desbloqueo.mision), ['militar']); assert(desbloqueado(L[0], [])); }
// ---- Banco: el atraco puede empezar ya dentro ----
{ const m = atraco(2, 'aviso'); valida(m); assert.equal(m.inicio, 'aviso'); assert(!JSON.stringify(m.pasos[m.inicio]).includes('interior')); }
// ---- Capítulos: todas las ramas terminan ----
class Falso {
  constructor(p, el) { Object.assign(this, { p, el, i: 0, abiertas: [], estrellas: 0, dinero: 0 }); this.mundo = { jug: { dinero: 0 } }; }
  _elige(n) { const k = this.el[this.i++] ?? 0; this.abiertas.push(n); return k; }
  decision(n) { const o = n.opciones[this._elige(n.opciones.length)]; this.p.aplica(o.efectos, this.mundo); return o; }
  pelea() { return this._elige(2) === 0; } vender() { return this._elige(2) === 0; } ir(n) { return n.fallo ? this._elige(2) === 0 : true; } fin() { }
}
for (const t of ['dialogo', 'llamada', 'mensaje', 'charla', 'tener', 'escena', 'interactuar', 'mantener', 'esperar', 'perder', 'combate', 'interior', 'salir', 'poner', 'final']) Falso.prototype[t] ||= () => { };
async function ramas(m, marcas) { const res = []; let el = []; for (let k = 0; k < 3000; k++) { const p = new Partida(null); Object.assign(p.marcas, marcas); const f = new Falso(p, el); await new Misiones(f, p).corre(m); res.push(p.marcas); const c = f.abiertas.map((n, i) => [el[i] ?? 0, n]); while (c.length && c.at(-1)[0] + 1 >= c.at(-1)[1]) c.pop(); if (!c.length) return res; c.at(-1)[0]++; el = c.map(q => q[0]); } throw new Error('demasiadas ramas'); }
const caps = Object.values(CAPITULOS).flatMap(o => Object.values(o)); assert(caps.length >= 6);
const vistas = {};
for (const id of caps) {
  const m = lee(`missions/historia/${id}.json`); valida(m); assert(m.historia && m.carcel, id);
  const al = new Set([m.inicio]), cola = [m.inicio]; while (cola.length) for (const s of salidas(m.pasos[cola.pop()])) if (!al.has(s)) { al.add(s); cola.push(s); } for (const k in m.pasos) assert(al.has(k), `${id}: paso suelto ${k}`);
  for (const n of Object.values(m.pasos)) { assert(!['dialogo', 'escena'].includes(n.tipo), `${id}: en la cárcel, charla en vez de diálogo`); if (n.punto) assert(n.punto[0] > 2000, `${id}: punto fuera de la cárcel`); for (const r of n.rivales || []) assert(r[0] > 2000); }
  let n = 0; for (const ini of [{}, { h_flaco_amigo: true }, { h_norte: true }, { h_hermandad: true }, { h_solo: true }, { h_camion: true }, { h_respeto: true }, { h_luchador: true }, { h_caza_norte: true }]) for (const mk of await ramas(m, ini)) { n++; for (const k in mk) vistas[k] = true; }
  console.log(`${id} «${m.titulo}» · ${n} ramas`);
}
for (const k of ['h_norte', 'h_hermandad', 'h_solo', 'h_flaco_amigo', 'h_juntos', 'h_tunel_flaco', 'h_confisca', 'h_camion', 'h_fuga_camion', 'h_chivato', 'h_luchador', 'h_caza_norte', 'h_caza_hermandad', 'h_fuga_motin', 'h_reduccion', 'h_campeon_sale']) assert(vistas[k], 'decisión inalcanzable: ' + k);
// ---- Todas las decisiones pasan de verdad: suceso a cámara lenta o acción en el mundo, con actores que existen ----
{ const TIPOS = ['hablar', 'mano', 'espalda', 'disparoTecho', 'matar', 'reducir', 'alarma', 'irA', 'huir', 'rendirse', 'empujar', 'dejarIr', 'frenar', 'acelerar'], FIJOS = /^(rehen\d|comp\d|flaco|cuervo|moncho|toro|salvatierra|alcaide|martillo|bestia|ogro)$/;
  let n = 0; for (const d of ['missions', 'missions/secundarias', 'missions/carcel', 'missions/historia']) for (const f of fs.readdirSync(new URL('../' + d, import.meta.url)).filter(f => f.endsWith('.json') && f !== 'indice.json')) {
    const m = lee(`${d}/${f}`), propios = new Set(Object.values(m.pasos).flatMap(q => [...(q.actores || []).map(a => Array.isArray(a) ? a[0] : a.nombre)]));
    for (const [id, q] of Object.entries(m.pasos)) if (q.tipo === 'decision') { n++; assert(q.durante || q.opciones.some(o => o.accion), `${m.id}.${id}: decisión sin suceso ni acción`);
      for (const quien of [q.durante?.quien, ...q.opciones.map(o => o.accion?.quien)].filter(Boolean)) assert(propios.has(quien) || FIJOS.test(quien), `${m.id}.${id}: actor desconocido ${quien}`);
      for (const o of q.opciones) if (o.accion) assert(TIPOS.includes(o.accion.tipo), `${m.id}.${id}: acción desconocida ${o.accion.tipo}`); }
  }
  console.log(n, 'decisiones, todas con suceso o acción'); }
console.log('OK fase 10');
