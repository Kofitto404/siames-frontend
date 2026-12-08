import { useEffect, useState } from 'react'
import { mensajeError } from '../api/errores'

// Ejecuta una petición al montar (y cada vez que cambia `cargar`) y entrega
// { datos, cargando, error, setDatos, recargar }.
// `cargar` debe ser estable (función de módulo o useCallback).
export default function useCarga(cargar, mensajePorDefecto) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: '' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let activo = true
    cargar()
      .then((datos) => {
        if (activo) setEstado({ datos, cargando: false, error: '' })
      })
      .catch((e) => {
        if (activo) setEstado({ datos: null, cargando: false, error: mensajeError(e, mensajePorDefecto) })
      })
    return () => {
      activo = false
    }
  }, [cargar, mensajePorDefecto, version])

  const setDatos = (nuevo) =>
    setEstado((e) => ({ ...e, datos: typeof nuevo === 'function' ? nuevo(e.datos) : nuevo }))

  return { ...estado, setDatos, recargar: () => setVersion((v) => v + 1) }
}
