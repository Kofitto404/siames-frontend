import { describe, expect, it } from 'vitest'
import { aOrden, filtrarOrdenes } from '../utils/ordenes'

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
