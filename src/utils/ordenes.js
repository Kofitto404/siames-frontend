import { formatearPrecio } from './formatearPrecio'

// Entrega de una boleta. Las boletas anteriores a que el backend guardara estos datos
// no los tienen: se devuelven vacíos (tipo null, texto '') y la pantalla no muestra nada.
export const aEntrega = (boleta) => {
  const costo = boleta.costoEnvio ?? 0
  const envio = boleta.tipoEntrega === 'ENVIO'
  return {
    tipo: boleta.tipoEntrega ?? null,
    costo,
    costoTexto: formatearPrecio(costo),
    direccion: envio ? (boleta.direccionEnvio ?? '') : '',
    texto: envio ? 'Envío a domicilio' : boleta.tipoEntrega === 'RETIRO' ? 'Retiro en tienda' : '',
  }
}

// Boleta de la API -> datos listos para mostrar en las pantallas de órdenes.
// El backend no maneja estados de despacho: una boleta es una compra ya pagada.
export const aOrden = (boleta) => {
  const detalles = boleta.detalles ?? []
  const subtotal = detalles.reduce((suma, d) => suma + (d.precioUnitario ?? 0) * d.cantidad, 0)
  return {
    id: boleta.id,
    fecha: boleta.fecha ? new Date(boleta.fecha).toLocaleString('es-CL') : '—',
    cliente: boleta.usuario?.nombre || boleta.usuario?.email || '—',
    email: boleta.usuario?.email ?? '',
    unidades: detalles.reduce((suma, d) => suma + d.cantidad, 0),
    total: boleta.total ?? 0,
    totalTexto: formatearPrecio(boleta.total ?? 0),
    subtotalTexto: formatearPrecio(subtotal),
    entrega: aEntrega(boleta),
    detalles: detalles.map((d) => ({
      id: d.id,
      titulo: d.producto?.titulo ?? 'Producto eliminado',
      autor: d.producto?.autor ?? '',
      cantidad: d.cantidad,
      precioUnitario: d.precioUnitario,
      precioTexto: formatearPrecio(d.precioUnitario ?? 0),
      subtotalTexto: formatearPrecio((d.precioUnitario ?? 0) * d.cantidad),
    })),
  }
}

// Filtra por número de orden, nombre o correo del cliente.
export const filtrarOrdenes = (ordenes, termino) => {
  const t = termino.trim().toLowerCase()
  if (!t) return ordenes
  return ordenes.filter(
    (o) =>
      String(o.id) === t.replace('#', '') ||
      o.cliente.toLowerCase().includes(t) ||
      o.email.toLowerCase().includes(t),
  )
}