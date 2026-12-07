import api from './axios'

export const boletaService = {
  // ADMIN y VENDEDOR
  listar: async () => (await api.get('/boletas')).data,
  obtener: async (id) => (await api.get(`/boletas/${id}`)).data,
  // CLIENTE y ADMIN: solo las boletas del usuario del token
  misCompras: async () => (await api.get('/boletas/mis-compras')).data,
  // ADMIN y CLIENTE. items: [{ productoId, cantidad }]
  // entrega: { tipoEntrega: 'RETIRO' | 'ENVIO', direccionEnvio }. El backend calcula el costo de envío
  // y guarda tipo, dirección, envío y total en la boleta que devuelve.
  crear: async (items, { tipoEntrega = 'RETIRO', direccionEnvio = null } = {}) =>
    (await api.post('/boletas', { items, tipoEntrega, direccionEnvio })).data,
}