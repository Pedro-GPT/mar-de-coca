# Escenas
`origen`: "calle" (calle más cercana al jugador) o "aqui". Cada plano puede cambiar de sitio con `decorado` (control, ficha, pasillo, muro, despacho) o `lugar` [x, z, grados].
- Posiciones [x, z] o [x, y, z] en metros, relativas al sitio: +x izquierda, +z delante.
- `dur` s · `si`/`sino` (condición) · `lento` · `rotulo` · `entra`/`sale` (fundidos) · `corte` (a negro) · `noche`, `exposicion`, `sol`, `luces` · `conservar` (deja la calle como está).
- `actores`: id (prota, lider, agente1-4, maton1-2, civil1-5), `de`, `a`, `espera`, `hasta`, `th` grados, `mira` (otro actor), `gira`+`giraT`, `anim`, `torso`, `torsoT` [t, anim], `luego` [t, anim], `esposas`, `arma`, `ropa` ("preso"); en vehículo: `en` + `asiento`.
- `vehiculos`: patrulla, patrulla2, furgon: `de`, `a`, `frena`, `th`.
- `camara`: `de`→`a`, `mira`→`miraA`, o `sigue` (actor), o `cara` (actor) + `dist` [ini, fin]; `en` (montada en vehículo), `giro`, `fov`, `lineal`.
- `sub`: [{t, dur, quien, texto}] con {variables}. `sonidos`: disparo, esposas, puerta, coche, sirena, latido, golpe.
