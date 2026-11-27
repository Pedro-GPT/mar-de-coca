// Ayudas para probar en la consola del navegador: await import('/tests/navegador.js')
export function prep() {
  const J = __J; J.ren.setAnimationLoop(null); J.juega(); J.ren.setPixelRatio(1); J.ren.setSize(512, 384, false); J.cam3.aspect = 4 / 3; J.cam3.updateProjectionMatrix();
  const h = document.createElement('canvas'); h.width = 1024; h.height = 768; h.style.cssText = 'position:fixed;inset:0;z-index:99;width:100%;height:100%;object-fit:contain;background:#000'; document.body.append(h);
  globalThis.F = i => { J.dibuja(); h.getContext('2d').drawImage(J.ren.domElement, (i % 2) * 512, (i >> 1) * 384, 512, 384); };
  globalThis.S = (s, ...k) => { k.forEach(x => { J.en.t.add(x); J.en.nuevas.add(x); }); for (let i = 0; i < s * 60; i++) J.simula(1 / 60); k.forEach(x => J.en.t.delete(x)); };
  globalThis.V = (x, y, z, tx, ty, tz, f, i) => { const a = J.cam3; a.position.set(x, y, z); a.fov = f; a.updateProjectionMatrix(); a.lookAt(tx, ty, tz); F(i); };
}
// Hoja con fotogramas de una escena: await hoja('arresto', {rendido: true}, [.5], x)
export async function hoja(id, ctx, fr = [.55], n = 0) {
  const J = __J; J.ren.setAnimationLoop(null); J.juega(); J.ren.setPixelRatio(1); J.ren.setSize(340, 220, false); J.cam3.aspect = 340 / 220; J.cam3.updateProjectionMatrix();
  let h = document.getElementById('hj'); if (!h) { h = document.createElement('canvas'); h.id = 'hj'; h.width = 1020; h.height = 1100; h.style.cssText = 'position:fixed;inset:0;z-index:99;width:100%;height:100%;object-fit:contain;background:#000'; document.body.append(h); }
  const g = h.getContext('2d'), ya = new Set(); let f0 = 0; J.simula(1 / 60); J.cine.pon(id, ctx); await new Promise(r => setTimeout(r, 300));
  while (J.cine.activo && f0++ < 6000) { J.avanza(1 / 30); const a = J.cine.activo; if (!a) break; for (const f of fr) { const k = a.i + ':' + f; if (ya.has(k) || a.t < a.p.dur * f) continue; ya.add(k); J.dibuja(); g.drawImage(J.ren.domElement, (n % 3) * 340, Math.floor(n / 3) * 220); g.fillStyle = '#ff0'; g.font = '14px sans-serif'; g.fillText(id + ' ' + (a.i + 1), (n % 3) * 340 + 6, Math.floor(n / 3) * 220 + 16); n++; } }
  return n;
}
