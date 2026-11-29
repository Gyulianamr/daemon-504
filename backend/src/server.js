/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A5-04 · Rama: feature/a5-registro · Fecha límite: sábado 28 de noviembre
 * Commit: "feat(registro): registrar cada solicitud con identificador, estado y usuario"
 * ═══════════════════════════════════════════════════════════════════ */
// Inicia el servidor HTTP de la API en el puerto configurado.
import app from './app.js';
import { config } from './config/config.js';
import { registro } from './utils/registro.js';

app.listen(config.puerto, () => {
  registro.info(`API de DAEMON 504 escuchando en http://localhost:${config.puerto}/api`);
});
