import { crearCrud } from './crud'

// Todo el CRUD es solo para ADMIN
export const usuarioService = crearCrud('/usuarios')
