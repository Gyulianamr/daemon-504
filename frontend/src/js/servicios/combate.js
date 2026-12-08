import { api } from '../api.js';
export const obtenerEncuentro = () => api.get('/encuentros/actual');
export const desafiarGuardian = (criaturasIds) => api.post('/encuentros/guardian', { criaturasIds });
export const desafiarFinal = (criaturasIds) => api.post('/encuentros/final', { criaturasIds });
export const atacar = (encuentroId, turno) => api.post(`/encuentros/${encuentroId}/atacar`, { turno });
export const usarCuraball = (encuentroId, turno) => api.post(`/encuentros/${encuentroId}/curar`, { turno });
export const huir = (encuentroId, turno) => api.post(`/encuentros/${encuentroId}/huir`, { turno });