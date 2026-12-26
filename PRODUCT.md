# OfCourse

<!-- impeccable:product-schema 1 -->

## Propósito

Versión presencial con apoyo digital de un juego de coincidencias: todos escriben asociaciones y suman puntos cuando sus respuestas coinciden con las de otras personas.

## Usuarios y contexto

Personas reunidas en un mismo lugar. Usan un celular compartido para consultar tarjetas y reglas. Cada jugador escribe sus respuestas y puntajes en papel.

## Marca confirmada

- Nombre: **OfCourse**.
- Bajada: **Coincidir suma**.
- Identidad vintage bizarra argentina, con un ícono inspirado en Moria.
- Dirección visual y primer boceto en `DESIGN.md` y `assets/ofcourse-icon.svg`.

## Reglamento

Texto para el apartado de reglas en `REGLAMENTO.md`.

Decisiones: 3 rondas, hasta 6 respuestas de una palabra por ronda, sin repetir la palabra de la tarjeta ni usar derivados. Los jugadores pactan el tiempo y lo configuran en el cronómetro integrado. La puntuación se calcula y anota en papel: cada palabra válida suma un punto por cada otro jugador que coincidió.

## Alcance funcional de la primera versión

La lógica de juego de la app es seleccionar y mostrar tarjetas con palabras, temas o conceptos y controlar el tiempo con una cuenta regresiva configurable. No recibe ni procesa respuestas.

Propuesta de flujo para concretar ese alcance:

1. Inicio con la marca y las acciones «Jugar» y «Cómo se juega».
2. Antes de la primera ronda, el grupo configura la duración del tiempo de respuesta.
3. La primera tarjeta muestra la consigna en tamaño grande, el indicador «Ronda 1 de 3» y la cuenta regresiva junto a la tarjeta. Su ubicación exacta (arriba, abajo o al costado) se resolverá en el diseño según el espacio disponible.
4. Una persona pulsa «Iniciar» cuando todos están listos. El grupo escribe mientras corre la cuenta regresiva.
5. Al llegar a cero, la app muestra «¡Tiempo!». El grupo compara y puntúa en papel. La tarjeta permanece visible hasta que una persona avanza manualmente.
6. «Siguiente ronda» muestra una tarjeta nueva y prepara el cronómetro con la duración elegida. No se repiten tarjetas dentro de la misma partida.
7. Después de la tercera tarjeta, «Terminar partida» lleva a un cierre que invita a sumar los puntos en papel y permite volver a jugar.

Una partida nueva vuelve a seleccionar 3 tarjetas. No se exige historial de partidas anteriores.

## Cronómetro integrado

- Duración configurable por el grupo antes de empezar la partida; se aplica a las 3 rondas.
- Cuenta regresiva legible en formato minutos:segundos, visible junto a la tarjeta sin tapar la consigna.
- Inicio manual en cada ronda para que todos estén listos antes de contar.
- Al llegar a cero, se detiene y señala visualmente que terminó el tiempo.
- El vencimiento no cambia la tarjeta ni avanza de ronda: el grupo necesita tiempo para comparar y puntuar en papel.

## Contenido de las tarjetas

- Una consigna breve por tarjeta: palabra, tema o concepto.
- Contenido propio, redactado para OfCourse.
- Consignas que permitan múltiples asociaciones de una sola palabra.
- Español accesible para el público argentino.
- Mazo incluido por categorías seleccionables y modo opcional de generación por IA a partir de una temática propia.

## Fuera del alcance inicial

- Cuentas y perfiles de jugadores.
- Salas, códigos de acceso y sincronización entre celulares.
- Carga de respuestas, validación de palabras y detección de coincidencias.
- Cálculo o registro digital de puntajes y rankings.

## Arquitectura y distribución confirmadas

PWA instalable y optimizada para celular, HTML/CSS/JavaScript modular con Vite. Modo clásico offline después de descargar la app, el catálogo, las fuentes y el PDF. Indicador de disponibilidad offline y actualizaciones fuera de partidas.

Catálogo por categorías en JSON ampliable. Configuración de tiempo entre 10 y 600 segundos. Partida y preferencias locales, sin puntajes digitales.

IA opcional y configurable: categoría personalizada enviada a un servicio Node.js/Fastify con proveedor intercambiable (servidor local inicialmente; Bedrock u otro después). Edición pública con IA apagada por defecto. Lo generado no se añade automáticamente al mazo público.

Planilla PDF A4 blanco y negro, dos planillas por hoja, tres rondas de seis palabras y puntaje junto a cada una. Alternativa de copiarla a mano.

Gitea principal y copia sincronizada a GitHub. GitHub Pages para compartir la edición clásica; copia local y servicio IA en Mercurio mediante Docker/Caddy. Edición pública desplegada en `https://emdam.github.io/ofcourse/` desde el repositorio `emdam/ofcourse`. Gitea ya aloja el repositorio principal privado y su runner despliega en Mercurio. La conexión real a Ollama está habilitada en la edición local, en `https://192.168.1.59:8443/ofcourse/`. La copia pública conserva la IA apagada y se actualiza con un push explícito a GitHub; no hay réplica automática configurada.

Detalles en `docs/ARQUITECTURA.md`, `docs/PLAN.md` y `docs/GUIA_DESPLIEGUE.md`.


## Ampliación del mazo y cambio de tarjeta

El catálogo tiene 200 tarjetas en 9 categorías, incluyendo 40 personajes argentinos como Messi, Maradona, Fangio, Colapinto, Minguito, Francella, Susana Giménez y Mirtha Legrand.

Cada ronda tiene «Cambiar tarjeta» arriba de la consigna. Solo funciona con el cronómetro detenido (antes de empezar o al terminar). Mantiene la ronda, prepara el tiempo completo y evita reutilizar tarjetas mostradas, descartadas o reservadas para otras rondas. La reserva usa las categorías elegidas y se guarda con la partida; funciona offline. La IA prepara una tanda de 12 consignas para contar con recambios de la temática propia.


## Pantalla encendida durante el cronómetro

La app solicita Screen Wake Lock mientras corre una ronda y la página está visible. Lo libera al terminar, salir de la partida, ocultar la app o abandonar la página. Al volver a una ronda vigente o restaurarla después de recargar, vuelve a solicitar el bloqueo. Nunca prolonga una ronda vencida.

El estado se informa junto al juego: confirmación de pantalla encendida o aviso si el navegador/sistema no admite la solicitud. Requiere un contexto seguro (HTTPS o localhost); el sistema puede rechazarlo por sus políticas de energía. No se modifican los ajustes globales del celular.


## Interfaz simplificada aprobada

Inicio compacto con marca y «Coincidir suma», resumen de categorías elegidas, Configurar, duración y Jugar. Configurar abre un panel lateral con cambios en borrador, confirmación con Listo y selección mínima de una categoría.

La carta de papel ocupa el centro de la ronda; el reloj se ubica debajo, sin instrucciones al costado. Cambiar permanece disponible únicamente con el reloj detenido y reserva disponible. Las instrucciones completas se consultan en Reglas.

Las confirmaciones y errores se integran al estilo de la app. Estado offline e instalación quedan disponibles en Opciones de la app; los fallos importantes siguen visibles. Ilustraciones propias del catálogo representan solo la consigna y están incluidas para uso offline. No se generan imágenes durante la partida; el resto de cartas conserva una versión tipográfica.


## Identidad Imprenta party

El usuario eligió el segundo boceto para devolver carácter a la app: verde petróleo, coral, mostaza, crema y marcos de tinta. El inicio usa un encabezado de imprenta con la diva propia, rótulos en globos y una acción Jugar dominante. Durante la ronda el encabezado se compacta para preservar carta y reloj. No cambia el alcance del juego ni la selección de categorías. Los recursos visuales se incluyen en la descarga offline.

El pie de navegación permanece al borde inferior cuando sobra espacio y sigue al contenido cuando la página es más larga, sin taparlo.


## Ayudas de categorías e ilustraciones ampliadas

Cada categoría ofrece un botón de información independiente de su checkbox. Despliega una explicación breve y tres ejemplos reales de tarjetas, dentro del panel existente y de a una categoría por vez. Consultar o cerrar la ayuda no cambia la selección. El catálogo guarda las descripciones y ejemplos y permite usarlos offline.

El inicio centra su grupo de preparación entre la cabecera y el pie, con un pequeño abanico decorativo de tres cartas. Se elimina la línea divisoria entre categorías y duración. En pantallas bajas el adorno se reduce u oculta para preservar los controles. El pie sigue al borde inferior sin tapar páginas largas.

El mazo dispone de 24 ilustraciones propias: se agregan Empanada, Alfajor, Obelisco, Pizza, Café, Chocolate, Montaña, Perro, Gato, Flor, Televisión, Radio, Valija, Bicicleta, Guitarra y Tijera a las ocho anteriores. Se mantiene la asociación exacta de palabra y la alternativa tipográfica para consignas sin dibujo.


## Distribución final del inicio

Configuración primero: Categorías y Configurar se alinean en una misma fila y el contador queda debajo; duración conserva su campo asociado. Luego aparecen las cartas y Jugar juntos, con una separación breve entre ambos y más aire respecto de las opciones. Se conserva el footer abajo y se comprime el espacio decorativo en pantallas bajas. El ancho del formulario deja de depender de la altura de pantalla y se limita a 520px para mantener lectura y controles cómodos.


## Categoría Personalizado

Cada navegador/PWA dispone de un mazo manual local: Personalizado, accesible desde Configurar categorías. Admite nombres y frases breves, una tarjeta por renglón, hasta 500 tarjetas de 100 caracteres. Guarda escritura y tildes y omite repetidas sin distinguir tildes o mayúsculas. La regla de una palabra corresponde a las respuestas de los jugadores.

Funciona offline en la edición pública y en Mercurio, sin IA ni cuentas. Se puede seleccionar sola o mezclada; el conjunto necesita tres tarjetas distintas. Guardar o importar no la selecciona automáticamente. El mazo vacío se puede editar, pero no seleccionar. Editar o vaciar no modifica una partida ya iniciada.

Exportación e importación JSON versionada, combinación predeterminada y reemplazo explícito con vista previa. Los archivos se leen y descargan localmente; no se envían tarjetas al servidor. GitHub Pages, Mercurio y cada dispositivo conservan datos independientes. Las actualizaciones no borran el mazo; limpiar los datos del navegador puede hacerlo. Exportar permite respaldarlo y trasladarlo. Guardar contenido generado por IA sigue fuera de esta primera etapa.
