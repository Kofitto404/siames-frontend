// Persistencia de la sesión en el navegador.
// Se guarda solo { token, email, nombre, rol }: nunca contraseñas.
const CLAVE = 'siames_sesion'

export function leerSesion() {
  try {
    const crudo = localStorage.getItem(CLAVE)
    return crudo ? JSON.parse(crudo) : null
  } catch {
    return null
  }
}

export function guardarSesion(sesion) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sesion))
  } catch {
    /* sin acceso a localStorage */
  }
}

export function borrarSesion() {
  try {
    localStorage.removeItem(CLAVE)
  } catch {
    /* sin acceso a localStorage */
  }
}

export function leerToken() {
  return leerSesion()?.token ?? null
}

// Decodifica el payload del JWT SOLO para leer la fecha de expiración.
// No verifica la firma: eso lo hace siempre el backend.
export function decodificarToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(payload)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

// true si el token no se puede leer o ya venció (margenSeg = segundos de holgura)
export function tokenExpirado(token, margenSeg = 0) {
  const claims = decodificarToken(token)
  if (!claims?.exp) return true
  return claims.exp * 1000 <= Date.now() + margenSeg * 1000
}
