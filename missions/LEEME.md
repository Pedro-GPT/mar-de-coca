# Misiones
`indice.json` lista las misiones en orden. Para añadir una: crea `m11.json` y apúntala antes de `m10.json`, que es la última y la única con `finales`.
La campaña tiene 10 misiones; de la 4 a la 10 cada una dura más que la anterior (`tests/fase5.mjs` lo estima en minutos y lo comprueba).
Cada misión es un grafo: `inicio` y `pasos`. Todo paso lleva `tipo` y, salvo `fin`/`final`, `sig`. Opcional en cualquiera: `efectos` {confianza, dinero, calor, marca} y `control: true` (punto de control).

| tipo | campos |
|---|---|
| dialogo | lineas [[quién, texto]] ("Tú" = jugador), lugar ("despacho" o "calle"), con (actor) |
| llamada / mensaje | lineas / quien, texto, dur |
| escena | escena (de scenes/datos), vars |
| decision | texto, segundos, opciones [{id, texto, resumen, peor, efectos, sig}] (2-4, una `peor`) |
| ir | objetivo, punto [x,z], radio, aPie, enCoche, sinPolicia; seg + fallo: tiempo límite |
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


Misiones opcionales: `secundarias/` (en la ciudad) y `carcel/` (en Cala Negra). Llevan `libre: true` y `punto` [x, z] (dónde se empiezan); las de la cárcel, `carcel: true`, coordenadas de la cárcel (x ≈ 2100) y solo `mensaje` (no `dialogo`). Efecto extra: `condena` (s de cárcel, + o −). `tests/fase9.mjs` las recorre.

## Decisiones y tareas que pasan de verdad
- `decision.durante`: lo que ocurre mientras decides, a cámara lenta y con la cámara mirando: `{"quien": "rehen1", "corre": [x, z]}` (o `"anda"`), `lento` (0.12 por defecto).
- `opcion.accion`: lo que hace tu personaje al elegir: `hablar`, `mano` (va y le da la mano), `espalda` (le da la espalda y se va; `metros`), `disparoTecho`, `matar`, `reducir` (`por: "companeros"` lo reducen ellos mientras sigues; si no, vas tú), `alarma` (le dejas llegar), `irA` (`a: [x, z]`). `quien`: el actor.
- Actores con nombre: `poner.actores: [[nombre, x, z, grados, anim]]`; en los interiores, los de `gente` se llaman `rehen0`, `rehen1`…; en Cala Negra, `flaco`, `cuervo`, `moncho`, `alcaide`, `martillo`, `bestia` y `ogro`. Paso `pelea` (Cala Negra): `rivales`, `vida`, y opcionales `luchador` (combate de ring), `jugadorEn` [x, z], `publico: true`, `motin: true`.
- `mantener.anim` (`pesas`, `caja`, `registrar`, `cargar`): al llegar, el personaje se coloca (`desde` [x, z], mirando a `mira`) y hace la tarea sin poder moverse. `barra`: qué barra de pesas coge (cárcel).
