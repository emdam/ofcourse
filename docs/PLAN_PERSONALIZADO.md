# Plan: categoría Personalizado sin servidor

Estado: alcance aprobado e implementado el 26 de diciembre de 2026; validación y publicación registradas en `docs/VALIDACION.md`. La opción de guardar tarjetas generadas por IA queda para una segunda etapa.

## Objetivo

Ofrecer una categoría llamada **Personalizado** en la app pública de GitHub Pages, la PWA instalada y Mercurio. Cada grupo podrá cargar nombres, lugares y otras consignas propias, conservarlas y usarlas sin conexión después de descargar la app. La creación manual no dependerá de una cuenta, API, servidor propio ni proveedor de IA.

## Alcance recomendado

- Un único mazo local, llamado Personalizado, integrado al panel de categorías actual.
- Carga individual o pegado de varias tarjetas, una por renglón.
- Consulta, edición y eliminación de tarjetas; contador de entradas válidas.
- Juego solo con Personalizado o combinado con categorías incluidas.
- Exportación e importación para respaldo y traslado entre dispositivos.
- Conservación de la lógica actual de tres rondas, cronómetro, recambio y puntajes en papel.

Una tarjeta podrá contener un nombre completo o una frase breve. La restricción de una palabra sigue aplicándose a las respuestas escritas por los jugadores, no al texto de la consigna.

## Experiencia propuesta

### Configurar categorías

Personalizado aparece al final de la lista, con cantidad de tarjetas y una acción Crear tarjetas o Editar. La información explica que el contenido pertenece a este navegador/PWA. Cuando está vacío, su edición está disponible y su selección para jugar queda deshabilitada.

La categoría se incorpora a la selección por decisión del jugador; guardar o importar contenido no marca automáticamente categorías ni inicia partidas. Se conservan las selecciones anteriores de las categorías incluidas. Los contadores distinguen categorías seleccionables y no cuentan un mazo vacío como disponible.

### Editor

Usar una vista de edición dentro del mismo panel, con Volver, para no apilar diálogos. Mostrar un campo de varias líneas, una tarjeta por línea, contador y vista previa de las entradas que se guardarán. Ejemplos de uso: Nico, La casa de Ana o Plaza del barrio; son ejemplos ilustrativos, no contenido inicial del mazo.

Guardar confirma el borrador y vuelve a categorías. Cancelar o volver con cambios pendientes permite descartarlos de forma explícita. El editor admite guardar una o dos tarjetas para seguir completándolo después o mezclarlas con otras categorías.

La acción de vaciar el mazo completo pide confirmación. Reiniciar o terminar una partida no borra las tarjetas guardadas.

### Reglas de entrada

- Ignorar renglones vacíos y quitar espacios sobrantes, incluidos espacios repetidos dentro del texto.
- Conservar la escritura visible, las tildes y las mayúsculas de los nombres.
- Detectar duplicados sin distinguir mayúsculas ni tildes, reutilizando la normalización existente.
- Permitir nombres y frases, números y puntuación habituales; no imponer una validación de «solo letras».
- Límite compatible con el juego actual: 100 caracteres por tarjeta.
- Límite inicial propuesto: 500 tarjetas locales. Informar excedentes y errores antes de guardar; no truncar contenido en silencio.
- Tratar todo el contenido como texto, también al importar; no interpretar HTML ni código.

La partida necesita **al menos tres tarjetas distintas en el conjunto seleccionado**. No hace falta exigir tres dentro de Personalizado cuando se mezcla con otras categorías. Si se selecciona solo y tiene menos de tres, indicar cuántas faltan y ofrecer editarlo o elegir otra categoría.

### Partidas y azar

La categoría se comporta como las otras: puede seleccionarse sola o mezclarse. El conjunto se deduplica y baraja; las tres tarjetas iniciales y la reserva para recambio se preparan al iniciar. No hay repeticiones en una partida. Un mazo de exactamente tres tarjetas permite jugar, pero no ofrece recambio adicional.

La partida guarda una copia de sus tarjetas y su reserva. Editar, importar o eliminar contenido local afectará las partidas siguientes, sin cambiar la que ya está en curso.

Al mezclar unas pocas personalizadas con las 200 tarjetas incluidas, pueden aparecer poco. Para la primera versión se conserva el azar actual y se facilita identificar/jugar solo con Personalizado. Si se quiere garantizar al menos una personalizada por partida, se validará como una regla adicional de selección antes de implementarla; no se introduce implícitamente.

Las consignas que coincidan exactamente con dibujos existentes podrán usarlos. El resto mantiene la carta tipográfica. La creación manual no genera imágenes.

## Guardado, privacidad y portabilidad

Guardar el mazo en almacenamiento local, separado del catálogo público, preferencias y sesión. Para una lista pequeña de texto, localStorage es suficiente y mantiene la infraestructura actual; IndexedDB queda para una futura necesidad de archivos, imágenes o colecciones grandes.

Proponer una estructura versionada independiente, por ejemplo:

```json
{
  "schemaVersion": 1,
  "cards": ["Nico", "La casa de Ana", "Plaza del barrio"]
}
```

La escritura debe devolver éxito o error. El editor conserva el borrador y no anuncia Guardado si el navegador rechaza la persistencia. El contenido inválido o de una versión desconocida no se sobrescribe silenciosamente.

Las actualizaciones de la app o su caché estática no reemplazan este almacenamiento. Limpiar los datos del navegador o desinstalar puede eliminarlo; la exportación proporciona un respaldo controlado por la persona.

Las tarjetas no se envían a GitHub, Mercurio ni un modelo de IA por el hecho de cargarlas. No se escriben en el repositorio ni se agregan al catálogo público.

Cada navegador/PWA y dispositivo conserva su propio almacenamiento. GitHub Pages y Mercurio usan orígenes distintos y no comparten automáticamente el mazo. Tampoco se promete sincronización entre navegador y app instalada en todas las plataformas.

### Importar y exportar

- Exportar el mazo como archivo JSON versionado desde el dispositivo.
- Importar leyendo el archivo local, con límites de tamaño, validación del esquema y vista previa del resultado.
- Combinar por defecto, eliminando duplicados; reemplazar solo con una elección explícita.
- Mostrar cuántas tarjetas se suman y cuáles requieren corrección.
- No colocar nombres o tarjetas en URLs ni crear enlaces públicos con el contenido.

El archivo se puede trasladar manualmente a otro teléfono o importar en la otra instalación. No se incorpora un servicio de sincronización.

## Integración técnica

### Biblioteca local

Agregar un módulo, por ejemplo src/custom-cards.js, que concentre carga, validación, borrador persistido, importación y exportación. No mezclar tarjetas locales con public/data/catalog.json ni con la caché de recursos estáticos.

Construir una categoría virtual en memoria con ID estable, nombre Personalizado y cards como array de strings, compatible con el catálogo existente.

### Catálogo disponible

Centralizar la obtención de categorías disponibles: catálogo distribuido más la categoría local. Usar esa misma fuente para el panel, contadores, validación de preferencias y creación del mazo. Hoy selectedCategories y startGame consultan solo catalog.categories; ambos deben contemplar la categoría virtual.

No seleccionar por defecto el mazo personal al ampliar la lista. Manejar el estado vacío y conservar compatibilidad con preferencias y partidas guardadas por versiones anteriores.

### Lógica compartida con IA

Extraer la preparación común de listas de tarjetas: limpieza, límites por origen, duplicados y construcción de la sesión con tres tarjetas y reserva. Reutilizar createDeck y el motor de recambio actuales.

La carga manual permanece disponible con ai.enabled=false y sin red. La función no debe vivir dentro del formulario ni del interruptor de IA. Personalizado es una categoría del modo clásico; no agrega otro modo de juego ni obliga a cambiar el backend.

En una segunda etapa, el modo IA podrá ofrecer revisar y guardar sus resultados en Personalizado mediante una acción explícita. La misma biblioteca local recibirá esas tarjetas. No se guardan automáticamente ni se publican. Esta etapa no bloquea la entrega manual y offline.

## Secuencia de trabajo

1. Validar el alcance y preparar un boceto del acceso en categorías, editor y estados vacío/listo. Mantener la composición de inicio recientemente aprobada.
2. Implementar biblioteca local versionada, validación, manejo de fallos y respaldo/importación.
3. Integrar la categoría virtual con selección, contadores, mazo, recambio y recuperación de partidas.
4. Construir el editor y conectar ayudas y estados, conservando borradores y acceso por teclado.
5. Probar la PWA y compatibilidad con IA desactivada/activada; revisar móvil y escritorio.
6. Publicar primero la funcionalidad manual en GitHub Pages y Mercurio mediante sus pipelines existentes, una vez aprobada la implementación.
7. Abordar por separado el guardado opcional de tarjetas generadas con IA y, si se desea, la priorización de personalizadas al mezclar.

## Criterios de aceptación

- En GitHub Pages con IA desactivada se pueden crear, editar y jugar tarjetas propias.
- Después de la primera descarga, crear, editar, importar y jugar sigue funcionando sin conexión.
- Las tarjetas sobreviven a cierre/reapertura y actualización de la app, mientras se conserve el almacenamiento del dispositivo.
- La selección funciona sola o mezclada, con validación de tres consignas únicas totales y deduplicación global.
- Cambiar tarjeta conserva ronda y duración, respeta el bloqueo del cronómetro y no repite.
- Una partida en curso no cambia al editar o importar el mazo.
- Importar/exportar permite trasladar contenido entre GitHub, Mercurio y dispositivos sin enviar tarjetas a una API.
- Un fallo de almacenamiento conserva el borrador y no presenta un guardado falso.
- Se mantienen reglas, PDF, ayudas, cronómetro, Screen Wake Lock y partidas antiguas.
- El editor y el panel son operables con teclado, accesibles en celular y coherentes con Imprenta party.
