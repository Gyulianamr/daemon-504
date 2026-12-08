import { api } from '../api.js';

export const obtenerTienda = () => api.get('/tienda');

export const comprar = (objetoId, cantidad) => api.post('/tienda/comprar', { objetoId, cantidad });

export async function curarEquipo() {
  const { mensaje } = await api.post('/santuario/curar');
  return mensaje;
}  