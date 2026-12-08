import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FormProducto from '../components/organisms/FormProducto'

const categorias = [
    { id: 1, nombre: 'Novela' },
    { id: 2, nombre: 'Fantasía' },
]

const renderizar = (onGuardar = vi.fn().mockResolvedValue({}), props = {}) =>
    render(<FormProducto categorias={categorias} onGuardar={onGuardar} {...props} />)

const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })
const guardar = () => fireEvent.click(screen.getByRole('button', { name: /guardar producto/i }))

function completar() {
    escribir(/^código/i, 'lib-013')
    escribir(/^nombre/i, 'Dune')
    escribir(/^autor/i, 'Frank Herbert')
    escribir(/^categoría/i, '2')
    escribir(/^precio/i, '15000')
    escribir(/^stock \*/i, '10')
}

describe('FormProducto', () => {
    it('muestra los errores y no llama a onGuardar si faltan datos obligatorios', () => {
        const onGuardar = vi.fn()
        renderizar(onGuardar)
        guardar()

        expect(screen.getByText(/el código es obligatorio/i)).toBeInTheDocument()
        expect(screen.getByText(/selecciona una categoría/i)).toBeInTheDocument()
        expect(onGuardar).not.toHaveBeenCalled()
    })

    it('envía el cuerpo que espera la API', async () => {
        const onGuardar = vi.fn().mockResolvedValue({})
        renderizar(onGuardar)
        completar()
        escribir(/stock crítico/i, '3')
        guardar()

        await waitFor(() => expect(onGuardar).toHaveBeenCalledTimes(1))
        expect(onGuardar).toHaveBeenCalledWith({
            codigo: 'LIB-013',
            titulo: 'Dune',
            autor: 'Frank Herbert',
            descripcion: null,
            precio: 15000,
            stock: 10,
            stockCritico: 3,
            imagen: null,
            categoria: { id: 2 },
        })
    })

    it('avisa cuando el stock queda en nivel crítico', () => {
        renderizar()
        escribir(/^stock \*/i, '2')
        escribir(/stock crítico/i, '5')
        expect(screen.getByText(/quedará marcado como crítico/i)).toBeInTheDocument()
    })

    it('muestra el error de código duplicado que devuelve el backend (409)', async () => {
        const onGuardar = vi.fn().mockRejectedValue({
            response: { status: 409, data: { message: 'Ya existe un producto con el código LIB-013' } },
        })
        renderizar(onGuardar)
        completar()
        guardar()

        expect(await screen.findByText(/ya existe un producto con el código LIB-013/i)).toBeInTheDocument()
    })

    it('al editar parte con los valores del producto', () => {
        renderizar(undefined, {
            inicial: {
                codigo: 'LIB-001',
                titulo: 'El Principito',
                autor: 'Saint-Exupéry',
                descripcion: '',
                precio: 12000,
                stock: 50,
                stockCritico: 5,
                categoriaId: '1',
                imagen: '',
            },
            textoGuardar: 'Guardar producto',
        })
        expect(screen.getByLabelText(/^código/i)).toHaveValue('LIB-001')
        expect(screen.getByLabelText(/^categoría/i)).toHaveValue('1')
    })
})
