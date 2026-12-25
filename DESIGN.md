---
name: OfCourse
description: Coincidir suma. Diva retro argentina, carta de papel y juego claro.
colors:
  cream: "#fff0ce"
  ink: "#382134"
  wine: "#69243d"
  pink: "#e59ca9"
  yellow: "#edbd57"
  paper: "#fff9ed"
  muted: "#705060"
  line: "#cdbca3"
  control-border: "#ac8c8e"
  focus: "#9e2f59"
  error: "#922036"
  wine-hover: "#50172d"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2.5rem, 6vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  wordmark:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "1.65rem"
    fontWeight: 800
    letterSpacing: "-0.04em"
  card-word:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2rem, 7vw, 2.8rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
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
  control: "9px"
  tools: "12px"
  playing-card: "14px"
spacing:
  small: "8px"
  medium: "12px"
  section: "24px"
  content-top: "32px"
components:
  button-primary:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.cream}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  button-primary-hover:
    backgroundColor: "{colors.wine-hover}"
  button-secondary:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  playing-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.wine}"
    rounded: "{rounded.playing-card}"
    padding: "38px 26px 30px"
    width: "100%"
  duration-control:
    backgroundColor: "{colors.paper}"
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

**Creative North Star: "Diva retro, juego claro"**

La identidad confirmada de OfCourse es vintage bizarra argentina: humor de diva televisiva, desparpajo y glamour exagerado, con Moria como referencia explícita. El nombre se escribe junto, con O y C mayúsculas; «Coincidir suma» acompaña la marca de forma sutil.

El celular es el mazo de una juntada alrededor de una mesa. La carta de papel y el reloj concentran la atención; la preparación se resuelve con categorías, duración y una acción. La expresión teatral vive en Fraunces, el ícono y las placas vectoriales, con controles claros y poco ruido visual.

**Key Characteristics:**

- Crema y vino con carta de papel claro.
- Una columna para preparar y jugar, también en escritorio.
- Reloj debajo de la carta y avance manual.
- Ilustraciones vectoriales propias, exactas y disponibles offline.

### Dirección y voz de marca

Voz cómplice, argentina y teatral. «Obvio, mi amor», «Están en la misma» y «No coincidiste con nadie. Una mente incomprendida» conservan el origen de la exploración de marca; son ejemplos editoriales para revisar, no etiquetas obligatorias de interfaz. El alcance confirmado está en `PRODUCT.md` y el contrato de esta superficie en `docs/DISENO_SUPERFICIE.md`.

### Primer boceto del ícono

`assets/ofcourse-icon.svg` documenta el origen: caricatura vectorial inspirada en Moria, con melena voluminosa, anteojos enormes, aros dorados y labios protagonistas. Formas planas, fondo transparente y sin degradados. La referencia no implica participación ni respaldo de Moria. La marca compacta actual usa `public/icons/face.svg`.

### Paleta del ícono

La ilustración conserva su paleta propia: tinta berenjena `#241B29`, crema `#FFF0CE`, fucsia `#D93B72`, mostaza `#E9B44C`, durazno `#F4AA82` y terracota `#DA785E`. Estos valores pertenecen al ícono; los tokens de interfaz están en el frontmatter.

## Colors

Una paleta cálida de crema, tinta berenjena y vino, con rosa y mostaza reservados a detalles e ilustraciones.

- **Vino** (`wine`): acción principal, consigna, marco exterior y trazos de ilustración; `wine-hover` intensifica el botón al pasar el puntero.
- **Crema y papel** (`cream`, `paper`): fondo general y carta o campos claros, respectivamente.
- **Tinta y tinta suave** (`ink`, `muted`): lectura principal y metadatos, bajada de marca o navegación secundaria.
- **Rosa y mostaza** (`pink`, `yellow`): placas geométricas y apoyos puntuales; mostaza también comunica fallos de almacenamiento u offline en avisos persistentes.
- **Líneas y controles** (`line`, `control-border`): separadores, marco interior y borde de campos o acciones secundarias.
- **Foco y error** (`focus`, `error`): contorno de foco y errores legibles junto al control.

## Typography

Fraunces 800 aporta carácter de cartel retro; DM Sans 400/600/700 sostiene lectura y controles. Fraunces 600 italic está disponible para énfasis. Las fuentes se distribuyen localmente y entran en la caché offline.

- **Marca:** `wordmark`, con bajada DM Sans de .7rem; a 360px o menos pasa a 1.45rem y .65rem, respectivamente.
- **Títulos de lectura:** `display`; subtítulos de 1.65rem, interlínea 1.15.
- **Consigna:** `card-word`; las cartas sin placa amplían a `clamp(2.3rem, 8vw, 3.4rem)`. Centrada, balanceada y con corte de palabras largas para evitar desbordes.
- **Reloj:** `timer`, números tabulares; «¡Tiempo!» pasa a 2.2rem en vino.
- **Etiquetas:** categoría .65rem, controles compactos .75–.8rem, duración .9rem. El menor tamaño se reserva a información secundaria.

## Layout

Composición mobile first de una columna: inicio y juego hasta 448px, encabezado hasta 640px y pie hasta 592px. El escritorio conserva la columna centrada; no amplía el inicio a dos columnas. Contenido con laterales de 24px y cabecera con áreas seguras; a 360px o menos los laterales pasan a 20px. Las páginas de reglas y planilla admiten hasta 780px.

El inicio muestra resumen de categorías con Configurar, duración en segundos y Jugar. La cabecera agrupa ícono de 30×34px, marca y «Coincidir suma» en una línea. La partida ordena salir, ronda y Cambiar; carta; reloj centrado debajo; acción manual. La carta ocupa el ancho disponible hasta 330px y tiene altura mínima base de 330px. A 360px o menos la mínima baja a 300px; en pantallas de hasta 740px de alto y más de 360px de ancho baja a 280px. Estas excepciones preservan la acción visible.

## Elevation & Depth

Superficies planas de color sólido: carta y controles se distinguen por bordes, sin sombras. El panel de opciones se superpone desde el pie. Los diálogos usan un fondo `#38213466` para separar el contexto.

**Shadow Vocabulary:** `0 8px 26px #3821340a` se reserva a la vista previa de la planilla, no a la carta de juego.

La carta entra con un desplazamiento de 8px y giro de −1° en .3s; el panel lateral entra desde la derecha en .25s. Ambos usan `cubic-bezier(.16,1,.3,1)`. Movimiento reducido desactiva animaciones y transiciones.

## Shapes

Controles de 9px, acciones compactas de 7px, panel de opciones de 12px y carta o confirmación de 14px. La carta lleva borde vino de 2px y un marco interior de 1px a 7px del borde, con radio de 7px. Las categorías son filas con checkbox nativo, no píldoras. El panel lateral llega hasta los bordes verticales, sin esquinas flotantes.

## Components

- **Botones:** principal vino y crema, mínimo 50px de alto; secundario transparente con borde de control y hover `#f4e0b9`. Acciones compactas con mínimo 44px y hover `#69243d0c`. Deshabilitados al 45% de opacidad. Foco de 3px en `focus`, separado 4px. No hay variante visual propia de pulsación: se conserva el comportamiento nativo.
- **Duración y temática IA:** campos sobre papel con borde de control y radio de 9px. Duración numérica con unidad «seg» al lado; temática de ancho completo y mínimo 48px. Errores persistentes junto al formulario. El selector de modo opcional usa `aria-pressed` y vino para el modo activo.
- **Categorías:** diálogo HTML nativo a la derecha, ancho máximo 400px y alto 100dvh. Filas de al menos 52px, checkbox de 19px, lista desplazable y Listo al pie. La selección es borrador hasta confirmar; cerrar, Escape o fondo lo descartan. La selección vacía deshabilita Listo y muestra un error. El foco queda dentro del diálogo y vuelve al disparador al cerrar.
- **Carta de papel:** categoría discreta arriba, placa opcional de 185×170px y consigna centrada. Ocho placas vectoriales originales: Luna, Mate, Pelota, Llave, Anteojos, Reloj, Helado y Paraguas. Asociación exacta tras normalizar tildes y mayúsculas, también con IA; el resto usa composición tipográfica. Las placas representan solo la consigna, funcionan offline y no requieren generación raster.
- **Reloj y estado:** debajo de la carta. Iniciar comienza manualmente; al vencer aparece «¡Tiempo!» y el avance permanece manual. Cambiar se deshabilita mientras corre el reloj. El teléfono pequeño junto al reloj confirma pantalla encendida con descripción accesible; el fallo de Wake Lock permanece como texto visible durante la ronda.
- **Avisos integrados:** los errores permanecen cerca de la acción; el cambio de carta se anuncia a lectores de pantalla. No se muestran avisos de éxito obvios. La instalación y el estado offline viven en el menú nativo `details` «Opciones de la app» del pie; el fallo offline también queda visible fuera del menú. Actualizar se ofrece fuera de partidas.
- **Confirmaciones:** diálogo nativo con el estilo crema y vino del juego, foco contenido y acciones Seguir/confirmar. Un vencimiento del reloj se conserva aunque haya un diálogo abierto.

## Do's and Don'ts

### Do:

- **Do** conservar la carta visible al vencer el reloj para comparar y puntuar en papel.
- **Do** usar selección nativa con marca de verificación y errores junto al control.
- **Do** mantener foco visible de 3px, controles principales de al menos 50px y acciones compactas de 44px.
- **Do** conservar la identidad de diva retro en marca, tipografía e ilustraciones, con «Coincidir suma» discreto.
- **Do** comprobar la caché antes de anunciar disponibilidad offline y ofrecer actualizaciones fuera de partidas.

### Don't:

- **Don't** reintroducir un hero, cartel decorativo o dos columnas en el inicio.
- **Don't** convertir la carta de papel en una superficie vino ni agregar decoración que compita con la consigna.
- **Don't** ocultar errores en mensajes efímeros ni depender solo del color para comunicar selección.
- **Don't** agregar respuestas o puntajes digitales ni mostrar contenido del catálogo o IA como HTML.
- **Don't** generar imágenes durante la partida ni ilustrar asociaciones que sugieran respuestas.
