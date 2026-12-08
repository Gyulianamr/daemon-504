# backend/

API REST de DAEMON 504: **Node.js 20+ · Express 5 · PostgreSQL (Supabase)**.

## Cómo ejecutarla

```bash
cd backend
npm install
cp .env.example .env        # en Windows: copy .env.example .env
npm run db:preparar         # crea las tablas y carga los datos (¡borra lo que haya!)
npm run dev                 # http://localhost:3000/api/salud
```

## Acceso y sesión (autenticación propia)

| Endpoint | Qué hace |
|---|---|
| `POST /api/acceso/registro` | Crea la cuenta, guarda el hash bcrypt y devuelve `{ usuario, token }` |
| `POST /api/acceso/iniciar-sesion` | Devuelve `{ usuario, token }` |
| `GET /api/acceso/sesion` | Con token: devuelve `{ usuario }` |
| `POST /api/acceso/cerrar-sesion` | Borra la sesión del servidor (204) |

Las rutas del jugador exigen `Authorization: Bearer <JWT>`. El JWT se firma con HS256 y vence a los 7 días por defecto. `SESION_DIAS` cambia la duración y `JWT_SECRET` es obligatorio en producción. Express comprueba la sesión en PostgreSQL antes de autorizar al usuario.

## Usuarios de prueba

`npm run db:preparar` carga el esquema y el catálogo. Para las peticiones de prueba que necesitan partidas preparadas, usa una base local nueva, vacía, aislada y desechable. Define `DEMO_PASSWORD` y `NUEVO_PASSWORD` en el entorno con valores distintos y aleatorios de 12 a 72 bytes y ejecuta `npm run db:preparar -- --con-demo`.

| Correo | Contraseña | Estado |
|---|---|---|
| demo@daemon504.hn | `DEMO_PASSWORD` | Con partida |
| nuevo@daemon504.hn | `NUEVO_PASSWORD` | Sin personaje |

REST Client lee las variables del entorno del editor. Las cuentas son opcionales para las pruebas manuales y quedan fuera del frontend.

Para ejecutar `pruebas/jwt-integracion.test.mjs`, usa un PostgreSQL de prueba independiente con una base `custodio_nuevo` inicializada y publicada exclusivamente en `127.0.0.1:55463`, con usuario `daemon_test`. Define `DATABASE_URL` con esa conexión, `DB_SSL=false` y `JWT_PRUEBAS_AISLADAS=1`. La prueba crea sus propias cuentas aleatorias. Para verificar Kong en la misma suite, define `JWT_KONG_URL` y `JWT_KONG_API_KEY` y apunta el upstream del gateway al `PORT` que abrirá la prueba.
