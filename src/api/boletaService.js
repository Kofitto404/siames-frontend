import api from './axios'

export const boletaService = {
  // ADMIN y VENDEDOR
  listar: async () => (await api.get('/boletas')).data,
  obtener: async (id) => (await api.get(`/boletas/${id}`)).data,
  // CLIENTE
  misCompras: async () => (await api.get('/boletas/mis-compras')).data,
  // ADMIN y CLIENTE. items: [{ productoId, cantidad }]
  crear: async (items) => (await api.post('/boletas', { items })).data,
}
