# Mar de Coca — plan por fases

| Fase | Qué se hace | Cómo se prueba |
|---|---|---|
| 1 | Ciudad, personaje provisional, 18 animaciones, cámara, controles, coche, HUD básico | `tests/fase1.mjs` + partida en navegador |
| 2 | Imagen → GLB con textura y rig → `models/protagonista.glb`; ajuste de escala y sombras | Visor de animaciones (V) con el modelo definitivo |
| 3 | Patrullas, conos de visión, ojo de sospecha, estrellas 0-5, helicóptero, control de carretera, esconderse/cambiar ropa o coche; tráfico y peatones | Simulación de detección en Node + partida |
| 4 | Motor de decisiones (2-4 opciones, 10 s) y de escenas por datos: arresto, trayecto, cárcel, abatido, ejecución (sin gore), condena | Cada escena lanzable desde un menú de pruebas |
| 5 | Misiones 1-10 en JSON (la 10 es la de los finales), reputación, compañeros y finales | Cada rama recorrida con decisiones forzadas |
| 6 | Menú, opciones, guardado automático, tiendas/abogado, sonido, pulido | Partida completa; Chrome y Firefox |

## Límites (dichos por adelantado)
- El realismo del protagonista depende del GLB, no del código. Un image-to-3D da parecido aproximado, sobre todo en la cara; no hay sincronía labial salvo que el GLB traiga blendshapes.
- Las animaciones generadas por código son correctas pero menos naturales que una captura de movimiento (p. ej. Mixamo). Se sustituyen sin tocar código: ver `animations/LEEME.md`.
- Conducción arcade, no simulación. Ciudad de bloques con texturas generadas: no alcanza el nivel gráfico de un GTA comercial.
- La mercancía son "paquetes" o "maletas", sin detalle alguno.
- Los módulos exigen servidor local (no vale abrir el archivo con doble clic).
