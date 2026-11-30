/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A5-06 · Rama: feature/a5-ficha · Fecha límite: domingo 29 de noviembre
 * Commit: "feat(ficha): servicio de la ficha de referencia"
 * ═══════════════════════════════════════════════════════════════════ */

import { api } from '../api.js';


export const obtenerFicha = (criaturaId) => api.get(`/criaturas/${criaturaId}/ficha`);