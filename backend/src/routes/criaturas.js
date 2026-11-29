/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A5-05 · Rama: feature/a5-ficha-api · Fecha límite: sábado 28 de noviembre
 * Commit: "feat(ficha): endpoint GET /api/criaturas/:id/ficha"
 * ═══════════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import * as c from '../controllers/criaturas.js';

const router = Router();

router.get('/:id/ficha', c.ficha); 
export default router;