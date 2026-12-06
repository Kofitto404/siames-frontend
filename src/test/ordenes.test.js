import { describe, expect, it } from 'vitest'
import { aEntrega, aOrden, filtrarOrdenes } from '../utils/ordenes'

const boleta = {
  id: 7,
  fecha: '2026-11-28T10:30:00',
  total: 25000,
  usuario: { nombre: 'Ana Pérez', email: 'ana@correo.cl' },
  detalles: [
    { id: 1, cantidad: 2, precioUnitario: 10000, producto: { titulo: 'El Hobbit', autor: 'Tolkien' } },
    { id: 2, cantidad: 1, precioUnitario: 5000, producto: { titulo: '1984', autor: 'Orwell' } },
  ],
}

describe('aOrden', () => {
  it('suma unidades y calcula subtotales', () => {
    const orden = aOrden(boleta)
    expect(orden.unidades).toBe(3)
    expect(orden.cliente).toBe('Ana Pérez')
    expect(orden.detalles[0].subtotalTexto).toBe('$20.000')
  })

  it('tolera una boleta sin detalles ni usuario', () => {
    const orden = aOrden({ id: 1, total: 0 })
    expect(orden.unidades).toBe(0)
    expect(orden.cliente).toBe('—')
  })
})

describe('aEntrega', () => {
  it('describe un envío a domicilio con su costo y dirección', () => {
    const e = aEntrega({ tipoEntrega: 'ENVIO', costoEnvio: 2000, direccionEnvio: 'Av. Siempre Viva 742' })
    expect(e.texto).toBe('Envío a domicilio')
    expect(e.costo).toBe(2000)
    expect(e.costoTexto).toBe('$2.000')
    expect(e.direccion).toBe('Av. Siempre Viva 742')
  })

  it('describe el retiro en tienda sin costo ni dirección', () => {
    const e = aEntrega({ tipoEntrega: 'RETIRO', costoEnvio: 0, direccionEnvio: 'ignorada' })
    expect(e.texto).toBe('Retiro en tienda')
    expect(e.costo).toBe(0)
    expect(e.direccion).toBe('')
  })

  it('tolera boletas antiguas sin datos de entrega', () => {
    const e = aEntrega({ id: 1, total: 5000 })
    expect(e.tipo).toBeNull()
    expect(e.texto).toBe('')
    expect(e.costo).toBe(0)
  })
})

describe('aOrden con envío', () => {
  it('separa el subtotal de los productos del total pagado', () => {
    const orden = aOrden({ ...boleta, total: 27000, tipoEntrega: 'ENVIO', costoEnvio: 2000, direccionEnvio: 'Av. Siempre Viva 742' })
    expect(orden.subtotalTexto).toBe('$25.000')
    expect(orden.totalTexto).toBe('$27.000')
    expect(orden.entrega.costoTexto).toBe('$2.000')
  })
})

describe('filtrarOrdenes', () => {
  const ordenes = [aOrden(boleta), aOrden({ ...boleta, id: 8, usuario: { nombre: 'Luis', email: 'luis@correo.cl' } })]

  it('devuelve todo sin término', () => {
    expect(filtrarOrdenes(ordenes, '  ')).toHaveLength(2)
  })
  it('filtra por número de orden con o sin #', () => {
    expect(filtrarOrdenes(ordenes, '#8').map((o) => o.id)).toEqual([8])
  })
  it('filtra por nombre o correo', () => {
    expect(filtrarOrdenes(ordenes, 'ana')).toHaveLength(1)
    expect(filtrarOrdenes(ordenes, 'luis@')).toHaveLength(1)
  })
})