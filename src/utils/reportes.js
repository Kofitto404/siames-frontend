import { productosCriticos } from './stock'

const sumar = (lista, valor) => lista.reduce((total, x) => total + valor(x), 0)

// Agrupa los renglones de las boletas por una clave y acumula unidades e ingresos.
function agrupar(detalles, clave, titulo) {
  const grupos = new Map()
  detalles.forEach((d) => {
    const k = clave(d)
    const actual = grupos.get(k) ?? { clave: k, titulo: titulo(d), unidades: 0, ingresos: 0 }
    actual.unidades += d.cantidad
    actual.ingresos += (d.precioUnitario ?? 0) * d.cantidad
    grupos.set(k, actual)
  })
  return [...grupos.values()]
}

// boletas: GET /boletas | productos: GET /productos. Todo se calcula en el cliente.
export function calcularReportes(boletas, productos) {
  const detalles = boletas.flatMap((b) => b.detalles ?? [])
  const totalVentas = sumar(boletas, (b) => b.total ?? 0)

  const porProducto = agrupar(
    detalles,
    (d) => d.producto?.id ?? 'eliminado',
    (d) => d.producto?.titulo ?? 'Producto eliminado',
  ).sort((a, b) => b.unidades - a.unidades || b.ingresos - a.ingresos)

  const porCategoria = agrupar(
    detalles,
    (d) => d.producto?.categoria?.nombre ?? 'Sin categoría',
    (d) => d.producto?.categoria?.nombre ?? 'Sin categoría',
  ).sort((a, b) => b.ingresos - a.ingresos)

  const meses = new Map()
  boletas.forEach((b) => {
    if (!b.fecha) return
    const mes = String(b.fecha).slice(0, 7) // AAAA-MM
    const actual = meses.get(mes) ?? { mes, boletas: 0, total: 0 }
    actual.boletas += 1
    actual.total += b.total ?? 0
    meses.set(mes, actual)
  })

  return {
    totalVentas,
    cantidadBoletas: boletas.length,
    unidadesVendidas: sumar(detalles, (d) => d.cantidad),
    ticketPromedio: boletas.length ? Math.round(totalVentas / boletas.length) : 0,
    porProducto,
    porCategoria,
    porMes: [...meses.values()].sort((a, b) => a.mes.localeCompare(b.mes)),
    productosCriticos: productosCriticos(productos).length,
  }
}

// "2026-11" -> "noviembre de 2026"
export const nombreMes = (mes) => {
  const [anio, numero] = mes.split('-').map(Number)
  return new Date(anio, numero - 1, 1).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })
}
