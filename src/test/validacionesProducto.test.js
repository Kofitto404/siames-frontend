import { describe, expect, it } from 'vitest'
import {
    aCuerpoFormulario,
    aValoresFormulario,
    erroresProductoDesdeBackend,
    validarCategoria,
    validarProducto,
} from '../utils/validacionesProducto'

const valido = {
    codigo: 'LIB-013',
    titulo: 'Dune',
    autor: 'Frank Herbert',
    descripcion: '',
    precio: '15000',
    stock: '10',
    stockCritico: '',
    categoriaId: '2',
    imagen: '',
}

describe('validarProducto', () => {
    it('acepta un producto válido', () => {
        expect(validarProducto(valido)).toEqual({})
    })

    it('exige código, nombre, autor, precio, stock y categoría', () => {
        const errores = validarProducto({ ...valido, codigo: '', titulo: ' ', autor: '', precio: '', stock: '', categoriaId: '' })
        expect(Object.keys(errores).sort()).toEqual(['autor', 'categoriaId', 'codigo', 'precio', 'stock', 'titulo'])
    })

    it('el código necesita al menos 3 caracteres y no tiene máximo práctico', () => {
        expect(validarProducto({ ...valido, codigo: 'AB' }).codigo).toMatch(/al menos 3/)
        expect(validarProducto({ ...valido, codigo: 'ABC' }).codigo).toBeUndefined()
    })

    it('limita nombre a 100 y descripción a 500 caracteres', () => {
        expect(validarProducto({ ...valido, titulo: 'a'.repeat(101) }).titulo).toMatch(/100/)
        expect(validarProducto({ ...valido, titulo: 'a'.repeat(100) }).titulo).toBeUndefined()
        expect(validarProducto({ ...valido, descripcion: 'a'.repeat(501) }).descripcion).toMatch(/500/)
        expect(validarProducto({ ...valido, descripcion: 'a'.repeat(500) }).descripcion).toBeUndefined()
    })

    it('el precio 0 es válido (producto gratuito) y los negativos o decimales no', () => {
        expect(validarProducto({ ...valido, precio: '0' }).precio).toBeUndefined()
        expect(validarProducto({ ...valido, precio: '-1' }).precio).toBeDefined()
        expect(validarProducto({ ...valido, precio: '10.5' }).precio).toBeDefined()
    })

    it('el stock solo admite enteros >= 0 y el stock crítico es opcional', () => {
        expect(validarProducto({ ...valido, stock: '0' }).stock).toBeUndefined()
        expect(validarProducto({ ...valido, stock: '-3' }).stock).toBeDefined()
        expect(validarProducto({ ...valido, stock: '2.5' }).stock).toBeDefined()
        expect(validarProducto({ ...valido, stockCritico: '' }).stockCritico).toBeUndefined()
        expect(validarProducto({ ...valido, stockCritico: '5' }).stockCritico).toBeUndefined()
        expect(validarProducto({ ...valido, stockCritico: '-1' }).stockCritico).toBeDefined()
    })

    it('rechaza números que no caben en el entero del backend', () => {
        expect(validarProducto({ ...valido, precio: '99999999999' }).precio).toMatch(/demasiado grande/)
    })
})

describe('validarCategoria', () => {
    it('exige nombre y limita a 100 caracteres', () => {
        expect(validarCategoria('  ')).toMatch(/obligatorio/)
        expect(validarCategoria('a'.repeat(101))).toMatch(/100/)
        expect(validarCategoria('Poesía')).toBe('')
    })
})

describe('conversión de valores', () => {
    it('arma el cuerpo de la API con números, null y código en mayúsculas', () => {
        expect(aCuerpoFormulario({ ...valido, codigo: ' lib-013 ', stockCritico: '4', descripcion: '  ' })).toEqual({
            codigo: 'LIB-013',
            titulo: 'Dune',
            autor: 'Frank Herbert',
            descripcion: null,
            precio: 15000,
            stock: 10,
            stockCritico: 4,
            imagen: null,
            categoria: { id: 2 },
        })
    })

    it('convierte un producto de la API en valores de formulario', () => {
        const valores = aValoresFormulario({
            codigo: 'LIB-001',
            titulo: 'El Principito',
            autor: 'Saint-Exupéry',
            descripcion: null,
            precio: 12000,
            stock: 50,
            stockCritico: 5,
            imagen: null,
            categoria: { id: 3, nombre: 'Infantiles' },
        })
        expect(valores).toMatchObject({ descripcion: '', precio: 12000, categoriaId: '3', imagen: '' })
    })
})

describe('erroresProductoDesdeBackend', () => {
    it('mapea los errores por campo de un 400', () => {
        const error = { response: { status: 400, data: { errors: { precio: 'mal', categoria: 'falta' } } } }
        expect(erroresProductoDesdeBackend(error, 'x').errores).toEqual({ precio: 'mal', categoriaId: 'falta' })
    })

    it('un 409 se muestra junto al campo código', () => {
        const error = { response: { status: 409, data: { message: 'Ya existe un producto con el código LIB-001' } } }
        expect(erroresProductoDesdeBackend(error, 'x').errores.codigo).toMatch(/LIB-001/)
    })

    it('avisa si no hay conexión o no hay permisos', () => {
        expect(erroresProductoDesdeBackend({ request: {} }, 'x').errorGeneral).toMatch(/conectar/)
        expect(erroresProductoDesdeBackend({ response: { status: 403, data: {} } }, 'x').errorGeneral).toMatch(/permisos/)
    })
})
