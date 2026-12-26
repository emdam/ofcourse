# Arquitectura

## Frontend

HTML, CSS y JavaScript modular, Vite como herramienta de desarrollo y build. Catálogo original en `public/data/catalog.json`. Preferencias y partida en localStorage; sin cuentas ni registro digital de respuestas o puntajes. El cronómetro usa una fecha de finalización, no un contador de ticks.

PWA con manifest, íconos y service worker generado al construir. Precaché de todos los recursos distribuidos: páginas, bundles, fuentes locales, catálogo y PDF. HTTPS obligatorio salvo localhost de desarrollo. CacheStorage puede ser liberado por el navegador: se comprueba su integridad antes de informar disponibilidad offline. Instalar la PWA no equivale por sí solo a descargar el contenido. Las actualizaciones esperan aprobación fuera de la partida.

## API opcional

Node.js + Fastify. `POST /api/cards` recibe `{category, count}` y devuelve `{cards: string[]}`. `GET /api/health` informa disponibilidad. Límites de cuerpo y frecuencia, validación de entrada, tiempo máximo y normalización de salida. Proveedores: Ollama, API compatible con chat completions y Bedrock Converse mediante SDK oficial. IA apagada por defecto. Sin base de datos inicial.

El frontend solo conoce la URL de nuestra API. Proveedor, modelo y credenciales se configuran en el servidor. `AI_API_TOKEN` permite proteger el servicio sin cuentas; la app lo solicita para una generación y no lo persiste. Antes de exposición pública deben definirse acceso y cuota de uso. CORS no sustituye autenticación.

## Distribuciones

Un mismo código, dos configuraciones: pública estática en GitHub Pages, con IA apagada; local en Mercurio, frontend y API en Docker tras Caddy. `public/config.json` es público y no admite secretos. Para local se monta `deploy/config.local.json`.

El build admite prefijos de ruta como `/ofcourse/`. Catálogo, manifest y service worker se sirven desde el mismo prefijo. Las categorías nuevas se publican actualizando JSON y construyendo una versión. Las tarjetas generadas para una partida no se incorporan automáticamente al catálogo público.

## Repositorios y publicación

Propuesta aceptada: Gitea principal, réplica unidireccional hacia GitHub. GitHub Actions construye/publica Pages. Gitea valida el proyecto con su workflow independiente. La sincronización de commits no se confunde con un despliegue: la automatización de Mercurio se configura después de verificar runner, permisos y checkout limpio.


## Mazo manual local

`src/custom-cards.js` conserva Personalizado en la clave independiente `ofcourse-custom-cards` de localStorage: `{schemaVersion: 1, cards: string[]}`. No modifica el catálogo estático ni requiere una API. `src/card-list.js` comparte normalización y validación entre carga manual e IA; `sessionFromDeck` prepara la misma estructura de partida para ambos orígenes. La sesión contiene una copia del mazo preparado, independiente de cambios posteriores en la biblioteca.

`src/custom-editor.js` ofrece edición, vista previa, importación/combinación/reemplazo y exportación dentro del panel de categorías. Un borrador no se guarda hasta confirmar Guardar; salir con cambios pide descartarlos. Vaciar o restablecer requiere confirmación. Se limita a 500 tarjetas de 100 caracteres y archivos de 256 KB; el contenido se representa como texto.

Errores de almacenamiento conservan el borrador y permiten exportarlo. Un mazo corrupto o de versión desconocida se bloquea para evitar sobrescritura silenciosa: puede descargarse la copia original y restablecerse explícitamente. El service worker distribuye los módulos con el resto de la app; actualizar la caché estática no elimina localStorage. No hay sincronización entre orígenes/dispositivos ni persistencia remota.


## Origen dedicado en Mercurio

Entrada canónica `https://192.168.1.59:8443/ofcourse/`, separada del origen de Loro en el puerto 443. El Caddy central termina TLS con su CA interna y enruta exclusivamente OfCourse hacia `ofcourse-web:80`; no expone la API ni Ollama directamente. Se conserva el prefijo `/ofcourse/`, el endpoint relativo y el build existente. La separación de origen aísla service workers y almacenamiento. No se modifica la aplicación Loro ni sus datos. Ver `deploy/mercurio-isolated.caddy` y la guía de despliegue.
