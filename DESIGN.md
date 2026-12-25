---
name: OfCourse
description: Coincidir suma. Interfaz vintage bizarra argentina para jugar alrededor de una mesa.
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
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(3rem,7vw,5.4rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontWeight: 400
    lineHeight: 1.6
  timer:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
rounded:
  control: "9px"
  chip: "30px"
  playing-card: "22px"
components:
  button-primary:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.cream}"
    rounded: "{rounded.control}"
    padding: "13px 24px"
  playing-card:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.cream}"
    rounded: "{rounded.playing-card}"
    padding: "40px 28px"
---

# OfCourse

Identidad definida por el usuario: **OfCourse**. Bajada: **Coincidir suma**.

## Dirección

Vintage bizarra argentina: humor de diva televisiva, desparpajo y glamour exagerado. Referencia explícita: Moria. El nombre se escribe junto y con O y C mayúsculas.

## Primer boceto del ícono

`assets/ofcourse-icon.svg`: caricatura vectorial inspirada en Moria, con melena voluminosa, anteojos enormes, aros dorados y labios protagonistas. Formas de color plano, fondo transparente, sin degradados. Primera propuesta para revisar; no implica que Moria participe o respalde el juego.

## Paleta del ícono

| Color | Valor | Uso |
|---|---|---|
| Tinta berenjena | `#241B29` | Pelo, anteojos, texto |
| Crema | `#FFF0CE` | Marcos, fondo futuro |
| Fucsia | `#D93B72` | Labios y acentos |
| Mostaza | `#E9B44C` | Aros y detalles |
| Durazno | `#F4AA82` | Rostro |
| Terracota | `#DA785E` | Rasgos |

## Voz de marca

Letras de exhibición anchas y redondeadas, con carácter de cartel retro. Interfaz de juego con texto claro y legible; el exceso visual se concentra en la marca y el cartel de escritorio.

Voz: cómplice, argentina, teatral. Frases posibles para revisar: «Obvio, mi amor», «Están en la misma» y «No coincidiste con nadie. Una mente incomprendida».

## Pendiente

Revisión del usuario de la primera versión. El reglamento está en `REGLAMENTO.md`, el alcance en `PRODUCT.md` y el plan y arquitectura en `docs/`. La tipografía ya está implementada; la publicación remota y la conexión real de IA siguen pendientes.


## Overview

La identidad confirmada se concreta en una interfaz crema y vino. El ícono conserva su paleta propia, documentada arriba. La app se usa en un celular compartido sobre una mesa: legibilidad y controles claros tienen prioridad durante cada ronda.

## Colors

Crema para el fondo, tinta para la lectura, vino para acciones principales y tarjetas, rosa para el cartel de escritorio. Mostaza pertenece a los detalles de marca. La selección de categorías combina color y marca de verificación, no solo color.

## Typography

Fraunces 800 para títulos y marca; Fraunces 600 italic para énfasis; DM Sans 400/600/700 para lectura y controles. Todas las fuentes se distribuyen localmente y entran en la caché offline. El cronómetro usa números tabulares.

## Layout

Contenedor máximo de 1160 px. Inicio de dos columnas en escritorio y una columna hasta 760 px; se oculta el cartel decorativo en celular. Juego centrado hasta 810 px, consigna dominante y cronómetro debajo. Márgenes compatibles con áreas seguras del dispositivo.

## Elevation & Depth

Superficies planas y colores sólidos. La vista previa del papel tiene una sombra tenue; los controles y las tarjetas usan bordes o color, sin sombras duras.

## Shapes

Botones y campos de 9 px de radio, categorías en píldoras y tarjeta de juego de 22 px con marco interior. El cartel de escritorio tiene remate arqueado.

## Components

Acciones principales de al menos 50 px de alto y un recambio compacto de 44 px arriba de la tarjeta. El botón «Cambiar tarjeta» se deshabilita mientras corre el cronómetro. Categorías seleccionables, duración numérica, tres indicadores de ronda y avance manual. La tarjeta entra en 450 ms; la preferencia de movimiento reducido desactiva animaciones y transiciones. Foco visible explícito. Estados offline y errores se comunican con texto.

## Do's and Don'ts

- Mantener visible la consigna al terminar el tiempo para comparar y puntuar en papel.
- Ofrecer actualizaciones fuera de partidas y comprobar la caché antes de indicar disponibilidad offline.
- Mostrar contenido de catálogo e IA como texto, nunca como HTML.
- Conservar la identidad de diva retro sin trasladar decoración a los controles de juego.
- No agregar respuestas ni puntajes digitales al alcance confirmado.
