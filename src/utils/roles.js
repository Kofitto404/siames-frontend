// Roles del backend (enum Rol): ADMIN, VENDEDOR y CLIENTE.
export const ETIQUETAS_ROL = {
  CLIENTE: 'CLIENTE',
  VENDEDOR: 'VENDEDOR',
  ADMIN: 'ADMIN',
}

export const BADGE_ROL = {
  CLIENTE: 'bg-success',
  VENDEDOR: 'bg-info text-dark',
  ADMIN: 'bg-danger',
}

export const ROLES_EDITABLES = ['CLIENTE', 'VENDEDOR', 'ADMIN']

// El VENDEDOR solo consulta productos y órdenes: el backend responde 403 a su
// POST /boletas, así que no se le muestra nada relacionado con comprar.
// Un visitante sin sesión (rol undefined) sí arma su carrito: inicia sesión al pagar.
export const puedeComprar = (rol) => rol !== 'VENDEDOR'
