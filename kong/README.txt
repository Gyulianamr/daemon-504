Kong Gateway local (modo declarativo)

Prerequisitos: Docker Compose y el backend iniciado en el host con `npm run dev`
(puerto 3000). Kong llega al host mediante `host.docker.internal`; Compose añade
host-gateway para Linux. El puerto 8001 del Admin API no se publica.

Primera vez (PowerShell, desde esta carpeta):
1. Copia `.env.example` a `.env` y usa dos claves de desarrollo distintas.
2. Pon la clave `KONG_API_KEY_FRONTEND` también en `frontend/.env` como
   `VITE_API_CLAVE`.
3. Ejecuta `./generar-config.ps1` y luego `docker compose up -d`.

Parar: `docker compose down`
Logs: `docker compose logs -f kong`
Probar salud: `curl -i -H "apikey: <clave>" http://localhost:8000/api/salud`
Probar rechazo sin clave: `curl -i http://localhost:8000/api/salud`
Validar configuración: `docker compose exec kong kong config parse /etc/kong/kong.yml`
Consumo: `logs/consumo.log`, JSON por petición.

Desarrollo sin Kong: el `frontend/.env.example` incluye
`VITE_API_URL_DIRECTA=http://localhost:3000/api`. Si no se puede conectar al
gateway, el cliente reintenta por esa URL y omite `apikey`; inicia el backend
con `npm run dev`. Deja la variable vacía en producción para exigir Kong.

Límites: cliente-alpha tiene 10 peticiones por minuto y 200 por hora;
cliente-beta tiene 3 por minuto y 30 por hora. La política local mantiene
contadores separados por consumidor en esta instancia de Kong.
