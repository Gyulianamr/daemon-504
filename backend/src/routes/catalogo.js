// Rutas de /api/catalogo.
import { Router } from 'express';
import * as c from '../controllers/catalogo.js';

const router = Router();

router.get('/', c.obtener); // GET /api/catalogo

export default router;
