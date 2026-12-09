# Preguntados · Trivia del campo

Juego de preguntas con ruleta. Cada jugador ingresa con su nombre y apellido y responde
**30 preguntas** de 7 categorías (Deportes, Agricultura, Cultura General, Países, Ciencia,
Música y Nuestra Empresa). No hay mínimo para ganar: el reto es sumar la mayor cantidad de
respuestas correctas. Las 50 mejores partidas quedan en un **ranking** (desempata el menor
tiempo), que se puede administrar con un PIN (`VITE_ADMIN_PIN` en `frontend/.env.local`).

Si el jugador vuelve al menú a mitad de partida, la partida queda guardada y la retoma
con **Seguir jugando**.

Es una **app 100 % estática** (React + Vite): no tiene backend, base de datos ni Docker.
Toda la lógica corre en el navegador, así que se puede publicar en Netlify o en
cualquier VPS o hosting que sirva archivos.

## Dónde se cambia cada cosa

| Qué | Archivo |
| --- | --- |
| Preguntas, respuestas, datos y categorías | [`frontend/src/data/preguntas.ts`](frontend/src/data/preguntas.ts) |
| Cantidad de preguntas por partida y segundos por pregunta | [`frontend/src/game/config.ts`](frontend/src/game/config.ts) |
| Logo | `frontend/public/logo.svg` y `frontend/public/logo-icon.svg` |
| Fondo del campo | [`frontend/src/components/CampoBackdrop.tsx`](frontend/src/components/CampoBackdrop.tsx) |

En `preguntas.ts`, **la primera opción de cada pregunta es la correcta**; en pantalla se mezclan.

## Desarrollo local

Requiere Node.js 24 o superior.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm test           # tests
npm run build      # genera frontend/dist
```

## Publicar

### GitHub Pages (publicación actual)

Cada push a `main` ejecuta [`.github/workflows/pages.yml`](.github/workflows/pages.yml):
corre los tests, compila con `BASE_PATH=/<repositorio>/` y publica en
`https://<usuario>.github.io/<repositorio>/`.

- Requiere **Settings → Pages → Source: GitHub Actions** (una sola vez).
- PIN del admin: cargalo como secreto `ADMIN_PIN` del repositorio
  (`gh secret set ADMIN_PIN`). Sin ese secreto, el panel de administración queda
  deshabilitado en el sitio publicado. Ojo: como la app es estática, el PIN termina
  dentro del JavaScript que descarga el navegador; sirve para evitar accesos casuales,
  no es una protección fuerte.

### Netlify

1. Subí el repositorio a GitHub y creá un sitio nuevo en Netlify desde ese repo.
2. Netlify lee [`netlify.toml`](netlify.toml): compila `frontend/` y publica `frontend/dist`.
   No hace falta configurar variables de entorno.

También se puede arrastrar la carpeta `frontend/dist` (después de `npm run build`) a
*Netlify Drop*.

### VPS u hosting común

1. Ejecutá `npm run build` dentro de `frontend/`.
2. Subí el **contenido** de `frontend/dist/` a la carpeta pública del servidor
   (por ejemplo `/var/www/preguntados`).
3. Servilo con cualquier servidor web. Ejemplo mínimo para nginx:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;
    root /var/www/preguntados;
    index index.html;
}
```

No hay que instalar Node, Java ni base de datos en el servidor.
