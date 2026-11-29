/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A5-04 · Rama: feature/a5-registro · Fecha límite: sábado 28 de noviembre
 * Commit: "feat(registro): registrar cada solicitud con identificador, estado y usuario"
 * ═══════════════════════════════════════════════════════════════════ */
// Registra cada solicitud con su resultado, duración y usuario.
// El identificador viaja en X-Solicitud-Id para encontrar la línea en el registro.
import { randomUUID } from 'node:crypto';
import { registro } from '../utils/registro.js';

export function registrarSolicitud(req, res, next) {
  const inicio = Date.now();
  req.id = randomUUID().slice(0, 8);
  res.setHeader('X-Solicitud-Id', req.id);

  // Se registra cuando la respuesta ya terminó
  res.on('finish', () => {
    const datos = {
      solicitud: req.id,
      metodo: req.method,
      ruta: req.originalUrl.split('?')[0], // sin la consulta
      estado: res.statusCode,
      ms: Date.now() - inicio,
      usuario: req.usuarioId ?? 'anónimo',
    };
    // 5xx = error · 4xx = aviso · el resto = info
    if (res.statusCode >= 500) registro.error('Solicitud fallida', datos);
    else if (res.statusCode >= 400) registro.aviso('Solicitud rechazada', datos);
    else registro.info('Solicitud atendida', datos);
  });
  next();
}
