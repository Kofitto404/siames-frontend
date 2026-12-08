import { describe, expect, it } from 'vitest'
import { enlaceCorreoBoleta, textoBoleta } from '../utils/boleta'

const orden = {
  id: 9,
  subtotalTexto: '$20.000',
  totalTexto: '$22.000',
  entrega: { texto: 'Envío a domicilio', direccion: 'Av. Siempre Viva 123', costoTexto: '$2.000' },
  detalles: [{ titulo: 'El Principito', cantidad: 2, subtotalTexto: '$20.000' }],
}

describe('textoBoleta', () => {
  it('incluye pedido, cliente, entrega, detalle y totales', () => {
    const texto = textoBoleta(orden, 'Ana Pérez')
    expect(texto).toContain('Boleta - Pedido #9')
    expect(texto).toContain('Cliente: Ana Pérez')
    expect(texto).toContain('Entrega: Envío a domicilio (Av. Siempre Viva 123)')
    expect(texto).toContain('- El Principito x2: $20.000')
    expect(texto).toContain('Envío: $2.000')
    expect(texto).toContain('Total pagado: $22.000')
  })

  it('omite cliente y entrega cuando no se conocen', () => {
    const texto = textoBoleta({ ...orden, entrega: { ...orden.entrega, texto: '', direccion: '' } }, '')
    expect(texto).not.toContain('Cliente:')
    expect(texto).not.toContain('Entrega:')
  })
})

describe('enlaceCorreoBoleta', () => {
  it('codifica asunto y cuerpo para la URL mailto', () => {
    const href = enlaceCorreoBoleta(orden, 'Ana', 'ana@duoc.cl')
    expect(href.startsWith('mailto:ana@duoc.cl?subject=Boleta%20-%20Pedido%20%239&body=')).toBe(true)
    expect(href).not.toContain('\n')
  })
})