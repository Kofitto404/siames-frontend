import { crearCrud } from './crud'

// GET: público (sin token) | POST, PUT, DELETE: solo ADMIN
export const productoService = crearCrud('/productos')
