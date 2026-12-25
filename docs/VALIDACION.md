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

La prueba offline fue en Chrome automatizado; falta instalar y probar la app en el teléfono físico del usuario. Ollama se probó contra un servidor simulado para verificar el contrato HTTP. No se hizo inferencia real contra Mercurio, un proveedor compatible ni Bedrock. Los repositorios, la sincronización y los workflows remotos se prepararon, pero todavía no se ejecutaron en Gitea/GitHub.

El servicio de captura auxiliar de Impeccable confirmó título y acción principal visibles y accionables en móvil/escritorio, pero quedó esperando después de guardar las capturas y se cerró. La revisión visual se completó con capturas de las pruebas de Chrome y con el revisor independiente.

## Revisión final

El revisor de diseño pidió corregir dos ajustes visuales y la atribución de la composición en el contrato. Se corrigieron, se regeneraron las capturas y el Verdict Pass dio `ship` para las correcciones evaluadas, sin regresiones visibles. La documentación conserva la identidad original y registra los tokens implementados. La advertencia automática sobre Fraunces se mantuvo como elección deliberada para el brief retro.
