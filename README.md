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
- El ranking compartido usa las variables del repositorio `SUPABASE_URL` y
  `SUPABASE_ANON_KEY` (ver más abajo).

## Ranking compartido (Supabase)

El ranking vive en una base de datos de [Supabase](https://supabase.com), así que
todos los dispositivos ven el mismo y no se pierde al cerrar o recargar.

- Esquema: [`supabase/esquema.sql`](supabase/esquema.sql) (tabla `ranking` y
  funciones del administrador). Se ejecuta una vez en el SQL Editor de Supabase.
- El **PIN del admin se valida en la base** (guardado con hash); no viaja en el
  JavaScript. Para cambiarlo, ejecutá en el SQL Editor la línea que indica el
  encabezado de `esquema.sql`. Más de 10 intentos fallidos desde una misma IP (o 100
  en total) en 10 minutos bloquean el acceso un rato.
- Si un dispositivo se queda sin internet al terminar una partida, el resultado se
  guarda en ese navegador y se envía solo cuando vuelve la conexión.
- Sin `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` (por ejemplo en desarrollo), la
  app usa un ranking local en el navegador y el PIN de `VITE_ADMIN_PIN`.
- Cada partida tiene un id estable: reenviarla nunca la duplica. La partida
  guardada en el navegador se borra recién cuando quedó a salvo.
- Después de "Reiniciar ranking", la base rechaza partidas jugadas antes del
  reinicio que hayan quedado en cola en algún dispositivo.
- Límite conocido: como cualquiera puede registrar partidas desde el navegador,
  alguien con conocimientos técnicos podría cargar un puntaje falso. La base exige
  30 preguntas, entre 0,3 s y 15 s por pregunta, pone la fecha ella misma, frena al
  mismo jugador por un minuto y corta cargas masivas; el admin puede borrar el resto.
  Para eliminarlo del todo haría falta un backend que valide cada ronda.
- Verificación de la base real (permisos, reglas, PIN):
  `node supabase/verificar.mjs` con `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `ADMIN_PIN`
  definidos (suma 2 intentos fallidos de PIN).

### Netlify

1. Subí el repositorio a GitHub y creá un sitio nuevo en Netlify desde ese repo.
2. Netlify lee [`netlify.toml`](netlify.toml): compila `frontend/` y publica `frontend/dist`.
   La URL y la clave pública de Supabase ya están en ese archivo (son públicas por
   diseño); si cambiás de proyecto de Supabase, actualizalas ahí y en las variables
   del repo de GitHub. Cada push a `main` vuelve a publicar el sitio.

Netlify y GitHub Pages comparten la misma base, así que ven el mismo ranking.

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
