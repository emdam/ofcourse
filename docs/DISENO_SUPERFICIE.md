# Superficie de juego

Modo: Operate. Celular compartido sobre una mesa, bajo luz interior variable. Se mantienen el reglamento, las respuestas en papel y la IA opcional.

## Direction contract

THESIS: La carta es el centro de la ronda; preparar la partida requiere categorías, duración y una acción.

OWN-WORLD: Crema y vino, papel claro con marco fino, acentos rosa y mostaza en ilustraciones geométricas propias. Se conservan Fraunces, DM Sans y el ícono de diva ya aprobado.

STORY: Ver cuántas categorías están elegidas, configurarlas en un panel lateral con borrador y confirmación, fijar segundos y jugar. Durante la ronda se mira la carta y el reloj. Reglas, planilla e instalación siguen accesibles.

FIRST VIEWPORT: Marca compacta con «Coincidir suma» al lado. Inicio de una columna con resumen de categorías, duración y Jugar. Ronda con salir, número y Cambiar; carta de papel, reloj centrado debajo y acción manual. Sin cartel, hero ni instrucciones repetidas.

FORM: seed: none (pinned). Propuesta interactiva aprobada por el usuario con «Dale, aplicalo y luego iteramos»: categorías en panel lateral, reloj debajo, avisos integrados y cartas con ilustración cuando esté disponible. No se modifica el juego ni se agrega una espera para generar imágenes.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance".

## Interacción

El panel de categorías conserva las preferencias hasta pulsar Listo; cerrar, Escape y fondo descartan el borrador. No se puede confirmar una selección vacía. Los diálogos nativos de HTML mantienen el foco dentro del panel y devuelven el foco al control que lo abrió. Las confirmaciones de salida y nueva partida tienen el estilo del juego. Un vencimiento de reloj se conserva aunque haya un diálogo abierto.

Los avisos de éxito obvios se omiten visualmente. El cambio de carta se anuncia a lectores de pantalla. Los errores permanecen junto al control y no se ocultan en mensajes efímeros. La instalación y el estado offline quedan en Opciones de la app; un fallo offline se muestra también fuera de ese menú. Wake Lock activo usa un indicador de teléfono con descripción accesible; su fallo permanece visible durante la ronda.

## Ilustraciones

Ocho placas vectoriales originales incluidas en el bundle: Luna, Mate, Pelota, Llave, Anteojos, Reloj, Helado y Paraguas. Cada una representa únicamente la consigna. La asociación es exacta tras normalizar tildes y mayúsculas, también para tarjetas de IA. El resto usa composición tipográfica. No hay generación de imágenes ni llamadas adicionales; las placas funcionan offline.
