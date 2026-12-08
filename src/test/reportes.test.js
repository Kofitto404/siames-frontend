import { describe, expect, it } from 'vitest'
import { calcularReportes, nombreMes } from '../utils/reportes'
import { productosCriticos } from '../utils/stock'

const novela = { id: 1, titulo: 'La Casa de los Espíritus', categoria: { nombre: 'Novela' } }
const fantasia = { id: 2, titulo: 'El Hobbit', categoria: { nombre: 'Fantasía' } }

const boletas = [
    {
        id: 1,
        fecha: '2026-10-05T10:00:00',
        total: 36000,
        detalles: [{ cantidad: 2, precioUnitario: 18000, producto: novela }],
    },
    {
        id: 2,
        fecha: '2026-11-02T12:00:00',
        total: 18000,
        detalles: [
            { cantidad: 1, precioUnitario: 16000, producto: fantasia },
            { cantidad: 1, precioUnitario: 2000, producto: null },
        ],
    },
    { id: 3, fecha: '2026-11-20T09:00:00', total: 32000, detalles: [{ cantidad: 2, precioUnitario: 16000, producto: fantasia }] },
]

describe('calcularReportes', () => {
    const productos = [
        { id: 1, titulo: 'A', stock: 2, stockCritico: 5 },
        { id: 2, titulo: 'B', stock: 9, stockCritico: 5 },
        { id: 3, titulo: 'C', stock: 0, stockCritico: null },
    ]
    const r = calcularReportes(boletas, productos)

    it('totaliza ventas, boletas, unidades y ticket promedio', () => {
        expect(r.totalVentas).toBe(86000)
        expect(r.cantidadBoletas).toBe(3)
        expect(r.unidadesVendidas).toBe(6)
        expect(r.ticketPromedio).toBe(28667)
    })

    it('ordena los productos por unidades vendidas y marca los eliminados', () => {
        expect(r.porProducto.map((p) => [p.titulo, p.unidades])).toEqual([
            ['El Hobbit', 3],
            ['La Casa de los Espíritus', 2],
            ['Producto eliminado', 1],
        ])
    })

    it('agrupa los ingresos por categoría de mayor a menor', () => {
        expect(r.porCategoria[0]).toMatchObject({ titulo: 'Fantasía', ingresos: 48000 })
        expect(r.porCategoria.map((c) => c.titulo)).toContain('Sin categoría')
    })

    it('agrupa las ventas por mes en orden cronológico', () => {
        expect(r.porMes).toEqual([
            { mes: '2026-10', boletas: 1, total: 36000 },
            { mes: '2026-11', boletas: 2, total: 50000 },
        ])
    })

    it('cuenta los productos con stock crítico', () => {
        expect(r.productosCriticos).toBe(1)
    })

    it('sin boletas devuelve ceros y no divide por cero', () => {
        const vacio = calcularReportes([], [])
        expect(vacio).toMatchObject({ totalVentas: 0, ticketPromedio: 0, unidadesVendidas: 0, porMes: [] })
    })
})

describe('nombreMes', () => {
    it('muestra el mes en español', () => {
        expect(nombreMes('2026-11')).toMatch(/noviembre/i)
    })
})

describe('productosCriticos', () => {
    it('incluye el stock igual al umbral y ordena del más urgente al menos', () => {
        const lista = productosCriticos([
            { titulo: 'B', stock: 5, stockCritico: 5 },
            { titulo: 'A', stock: 1, stockCritico: 5 },
            { titulo: 'C', stock: 6, stockCritico: 5 },
            { titulo: 'D', stock: 0, stockCritico: null },
        ])
        expect(lista.map((p) => p.titulo)).toEqual(['A', 'B'])
    })
})
