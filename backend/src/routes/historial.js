// Rutas de /api/historial (se montan con requiereSesion y exigirPersonaje en routes/index.js).
import { Router } from 'express';
import * as c from '../controllers/historial.js';

const router = Router();

router.get('/', c.listar); // GET /api/historial?tipo=&pagina=

export default router;
