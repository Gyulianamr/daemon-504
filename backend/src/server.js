// Inicia el servidor HTTP de la API en el puerto configurado.
import app from './app.js';
import { config } from './config/config.js';

app.listen(config.puerto, () => {
  console.info(`API de DAEMON 504 escuchando en http://localhost:${config.puerto}/api`);
});
