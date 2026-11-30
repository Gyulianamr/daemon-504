/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A4-12 · Rama: feature/a4-progreso · Fecha límite: miércoles 25 de noviembre
 * Commit: "feat(progreso): endpoint GET /api/progreso"
 * ═══════════════════════════════════════════════════════════════════ */
import { Router } from 'express';
import * as c from '../controllers/progreso.js';

const router = Router();

router.get('/', c.obtener); // GET /api/progreso
router.get('/especies', c.especies); // GET /api/progreso/especies
router.get('/objetivos', c.objetivos); // GET /api/progreso/objetivos

export default router;
