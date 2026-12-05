// Último middleware: convierte cualquier error en { "error": mensaje }.
// Un ErrorApi conserva su código; un error inesperado se registra completo y el cliente recibe un 500 general.

import { ErrorApi } from './ErrorApi.js';
import { registro } from '../utils/registro.js';

// eslint-disable-next-line no-unused-vars -- Express reconoce el manejador de errores por sus 4 parámetros.
export function manejarErrores(err, req, res, next) {
  if (err instanceof ErrorApi) {
    return res.status(err.status).json({ error: err.message, codigo: err.codigo });
  }

  // Cuerpo que no es JSON válido.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'El cuerpo de la solicitud no es un JSON válido.',
    });
  }

  // El cuerpo supera el tamaño permitido (10 kB).
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'La solicitud es demasiado grande.',
    });
  }

  registro.error('Error no controlado', {
    solicitud: req.id,
    metodo: req.method,
    ruta: req.originalUrl.split('?')[0],
    detalle: err.stack ?? err.message,
  });

  return res.status(500).json({
    error: 'Ocurrió un error inesperado en el servidor. Intenta de nuevo.',
  });
}
