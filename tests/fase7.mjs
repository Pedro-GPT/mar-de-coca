// Mercado negro, estanco, atraco libre al banco y venta por la calle (cálculos): node tests/fase7.mjs
import assert from 'node:assert/strict';
import { ARMAS, PAQUETES, TABACO, catalogo, compra } from '../systems/tienda.js';
import { atraco, dificultad } from '../systems/atraco.js';
import { valida, Misiones } from '../systems/misiones.js';
import { respuesta, precio, VENTA } from '../systems/calle.js';
import { Partida } from '../systems/partida.js';
import { guarda, carga, nueva, aplica } from '../systems/guardado.js';
const rico = () => ({ ...structuredClone(nueva()), dinero: 1e5 });
// Las armas del mercado negro no salen en la armería, y al revés
const ids = (t) => catalogo(t, rico()).map(a => a.id);
for (const k in ARMAS) { if (ARMAS[k].fabricada) { assert(!ids('negro').includes(k) && !ids('armas').includes(k), k + ' no se vende'); continue; } assert.equal(ids('negro').includes(k), !!ARMAS[k].negro, k); if (k !== 'pistola') assert.equal(ids('armas').includes(k), !ARMAS[k].negro, k); }
assert(Object.keys(ARMAS).filter(k => !ARMAS[k].blanca).length <= 9, 'las teclas 1-9 llegan a todas las armas de fuego');
for (const k in ARMAS) if (ARMAS[k].negro && !ARMAS[k].blanca) assert(ARMAS[k].precio > ARMAS.subfusil.precio, 'el mercado negro es más caro');
// Mercancía y tabaco: se compran por lotes y tienen tope
{ const j = rico(); for (let i = 0; i < 10; i++) compra('negro', 'paquetes', j); assert.equal(j.inv.paquetes, PAQUETES.max); assert.equal(j.dinero, 1e5 - PAQUETES.precio * PAQUETES.max / PAQUETES.lote);
  for (let i = 0; i < 10; i++) compra('estanco', 'tabaco', j); assert.equal(j.inv.tabaco, TABACO.max); }
// Atraco: misión válida y cada vez más difícil (nunca más fácil)
for (let n = 0; n < 20; n++) { const m = atraco(n); valida(m); assert(m.libre); const a = dificultad(n), b = dificultad(n + 1); for (const k of ['guardias', 'segCaja', 'estrellas', 'vidaGuardia']) assert(b[k] >= a[k], k + ' ' + n); assert(b.guardias + b.segCaja + b.estrellas + b.vidaGuardia > a.guardias + a.segCaja + a.estrellas + a.vidaGuardia); }
assert.equal(dificultad(0).guardias, 0); assert(dificultad(4).estrellas >= 4); assert(dificultad(5).guardias <= 5, 'caben en los 8 personajes de misión junto a 2 rehenes');
// El motor lo juega entero con un mundo falso y paga al final
{ const p = new Partida(null), j = { dinero: 0 }, hecho = [], mundo = { mundo: { jug: j }, dinero: 0, estrellas: 0 };
  for (const t of ['interior', 'mensaje', 'combate', 'mantener', 'interactuar', 'salir', 'poner', 'perder']) mundo[t] = async () => { hecho.push(t); };
  mundo.fin = async () => { hecho.push('fin'); }; mundo.decision = async (n) => { hecho.push('decision'); return n.opciones[0]; };
  const r = await new Misiones(mundo, p).corre(atraco(3)); assert.equal(r.resultado, 'problemas'); assert.equal(j.dinero, dificultad(3).pago); assert(hecho.includes('combate') && hecho.at(-1) === 'fin'); }
// Venta: más chivatos cuanto más vendes por la zona; precio dentro del rango
const reparto = (v) => { const c = { compra: 0, no: 0, chivato: 0 }; for (let i = 0; i < 1000; i++) c[respuesta(i / 1000, v)]++; return c; };
const a = reparto(0), b = reparto(8); console.log('venta (de 1000): al principio', a, '· tras 8 ventas', b);
assert(b.chivato > a.chivato && b.compra < a.compra && a.compra > 450); assert(reparto(100).chivato <= 400);
for (const r of [0, .5, 1]) { const q = precio(r); assert(q >= VENTA.precio[0] && q <= VENTA.precio[1]); }
// Guardado: atracos, mercancía y tabaco se conservan; valores raros se corrigen
{ const d = {}, al = { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; } }, p = new Partida(al), j = { equipa() { }, vistete() { } }; aplica(nueva(), p, j); p.atracos = 4; j.inv.paquetes = 17; j.inv.tabaco = 9; guarda(al, p, j);
  const LIM = { misiones: 5, armas: Object.keys(ARMAS), ropas: 6, coches: [] }, g = carga(al, LIM); assert.equal(g.atracos, 4); assert.equal(g.inv.paquetes, 17); assert.equal(g.inv.tabaco, 9);
  const o = JSON.parse(d.mdc_partida); o.atracos = -3; o.inv.paquetes = 'x'; o.inv.armas.push('rifle'); d.mdc_partida = JSON.stringify(o); const h = carga(al, LIM); assert.equal(h.atracos, 0); assert.equal(h.inv.paquetes, 0); assert(h.inv.armas.includes('rifle')); }
console.log('OK fase 7');
