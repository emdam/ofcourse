# Plan de construcción de OfCourse

## Alcance aprobado

PWA instalable, optimizada para celular. Mazo por categorías en JSON, tres rondas, cronómetro configurable, papel y lápiz. Reglas y PDF A4 con dos planillas en blanco y negro. IA opcional por configuración de despliegue: mazo clásico público, servicio propio intercambiable con Ollama, API compatible o Bedrock.

## Etapas

1. Consolidar producto, arquitectura y marca; preparar proyecto y contenido original.
2. Construir flujo clásico, categorías, temporizador resistente a cambios de pestaña y recuperación de partida.
3. Preparar instalación, caché offline completa y actualización diferida hasta terminar la partida.
4. Generar y verificar PDF y reglas dentro de la app.
5. Implementar API opcional y conexiones de IA; validar entradas, salida, límites y errores.
6. Probar juego, API, instalación técnica y uso sin conexión; revisar diseño móvil y escritorio.
7. Entregar instrucciones y archivos de publicación. Crear repositorios, sincronizar Gitea/GitHub, configurar secretos, Caddy y desplegar quedan pendientes de revisión concreta y acceso.

## Criterios de aceptación

- No se repiten tarjetas en una partida y se respetan las categorías elegidas.
- Duración de 10 a 600 segundos, inicio manual, cuenta visible, cero sin avance automático.
- Recuperación de una partida después de recargar; el tiempo se calcula por fecha de finalización.
- Se muestra «Lista para jugar sin conexión» únicamente después de comprobar el precache completo.
- Se puede abrir y terminar una partida offline luego de preparar la app.
- Mazo público funciona sin backend; IA invisible por defecto.
- PDF de una página A4, dos planillas completas, sin fondos de color.
- Categorías y respuestas generadas se muestran como texto, nunca como HTML.
- No se incluyen credenciales en frontend o repositorio.

## Verificación de IA

Se prueban contrato, validación, autenticación y manejo de errores con un proveedor simulado. Una inferencia real contra el servidor local requiere configurar URL y modelo; Bedrock requiere cuenta, región, permisos y modelo habilitado. No se considera verificada una integración real solo por pasar pruebas simuladas.

## Estado de entrega

Etapas 1 a 6 completadas para la primera versión local. Etapa 7 completada para GitHub Pages: repositorio público y despliegue automático verificado. Mercurio desplegado mediante Gitea Actions, con configuración externa y conexión real a Ollama. La copia pública se mantiene con pushes al remoto GitHub; una réplica automática entre servicios no se configuró. Revisión visual: correcciones finales aprobadas por el revisor independiente. El detalle de las comprobaciones y sus límites está en `docs/VALIDACION.md`.
