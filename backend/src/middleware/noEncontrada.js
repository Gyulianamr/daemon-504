// Se monta después de todas las rutas: si ninguna respondió, la ruta no existe (404 en JSON).
export function noEncontrada(req, res) {
  const ruta = req.originalUrl.split('?')[0];
  res.status(404).json({ error: `No existe la ruta ${req.method} ${ruta}.` });
}
