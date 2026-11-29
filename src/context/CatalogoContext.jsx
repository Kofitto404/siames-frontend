import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { productoService } from '../api/productoService'
import { mensajeError } from '../api/errores'
import { aCuerpoProducto, aLibro } from '../utils/catalogo'

const CatalogoContext = createContext(null)

export function useCatalogo() {
  const ctx = useContext(CatalogoContext)
  if (!ctx) throw new Error('useCatalogo debe usarse dentro de <CatalogoProvider>')
  return ctx
}

export function CatalogoProvider({ children }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // GET /productos (público). También se usa para refrescar el stock tras una compra.
  const recargar = useCallback(async () => {
    try {
      setProductos(await productoService.listar())
      setError('')
    } catch (e) {
      setError(mensajeError(e, 'No se pudo cargar el catálogo.'))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    recargar()
  }, [recargar])

  const libros = useMemo(() => productos.map(aLibro), [productos])

  const obtenerLibro = useCallback((id) => libros.find((l) => l.id === Number(id)), [libros])
  const librosPorSeccion = useCallback((seccion) => libros.filter((l) => l.seccion === seccion), [libros])
  const librosPorCategoria = useCallback((slug) => libros.filter((l) => l.categoriaId === slug), [libros])
  const librosChilenos = useCallback(() => libros.filter((l) => l.chileno), [libros])

  // PUT /productos/{id} (solo ADMIN). Se lee el producto actual desde el servidor
  // para no pisar otros cambios, y luego se guarda con el stock que calcule `calcular`.
  const cambiarStock = useCallback(async (id, calcular) => {
    const actual = await productoService.obtener(id)
    const guardado = await productoService.actualizar(
      id,
      aCuerpoProducto(actual, { stock: Math.max(0, calcular(actual.stock)) }),
    )
    setProductos((prev) => prev.map((p) => (p.id === guardado.id ? guardado : p)))
    return guardado
  }, [])

  const establecerStock = useCallback((id, valor) => cambiarStock(id, () => valor), [cambiarStock])
  const aumentarStock = useCallback((id, cantidad) => cambiarStock(id, (s) => s + cantidad), [cambiarStock])

  const valor = useMemo(
    () => ({
      libros,
      cargando,
      error,
      recargar,
      obtenerLibro,
      librosPorSeccion,
      librosPorCategoria,
      librosChilenos,
      establecerStock,
      aumentarStock,
    }),
    [
      libros,
      cargando,
      error,
      recargar,
      obtenerLibro,
      librosPorSeccion,
      librosPorCategoria,
      librosChilenos,
      establecerStock,
      aumentarStock,
    ],
  )

  return <CatalogoContext.Provider value={valor}>{children}</CatalogoContext.Provider>
}