import { crearCrud } from './crud'

// GET: ADMIN, VENDEDOR, CLIENTE | POST, PUT, DELETE: solo ADMIN
export const productoService = crearCrud('/productos')
