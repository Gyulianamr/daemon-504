// Responde con el catálogo completo del juego. No requiere usuario: son datos públicos y fijos.
import { obtenerCatalogo } from '../models/catalogo.js';

// GET /api/catalogo
export async function obtener(req, res) {
  res.json(await obtenerCatalogo());
}
