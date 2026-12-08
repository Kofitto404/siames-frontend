// Texto plano de una boleta
export const textoBoleta = (orden, cliente) => {
  const lineas = [`Boleta - Pedido #${orden.id}`]
  if (cliente) lineas.push(`Cliente: ${cliente}`)
  if (orden.entrega.texto) {
    const direccion = orden.entrega.direccion ? ` (${orden.entrega.direccion})` : ''
    lineas.push(`Entrega: ${orden.entrega.texto}${direccion}`)
  }
  lineas.push('')
  orden.detalles.forEach((d) => lineas.push(`- ${d.titulo} x${d.cantidad}: ${d.subtotalTexto}`))
  lineas.push(
    '',
    `Subtotal productos: ${orden.subtotalTexto}`,
    `Envío: ${orden.entrega.costoTexto}`,
    `Total pagado: ${orden.totalTexto}`,
    '',
    'Gracias por tu compra en Librería Siames.',
  )
  return lineas.join('\n')
}
