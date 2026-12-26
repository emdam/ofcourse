# Superficie de juego

Modo: Operate. Celular compartido sobre una mesa. Se conservan reglamento, respuestas en papel, PWA offline y servicio de IA opcional.

## Direction contract

THESIS: OfCourse se presenta como la tapa de un juego de mesa retro argentino; preparar la partida sigue requiriendo categorías, duración y Jugar.

OWN-WORLD: Dirección Imprenta party elegida por el usuario. Verde petróleo, coral, mostaza, crema y tinta berenjena. Grandes bloques de color, globos de imprenta, marcos de tinta y la diva propia. Se mantienen las fuentes locales y los controles HTML accesibles.

STORY: Reconocer el juego por su marca, configurar categorías en panel lateral y segundos, iniciar tres rondas. Carta y reloj conservan protagonismo durante el juego; reglas, papel, instalación y errores siguen disponibles.

FIRST VIEWPORT: Encabezado verde de borde a borde con cartel coral, diva sobre sello crema y OfCourse grande. Coincidir suma en un globo mostaza más pequeño. Categorías y Tiempo por ronda en rótulos verdes; Configurar mostaza, Jugar coral con marco de tinta. Pie mostaza pegado al borde inferior cuando el contenido es corto, en flujo normal cuando la página requiere desplazamiento. Configuración arriba y bloque de acción debajo: el mazo antecede a Jugar, separados por 20px. Categorías y Configurar comparten fila, el contador queda debajo; duración y campo están alineados. Sin línea divisoria entre categorías y duración. El formulario limita su ancho a 520px y reduce u oculta el adorno en pantallas bajas. En la partida, encabezado reducido para no empujar carta ni reloj.

FORM: seed: none (pinned). El usuario eligió «El 2», el boceto Imprenta party, tras comparar tres propuestas visuales. Referencia aprobada: exec-424177d2-82d0-4181-8ef4-cea5559fde4c.png. Se mantiene su composición y se adapta a controles reales y tamaños de dispositivo; no se usa el boceto como captura ni como fondo de una interfaz falsa.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance".

## Función conservada

Categorías usa borrador y confirmación con Listo; cerrar o Escape descartan. El reloj tiene inicio y avance manual; Cambiar se bloquea mientras corre. Partidas y preferencias persisten. Los errores son contextuales, el estado offline y la instalación se consultan en Opciones y los fallos importantes siguen visibles. Wake Lock conserva su ciclo de vida.

## Cartas e ilustraciones

Se amplían a 24 las placas vectoriales propias y su coincidencia exacta de consigna, con fallback tipográfico. La nueva paleta y los marcos se aplican al mazo. No se generan imágenes durante una partida ni se agregan respuestas sugeridas.


## Iteración aprobada: ayudas y mazo

El usuario aprobó «Ok, avanza» sobre la propuesta de centrar el bloque con un abanico de tres cartas, quitar la línea negra y agregar un botón de información por categoría. La ayuda se despliega dentro del mismo panel, una a la vez, sin modificar selección ni abrir otro modal. Cada categoría incluye descripción y tres ejemplos reales de tarjetas en el catálogo. Se agregan 16 ilustraciones con la técnica vectorial existente y sin objetos ajenos a la consigna. La cabecera Imprenta party, la ronda, el reloj y el footer al borde inferior conservan su comportamiento.


## Distribución final aprobada

Tras comparar dos bocetos, el usuario eligió configuración → cartas → Jugar y pidió acercar Jugar a las cartas para formar un bloque. El DOM mantiene este orden dentro del mismo formulario. Las opciones se agrupan arriba; el bloque de juego conserva un intervalo corto entre el mazo y la acción, con separación mayor respecto de la configuración. Los rótulos y acciones secundarias reducen su escala; el contador queda en la segunda fila del grupo de categorías. La identidad, el footer y la lógica de juego no cambian.


## Personalizado aprobado

El usuario aprobó implementar docs/PLAN_PERSONALIZADO.md. Se suma una categoría virtual local dentro del panel, con acceso a editor de una tarjeta por renglón. El editor, importación y confirmaciones usan vistas del mismo diálogo para no apilar modales. La selección de categorías se mantiene en borrador al editar. Crear o guardar no selecciona automáticamente la categoría. Se valida un mínimo de tres tarjetas únicas en el conjunto seleccionado. Se preservan la composición del inicio, el catálogo público, las partidas y el proveedor IA opcional. El almacenamiento y los archivos de respaldo son locales; los datos del usuario no se agregan a archivos publicados.


## Etiqueta de categoría en la carta

Refinamiento solicitado por el usuario: dar un fondo a la categoría de la carta. Se usa una etiqueta verde oscuro con texto crema y borde de tinta, dentro del marco de papel. Mantiene el nombre completo y puede crecer a varias líneas para temáticas propias. La consigna y la ilustración permanecen en un bloque central separado, sin agregar controles ni adornos que compitan con ellas. Conserva la identidad Imprenta party y la lógica de rondas.
