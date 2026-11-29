/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A5-05 · Rama: feature/a5-ficha-api · Fecha límite: sábado 28 de noviembre
 * Commit: "feat(ficha): endpoint GET /api/criaturas/:id/ficha"
 * ═══════════════════════════════════════════════════════════════════ */

import { obtenerFicha } from '../services/fichaExterna.js';
import { enteroPositivo } from '../middleware/validar.js';

export async function ficha(req, res) {
  const id = enteroPositivo(req.params.id, 'El id de la criatura debe ser un número entero mayor que 0.');
  res.json(await obtenerFicha(id));
}