---
name: OfCourse
description: Coincidir suma. Imprenta party argentina, bloques de color y carta de papel.
colors:
  cream: "#fff0ce"
  ink: "#320a2a"
  wine: "#320a2a"
  teal: "#088683"
  teal-dark: "#08736f"
  coral: "#f44848"
  pink: "#f0b0a7"
  yellow: "#f8c51e"
  paper: "#fff9ed"
  muted: "#68434e"
  line: "#af8e79"
  control-border: "#320a2a"
  focus: "#9e2f59"
  error: "#922036"
  coral-hover: "#d92e35"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2.5rem, 6vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  wordmark:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "calc(var(--u) * 154)"
    fontWeight: 800
    letterSpacing: "-0.04em"
  card-word:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2rem, 7vw, 2.8rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  card-category:
    fontFamily: "DM Sans, sans-serif"
    fontSize: ".75rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "DM Sans, sans-serif"
    fontWeight: 400
    lineHeight: 1.6
  timer:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "2.8rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.035em"
rounded:
  compact: "7px"
  input: "9px"
  control: "12px"
  tools: "12px"
  playing-card: "14px"
spacing:
  small: "8px"
  medium: "12px"
  section: "24px"
  content-top: "32px"
components:
  button-primary:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.cream}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  button-primary-hover:
    backgroundColor: "{colors.coral-hover}"
  button-secondary:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  playing-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.playing-card}"
    padding: "18px 26px 24px"
    width: "100%"
  card-category:
    backgroundColor: "{colors.teal-dark}"
    textColor: "{colors.cream}"
    typography: "{typography.card-category}"
    rounded: "6px"
    padding: "6px 12px"
  duration-control:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "calc(var(--u) * 40)"
    padding: "calc(var(--u) * 20) calc(var(--u) * 15)"
  custom-textarea:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "12px"
    width: "100%"
  custom-save:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px"
  category-drawer:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    width: "min(100%, 400px)"
    height: "100dvh"
---

# Design System: OfCourse

## Overview

**Creative North Star: "Imprenta party"**

OfCourse adopta la dirección Imprenta party elegida por el usuario: tapa de juego de mesa retro argentino, grandes bloques de color, globos de imprenta, marcos de tinta y una diva propia. Verde petróleo, coral, mostaza y crema intensifican su origen vintage bizarro argentino. El nombre se escribe junto, con O y C mayúsculas; «Coincidir suma» acompaña la marca en un globo mostaza más pequeño.

La teatralidad se concentra en la cabecera y la preparación. Categorías, duración y Jugar siguen siendo controles reales, accesibles y directos. Durante la ronda, la cabecera se reduce y la carta de papel con reloj debajo recupera el protagonismo; las respuestas y los puntajes siguen en papel.

**Key Characteristics:**

- Cabecera verde de borde a borde, cartel coral inclinado y diva sobre sello crema.
- Fraunces de gran tamaño, contornos de tinta y mostaza para acciones secundarias.
- Preparación en una columna con escala de tablero adaptable.
- Carta de papel y reloj debajo, con cabecera compacta durante el juego.

### Dirección y voz de marca

Voz cómplice, argentina y teatral. «Obvio, mi amor», «Están en la misma» y «No coincidiste con nadie. Una mente incomprendida» conservan el origen de la exploración de marca; son ejemplos editoriales para revisar, no etiquetas obligatorias de interfaz. El alcance confirmado está en `PRODUCT.md` y el contrato de esta superficie en `docs/DISENO_SUPERFICIE.md`.

### Primer boceto del ícono

`assets/ofcourse-icon.svg` documenta el origen: caricatura vectorial inspirada en Moria, con melena voluminosa, anteojos enormes, aros dorados y labios protagonistas. Formas planas, fondo transparente y sin degradados. La referencia no implica participación ni respaldo de Moria. La marca anterior usaba `public/icons/face.svg`. La cabecera actual incorpora `public/brand/diva-party.png`: diva sobre sello crema, derivada de la dirección visual aprobada Imprenta party. El cartel coral propio es `public/brand/ribbon.svg`. La procedencia del PNG y del SVG se registra en `public/brand/PROVENANCE.md`. La referencia seleccionada por el usuario es `exec-424177d2-82d0-4181-8ef4-cea5559fde4c.png`; el ícono inicial se conserva como origen de marca, no como descripción de la cabecera actual.

### Paleta del ícono

La ilustración conserva su paleta propia: tinta berenjena `#241B29`, crema `#FFF0CE`, fucsia `#D93B72`, mostaza `#E9B44C`, durazno `#F4AA82` y terracota `#DA785E`. Estos valores pertenecen al ícono; los tokens de interfaz están en el frontmatter.

## Colors

Verde petróleo, coral y mostaza contrastan con crema y tinta berenjena: color pleno, marcos fuertes y espíritu de juego de mesa impreso.

- **Verde petróleo** (`teal`): cabecera de borde a borde y rótulos de preparación. `teal-dark` mantiene legibilidad en selección nativa, selector de modo activo y etiqueta de categoría en la carta.
- **Coral** (`coral`, `coral-hover`): cartel de marca y acción principal; el hover del botón intensifica el coral.
- **Mostaza** (`yellow`): globo de bajada, Configurar, acciones secundarias, indicador de ronda y pie.
- **Tinta berenjena** (`ink`): contornos, lectura y consigna. `wine` es un alias de implementación con el mismo valor, ya no un color vino independiente.
- **Crema y papel** (`cream`, `paper`): fondo cálido, marca y carta clara. `pink` apoya ilustraciones y el ejemplo de puntuación.
- **Lectura auxiliar y bordes** (`muted`, `line`, `control-border`): metadatos y separadores, con tinta para bordes de controles.
- **Foco y error** (`focus`, `error`): contorno de foco y errores persistentes junto a la acción.

## Typography

Fraunces 800 es la voz visible del juego; Fraunces 600 italic compone «Coincidir suma». DM Sans 400/600/700 sostiene controles, lectura y reloj. Las fuentes son locales y se incluyen en la caché offline.

- **Marca:** Fraunces 800, tamaño `calc(var(--u) * 154)`, interlínea 1, tracking −.04em, inclinación −5°, contorno y sombra de tinta. En juego se reduce a 2rem.
- **Bajada:** Fraunces 600 italic, tamaño `calc(var(--u) * 44)`, interlínea 1.1; en juego .65rem y en pantalla baja .6rem.
- **Rótulos:** Categorías usa Fraunces 800 con `max(20px, calc(var(--u) * 64))`; Configurar usa DM Sans con `max(1rem, calc(var(--u) * 42))`; Tiempo por ronda usa `max(19px, calc(var(--u) * 56))`, preservando el mínimo de lectura en pantallas angostas. Jugar usa 124 unidades del formulario, interlínea 1. Estos tamaños escalan con `--u`.
- **Lectura:** títulos `display`; subtítulos de 1.65rem con interlínea 1.15; párrafos DM Sans con interlínea 1.6.
- **Consigna:** `card-word`; sin placa aumenta a `clamp(2.3rem, 8vw, 3.4rem)`, centrada y con ajuste de palabras largas.
- **Reloj:** `timer`, números tabulares; «¡Tiempo!» pasa a 2.2rem en tinta. Etiqueta de categoría `card-category`, .75rem en negrita con interlínea 1.3; controles compactos .75–.8rem.

## Layout

La cabecera conserva escala de tablero: `--board-width: min(100vw, calc(100svh * .666667), 1024px)` y `--u: calc(var(--board-width) / 1024)`. La ilustración de cabecera y sus rótulos escalan juntos; cabecera y pie de color ocupan todo el ancho. El formulario tiene su propia escala: `--form-width: min(100vw, 520px)` y `--u: calc(var(--form-width) / 1024)`. En pantallas de hasta 680px de alto el tablero usa `min(100vw, 430px)`.

La cabecera inicial mide 457 unidades del tablero. El bloque completo de preparación se centra verticalmente entre cabecera y pie: `flex: 1 0 auto`, columna con `justify-content: center`, relleno superior de 32px, inferior de 48px y laterales de 33 unidades del formulario. La escala del formulario depende solo del ancho, sin encoger por la altura de ventana. El orden es configuración → cartas → Jugar: `.setup-options` reúne categorías y duración, y `.home-play-block` mantiene el abanico cerca del botón con 20px de separación. La distancia entre configuración y bloque de juego es `clamp(32px, 7svh, 64px)`; entre opciones, `clamp(24px, 4svh, 36px)`. No hay divisor negro ni margen inferior en categorías. El título y Configurar comparten la primera fila centrada de una cuadrícula; el conteo ocupa la segunda, con separación vertical de 8px. La separación horizontal es de 20px, o 12px hasta 360px; duración usa 16px, o 12px hasta 360px. Los rótulos admiten varias líneas en anchos pequeños. El abanico ocupa 156×82px y no añade margen exterior. Hasta 720px de alto, el contenido usa rellenos verticales de 16/24px, las opciones se separan 20px, los grupos 24px y cartas/Jugar 16px; el abanico reduce su alto a 58px y escala a .75. Hasta 560px se oculta para priorizar los controles. La partida conserva ancho máximo 448px y laterales de 24px, reducidos a 20px hasta 360px. Su cabecera tiene 84px de alto, o 72px en pantallas de hasta 680px; el arte compacto se limita a 448px. Las páginas de lectura admiten hasta 780px.

La carta ocupa el ancho disponible hasta 330px y altura mínima base de 330px. Su columna usa relleno de 18px 26px 24px y separación de 16px entre la etiqueta de categoría en flujo normal y el bloque flexible que centra ilustración y consigna; puede crecer con nombres de categoría de varias líneas. Hasta 360px de ancho la mínima baja a 300px y el relleno lateral a 20px; en pantallas de hasta 740px de alto y más de 360px de ancho baja a 280px. El reloj queda centrado debajo y las acciones avanzan manualmente. Se respetan áreas seguras en cabecera, pie y panel lateral. El contenedor de la app ocupa al menos la altura de la ventana (`100vh` con `100dvh` como valor moderno) y usa flex vertical. El contenido principal no se comprime; el inicio crece para centrar su grupo salvo hasta 560px de alto, cuando deja de crecer; el pie de ancho completo queda abajo con margen superior automático cuando sobra espacio y continúa en el flujo después del contenido largo, sin superponerse. El error offline aparece antes del pie, que es el último elemento.

## Elevation & Depth

La profundidad tiene carácter de tinta impresa: contornos sólidos, globo mostaza con cola, cartel coral inclinado y sombra desplazada de la marca. La carta se distingue por sus marcos; no lleva sombra.

**Shadow Vocabulary:** Jugar en inicio usa `0 calc(var(--u) * 13) 0 var(--ink)`; la marca usa `calc(var(--u) * 5) calc(var(--u) * 9) 0 var(--ink)` como sombra de texto, reducida a `1px 2px 0 var(--ink)` en juego. La planilla conserva `0 8px 26px #3821340a`. Los diálogos separan el contexto con fondo `#38213466`.

La carta entra desde 8px y −1° en .3s; el panel lateral desde la derecha en .25s. Ambos usan `cubic-bezier(.16,1,.3,1)`. Movimiento reducido desactiva animaciones y transiciones.

## Shapes

Marcos de tinta de 3px en botones y carta; en preparación los bordes escalan con un mínimo de 2–3px. Botones generales de 12px de radio, campos IA de 9px, acciones compactas de 7px y carta o confirmación de 14px. Configurar, duración y Jugar usan radios de 32, 40 y 67 unidades del tablero. Rótulos verdes sesgados `skew(-8deg, -2deg)` y globo mostaza `skewY(-5deg)` refuerzan la composición impresa.

La carta lleva marco interior verde de 1px a 7px del borde, con radio de 7px. Su etiqueta de categoría usa borde de tinta de 2px y radio de 6px. Las categorías son filas con checkbox nativo. El panel lateral llega a los bordes verticales y conserva solo el borde izquierdo de tinta.

## Components

- **Cabecera de marca:** verde petróleo, recorte mostaza en la esquina, cartel coral propio, PNG de diva sobre sello crema y estrellas vectoriales. OfCourse mantiene contorno de tinta y «Coincidir suma» queda en un globo mostaza menor. La edición compacta se activa en juego, sin desplazar carta ni reloj.
- **Botones:** principal coral y crema, secundario mostaza y tinta; ambos con borde de tinta de 3px y mínimo 50px. En inicio Jugar crece a `max(72px, calc(var(--u) * 200))` y usa sombra sólida. Configurar mantiene al menos 44px. Hover principal `#d92e35`, secundario `#ffda57`; deshabilitados al 45%. Foco de 3px en `focus`, separado 4px. No se define una variante visual propia de pulsación.
- **Abanico de inicio:** tres mini cartas de 58×78px, bordes de tinta de 2px y radio de 8px, con marco interior verde a 4px y radio de 3px. Mate, Pelota y Luna usan las mismas placas SVG del mazo, con fondos mostaza, rosa y papel. Desplazamientos y giros de −19°, 17° y −3° forman un abanico pequeño dentro del bloque de juego, inmediatamente sobre Jugar; es decorativo (`aria-hidden`, sin interacción).
- **Preparación:** Categorías y Tiempo por ronda son globos verdes de imprenta, con lectura crema y borde de tinta. Configurar es mostaza. Duración usa papel, marco fuerte, número centrado y unidad «seg.»; su entrada mide al menos 34px de alto. La temática IA permanece como campo real de ancho completo, mínimo 48px. El estado Generando usa DM Sans 700 de 1.25rem.
- **Categorías:** diálogo HTML nativo a la derecha, hasta 400px de ancho y 100dvh, con borde izquierdo de tinta y separador fuerte bajo el título. Filas de al menos 52px y checkbox de 19px con acento `teal-dark`. Lista desplazable y Listo coral al pie. La lista tiene 8px de relleno y margen de −8px para conservar visibles los contornos de foco. El borrador se confirma con Listo; cerrar, Escape o fondo lo descartan. La selección vacía impide confirmar y muestra error. Foco contenido y retorno al disparador. Cada categoría tiene un botón de información de 44px, fuera de la etiqueta del checkbox, en una fila `minmax(0, 1fr) 44px` con separación de 8px. El botón verde oscuro muestra estado mostaza al abrirse y usa `aria-expanded` y `aria-controls`; la región identificada se oculta con `hidden` al cerrar. Solo una ayuda se abre a la vez, por mouse o teclado, sin cambiar la selección. Incluye descripción y tres ejemplos reales del catálogo versión 3 (por ejemplo, Mate, Empanada y Obelisco para costumbres argentinas), con texto de .85rem y ejemplos de .8rem. No abre otro modal.
- **Personalizado local:** una categoría al final del mismo panel, con cantidad de tarjetas y la indicación «en este dispositivo» (.72rem). Ofrece Crear tarjetas, Editar tarjetas o Recuperar mazo según el estado, con acción verde oscuro, radio de 7px y mínimo 44px. Vacío o ilegible, su checkbox se deshabilita; guardar o importar no lo selecciona automáticamente. Los contadores consideran solo categorías seleccionables. La elección necesita al menos tres consignas únicas en el conjunto, pudiendo mezclar una o dos personalizadas con categorías incluidas.
- **Editor de Personalizado:** vista dentro del mismo diálogo de categorías, con Volver a categorías, sin apilar modales ni perder la selección en borrador. Cuerpo desplazable (`flex: 1`, `min-height: 0`, relleno de 8px y margen de −8px) y fila de acciones fuera del área desplazable, siempre disponible. Textarea de papel y tinta, borde de 2px, radio de 9px, mínimo 160px de alto, relleno de 12px, DM Sans de 1rem e interlínea 1.6; admite redimensionar en vertical y conserva el foco de 3px separado 4px. Una tarjeta por renglón, hasta 500 de 100 caracteres: nombres y frases permitidos, espacios limpiados, escritura visible conservada y repetidas omitidas sin distinguir tildes o mayúsculas. Contador de .8rem en negrita con estado accesible; vista previa nativa `details` de las primeras seis entradas. Los ejemplos del placeholder son orientativos y no se guardan por defecto.
- **Acciones y estados del editor:** Cancelar mostaza y Guardar coral comparten fila con separación de 12px, relleno de 10px y texto de 1rem. Las acciones primarias de todas las vistas del editor usan tinta sobre coral para contraste AA; esta variante `custom-save` no cambia el botón Jugar. Guardar se deshabilita sin cambios, con errores o almacenamiento bloqueado. Errores persistentes junto al campo, anunciados como alerta; un fallo de guardado conserva lo escrito y permite reintentar o exportar, sin anunciar éxito. El contenido guardado ilegible queda protegido en modo de solo lectura, con Exportar copia original y Restablecer mazo. Descartar cambios, vaciar o restablecer pide confirmación en otra vista del mismo panel; Seguir editando recibe foco inicialmente. El foco vuelve al encabezado al cambiar de vista. Reiniciar la partida no elimina el mazo local.
- **Archivos de Personalizado:** Importar archivo, Exportar y Vaciar mazo son acciones compactas de papel con borde de tinta de 1px, radio de 7px, altura mínima de 44px y hover mostaza. El JSON local versionado se valida hasta 256 KB; la revisión ofrece radios nativos Combinar (predeterminado) o Reemplazar, contador de nuevas/repetidas y hasta ocho entradas de muestra. Aplicar modifica solo el borrador y requiere Guardar para persistir. Exportar descarga el texto válido del borrador, incluso antes de guardarlo. No se envían tarjetas a servicios, no se publican ni sincronizan automáticamente; el respaldo permite trasladarlas entre dispositivos y orígenes. La partida en curso conserva su copia, mientras las ediciones afectan las próximas. No agrega raster ni generación de imágenes: las coincidencias exactas pueden reutilizar el arte existente y las demás consignas son tipográficas. Alcance y reglas de estado: `docs/PLAN_PERSONALIZADO.md`.
- **Carta de papel:** etiqueta de categoría arriba en flujo normal, con fondo `teal-dark`, texto crema, borde de tinta de 2px, radio de 6px y relleno de 6px 12px. DM Sans 700 de .75rem e interlínea 1.3, centrada, ancho máximo del contenido y ajuste de palabras en cualquier punto; conserva completo el nombre, incluso en temáticas propias de varias líneas. Un bloque flexible separado centra la placa opcional de 185×170px y la consigna, a 16px de la etiqueta; el papel conserva relleno de 18px 26px 24px. 24 placas vectoriales propias: Luna, Mate, Pelota, Llave, Anteojos, Reloj, Helado, Paraguas, Empanada, Alfajor, Obelisco, Pizza, Café, Chocolate, Montaña, Perro, Gato, Flor, Televisión, Radio, Valija, Bicicleta, Guitarra y Tijera. Asociación exacta tras normalizar tildes y mayúsculas, también con IA; el resto usa composición tipográfica. Representan solo la consigna y funcionan offline como SVG planos incluidos en el bundle. Esta ampliación no agrega imágenes raster ni generación durante la partida; la procedencia del PNG de marca permanece en `public/brand/PROVENANCE.md`.
- **Reloj y estado:** reloj debajo de la carta, inicio y avance manual. Cambiar se deshabilita durante la cuenta regresiva; al vencer aparece «¡Tiempo!» sin retirar la consigna. El indicador de teléfono confirma pantalla encendida con descripción accesible; un fallo de Wake Lock permanece visible durante la ronda.
- **Pie y avisos:** pie mostaza con Reglas, Planilla y Opciones de la app. El menú nativo `details` contiene instalación y estado offline; un fallo offline también permanece visible fuera. Errores contextuales persistentes; los cambios de carta se anuncian a lectores de pantalla. Actualizar se ofrece fuera de partidas. Confirmaciones nativas crema y tinta con acciones coral/mostaza; un diálogo no pierde el vencimiento del reloj.

## Do's and Don'ts

### Do:

- **Do** conservar el verde petróleo, coral y mostaza como bloques visibles de la dirección Imprenta party.
- **Do** reducir la cabecera a 84px durante el juego y a 72px en pantallas de hasta 680px de alto.
- **Do** mantener la carta visible al vencer el reloj para comparar y puntuar en papel.
- **Do** usar selección nativa, foco visible de 3px y errores persistentes junto al control.
- **Do** comprobar la caché antes de anunciar disponibilidad offline y ofrecer actualizaciones fuera de partidas.

### Don't:

- **Don't** volver a una cabecera neutra o reducir la identidad a pequeños acentos de color.
- **Don't** usar el boceto aprobado como fondo de una interfaz falsa ni rasterizar los controles.
- **Don't** convertir la carta de papel en un bloque oscuro ni competir con la consigna durante la ronda.
- **Don't** ocultar errores en mensajes efímeros ni depender solo del color para comunicar selección.
- **Don't** agregar respuestas o puntajes digitales ni generar imágenes durante la partida.
