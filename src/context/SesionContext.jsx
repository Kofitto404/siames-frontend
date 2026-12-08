import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { login, refrescar, registrar } from '../api/authService'
import { registrarAlNoAutorizado } from '../api/axios'
import {
  borrarSesion,
  decodificarToken,
  guardarSesion,
  leerSesion,
  tokenExpirado,
} from '../utils/almacenSesion'

const SesionContext = createContext(null)

// Se renueva el token 5 minutos antes de que venza.
const MARGEN_REFRESCO_MS = 5 * 60 * 1000
// setTimeout no admite esperas mayores a ~24,8 días.
const MAX_ESPERA_MS = 2 ** 31 - 1

export function useSesion() {
  const ctx = useContext(SesionContext)
  if (!ctx) throw new Error('useSesion debe usarse dentro de <SesionProvider>')
  return ctx
}

// Lee la sesión guardada y la descarta si el token ya venció.
// Es lo que permite que la sesión sobreviva a una recarga de página.
function leerSesionVigente() {
  const sesion = leerSesion()
  if (!sesion?.token || tokenExpirado(sesion.token)) {
    borrarSesion()
    return null
  }
  return sesion
}

export function SesionProvider({ children }) {
  // sesion = { token, email, nombre, rol } (respuesta del backend)
  const [sesion, setSesion] = useState(leerSesionVigente)

  const guardar = useCallback((datos) => {
    guardarSesion(datos)
    setSesion(datos)
  }, [])

  const cerrarSesion = useCallback(() => {
    borrarSesion()
    setSesion(null)
  }, [])

  // Actualiza el nombre mostrado cuando el usuario edita su propio perfil.
  const actualizarNombre = useCallback((nombre) => {
    setSesion((actual) => {
      if (!actual) return actual
      const nueva = { ...actual, nombre }
      guardarSesion(nueva)
      return nueva
    })
  }, [])

  // POST /auth/login. Si las credenciales fallan, lanza el error de axios
  // para que el formulario muestre el mensaje.
  const iniciarSesion = useCallback(
    async (email, password) => {
      const datos = await login(email, password)
      guardar(datos)
      return datos
    },
    [guardar],
  )

  // POST /auth/register. El backend devuelve un token, así que el usuario
  // queda con la sesión iniciada (siempre con rol CLIENTE).
  const registrarse = useCallback(
    async (datosRegistro) => {
      const datos = await registrar(datosRegistro)
      guardar(datos)
      return datos
    },
    [guardar],
  )

  // Si cualquier petición recibe 401 (token vencido o inválido), el
  // interceptor de axios ya borró el almacenamiento: aquí se limpia el estado.
  useEffect(() => {
    registrarAlNoAutorizado(() => setSesion(null))
    return () => registrarAlNoAutorizado(null)
  }, [])

  // Sincroniza el login/logout entre pestañas del mismo navegador.
  useEffect(() => {
    const sincronizar = () => setSesion(leerSesionVigente())
    window.addEventListener('storage', sincronizar)
    return () => window.removeEventListener('storage', sincronizar)
  }, [])

  // Renovación automática: POST /auth/refresh antes de que venza el token.
  // Se reprograma cada vez que cambia el token (login, refresco o recarga).
  const token = sesion?.token
  useEffect(() => {
    if (!token) return undefined
    const exp = decodificarToken(token)?.exp
    if (!exp) return undefined

    const restante = exp * 1000 - Date.now()
    // Si le queda poco más que el margen, se refresca a mitad de vida
    // para no entrar en un ciclo de refrescos continuos.
    const espera = Math.min(
      Math.max(restante > 2 * MARGEN_REFRESCO_MS ? restante - MARGEN_REFRESCO_MS : restante / 2, 0),
      MAX_ESPERA_MS,
    )

    let activo = true
    const temporizador = setTimeout(async () => {
      try {
        const nueva = await refrescar()
        if (activo) guardar(nueva)
      } catch (error) {
        // 401: el token ya no sirve (vencido, alterado o usuario eliminado).
        // Un fallo de red no cierra la sesión: el token actual sigue valiendo.
        if (activo && error.response?.status === 401) cerrarSesion()
      }
    }, espera)

    return () => {
      activo = false
      clearTimeout(temporizador)
    }
  }, [token, guardar, cerrarSesion])

  const usuario = useMemo(
    () => (sesion ? { email: sesion.email, nombre: sesion.nombre, rol: sesion.rol } : null),
    [sesion],
  )

  const valor = useMemo(
    () => ({
      usuario, // { email, nombre, rol: 'ADMIN' | 'VENDEDOR' | 'CLIENTE' } o null
      estaIniciado: usuario !== null,
      iniciarSesion,
      registrarse,
      cerrarSesion,
      actualizarNombre,
    }),
    [usuario, iniciarSesion, registrarse, cerrarSesion, actualizarNombre],
  )

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}