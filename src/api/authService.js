import api from './axios'

// Respuesta del backend: { token, email, nombre, rol }
export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

// datosRegistro: { run, nombre, apellidos, email, password, fechaNacimiento,
//                  telefono, region, comuna, direccion }
export async function registrar(datosRegistro) {
  const { data } = await api.post('/auth/register', datosRegistro)
  return data
}

// Renueva el token mientras el actual siga siendo válido (el interceptor envía el Bearer).
export async function refrescar() {
  const { data } = await api.post('/auth/refresh')
  return data
}