// Pruebas sin render de decisiones, condena y datos de escenas: node tests/fase4.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Partida, Decision, condena, texto, PENAS } from '../systems/partida.js';
import { DELITOS } from '../systems/busqueda.js';
import { CATALOGO } from '../animations/catalogo.js';
const dir = new URL('../scenes/datos/', import.meta.url), lee = (n) => JSON.parse(fs.readFileSync(new URL(n, dir), 'utf8'));
// Decisiones
const def = lee('decision_prueba.json'); let r = null; const D = () => new Decision(def, (o, t) => r = [o.id, t]);
let d = D(); d.elige(1); assert.deepEqual(r, ['parte', false]); d.elige(0); d.paso(99); assert.equal(r[0], 'parte', 'solo se elige una vez');
d = D(); r = null; d.paso(9.9); assert.equal(r, null); d.paso(.2); assert.deepEqual(r, ['nada', true], 'sin elegir: la peor'); d = D(); r = null; d.elige(7); assert.equal(r, null);
assert.throws(() => new Decision({ id: 'x', opciones: [{ id: 'a', peor: true }] })); assert.throws(() => new Decision({ id: 'x', opciones: [{ id: 'a' }, { id: 'b' }] }));
const m = new Map(), al = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, p = new Partida(al), jug = { dinero: 100 };
p.aplica(def.opciones[1].efectos, { jug }); assert.equal(jug.dinero, 400); assert.equal(p.confianza, 40); assert(p.marcas.sisa); p.aplica({ dinero: -9999, confianza: -999 }, { jug }); assert.equal(jug.dinero, 0); assert.equal(p.confianza, 0);
assert(!p.escenaVista('arresto')); p.marcaVista('arresto'); assert(new Partida(al).escenaVista('arresto'), 'se recuerda al volver a abrir'); m.set('mdc_vistas', '{roto'); new Partida(al); new Partida(null);
// Condena
for (const k in DELITOS) assert(PENAS[k], 'sin pena: ' + k);
const a = condena({ robo: 1 }), b = condena({ robo: 3, matarPolicia: 1 }); assert(b.meses > a.meses && a.conAbogado < a.meses && b.abogado > a.abogado); assert(condena({}).meses > 0); assert.equal(texto(25), '2 años y 1 mes'); console.log('Robo:', texto(a.meses), '· abogado', a.abogado, '€ | robos y homicidio:', texto(b.meses), '· abogado', b.abogado, '€');
// Escenas
const ACT = /^(prota|lider|agente[1-4]|maton[12]|civil[1-5])$/, SON = /^(disparo|esposas|puerta|coche|sirena|latido|golpe)$/, DEC = /^(control|ficha|pasillo|muro|despacho)$/;
for (const n of ['arresto', 'abatido', 'ejecucion', 'exito']) { const e = lee(n + '.json'); let dur = 0; e.planos.forEach((q, i) => { const o = n + ' ' + (i + 1); assert(q.dur > 0 && q.camara, o); dur += q.sino ? 0 : q.dur; if (q.decorado) assert(DEC.test(q.decorado), o); for (const a of q.actores) { assert(ACT.test(a.id), o + a.id); for (const k of [a.anim, a.torso, a.torsoT?.[1], a.luego?.[1]]) if (k) assert(CATALOGO[k], o + k); if (a.en) assert(q.vehiculos.some(v => v.id === a.en), o); else assert(a.de, o); } for (const s of q.sonidos || []) assert(SON.test(s.id), o); for (const s of q.sub || []) assert(s.t < q.dur, o); }); console.log(n, e.planos.length, 'planos,', dur.toFixed(0), 's'); }
console.log('OK fase 4');
