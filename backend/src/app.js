
// Arma la aplicación Express en orden: middleware comunes → rutas de /api → ruta no encontrada → errores.
// Se separa de server.js para poder probar la app sin abrir un puerto.

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/config.js';
import routes from './routes/index.js';
import { registrarSolicitud } from './middleware/registrarSolicitud.js';
import { noEncontrada } from './middleware/noEncontrada.js';
import { manejarErrores } from './middleware/manejarErrores.js';

const app = express();

app.use(registrarSolicitud);
app.use(helmet());
app.use(cors((req, callback) => {
  // Kong aplica CORS en el gateway; Express solo lo hace en acceso directo de desarrollo.
  callback(null, req.get('x-forwarded-for') ? { origin: false } : { origin: config.corsOrigen, exposedHeaders: ['Retry-After'] });
}));
app.use(express.json({ limit: '10kb' }));

app.use('/api', routes);

app.use(noEncontrada);
app.use(manejarErrores);

// Kong agrega X-Forwarded-For; express-rate-limit usa req.ip para contar por cliente.
app.set('trust proxy', 1);

export default app;
