import axios from 'axios'
import { borrarSesion, leerToken } from '../utils/almacenSesion'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

const api = axios.create({
  baseURL: `${BASE}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

// El SesionContext registra aquí qué hacer cuando el backend responde 401
// (por ejemplo: limpiar el estado y redirigir al login).
let alNoAutorizado = null
export function registrarAlNoAutorizado(fn) {
  alNoAutorizado = fn
}

// Cada petición lleva el JWT guardado en la sesión.
api.interceptors.request.use((config) => {
  const token = leerToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 401 fuera de /auth/*: el token venció o no es válido -> cerrar sesión.
// (un 401 en /auth/login es solo "credenciales inválidas": lo maneja el formulario)
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const url = error.config?.url ?? ''
    if (error.response?.status === 401 && !url.startsWith('/auth/')) {
      borrarSesion()
      alNoAutorizado?.()
    }
    return Promise.reject(error)
  },
)

export default api
