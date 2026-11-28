import api from './axios'

// Respuesta del backend: { token, email, nombre, rol }
export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export async function registrar({ nombre, email, password }) {
  const { data } = await api.post('/auth/register', { nombre, email, password })
  return data
}

// Renueva el token mientras el actual siga siendo válido (el interceptor envía el Bearer).
export async function refrescar() {
  const { data } = await api.post('/auth/refresh')
  return data
}
