// Carnet de conducir por puntos. Sin Three.js.
// Empiezas con 12; los accidentes quitan puntos; con 0 te lo retiran y conducir llama la atención de la policía.
export const CARNET = { inicial: 12, max: 15, curso: { precio: 300, puntos: 6 }, nuevo: { precio: 900, puntos: 8 } };
export const PERDIDA = { choque: 2, atropello: 4, policia: 3 };
const VENTANA = 2.5; // s: un mismo accidente (varios golpes seguidos) cuenta una vez, con la pérdida mayor
// j: {puntos, _acc}; t: reloj en segundos. Devuelve los puntos que se pierden ahora (0 si es el mismo accidente)
export function accidente(j, tipo, t) {
  const p = PERDIDA[tipo] || 0, a = j._acc;
  if (a && t - a.t < VENTANA) { const extra = Math.max(0, p - a.p); a.t = t; if (!extra) return 0; a.p = p; return quita(j, extra); }
  j._acc = { t, p }; return quita(j, p);
}
const quita = (j, n) => { const antes = j.puntos; j.puntos = Math.max(0, j.puntos - n); return antes - j.puntos; };
export const retirado = (j) => j.puntos <= 0;
export const texto = (j) => retirado(j) ? 'Carnet retirado' : `Carnet: ${j.puntos} puntos`;
