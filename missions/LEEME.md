# Misiones
`indice.json` lista las misiones en orden. Para añadir una: crea `m6.json` y apúntala (antes de la última, que termina la partida).
Cada misión es un grafo: `inicio` y `pasos`. Todo paso lleva `tipo` y, salvo `fin`/`final`, `sig`. Opcional en cualquiera: `efectos` {confianza, dinero, calor, marca} y `control: true` (punto de control).

| tipo | campos |
|---|---|
| dialogo | lineas [[quién, texto]] ("Tú" = jugador), lugar ("despacho" o "calle"), con (actor) |
| llamada / mensaje | lineas / quien, texto, dur |
| escena | escena (de scenes/datos), vars |
| decision | texto, segundos, opciones [{id, texto, resumen, peor, efectos, sig}] (2-4, una `peor`) |
| ir | objetivo, punto [x,z], radio, aPie, enCoche, sinPolicia |
| interactuar / mantener | objetivo, punto, radio, accion / + seg |
| esperar / perder | seg / (hasta 0 estrellas) |
| vender | n, precio, sitios, objetivo, sig, fallo |
| combate | rivales [[x,z]], vida, escapa [x,z], objetivo |
| interior / salir | lugar ("banco"), entra, gente |
| poner | coche [x,z,grados], color, companeros, estrellas, balas, vida, vars |
| si | cond {marca, sinMarca, confianzaMin, confianzaMax, dineroMin, estrellasMax}, sig, sino |
| fin | resultado (limpio, problemas, traicion), pago, reaccion |
| final | final (clave de `finales`), escena |

`node tests/fase5.mjs` comprueba que todas las ramas terminan y que no hay pasos sueltos.
