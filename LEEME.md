# Mar de Coca
Jugar en el navegador: https://pedro-gpt.github.io/mar-de-coca/ (Chrome o Firefox de ordenador; ratón y teclado).
Ubuntu: `cd mar-de-coca && python3 tests/servidor.py` y abrir http://localhost:8130 (Chrome o Firefox).
Necesita internet (Three.js r160 y modelo provisional se cargan de la red).

WASD mover · ratón cámara · clic dcho. apuntar · clic izq. disparar · R recargar · C agacharse · E coche ·
Shift correr · Espacio manos arriba (en coche: freno de mano) · Esc pausa · V visor de animaciones (flechas para cambiar).
Cerca de un contenedor verde, E para esconderse; en los círculos de colores, E para entrar: ropa (azul), armería (naranja), concesionario (verde), abogado (morado), mercado negro (rojo, tras una chatarrería del polígono) estanco (blanco) y autoescuela (amarillo).
Carnet por puntos: empiezas con 12 (máx. 15). Tras un accidente (choque −2, atropello −4, golpe a la policía −3) viene una patrulla en cuanto estás libre (sin misión ni persecución), te lleva a comisaría (escena "atestado") y allí te quitan los puntos. Con 0 te lo retiran y la policía te para si te ve conducir. Autoescuela: curso de +6 puntos o carnet nuevo. El carnet se ve en Pausa → Ver mi carnet (datos inventados; la foto, cuando exista el personaje).
Armas: 1-6 (escopeta, fusil y rifle solo en el mercado negro; el rifle hace zoom al apuntar). T: fumar / tirar el cigarrillo.
Fuera de las misiones: con mercancía del mercado negro, acércate a alguien que pasee y mantén E para ofrecerle (compra, pasa o llama a la policía).
Casas: hay 8 puertas de madera en el barrio y las afueras. Mantén E para forzarla, coge los objetos uno a uno (E; caben 4) y sal por la puerta. Algunas tienen alarma. Lo robado se vende en el mercado negro.
Misiones secundarias (opcionales, cuadrados amarillos en el mapa): carrera clandestina, el cobrador, coche por encargo y protección. Si salen mal, se pueden repetir.
Cárcel: al detenerte, si no pagas al abogado, cumples la condena jugando en Cala Negra (patio, celdas, comedor, taller). Misiones de la cárcel (círculos blancos): tabaco en el patio, respeto, el chivato y la fuga (necesita «Respeto»); acortan o alargan la condena. Al fugarte sales con 4 estrellas.
Banco del Litoral: E en la puerta para entrar como un cliente. Si sacas la pistola dentro, empieza el atraco ahí mismo: ve tú a la caja fuerte. Cada atraco trae más guardias, la caja tarda más y sale más policía. La partida se guarda sola al acabar cada misión y al salir de una tienda (si no hay misión en curso). Los botones de Pruebas no guardan.
Audio propio: `audio/LEEME.md`.
Escenas: apartado "Pruebas" de la portada; Enter salta una escena ya vista entera. Decisiones: teclas 1-4.
Esc: pausa e inventario (dinero, armas y cuál llevas, objetos, fabricar armas blancas con materiales, misiones y cosas pendientes).
Armas blancas: puños, navaja (mercado negro), pincho y porra (se fabrican). Q cambia de arma blanca; clic izquierdo golpea; botón derecho: guardia (con los puños para casi todo el daño de los golpes; con armas, solo la pose). Los presos también se cubren de tus golpes.
Personajes (menú): Pedro por defecto; el Militar se desbloquea al completar la misión 5. Para añadir uno: GLB en models/ y entrada en models/personajes.json.
Cala Negra · modo historia (menú): otra partida aparte. Mañana en el patio, tarde en taller y comedor, noche encerrado en la celda: dormir (cama) o cavar el túnel (rincón, mantén E) sin que te oiga la ronda. Compañero de celda (el Flaco), bandas (Norte, Hermandad o ir solo), materiales y peleas en el patio. Finales: túnel con el Flaco o solo, camión de la lavandería, cumplir condena o traslado.
Pruebas: `node tests/fase1.mjs`, `fase3.mjs`, `fase4.mjs`, `fase5.mjs`, `fase6.mjs`, `fase7.mjs`, `fase8.mjs`, `fase9.mjs` y `fase10.mjs`. En «Pruebas», el botón «Cárcel» te mete directamente. Misiones: `missions/LEEME.md`; en la portada, M1-M10 empiezan esa misión
