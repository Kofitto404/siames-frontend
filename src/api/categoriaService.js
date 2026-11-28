import { crearCrud } from './crud'

// GET: ADMIN y CLIENTE (el VENDEDOR recibe 403) | POST, PUT, DELETE: solo ADMIN
export const categoriaService = crearCrud('/categorias')
