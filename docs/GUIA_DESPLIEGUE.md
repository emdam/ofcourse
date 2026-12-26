# Publicación y operación

GitHub configurado: repositorio público `emdam/ofcourse`, remoto local `github`, y Pages mediante GitHub Actions en `https://emdam.github.io/ofcourse/`. Gitea contiene el repositorio privado `dmercuri/ofcourse` y despliega en Mercurio mediante su runner existente. La entrada local canónica es `https://192.168.1.59:8443/ofcourse/`, en un origen HTTPS separado de Loro. La copia pública de GitHub se mantiene mediante el remoto `github`; no se configuró una réplica automática con credenciales de escritura.

## Desarrollo

Usar Node.js 24 LTS. Ejecutar `npm ci`, `npm run dev`. Para probar offline usar `npm run build` y `npm run preview`; el servidor de desarrollo no instala el service worker. `npm test` prueba la lógica y el contrato API. `npm run test:e2e` prueba el build con Chrome (`CHROME_BIN` configurable).

## GitHub Pages

El repositorio público ya está creado y Pages tiene GitHub Actions como origen. Los pushes al remoto `github` en `master` o `main` ejecutan pruebas, construyen y publican. El remoto `origin` apunta a Gitea y sus pushes despliegan Mercurio. `.github/workflows/pages.yml` construye con el prefijo informado por Pages. La configuración pública tiene IA desactivada. GitHub Free requiere repositorio público para Pages. No subir `.env` ni claves. Revisar también la visibilidad deseada del código y los activos de marca.

## Mercurio

La preparación específica está en `compose.mercurio.yaml`. Usa el prefijo `/ofcourse/`, el puerto de diagnóstico `127.0.0.1:8097` y la red existente `infra_default` para que Caddy alcance el alias `ofcourse-web`. El backend queda en la red privada del proyecto, con salida a Ollama en el host. La web también acepta directamente el prefijo para poder verificarla mediante un túnel SSH local.

El checkout se ubica en `/home/dmercuri/server/www/ofcourse`; la configuración mutable queda afuera, en `/home/dmercuri/server/data/ofcourse/.env` y `config.json`. Las plantillas están en `deploy/mercurio.env.example` y `deploy/config.mercurio.example.json`. No se modifica `public/config.json`: GitHub conserva la IA apagada.

La integración usa Ollama. Se puede cambiar `AI_MODEL` en el archivo del servidor y recrear el backend; el modelo elegido y las pruebas reales se registran en `docs/VALIDACION.md`.

La entrada canónica es `https://192.168.1.59:8443/ofcourse/`. El Caddy central publica exclusivamente `192.168.1.59:8443:8443/tcp` además de sus puertos existentes y añade el sitio de `deploy/mercurio-isolated.caddy`. Caddy quita el prefijo y envía esa ruta a OfCourse; el sitio principal y Loro conservan su destino. El HTTPS usa la CA interna de Mercurio: cada dispositivo debe confiar en esa CA para instalar la PWA sin advertencias.

Para desplegar o actualizar esta variante:

```sh
docker compose --env-file /home/dmercuri/server/data/ofcourse/.env \
  -p ofcourse -f compose.mercurio.yaml \
  up -d --build --force-recreate --wait --wait-timeout 180
```

1. Copiar `.env.example` a `.env`; IA puede permanecer desactivada. Para activarla definir proveedor, modelo y URL. En Docker, `localhost` apunta al contenedor: para IA en el host usar una dirección accesible desde el contenedor, por ejemplo `host.docker.internal`, verificando la escucha del servicio.
2. Cambiar `deploy/config.local.json` a `enabled: true` solo cuando la API esté configurada.
3. Verificar que el puerto propuesto 8097 esté libre; cambiar `WEB_PORT` si hace falta.
4. Validar con `docker compose config --quiet` y construir. Arrancar con `docker compose -p ofcourse up -d --build` después de aprobación.
5. Integrar la entrada con la infraestructura Caddy existente y un nombre con HTTPS confiable. No alcanza con `http://ofcourse.local` para instalar desde el celular. Si Caddy está en Docker, revisar su conectividad real hacia el upstream antes de elegir loopback o una red compartida.
6. Verificar `/api/health`, juego, PDF, instalación en el teléfono y desconexión.

Para empezar, el puerto del frontend se publica solo en `127.0.0.1`; la API no publica puertos al host. El Caddy del proyecto enruta `/api/*` al contenedor. No se modifica el Caddy central automáticamente.

## Automatización local

El workflow `.gitea/workflows/deploy.yml` usa el runner existente y el secreto `OFCOURSE_DEPLOY_TOKEN`, con acceso de lectura al repositorio. Actualiza el checkout con `git pull --ff-only`, construye (incluidas las pruebas de lógica/API) y recrea los servicios con el proyecto Compose `ofcourse`. El token se entrega solo al contenedor temporal de Git; no se incluye en la URL del remoto ni en la configuración de la app. Antes de activarlo hay que verificar alcance del runner, secreto, checkout y archivos de configuración externos. La réplica automática desde Gitea hacia GitHub requiere una credencial propia y no queda implícita en este workflow; también se puede mantener la copia pública con un push al remoto `github`.

## Actualizaciones, logs y recuperación

Actualizar checkout limpio, construir y recrear con Compose; comprobar salud y frontend. Ver logs con `docker compose -p ofcourse logs --tail=100 web api`. Para volver atrás, usar una versión previamente etiquetada y reconstruir. Antes de actualizar conservar copia segura de `.env` y de la configuración local; no hay datos de jugadores en el servidor. Las partidas residen en cada teléfono.

## IA externa

Bedrock usa el SDK oficial y su cadena de credenciales del servidor. La API compatible necesita una URL base que incluya el prefijo del proveedor, por ejemplo `/v1`. Para acceso desde fuera de casa, configurar HTTPS público, autenticación y cuotas. No exponer directamente el motor de IA ni guardar claves de proveedor en el frontend.


## Configuración activa en Mercurio

- Gitea privado: `http://192.168.1.59:3001/dmercuri/ofcourse`.
- Runner: `mercurio-runner`, ya registrado a nivel de instancia; no se cambió su alcance.
- Secreto: `OFCOURSE_DEPLOY_TOKEN`, token específico con alcance `read:repository`, creado con aprobación explícita del usuario. Sus valores no se guardan en el código.
- Servicios: `ofcourse-web-1` y `ofcourse-api-1`, con comprobaciones de salud.
- Caddy: OfCourse tiene su entrada en `https://192.168.1.59:8443/ofcourse/`. La ruta histórica del puerto 443 se conserva por compatibilidad, pero puede estar controlada por el service worker de Loro. El puerto 8443 usa otro origen y mantiene la misma CA interna. Backups de Caddyfile y Compose se conservan en Mercurio.
- La configuración activa y las credenciales quedan en el directorio externo de datos; el checkout puede actualizarse sin sobrescribirlas.

Para una recuperación, revisar primero los logs y la configuración externa. Si hace falta revertir código, seleccionar una versión anterior en el checkout y ejecutar Compose. Para retirar la ruta, restaurar la sección de Caddy desde el backup y validar antes de recargar, conservando cambios posteriores ajenos a OfCourse.


## Aislamiento respecto de Loro (26 de diciembre de 2026)

El service worker de Loro tiene alcance `/` en `https://192.168.1.59` y puede responder a una navegación fallida de `/ofcourse/` con su página offline. La dirección dedicada usa el puerto HTTPS 8443: un origen diferente, sin necesidad de modificar DNS/hosts del celular ni depender de un servicio DNS externo. La raíz de ese puerto redirige a `/ofcourse/`; otras rutas no se envían a Loro. Los recursos, API y service worker de OfCourse permanecen en el mismo origen nuevo.

La configuración vive en el Caddy y Compose centrales de Mercurio, fuera del checkout de la app. Los despliegues de OfCourse mantienen el alias `ofcourse-web` y el prefijo, por lo que no deben sobrescribir esta configuración. La nueva dirección no instala una CA en el teléfono: sigue siendo necesario confiar en la CA interna para una PWA plenamente funcional.

El almacenamiento depende del origen: mazos Personalizado y partidas del puerto 443 o de GitHub no se trasladan automáticamente al puerto 8443. Exportar e importar el mazo permite moverlo sin borrar datos de Loro. No usar Clear-Site-Data ni borrar los datos globales del sitio para resolver esta colisión.

Para retirar solo esta entrada, quitar el bloque dedicado del Caddyfile y el mapeo `192.168.1.59:8443:8443`, validar y recrear únicamente Caddy. Conservar las demás rutas y cambios posteriores; no restaurar un backup completo sin revisar diferencias.
