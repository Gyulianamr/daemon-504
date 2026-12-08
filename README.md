# DAEMON 504: Guardianes del Umbral

RPG web de fantasía oscura, exploración, captura de criaturas y combate por turnos. Proyecto integrador de ISC-305 Programación Web, III PAC 2026, UNAH Campus Comayagua.

[Juego público](https://daemon504-web.onrender.com) · [API pública](https://daemon504-api.onrender.com)

Los enlaces apuntan a producción. Las mejoras de esta rama se revisan localmente y están pendientes de integración y publicación.

## La aventura

Los sellos del Umbral se debilitan. Desde el Valle del Encanto, el jugador elige una criatura inicial y recorre las regiones para recuperar los cuatro sellos. Cada sello abre una nueva zona de la ruta principal. Umbráculo protege el paso de Ciudad Oscura a la Cueva de Terror. En lo profundo de la Cueva, el Custodio de la Grieta guarda el último desafío. Vencerlo completa la aventura y queda registrado en la partida.

- Registra una cuenta, inicia sesión y crea un personaje con **Flamix** (Fuego), **Aquabit** (Agua) o **Terrox** (Planta).
- Explora regiones conectadas, encuentra criaturas salvajes, combate por turnos, captura criaturas y gana experiencia y bytes.
- Organiza hasta seis criaturas en el equipo activo y guarda las demás en la reserva. Contra guardianes y contra el Custodio, selecciona **de una a tres participantes**. Solo las elegidas pueden rotar durante el combate. Las fichas de preparación muestran el rival, su nivel y las ventajas de tipo.
- Compra y utiliza esferas y objetos, recupera al equipo en el santuario y consulta el mapa, las especies, los objetivos, el progreso y el historial.
- El servidor guarda la partida. Puedes reanudar un encuentro pendiente después de recargar.
- Abre **Crónicas del Umbral** desde Acceso o desde el menú del juego. El códice público incluye seis capítulos, un bestiario de 21 especies, las ocho regiones y los cuatro sellos con sus guardianes. El Custodio de la Grieta figura como guardián final.
- Después de crear un personaje se presenta un prólogo ilustrado de cuatro escenas que puedes omitir. El epílogo aparece tras la victoria contra el Custodio y queda disponible en Progreso cuando la partida figura como completada.

La interfaz local de la rama `mejora-visual` usa escenarios inmersivos en Exploración y Combate, una formación con panel de detalles en Equipo, una bolsa de objetos y una tienda ilustrada con santuario. Conserva RPGUI, adapta los controles a escritorio y móvil y respeta la preferencia de movimiento reducido en los efectos añadidos.

### Regiones y guardianes

El mundo tiene tres localidades y cinco zonas explorables.

| Región | Encuentro principal |
|---|---|
| Valle del Encanto | Zona inicial, tienda y santuario |
| La Pradera Misteriosa | Roblevigía, nivel 6 · Sello de la Pradera |
| Lago Sombrío | Tienda y santuario |
| Ciudad Umbral | Tienda y santuario |
| Bosque del Guerrero | Centinela de Roble, nivel 9 · Sello del Bosque |
| Montaña de la Tormenta | Tempestrón, nivel 12 · Sello de la Tormenta |
| Ciudad Oscura | Umbráculo, nivel 14 · Sello Oscuro |
| Cueva de Terror | Custodio de la Grieta, tipo Roca, nivel 15 · jefe final |

El Custodio exige los cuatro sellos, no puede capturarse y el combate impide huir. Su derrota completa la aventura sin conceder otro sello.

### Catálogo de 21 especies

| Grupo | Especies |
|---|---|
| Iniciales | Flamix, Aquabit, Terrox |
| Otras especies salvajes | Voltix, Sombrix, Rocaz, Brizna, Charquito, Ascuín, Zumbix, Cortezón, Musguito, Glitchón, Cuervonoche, Murciebyte y Magmacor |
| Guardianes con sello | Roblevigía, Centinela de Roble, Tempestrón y Umbráculo |
| Jefe final | Custodio de la Grieta |

## Arquitectura y tecnologías

```text
Navegador (React + Vite + RPGUI) → Kong Gateway → API REST (Node.js + Express) → PostgreSQL
```

- `frontend/` contiene las pantallas React, React Router, componentes, servicios HTTP y recursos gráficos y de audio. Vite sirve la aplicación durante el desarrollo y genera el build estático. RPGUI se sirve desde `public/vendor/rpgui` y se combina con estilos propios responsivos para marcos, botones y barras de vida.
- `backend/` contiene la API REST. Las rutas, middleware y controladores reciben las solicitudes. Los servicios aplican las reglas del juego y los modelos consultan PostgreSQL. Sequelize administra los modelos de usuarios y sesiones, y `pg` ejecuta las consultas y transacciones del juego.
- Express guarda hashes bcrypt de las contraseñas y firma JWT con HS256. React envía el JWT en `Authorization: Bearer`. Express valida firma, expiración y que el identificador `jti` corresponda a una sesión vigente del usuario `sub` en PostgreSQL. Al cerrar sesión, elimina esa fila para revocar el acceso.
- `backend/src/db/` incluye el esquema SQL, la semilla y las migraciones. La semilla carga el catálogo desde `frontend/public/data/`. El navegador obtiene el catálogo y el progreso mediante la API.
- `kong/` contiene el gateway declarativo y Docker Compose. Kong aplica CORS, clave de cliente y límites por consumidor antes de enviar las solicitudes a Express. La clave del cliente y el token de sesión cumplen funciones distintas. Para desarrollo también se puede conectar Vite directamente a Express.
- PostgreSQL puede ejecutarse localmente en una instancia aislada. Para Supabase, se usa PostgreSQL con verificación TLS. El endpoint `GET /api/criaturas/:id/ficha` consulta PokéAPI desde Express, adapta sus datos y conserva el resultado en memoria. Si falla el proveedor sin una ficha en caché, devuelve `502`. El juego sigue usando su propio catálogo y estadísticas.

## Instalación y ejecución local

Se requiere **Node.js 20 o posterior**, npm y una base PostgreSQL dedicada (las pruebas locales se hicieron con PostgreSQL 16). Para ejecutar Kong se requiere Docker Compose y PowerShell. Ejecuta la instalación en cada carpeta, desde la raíz del proyecto:

```text
npm --prefix backend ci
npm --prefix frontend ci
```

1. Copia `backend/.env.example` a `backend/.env` y configura `DATABASE_URL` para tu base **local, vacía y aislada**. Configura `DB_SSL=false` si esa instancia local no usa TLS.
2. Para una instalación nueva, verifica el destino de `DATABASE_URL` y ejecuta `npm --prefix backend run db:preparar`. **Este comando borra y recrea tablas. Úsalo solo en una base local aislada y vacía.** Para una base existente, aplica después de respaldo únicamente las migraciones pendientes, en orden: `001_seleccion_criaturas_guardian.sql`, `002_custodio_grieta.sql` y `003_equilibrio_objetos.sql`. La última migración solo actualiza el catálogo de objetos. Reinicia Express después de aplicarla para renovar su caché.
3. En una terminal, ejecuta `npm --prefix backend run dev`. Comprueba la API en `http://localhost:3000/api/salud`. El arranque sin recarga automática se realiza con `npm --prefix backend start`.
4. Copia `frontend/.env.example` a `frontend/.env`. Para desarrollo directo, configura `VITE_API_URL=http://localhost:3000/api` y deja vacías `VITE_API_URL_DIRECTA` y `VITE_API_CLAVE`. Para usar Kong, sigue el apartado siguiente.
5. En otra terminal, ejecuta `npm --prefix frontend run dev` y abre `http://localhost:5173`. Registra una cuenta y elige tu criatura inicial.

### Ejecutar con Kong

Desde `kong/`, copia `.env.example` a `.env` y define dos claves locales distintas. Configura `VITE_API_URL=http://localhost:8000/api` en el frontend, copia el valor de `KONG_API_KEY_FRONTEND` a `VITE_API_CLAVE` y deja vacío `VITE_API_URL_DIRECTA` para probar el paso obligatorio por el gateway.

Con Express corriendo en el puerto 3000, ejecuta `./generar-config.ps1` y luego `docker compose up -d` desde `kong/`. El proxy atiende en el puerto 8000 y reenvía `/api` al backend. Comprueba `/api/salud` a través de Kong con el encabezado `apikey`. [Guía de Kong](kong/README.txt).

### Variables de entorno

| Archivo | Variable | Uso |
|---|---|---|
| `backend/.env` | `DATABASE_URL` | Conexión PostgreSQL del backend. |
| `backend/.env` | `JWT_SECRET` | Secreto de firma. Genera 32 bytes aleatorios en hexadecimal. Obligatorio en producción. En local, si se omite, el proceso usa una clave temporal que cambia al reiniciar. |
| `backend/.env` | `DB_SSL`, `PORT`, `CORS_ORIGEN` | TLS de base de datos, puerto de la API y origen del frontend. En local, puerto `3000` y origen `http://localhost:5173`. |
| `backend/.env` | `SESION_DIAS`, `LIMITE_ACCESO`, `POKEAPI_URL`, `LOG_ARCHIVO` | Ajustes opcionales de sesiones, acceso, fichas de referencia y registro. Los ejemplos documentan sus valores. |
| `frontend/.env` | `VITE_API_URL`, `VITE_API_URL_DIRECTA` | URL principal de la API y conexión directa opcional de desarrollo. |
| `frontend/.env` | `VITE_API_CLAVE` | Clave de cliente para Kong. El navegador la recibe con el build. |
| `kong/.env` | `KONG_API_KEY_FRONTEND`, `KONG_API_KEY_TEST` | Claves locales de los consumidores del gateway. |

Mantén los archivos `.env` reales fuera de Git. Los archivos `.env.example` contienen únicamente plantillas.

### Validación y build

```text
npm --prefix backend run lint
npm --prefix frontend run lint
npm --prefix frontend run build
```

El build genera `frontend/dist/`. Las pruebas unitarias se ejecutan desde la raíz con `node --test backend/pruebas/aventura-final.test.mjs backend/pruebas/seleccion-guardianes.test.mjs`. Las suites de JWT y Custodio requieren PostgreSQL aislado. Para repetir la verificación de equilibrio, usa exclusivamente PostgreSQL aislado en `127.0.0.1:55463`, base `custodio_nuevo`, usuario `daemon_test` y `DB_SSL=false`. Define `EQUILIBRIO_PRUEBAS_AISLADAS=1` y ejecuta `node backend/pruebas/equilibrio-integracion.mjs`. La prueba modifica datos de esa instancia desechable. Las peticiones manuales y las cuentas opcionales de prueba se describen en el [README del backend](backend/README.md).

La validación integral de la renovación usó Chrome, Express y PostgreSQL 16 en una instancia local aislada. Cubrió registro, acceso con JWT, prólogo, exploración, combate, captura, inventario, compra, Crónicas y el epílogo persistido. Se preparó el estado previo al desafío final en los datos de prueba. Las suites de Node registraron 21 pruebas aprobadas y una omitida, correspondiente a Kong. Después, se comprobó por separado que Kong rechazaba peticiones sin clave, aplicaba CORS y cuota con una clave válida y rechazaba una ruta protegida sin JWT.

## Estructura del repositorio

```text
backend/    API REST (Express 5). 14 archivos de rutas en src/routes (37 endpoints, incluida /api/salud), controladores, servicios con las reglas del juego, modelos y src/db con esquema.sql (19 tablas), semilla y migraciones
frontend/   React 18 + Vite: pages, components, css, hooks, js y public/data (catálogo JSON de 21 especies)
kong/       Gateway Kong declarativo: docker-compose.yml, kong.yml.plantilla, generar-config.ps1 y README.txt
docs/       Evidencia por avance y entrega final (ver docs/README.md)
Dockerfile, render.yaml   Despliegue del backend con Kong y del frontend estático en Render
```

La documentación por avance está en el [índice de docs](docs/README.md). El repositorio es <https://github.com/Gyulianamr/daemon-504>.

### Scripts

| Carpeta | Comando | Uso |
|---|---|---|
| `backend` | `npm run dev` | API con recarga automática en el puerto 3000 |
| `backend` | `npm start` | API sin recarga automática |
| `backend` | `npm run db:preparar` | Crea las tablas y carga el catálogo. Borra lo que haya |
| `backend` | `npm run lint` | ESLint |
| `backend` | `npm run pruebas` | Suite de pruebas contra la API en marcha. Requiere `DEMO_PASSWORD` y `NUEVO_PASSWORD` y una base preparada con `npm run db:preparar -- --con-demo`. **Sobrescribe `docs/avance5/resultados-pruebas.md` y `.json`**. Opción `--sin-limite` omite la prueba de límite de intentos |
| `frontend` | `npm run dev` | Vite en `http://localhost:5173` |
| `frontend` | `npm run build` | Build estático en `frontend/dist/` |
| `frontend` | `npm run lint` | ESLint |

### Pruebas

- `node --test backend/pruebas/aventura-final.test.mjs backend/pruebas/seleccion-guardianes.test.mjs` desde la raíz ejecuta las pruebas unitarias. Las suites `jwt-integracion.test.mjs` y `custodio-integracion.test.mjs` requieren un PostgreSQL aislado, como se describe en [backend/README.md](backend/README.md).
- `npm --prefix backend run pruebas` ejecuta las pruebas de seguridad y de la API contra el servidor encendido.
- Los archivos `.http` de `backend/pruebas/` sirven para pruebas manuales con REST Client.

## Render y Supabase

- Configura `JWT_SECRET` como secreto del servicio backend en Render. Genera el valor en un entorno privado con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` y guárdalo en el gestor de secretos. Conserva la misma clave entre reinicios. Cambiarla invalida los JWT emitidos.
- El backend Docker necesita `DATABASE_URL`, `CORS_ORIGEN` con el origen HTTPS del frontend y `KONG_API_KEY_FRONTEND`. Usa `DB_SSL=true` y configura el archivo CA en `DB_SSL_CA_FILE` cuando corresponda. El frontend estático necesita `VITE_API_URL` apuntando a la ruta pública `/api` y `VITE_API_CLAVE` con la clave del consumidor. Deja `VITE_API_URL_DIRECTA` vacía.
- JWT reutiliza la tabla `sesiones` y no requiere migrar PostgreSQL. La primera vez que se despliegue, los tokens opacos anteriores se rechazarán y los usuarios tendrán que iniciar sesión de nuevo. Conservan sus usuarios, personajes y partidas.
- Antes de publicar, rota el acceso previamente expuesto de `demo@daemon504.hn`. Un administrador autorizado debe confirmar la identidad por correo, actualizar solo su hash bcrypt con una contraseña aleatoria guardada en privado y revocar sus sesiones en la misma transacción. Revisa también `nuevo@daemon504.hn` si existe en producción con su contraseña histórica. Conserva los IDs y las filas de usuarios y personajes.
- Si aparece una regresión, mantén las contraseñas rotadas y programa la reversión en una ventana de mantenimiento. Revoca todas las sesiones antes de volver a servir el backend anterior, porque éste acepta identificadores opacos que podrían seguir vigentes. Conserva las partidas y pide a los usuarios que vuelvan a entrar. Si también reviertes el frontend, esa versión vuelve a mostrar las credenciales demo históricas.

### Defensa técnica

1. **Kong (+2).** Con el gateway local, pide `GET /api/salud` sin `apikey` y muestra el `401`. Repite con la clave del consumidor para ver `200`. En `GET /api/acceso/sesion`, demuestra `401` con solo la clave y `200` al añadir el JWT de un usuario que inició sesión. Muestra el preflight CORS para `Authorization` y `apikey`, el origen permitido y los encabezados de cuota. Kong configura 300 peticiones por minuto y 10.000 por hora para el consumidor del frontend, tanto localmente como en Render. Los jugadores que usan la misma API Key comparten la cuota. El consumidor local de demostración conserva 3 peticiones por minuto. Ante un 429, el frontend muestra la espera indicada en `Retry-After` si está disponible. Express mantiene su límite independiente para registro e inicio de sesión.
2. **RPGUI (+3).** Abre el acceso, explora y ejecuta un turno. Enseña los marcos y botones de RPGUI en pantallas funcionales y cambia entre vista móvil y escritorio. La biblioteca se carga desde `frontend/public/vendor/rpgui`.
3. **PokéAPI.** Abre la ficha de Flamix y muestra `GET /api/criaturas/1/ficha` en la red del navegador. Explica que el `fetch` externo se ejecuta en Express. La ficha traduce tipos y adapta estadísticas, altura, peso y habilidades de la referencia. El juego conserva sus estadísticas y progreso. Con caché disponible se reutiliza la ficha y, si la consulta externa falla sin caché, el endpoint devuelve `502`.

## Integrantes

- Genesis Yuliana Medina Ramos
- Dinora Roxana Padilla Ortiz
- Jenifer Michel Padilla Lara
- Jatniel Isai Oliva Padilla
- Luis Felipe Ortiz López
