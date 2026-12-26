# Verificación de la primera versión

Fecha: 25 de diciembre de 2026.

## Comprobado

- Build de producción con Node.js 24 y Vite.
- 11 pruebas de lógica y API: catálogo de 160 consignas únicas, selección por categoría, cronómetro basado en fecha, recuperación de partidas, validación, autenticación, límites y errores de IA.
- 7 pruebas en Chrome: partida completa, recuperación tras recarga, juego y PDF offline, reglas, errores de configuración, modo IA simulado y pantallas de 320, 390 y 1366 px.
- Las mismas 7 pruebas también pasaron con build bajo `/ofcourse/`, la forma de publicación prevista para GitHub Pages.
- PDF renderizado e inspeccionado: una página A4, dos planillas completas en blanco y negro.
- Imágenes Docker web y API construidas. Caddy validado dentro de un contenedor temporal y `/api/health` comprobado por inyección HTTP en la imagen de producción.
- Configuración Compose validada sin resolver el archivo privado `.env`, que aún no existe.
- Dependencias instaladas con lockfile; auditoría de instalación sin vulnerabilidades reportadas en ese momento.

## Límites de la verificación

La prueba offline fue en Chrome automatizado; falta instalar y probar la app en el teléfono físico del usuario. Ollama se probó contra un servidor simulado para verificar el contrato HTTP. No se hizo inferencia real contra Mercurio, un proveedor compatible ni Bedrock. Al cerrar la primera versión local, los repositorios y workflows remotos estaban pendientes. La publicación posterior en GitHub se registra debajo; Gitea y Mercurio siguen pendientes.

El servicio de captura auxiliar de Impeccable confirmó título y acción principal visibles y accionables en móvil/escritorio, pero quedó esperando después de guardar las capturas y se cerró. La revisión visual se completó con capturas de las pruebas de Chrome y con el revisor independiente.

## Revisión final

El revisor de diseño pidió corregir dos ajustes visuales y la atribución de la composición en el contrato. Se corrigieron, se regeneraron las capturas y el Verdict Pass dio `ship` para las correcciones evaluadas, sin regresiones visibles. La documentación conserva la identidad original y registra los tokens implementados. La advertencia automática sobre Fraunces se mantuvo como elección deliberada para el brief retro.

## Publicación en GitHub Pages

El 25 de diciembre de 2026 se creó el repositorio público `https://github.com/emdam/ofcourse` y se publicó `https://emdam.github.io/ofcourse/`. Remoto local: `github`. Rama: `master`. Pages usa GitHub Actions y permite desplegar únicamente esa rama.

El workflow pasó pruebas, build y despliegue. La selección inicial de rama del entorno Pages apuntaba a `main`; se corrigió a `master` conservando la restricción por rama y se reejecutó correctamente.

Verificación pública: pantalla inicial y categorías visibles, ronda de 10 segundos completada sin avance automático, indicador «Lista para jugar sin conexión», y HTTP 200 para HTML, CSS, JavaScript, manifest, íconos, catálogo, PDF y service worker. La configuración pública mantiene IA desactivada. No se desplegó Mercurio ni se configuró aún la réplica de Gitea.

## Ampliación: personajes argentinos y recambio de tarjetas

Catálogo ampliado a 200 tarjetas en 9 categorías, incluyendo 40 personajes argentinos. Minguito fue confirmado por el usuario. El recambio mantiene la ronda y la duración, está bloqueado durante la cuenta regresiva y evita repetir tarjetas mostradas, descartadas o reservadas para otras rondas. La reserva se conserva al recargar y funciona offline. Las partidas clásicas guardadas por la versión anterior recuperan una reserva compatible al abrirse.

La revisión visual acotada dio `ship`: objetivo táctil de 44 px, botón encima de la tarjeta y nombres legibles en móvil/escritorio. Pruebas de lógica/API y navegador verifican catálogo, agotamiento de reserva, bloqueo, persistencia, recambio offline y modo IA con reserva generada.


## Mercurio con IA local

El despliegue inicial se completó mediante Gitea Actions, ejecución 42, con ambos contenedores saludables. El repositorio privado `dmercuri/ofcourse` es el remoto principal `origin`; `github` mantiene la copia pública. El runner existente es de alcance de instancia y no se modificó su registro.

Entrada local: `https://192.168.1.59/ofcourse/`. Se verificaron HTTPS con la CA de Mercurio, recursos de la PWA, configuración IA activa y `/api/health`. El sitio raíz conservó su respuesta original. La configuración mutable está fuera del checkout y las credenciales no se publican en el código.

Se probó una generación real de 12 consignas con `mistral:latest` (34 segundos en la prueba inicial en frío), y una partida desde la interfaz con temática propia y recambio de tarjeta. Se mantiene Mistral como modelo inicial. Una prueba con `gemma3:12b` devolvió error del servicio y no se eligió. Para estas consignas se limita el contexto de Ollama a 4096 tokens y se solicita explícitamente pertinencia temática y español local.

El usuario autorizó expresamente crear el repositorio privado, un token `read:repository`, el secreto de Actions y el despliegue automático. La copia pública sigue sin IA; la conexión de Mercurio es exclusivamente local. La vista temporal de este equipo usa un túnel SSH en `http://127.0.0.1:8098/ofcourse/`. En otros dispositivos, el sitio HTTPS requiere confianza en la CA interna.


## Corrección de apagado de pantalla durante la ronda

Se incorporó Screen Wake Lock con adquisición al iniciar o restaurar un cronómetro vigente, liberación al vencer/salir/ocultar la página y recuperación al volver visible. Las solicitudes se serializan para liberar permisos tardíos y evitar bucles ante rechazos. La app informa si el bloqueo está activo o no disponible.

Verificación: 20 pruebas de lógica/API y 14 de navegador aprobadas. Los casos de Wake Lock simulan concesión, rechazo, falta de soporte, cambio de visibilidad, restauración, fin de ronda y solicitudes pendientes. También se revisó la captura móvil con el estado activo. La comprobación automática verifica el ciclo de vida de la API; el apagado físico de un teléfono no se midió desde este entorno.


## Interfaz simplificada y cartas ilustradas

Se aplicó la propuesta interactiva aprobada: marca compacta con Coincidir suma, preparación en una columna, categorías en panel lateral, carta de papel y reloj centrado debajo. Se eliminaron instrucciones repetidas y cartel decorativo. Reglas, planilla, instalación y estado offline siguen accesibles. Las confirmaciones usan diálogos HTML con estilo propio; los errores permanecen en contexto.

Se incluyeron ocho ilustraciones vectoriales originales con coincidencia exacta de consigna y fallback tipográfico. No se agregó un proveedor de imágenes ni dependencia de red. La selección de categorías se confirma con Listo y se descarta al cerrar; las preferencias y partidas siguen persistiendo.

Verificación local: build de producción aprobado, 20 pruebas de lógica/API y 17 pruebas E2E aprobadas. Se verificó selección vacía, borrador/cancelación/confirmación y foco del panel, salida integrada con vencimiento del cronómetro detrás del diálogo, ilustraciones y recambio offline, IA opcional, partida completa y ciclo de Screen Wake Lock. Se revisaron capturas en móvil y escritorio y no hubo overflow. El revisor final dio ship para el código y las capturas evaluadas. Se completó la documentación del sistema implementado en DESIGN.md y su sidecar.


## Identidad Imprenta party

Se aplicó la dirección visual 2 elegida por el usuario: encabezado verde con cartel coral, diva en sello crema, bajada mostaza, rótulos en globos, botón Jugar coral y pie mostaza. El encabezado se reduce durante una ronda. La marca y los controles siguen siendo texto y HTML accesibles; el boceto no se usa como una pantalla estática.

Se produjo una placa transparente propia para la diva y un cartel geométrico SVG. La procedencia y el prompt están en public/brand/PROVENANCE.md y el PNG tiene sus metadatos embebidos. El control de procedencia detectó un raster y ningún prompt faltante. Se excluyeron de Git las capturas aportadas y archivos de trabajo de medición.

Verificación: build de producción, 20 pruebas de lógica/API y 18 E2E aprobadas; el caso offline comprueba también la nueva placa PNG y el cartel SVG. La preparación y su acción principal entran y funcionan en 390×844 y 1440×900. Se revisaron inicio, ronda, carta ilustrada y panel lateral. La revisión detectó que el rótulo de tiempo debía medir al menos 19px en 320px para mantener contraste de texto grande; se aplicó ese mínimo y se volvió a comprobar el ajuste en 320px, móvil y escritorio.


El pie mostaza queda al borde inferior en pantallas con contenido corto mediante un contenedor flex con altura mínima de viewport; en Reglas y otras páginas largas conserva su lugar después del contenido, sin superponerlo. Una prueba verifica el borde inferior en 390×844 y 1440×1100 y la separación respecto de Reglas. El contenido conserva ancho explícito para no encoger la carta al usar flex.


## Inicio centrado, ayudas y 24 ilustraciones

Se aplicó el plan aprobado: preparación centrada con pequeño abanico de cartas, sin línea negra entre categorías y tiempo, y footer al borde inferior. El adorno se reduce en pantallas bajas y se oculta por debajo de 560px de alto. Se conserva la identidad Imprenta party.

Las nueve categorías incluyen descripción y tres ejemplos reales en catálogo versión 3, sin modificar las 200 consignas. El botón de información es independiente del checkbox y controla una región con aria-expanded/aria-controls. Una sola explicación se despliega a la vez, sin abrir otro modal ni alterar selección. El área desplazable reserva margen para el foco.

Se añadieron 16 placas SVG originales a la biblioteca existente, con 24 ilustraciones totales. No se agregaron rasters ni servicios de imagen; los dibujos y la ayuda se distribuyen con el contenido offline. Se inspeccionó una lámina completa de las 24 placas y una Empanada dentro de la ronda real.

Verificación: build de producción aprobado, 22 pruebas de lógica/API y 21 de navegador aprobadas. Casos nuevos cubren asociación exacta, ejemplos pertenecientes al catálogo, ayuda con teclado, una expansión a la vez, selección inalterada, ayuda e ilustración nueva offline, centrado entre cabecera y pie y uso en 320×568. También siguen pasando partida completa, recuperación, cambio de tarjeta, modo IA opcional y Screen Wake Lock. La revisión visual dio ship para la ampliación tras examinar móvil, escritorio, pantalla baja, ayudas y todas las placas.


## Configuración y bloque de juego

Se aplicó la distribución elegida tras los bocetos: opciones arriba, mazo en el medio y Jugar a 20px del mazo (16px en pantallas bajas), formando un bloque de acción. Categorías y Configurar comparten centro vertical y el contador queda en otra fila; duración y su campo también se alinean. Se redujeron rótulos y acciones secundarias conservando tamaños mínimos legibles y objetivos táctiles. No cambian las 24 ilustraciones, ayudas, juego ni IA.

Verificación: 22 pruebas de lógica/API y 21 E2E aprobadas. El caso de layout comprueba centros de título/acción y tiempo/campo, posición del contador, orden opciones–mazo–Jugar, intervalo del bloque, separación del footer y accesibilidad en 320×568. Se inspeccionaron capturas móvil, escritorio y pantalla angosta. El detector de layout antes y después devolvió cero hallazgos. Se conserva el trabajo concurrente no relacionado fuera del commit de esta iteración. La revisión final dio ship para el cambio de distribución.


## Personalizado sin servidor

26 de diciembre de 2026. Se incorporó el mazo local editable dentro de Configurar categorías, con importación/exportación JSON, deduplicación, validación y recuperación explícita. No cambia el catálogo público de 9 categorías y 200 tarjetas. Guardar no selecciona el mazo y una sesión iniciada conserva sus tarjetas al editar o vaciar la biblioteca.

Verificación local: 28 pruebas de lógica/API y 29 E2E de Chrome aprobadas. Los casos nuevos cubren selección individual o mezclada, mínimo de tres tarjetas, guardado sin selección automática, persistencia, descarte de borrador con Escape, importación combinada/reemplazo con revisión, descarga de JSON, creación/importación/juego offline sin POST a una API, texto HTML tratado literalmente, errores de cuota sin pérdida de borrador y copia de versión desconocida sin sobrescritura. Se revisaron capturas del editor y de importación en 390px, escritorio 1366px y pantalla pequeña de 320×568, con acciones de guardado accesibles y área central desplazable.

Límite: navegador Chrome automatizado con viewport emulado; no se verificó esta ampliación en un teléfono físico ni se promete sincronización entre navegador/PWA/dispositivos. Guardar las tarjetas creadas por IA queda fuera de esta etapa.

La revisión independiente final dio `ship` para esta extensión tras revisar código y seis capturas (categorías vacías, editor, importación, recuperación, escritorio y pantalla pequeña). El detector devolvió una advertencia sobre Fraunces y 59 recomendaciones de tokens/documentación; se preservó la tipografía de la identidad aprobada.


## Fondo de categoría en la carta

26 de diciembre de 2026. Se reemplazó la categoría flotante por una etiqueta de verde oscuro, texto crema y borde de tinta. El rótulo participa del flujo y admite varias líneas; consigna e ilustración se centran en un bloque separado, sin superposición con categorías largas. Se conserva la carta de papel, sus marcos y el resto del juego.

Build aprobado y 29 pruebas E2E de Chrome aprobadas con un solo worker. La ejecución anterior de tres workers se interrumpió tras timeouts del entorno; no se contó como validación aprobada. Se capturaron seis estados: Hospital y Luna en 390px, pantalla pequeña 320×568, escritorio 1366×950, categoría larga y texto sin espacios. Las comprobaciones de límites confirmaron que etiqueta y contenido no se superponen ni producen desbordamiento horizontal. El revisor visual independiente dio SHIP para este ajuste. El detector devolvió una advertencia de Fraunces y 60 recomendaciones de tokens, conservando la identidad existente. No se integraron las ilustraciones en producción que se están trabajando por separado.
