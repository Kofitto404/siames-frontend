import api from './axios'

// Genera listar / obtener / crear / actualizar / eliminar para un recurso REST.
export function crearCrud(ruta) {
  return {
    listar: async () => (await api.get(ruta)).data,
    obtener: async (id) => (await api.get(`${ruta}/${id}`)).data,
    crear: async (cuerpo) => (await api.post(ruta, cuerpo)).data,
    actualizar: async (id, cuerpo) => (await api.put(`${ruta}/${id}`, cuerpo)).data,
    eliminar: async (id) => {
      await api.delete(`${ruta}/${id}`)
    },
  }
}
