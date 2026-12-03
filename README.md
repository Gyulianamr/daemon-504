# DAEMON 504: Guardianes del Umbral

RPG web de fantasía oscura, exploración, captura de criaturas y combate por turnos. Proyecto integrador de ISC-305 Programación Web, III PAC 2026, UNAH Campus Comayagua.

## La aventura

Los sellos del Umbral se debilitan. Desde el Valle del Encanto, el jugador elige una criatura inicial y recorre las regiones para recuperar los cuatro sellos. Cada sello abre una nueva zona de la ruta principal. Umbráculo protege el paso de Ciudad Oscura a la Cueva de Terror. En lo profundo de la Cueva, el Custodio de la Grieta guarda el último desafío. Vencerlo completa la aventura y queda registrado en la partida.

- Registra una cuenta, inicia sesión y crea un personaje con **Flamix** (Fuego), **Aquabit** (Agua) o **Terrox** (Planta).
- Explora regiones conectadas, encuentra criaturas salvajes, combate por turnos, captura criaturas y gana experiencia y bytes.
- Organiza hasta seis criaturas en el equipo activo y guarda las demás en la reserva. Contra guardianes y contra el Custodio, selecciona **de una a tres participantes**. Solo las elegidas pueden rotar durante el combate. Las fichas de preparación muestran el rival, su nivel y las ventajas de tipo.
- Compra y utiliza esferas y objetos, recupera al equipo en el santuario y consulta el mapa, las especies, los objetivos, el progreso y el historial.
- El servidor guarda la partida. Puedes reanudar un encuentro pendiente después de recargar.

### Regiones y guardianes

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
- `backend/` contiene la API REST. Las rutas, middleware y controladores reciben las solicitudes. Los servicios aplican las reglas del juego y los modelos consultan PostgreSQL. Sequelize administra los modelos de usuarios y sesiones, y `pg` ejecuta las consultas y transacciones del juego. La autenticación de la aplicación usa sesiones con token Bearer.
- `backend/src/db/` incluye el esquema SQL, la semilla y las migraciones. La semilla carga el catálogo desde `frontend/public/data/`. El navegador obtiene el catálogo y el progreso mediante la API.
- `kong/` contiene el gateway declarativo y Docker Compose. Kong aplica CORS, clave de cliente y límites por consumidor antes de enviar las solicitudes a Express. La clave del cliente y el token de sesión cumplen funciones distintas. Para desarrollo también se puede conectar Vite directamente a Express.
- PostgreSQL puede ejecutarse localmente en una instancia aislada. Para la configuración mediante Supabase, se usa una conexión PostgreSQL con TLS y las credenciales se mantienen solo en el servidor. PokéAPI es la fuente externa de las fichas que tienen una especie de referencia.

## Instalación y ejecución local

Se requiere **Node.js 20 o posterior**, npm y una base PostgreSQL dedicada (las pruebas locales se hicieron con PostgreSQL 16). Para ejecutar Kong se requiere Docker Compose y PowerShell. Ejecuta la instalación en cada carpeta, desde la raíz del proyecto:

```text
npm --prefix backend ci
npm --prefix frontend ci
```

1. Copia `backend/.env.example` a `backend/.env` y configura `DATABASE_URL` para tu base **local, vacía y aislada**. Configura `DB_SSL=false` si esa instancia local no usa TLS.
2. Para una instalación nueva, verifica el destino de `DATABASE_URL` y ejecuta `npm --prefix backend run db:preparar`. **Este comando borra y recrea tablas. Úsalo solo en una base local aislada y vacía.** Para una base existente, aplica después de respaldo únicamente las migraciones pendientes, en orden: `001_seleccion_criaturas_guardian.sql` y `002_custodio_grieta.sql`.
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

El build genera `frontend/dist/`. Las pruebas unitarias se ejecutan desde la raíz con `node --test backend/pruebas/aventura-final.test.mjs backend/pruebas/seleccion-guardianes.test.mjs`. La suite adicional `backend/pruebas/custodio-integracion.test.mjs` requiere su PostgreSQL aislado de pruebas. Hay ejemplos de peticiones en `backend/pruebas/*.http`.

## Integrantes

- Genesis Yuliana Medina Ramos
- Dinora Roxana Padilla Ortiz
- Jenifer Michel Padilla Lara
- Jatniel Isai Oliva Padilla
- Luis Felipe Ortiz López
