// Responde con el catálogo completo del juego. No requiere usuario: son datos públicos y fijos.
import { obtenerCatalogo, listarObjetos } from '../models/catalogo.js';

// GET /api/catalogo
export async function obtener(req, res) {
  res.json(await obtenerCatalogo());
}

// GET /api/catalogo/objetos → los objetos con dónde se encuentran y dónde se venden
export async function objetos(req, res) {
  res.json(await listarObjetos());
}
