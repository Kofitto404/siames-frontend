import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { boletaService } from '../api/boletaService'
import { categoriaService } from '../api/categoriaService'
import { productoService } from '../api/productoService'
import { usuarioService } from '../api/usuarioService'
import GestionCategorias from '../pages/admin/GestionCategorias'
import GestionProductos from '../pages/admin/GestionProductos'
import HistorialCompras from '../pages/admin/HistorialCompras'
import ProductosCriticos from '../pages/admin/ProductosCriticos'
import Reportes from '../pages/admin/Reportes'

vi.mock('../api/productoService', () => ({ productoService: { listar: vi.fn(), eliminar: vi.fn() } }))
vi.mock('../api/categoriaService', () => ({
    categoriaService: { listar: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), eliminar: vi.fn() },
}))
vi.mock('../api/boletaService', () => ({ boletaService: { listar: vi.fn() } }))
vi.mock('../api/usuarioService', () => ({ usuarioService: { obtener: vi.fn() } }))
vi.mock('../context/CatalogoContext', () => ({ useCatalogo: () => ({ recargar: vi.fn() }) }))

const novela = { id: 1, nombre: 'Novela' }
const fantasia = { id: 2, nombre: 'Fantasía' }
const productos = [
    { id: 1, codigo: 'LIB-001', titulo: 'La Casa de los Espíritus', autor: 'Allende', precio: 18000, stock: 2, stockCritico: 5, categoria: novela },
    { id: 2, codigo: 'LIB-002', titulo: 'El Hobbit', autor: 'Tolkien', precio: 16000, stock: 20, stockCritico: 5, categoria: fantasia },
]

const renderizar = (ui, ruta = '/') =>
    render(
        <MemoryRouter initialEntries={[ruta]}>
            <Routes>
                <Route path="/" element={ui} />
                <Route path="/panel/admin/usuarios/:id/compras" element={ui} />
            </Routes>
        </MemoryRouter>,
    )

beforeEach(() => {
    vi.resetAllMocks()
    productoService.listar.mockResolvedValue(productos)
    categoriaService.listar.mockResolvedValue([novela, fantasia])
})

describe('GestionProductos', () => {
    it('lista los productos y permite filtrarlos', async () => {
        renderizar(<GestionProductos />)
        expect(await screen.findByText('El Hobbit')).toBeInTheDocument()
        expect(screen.getByText('La Casa de los Espíritus')).toBeInTheDocument()

        fireEvent.change(screen.getByPlaceholderText(/buscar/i), { target: { value: 'tolkien' } })
        expect(screen.queryByText('La Casa de los Espíritus')).not.toBeInTheDocument()
        expect(screen.getByText('El Hobbit')).toBeInTheDocument()
    })

    it('elimina un producto tras confirmar', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        productoService.eliminar.mockResolvedValue()
        renderizar(<GestionProductos />)

        fireEvent.click(await screen.findByRole('button', { name: /eliminar el hobbit/i }))
        await waitFor(() => expect(productoService.eliminar).toHaveBeenCalledWith(2))
        await waitFor(() => expect(screen.queryByText('Tolkien')).not.toBeInTheDocument())
    })

    it('muestra el 409 del backend si el producto figura en boletas', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        productoService.eliminar.mockRejectedValue({
            response: { status: 409, data: { message: 'No se puede eliminar: el producto ya figura en boletas' } },
        })
        renderizar(<GestionProductos />)

        fireEvent.click(await screen.findByRole('button', { name: /eliminar el hobbit/i }))
        expect(await screen.findByText(/ya figura en boletas/i)).toBeInTheDocument()
        expect(screen.getByText('El Hobbit')).toBeInTheDocument()
    })
})

describe('GestionCategorias', () => {
    it('muestra cuántos productos tiene cada categoría y bloquea borrar las que tienen productos', async () => {
        categoriaService.listar.mockResolvedValue([novela, fantasia, { id: 3, nombre: 'Poesía' }])
        renderizar(<GestionCategorias />)

        expect(await screen.findByText('Poesía')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /eliminar novela/i })).toBeDisabled()
        expect(screen.getByRole('button', { name: /eliminar poesía/i })).toBeEnabled()
    })

    it('crea una categoría con POST /categorias', async () => {
        categoriaService.crear.mockResolvedValue({ id: 3, nombre: 'Poesía' })
        renderizar(<GestionCategorias />)
        await screen.findByText('Novela')

        fireEvent.change(screen.getByLabelText(/nueva categoría/i), { target: { value: ' Poesía ' } })
        fireEvent.click(screen.getByRole('button', { name: /agregar/i }))

        await waitFor(() => expect(categoriaService.crear).toHaveBeenCalledWith({ nombre: 'Poesía' }))
        expect(await screen.findByText(/categoría "poesía" creada/i)).toBeInTheDocument()
    })

    it('valida el nombre vacío sin llamar a la API', async () => {
        renderizar(<GestionCategorias />)
        await screen.findByText('Novela')
        fireEvent.click(screen.getByRole('button', { name: /agregar/i }))

        expect(screen.getByText(/nombre de la categoría es obligatorio/i)).toBeInTheDocument()
        expect(categoriaService.crear).not.toHaveBeenCalled()
    })

    it('muestra el 409 si el nombre ya existe', async () => {
        categoriaService.crear.mockRejectedValue({
            response: { status: 409, data: { message: 'Ya existe una categoría con ese nombre' } },
        })
        renderizar(<GestionCategorias />)
        await screen.findByText('Novela')

        fireEvent.change(screen.getByLabelText(/nueva categoría/i), { target: { value: 'Novela' } })
        fireEvent.click(screen.getByRole('button', { name: /agregar/i }))
        expect(await screen.findByText(/ya existe una categoría/i)).toBeInTheDocument()
    })
})

describe('ProductosCriticos', () => {
    it('lista solo los productos con stock igual o inferior al umbral', async () => {
        renderizar(<ProductosCriticos />)
        expect(await screen.findByText('La Casa de los Espíritus')).toBeInTheDocument()
        expect(screen.queryByText('El Hobbit')).not.toBeInTheDocument()
        expect(screen.getByText(/1 producto está/i)).toBeInTheDocument()
    })

    it('avisa cuando no hay productos críticos', async () => {
        productoService.listar.mockResolvedValue([productos[1]])
        renderizar(<ProductosCriticos />)
        expect(await screen.findByText(/ningún producto está en nivel crítico/i)).toBeInTheDocument()
    })
})

describe('HistorialCompras', () => {
    it('muestra solo las compras del usuario indicado', async () => {
        usuarioService.obtener.mockResolvedValue({ id: 7, nombre: 'Ana', apellidos: 'Pérez', email: 'ana@gmail.com' })
        boletaService.listar.mockResolvedValue([
            { id: 10, fecha: '2026-11-01T10:00:00', total: 18000, usuario: { id: 7 }, detalles: [{ id: 1, cantidad: 1, precioUnitario: 18000, producto: productos[0] }] },
            { id: 11, fecha: '2026-11-02T10:00:00', total: 16000, usuario: { id: 8 }, detalles: [{ id: 2, cantidad: 1, precioUnitario: 16000, producto: productos[1] }] },
        ])
        renderizar(<HistorialCompras />, '/panel/admin/usuarios/7/compras')

        expect(await screen.findByText('#10')).toBeInTheDocument()
        expect(screen.queryByText('#11')).not.toBeInTheDocument()
        expect(screen.getByText('ana@gmail.com')).toBeInTheDocument()
    })
})

describe('Reportes', () => {
    it('calcula los totales a partir de boletas y productos', async () => {
        boletaService.listar.mockResolvedValue([
            { id: 10, fecha: '2026-11-01T10:00:00', total: 36000, usuario: { id: 7 }, detalles: [{ id: 1, cantidad: 2, precioUnitario: 18000, producto: productos[0] }] },
        ])
        renderizar(<Reportes />)

        expect(await screen.findByText('Ventas totales')).toBeInTheDocument()
        expect(screen.getAllByText(/36\.000/).length).toBeGreaterThan(0)
        expect(screen.getByText(/producto con stock crítico/i)).toBeInTheDocument()
    })
})
