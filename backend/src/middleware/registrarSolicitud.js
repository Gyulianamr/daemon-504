// Anota en la consola del servidor cada solicitud al terminar: método, ruta, código y tiempo.
// Ejemplo: GET /api/salud → 200 (3 ms)
export function registrarSolicitud(req, res, next) {
  const inicio = Date.now();
  res.on('finish', () => {
    console.info(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - inicio} ms)`);
  });
  next();
}
