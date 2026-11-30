// Rutas de /api/catalogo.
import { Router } from 'express';
import * as c from '../controllers/catalogo.js';

const router = Router();

router.get('/', c.obtener); // GET /api/catalogo
router.get('/objetos', c.objetos); // GET /api/catalogo/objetos

export default router;
