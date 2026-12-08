
/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jatniel Oliva
 * Tarea A5-03 · Rama: feature/a5-seguridad
 * ═══════════════════════════════════════════════════════════════════ */

// Limita los intentos de registro e inicio de sesión por dirección IP.
// Frena los ataques de fuerza bruta (probar muchas contraseñas seguidas).

import rateLimit from 'express-rate-limit';
import { config } from '../config/config.js';

export const limitarAcceso = rateLimit({
  windowMs: 15 * 60 * 1000, // ventana de 15 minutos
  limit: config.limiteAcceso, // intentos permitidos en esa ventana
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({
    error: 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  }),
});
