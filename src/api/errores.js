// Convierte un error de axios en un mensaje legible para mostrar al usuario.
export function mensajeError(error, porDefecto = 'Ocurrió un error inesperado.') {
  if (!error.response) return 'No se pudo conectar con el servidor.'
  const { status, data } = error.response
  if (status === 403) return 'No tienes permisos para realizar esta acción.'
  if (typeof data?.message === 'string' && data.message.trim()) return data.message
  return porDefecto
}
