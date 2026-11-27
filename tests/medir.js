// Medidas de dificultad (consola del navegador): (await import('/tests/medir.js')).medir()
import { pilota, vecinos, carril, pos } from '../systems/rutas.js';
const W = ms => new Promise(r => setTimeout(r, ms));
export async function medir() {
  const J = __J, { jug, ley, mis, mm, cine, en, cam, coches } = J, R = {}; J.ren.setAnimationLoop(null); J.juega(); mis.corta(); const ls = ley.alAcabar; ley.alAcabar = () => { };
  // Huida en coche girando al azar, con una patrulla a 26 m
  const huida = async (est) => {
    ley.limpia({ x: 30, z: 214 }); mm.despeja(); const c = coches[5]; Object.assign(c, { x: -30, z: 37.8, th: -Math.PI / 2, vx: 0, vz: 0, v: 0 }); jug.coche = c; jug.modo = 'coche'; jug.anim.pon('conducir');
    let a = [4, 4], b = [3, 4], t = 0, v = 0, n = 0; ley.b.calor = [0, 1, 25, 60, 110][est] + 3; ley.b.desc = { ropa: jug.ropa, coche: c }; ley.b.ultima = { x: c.x, z: c.z }; ley.patrullas.push(ley._coche(c.x + 26, c.z, -Math.PI / 2)); ley.visto = 2;
    while (t < 150 && ley.b.estrellas && jug.modo === 'coche') { if (Math.hypot(pos(b).x - c.x, pos(b).z - c.z) < 14) { const o = vecinos(b).filter(q => q[0] !== a[0] || q[1] !== a[1]); a = b; b = o[Math.floor(Math.random() * o.length)]; } const e = pilota(c, carril(a, b, 4), 28, 1 / 30); en.t.clear(); if (e.gas > 0) en.t.add('KeyW'); if (e.gas < 0) en.t.add('KeyS'); if (e.dir > .25) en.t.add('KeyA'); if (e.dir < -.25) en.t.add('KeyD'); if (e.mano) en.t.add('Space'); J.avanza(1 / 30); t += 1 / 30; n++; jug.vida = 100; ley.arresto = 0; if (ley.visto > 0) v++; if (n % 60 === 0) await W(0); }
    en.t.clear(); return [est, ley.b.estrellas ? 'no' : Math.round(t) + ' s', 'visto ' + Math.round(v / n * 100) + '%', ley.b.estrellas];
  };
  R.huida = []; for (const e of [1, 2, 2, 3, 3, 4, 4]) R.huida.push(await huida(e)); jug.coche = null; jug.modo = 'pie';
  // Atropello de un agente a varias velocidades
  R.atropello = []; for (const v of [5, 10, 15, 22]) { ley.limpia({ x: 30, z: 214 }); const p = ley.agentes[5], c = coches[6]; jug.coche = c; jug.modo = 'coche'; c.x = -40; c.z = 12; c.th = 0; p.pon(-40, 15.5, 'persigue'); for (let i = 0; i < 80 && p.estado !== 'caida'; i++) { c.th = 0; c.vx = 0; c.vz = v; p.x = -40; p.z = 18; J.simula(1 / 60); } const r = [Math.round(v * 3.6) + ' km/h', p.estado, Math.round(p.vida)]; Object.assign(c, { vx: 0, vz: 0, v: 0, x: 200, z: -280 }); for (let i = 0; i < 480; i++) { ley.arresto = 0; jug.vida = 100; J.simula(1 / 60); } r.push(p.estado === 'caida' ? 'muerto' : 'se levanta'); R.atropello.push(r); jug.modo = 'pie'; jug.coche = null; await W(0); }
  // Tiroteo de la misión 3 sin cubrirse
  const tir = async (err, cad) => { mis.corta(); mm.despeja(); ley.limpia({ x: 190, z: 262 }); await W(20); mis.control = null; J.campanaDesde(2, 'tiroteo'); await W(30); Object.assign(jug, { vida: 100, balas: 12, reserva: 90, modo: 'pie' }); let t = 0, ca = 0, q = 0; while (t < 90 && jug.modo === 'pie' && mis.paso === 'tiroteo') { ley.b.calor = 0; ley.arresto = 0; const r = mm.rivales.filter(p => p.viva).sort((a, b) => Math.hypot(a.x - jug.x, a.z - jug.z) - Math.hypot(b.x - jug.x, b.z - jug.z))[0]; if (r) { en.apunta = true; const c = J.cam3.position, dx = r.x - c.x, dz = r.z - c.z; cam.yaw = Math.atan2(dx, dz) + (Math.random() - .5) * err; cam.pitch = Math.atan2(c.y - (r.y + (r.agachada ? .7 : 1.1)), Math.hypot(dx, dz)) + (Math.random() - .5) * err; ca -= 1 / 30; if (ca < 0) { en.dispara = true; ca = cad; } if (!jug.balas) en.nuevas.add('KeyR'); } J.avanza(1 / 30); t += 1 / 30; if (++q % 10 === 0) await W(0); } en.apunta = false; const o = [Math.round(t) + ' s', jug.modo, Math.round(jug.vida), mm.rivales.filter(p => p.viva).length]; if (jug.modo === 'herido') { ley.fin = null; jug.modo = 'pie'; cine.corta(); } return o; };
  R.buena = []; R.media = []; for (let k = 0; k < 4; k++) { R.buena.push(await tir(.05, .5)); R.media.push(await tir(.12, .6)); }
  ley.alAcabar = ls; return R;
}
