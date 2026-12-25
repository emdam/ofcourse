# OfCourse

**Coincidir suma.** Juego presencial con tarjetas digitales, papel y lápiz.

[Jugar en la web](https://emdam.github.io/ofcourse/) · [Repositorio GitHub](https://github.com/emdam/ofcourse)

Frontend PWA: HTML + CSS + JavaScript + Vite. Backend opcional: Node.js + Fastify.

```sh
nvm install
nvm use
npm ci
npm run dev
```

Usar Node.js 24 LTS. Para probar la versión offline: `npm run build` y `npm run preview`. La IA permanece desactivada salvo configuración expresa.

- [Producto](PRODUCT.md)
- [Reglas](REGLAMENTO.md)
- [Plan](docs/PLAN.md)
- [Arquitectura](docs/ARQUITECTURA.md)
- [Despliegue](docs/GUIA_DESPLIEGUE.md)

La publicación pública usa GitHub Pages mediante GitHub Actions. La IA está desactivada en esa edición. Mercurio ya tiene una copia con IA local en `https://192.168.1.59/ofcourse/`. El repositorio principal es el privado de Gitea `dmercuri/ofcourse`; sus pushes a `master` despliegan automáticamente. La copia pública se actualiza con un push adicional al remoto `github`.


## Modo IA en Mercurio

Abrí `https://192.168.1.59/ofcourse/`, elegí **Crear con IA**, escribí una temática y empezá la partida. El backend consulta Ollama y prepara una tanda con reserva para cambiar tarjetas. La clave de acceso puede quedar vacía en esta configuración local.

El sitio HTTPS usa la CA interna de Mercurio, que debe ser confiable en cada dispositivo. Para una vista temporal desde este equipo se puede usar un túnel SSH hacia el puerto de diagnóstico:

```sh
ssh -N -L 127.0.0.1:8098:127.0.0.1:8097 mercurio
```

Con el túnel abierto, la app está en `http://127.0.0.1:8098/ofcourse/`. El navegador considera localhost un contexto válido para la PWA. El túnel no publica el servicio fuera del equipo.
