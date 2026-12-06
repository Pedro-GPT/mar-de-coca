// Robo en casas: puertas en la calle, objetos dentro y la entrada/salida (los cálculos, en robo.js)
import * as THREE from 'three';
import { CASAS, SITIOS, MAX_BOTIN, ESPERA_CASA, FORZAR, plan, coger } from './robo.js';
// Parte del juego (con Three.js): puertas en la calle, objetos dentro y la entrada/salida
export class Robo {
  constructor({ escena, D, jug, ley, mm, sonido }) {
    Object.assign(this, { escena, D, jug, ley, mm, sonido, dentro: null, t: 0, robadas: new Map(), reloj: 0 });
    // Las casas que se pueden robar son puertas marrones de verdad de los edificios (ciudad.portales): para cada sitio de CASAS,
    // la más cercana que dé a una acera libre. El punto de la casa queda en la acera, 1,27 m delante de la puerta
    const col = ley.ciudad?.col, P = ley.ciudad?.portales || [];
    const libre = (q) => { const r = { ...q }; col.resolver(r, .34); return Math.hypot(r.x - q.x, r.z - q.z) < .05; };
    const elegidas = []; this.casas = CASAS.map(([x0, z0]) => {
      const l = P.map(p => ({ p, d: Math.hypot(p.x - x0, p.z - z0) })).sort((a, b) => a.d - b.d);
      for (const { p } of l) { const f = { x: Math.sin(p.th), z: Math.cos(p.th) }, q = { x: p.x + f.x * 1.27, z: p.z + f.z * 1.27 };
        if (col && libre(q) && libre({ x: p.x + f.x * .5, z: p.z + f.z * .5 }) && !elegidas.some(c => Math.hypot(c[0] - q.x, c[1] - q.z) < 20)) { const c = [+q.x.toFixed(2), +q.z.toFixed(2), p.th]; elegidas.push(c); return c; } }
      return [x0, z0, 0];
    });
    for (const [x, z] of this.casas) {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(.7, .045, 8, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe08a2e })); aro.position.set(x, .2, z); escena.add(aro); } // aro naranja: esta puerta se puede forzar
  }
  _malla(id) {
    const g = new THREE.Group(), c = (a, h, f, color, y = 0, z = 0, em) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, h, f), new THREE.MeshStandardMaterial({ color, roughness: .5, ...(em ? { emissive: em, emissiveIntensity: .4 } : {}) })); o.position.set(0, y + h / 2, z); o.castShadow = true; g.add(o); };
    if (id === 'tv') { c(1.1, .66, .07, 0x111214, .08, 0, 0x203040); c(.3, .08, .2, 0x111214); }
    else if (id === 'consola') c(.34, .08, .28, 0xe8e8e8);
    else if (id === 'portatil') { c(.36, .02, .25, 0x8a8f96); c(.36, .24, .015, 0x2a2d31, .02, -.12, 0x334455); }
    else if (id === 'joyas') { c(.26, .12, .18, 0x7a1f2b); c(.26, .03, .18, 0xd4af37, .12); }
    else if (id === 'cuadro') { c(.9, .65, .04, 0x6b4a2a); c(.78, .53, .05, 0x3f7f9f, .06, .005); }
    else c(.12, .03, .09, 0x4a2c1a);
    return g;
  }
  paso(dt) {
    this.dt = dt; this.reloj += dt; const d = this.dentro; if (!d) return;
    if (d.plan.alarma && !d.suena && (d.t += dt) > d.plan.tAlarma) { d.suena = true; this.sonido?.pon('alarma'); this.ley.di('¡Ha saltado la alarma! Coge lo que puedas y sal.'); }
  }
  // Igual que ley.interaccion: true si se ha usado E. libre: sin misión en curso
  interaccion(j, en, libre) {
    const D = this.D.casa, d = this.dentro;
    if (d) {
      if (j.modo !== 'pie') return false;
      const sal = Math.hypot(j.x - D.x, j.z - (D.z + 4.4)) < 1.4;
      if (sal) { j.aviso = 'E: salir de la casa'; if (en.pulsada('KeyE')) this.salir(); return true; }
      const o = d.objetos.find(o => o.malla && Math.hypot(j.x - (D.x + SITIOS[o.id][0]), j.z - (D.z + SITIOS[o.id][1])) < 1.3); if (!o) return false;
      const lleno = !o.dinero && (j.inv.botin?.length || 0) >= MAX_BOTIN; j.aviso = lleno ? `No te cabe más (${MAX_BOTIN} objetos): véndelo en el mercado negro` : `E: coger ${o.nombre}`;
      if (!lleno && en.pulsada('KeyE')) { const msg = coger(j, o); D.g.remove(o.malla); o.malla = null; this.sonido?.pon('compra'); this.ley.di(msg); }
      return true;
    }
    if (j.modo !== 'pie') return this._suelta();
    const c = this.casas.find(([x, z, th]) => Math.hypot(j.x - x, j.z - z) < 1.8 || Math.hypot(j.x - (x - Math.sin(th) * 1.27), j.z - (z - Math.cos(th) * 1.27)) < 1.6); if (!c) return this._suelta(); // en el aro o pegado a la puerta
    // Con una misión en curso también se puede: la misión queda para luego (main.js: pausaMision / retomaMision)
    const deja = !libre && this.mision?.(); const extra = deja ? ` (la misión «${deja}» queda para luego)` : '';
    if (this.ley.b.estrellas) { j.aviso = 'Con la policía detrás no puedes entrar a robar'; return false; }
    const k = c.join(','), falta = ESPERA_CASA - (this.reloj - (this.robadas.get(k) ?? -1e9)); if (falta > 0) { j.aviso = `Ya has robado aquí. Vuelve dentro de ${Math.ceil(falta / 60)} min`; return true; }
    if (!en.tiene('KeyE')) { this.t = 0; j.aviso = 'Mantén E: forzar la puerta y entrar a robar' + extra; return true; }
    if ((this.t += this.dt || 1 / 60) >= FORZAR) { this.t = 0; if (!libre) { this.pausaMision?.(); this.cortada = true; } this.entrar(c); return true; }
    const q = Math.round(this.t / FORZAR * 8); j.aviso = 'Forzando la cerradura… ' + '▮'.repeat(q) + '▯'.repeat(8 - q); if (Math.random() < .05) this.sonido?.pon('recarga'); return true;
  }
  _suelta() { this.t = 0; return false; }
  entrar(c) {
    const D = this.D.casa, p = plan(); this.dentro = { casa: c, plan: p, objetos: p.objetos.map(o => ({ ...o })), t: 0, suena: false };
    for (const o of this.dentro.objetos) { const [x, z, y] = SITIOS[o.id]; o.malla = this._malla(o.id); o.malla.position.set(x, y, z); D.g.add(o.malla); }
    this.mm.interior({ lugar: 'casa', entra: [0, 3.6] }); this.sonido?.pon('puerta'); this.ley.di(`Estás dentro. Hay ${p.objetos.length} cosas de valor. Sal por la puerta cuando acabes.`);
  }
  salir() {
    const d = this.dentro; this.dentro = null; for (const o of d.objetos) if (o.malla) this.D.casa.g.remove(o.malla);
    this.mm._fuera(); this.robadas.set(d.casa.join(','), this.reloj); this.sonido?.pon('puerta');
    if (this.cortada) { this.cortada = false; this.retomaMision?.(); } // Salvatierra vuelve a llamar
    if (d.suena) { this.mm.poner({ estrellas: 2 }); this.ley.di('La policía llega por la alarma. ¡Escapa!'); }
    else if (d.plan.vecino) { this.mm.poner({ estrellas: 1 }); this.ley.di('Un vecino te ha visto salir y ha llamado a la policía.'); }
    else this.ley.di(`Sales sin que nadie te vea. Llevas ${this.jug.inv.botin?.length || 0} objetos para vender en el mercado negro.`);
  }
}
