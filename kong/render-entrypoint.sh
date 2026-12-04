#!/usr/bin/env bash
set -euo pipefail

: "${PORT:=10000}"
: "${DATABASE_URL:?Configura DATABASE_URL en Render}"
: "${CORS_ORIGEN:?Configura CORS_ORIGEN en Render}"
: "${KONG_API_KEY_FRONTEND:?Configura KONG_API_KEY_FRONTEND en Render}"

if [[ ! $PORT =~ ^[0-9]{1,5}$ ]] || (( 10#$PORT < 1024 || 10#$PORT > 65535 || 10#$PORT == 3000 )); then
  echo 'PORT debe ser un puerto válido entre 1024 y 65535, distinto de 3000.' >&2
  exit 1
fi

export KONG_DATABASE=off KONG_NGINX_WORKER_PROCESSES=1 KONG_ADMIN_LISTEN=off
export KONG_ADMIN_GUI_LISTEN=off KONG_NGINX_DAEMON=off
export KONG_PROXY_LISTEN="0.0.0.0:$PORT"
export KONG_PROXY_ACCESS_LOG=/dev/stdout KONG_PROXY_ERROR_LOG=/dev/stderr
export KONG_PREFIX
KONG_PREFIX="$(mktemp -d /tmp/daemon504-kong.XXXXXXXX)"
export KONG_DECLARATIVE_CONFIG="$KONG_PREFIX/render.yml"

node --input-type=module <<'NODE'
import { readFileSync, writeFileSync } from 'node:fs';

const origen = new URL(process.env.CORS_ORIGEN);
if (origen.protocol !== 'https:' || origen.origin !== process.env.CORS_ORIGEN) {
  throw new Error('CORS_ORIGEN debe ser un origen HTTPS exacto, sin ruta ni barra final.');
}
const plantilla = readFileSync('/app/kong/render.yml.plantilla', 'utf8');
const valores = {
  __FRONTEND_ORIGIN__: origen.origin,
  __FRONTEND_API_KEY__: process.env.KONG_API_KEY_FRONTEND,
};
const configuracion = plantilla.replace(/__(?:FRONTEND_ORIGIN|FRONTEND_API_KEY)__/g,
  (marcador) => JSON.stringify(valores[marcador]));
writeFileSync(process.env.KONG_DECLARATIVE_CONFIG, configuracion, { mode: 0o600 });
NODE

PORT=3000 node --input-type=module -e '
  import app from "./src/app.js";
  import { pool } from "./src/db/pool.js";
  import { sequelize } from "./src/db/sequelize.js";
  await pool.query("SELECT 1");
  await sequelize.authenticate();
  app.listen(3000, "127.0.0.1");
' &
express_pid=$!
(
  kong prepare -p "$KONG_PREFIX"
  exec /usr/local/openresty/nginx/sbin/nginx -p "$KONG_PREFIX" -c nginx.conf
) &
kong_pid=$!

detener() {
  trap - TERM INT
  kill -TERM "$express_pid" "$kong_pid" 2>/dev/null || true
  wait "$express_pid" "$kong_pid" 2>/dev/null || true
}
trap 'detener; exit 0' TERM INT

resultado=0
wait -n "$express_pid" "$kong_pid" || resultado=$?
detener
exit "$(( resultado == 0 ? 1 : resultado ))"
