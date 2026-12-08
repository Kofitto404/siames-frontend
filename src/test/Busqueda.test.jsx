import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Busqueda from '../pages/Busqueda'

let libros = []
let rol = null
const categorias = [
  { id: 'novela', nombre: 'Novela' },
  { id: 'autoayuda', nombre: 'Autoayuda' },
]
vi.mock('../context/CatalogoContext', () => ({
  useCatalogo: () => ({ libros, categorias, cargando: false, error: '' }),
}))
vi.mock('../context/CarritoContext', () => ({ useCarrito: () => ({ agregar: vi.fn() }) }))
vi.mock('../context/SesionContext', () => ({
  useSesion: () => ({ usuario: rol ? { rol } : null }),
}))

const libro = (id, titulo, categoria, categoriaId, precio) => ({
  id,
  titulo,
  autor: 'Autor',
  categoria,
  categoriaId,
  precio,
  stock: 10,
  img: '/portada.png',
  seccion: null,
})

const renderizar = (ruta = '/buscar') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Busqueda />
    </MemoryRouter>,
  )

const cuadroBusqueda = () => screen.getByRole('searchbox', { name: /buscar por título/i })

describe('Busqueda', () => {
  beforeEach(() => {
    rol = null
    libros = [
      libro(1, 'El Principito', 'Infantiles', 'infantiles', 12000),
      libro(2, 'La Casa de los Espíritus', 'Novela', 'novela', 18000),
      libro(3, 'Hábitos Atómicos', 'Autoayuda', 'autoayuda', 22000),
    ]
  })

  it('sin filtros lista todo el catálogo', () => {
    renderizar()
    expect(screen.getByText('3 resultados')).toBeInTheDocument()
  })

  it('toma el texto de la URL y muestra solo lo que coincide', () => {
    renderizar('/buscar?q=principito')
    expect(screen.getByText('El Principito')).toBeInTheDocument()
    expect(screen.queryByText('Hábitos Atómicos')).not.toBeInTheDocument()
    expect(screen.getByText('1 resultado')).toBeInTheDocument()
    expect(cuadroBusqueda()).toHaveValue('principito')
  })

  it('filtra a medida que se escribe, ignorando tildes', () => {
    renderizar()
    fireEvent.change(cuadroBusqueda(), { target: { value: 'habitos' } })
    expect(screen.getByText('Hábitos Atómicos')).toBeInTheDocument()
    expect(screen.queryByText('El Principito')).not.toBeInTheDocument()
  })

  it('filtra por categoría', () => {
    renderizar()
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'novela' } })
    expect(screen.getByText('La Casa de los Espíritus')).toBeInTheDocument()
    expect(screen.queryByText('El Principito')).not.toBeInTheDocument()
  })

  it('ordena por precio de mayor a menor', () => {
    renderizar('/buscar?orden=precio-desc')
    const caro = screen.getByText('Hábitos Atómicos')
    const barato = screen.getByText('El Principito')
    // el más caro aparece antes en el documento
    expect(caro.compareDocumentPosition(barato) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('avisa cuando no hay resultados y permite limpiar la búsqueda', () => {
    renderizar('/buscar?q=zzz')
    expect(screen.getByText('No encontramos productos con esa búsqueda.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }))
    expect(screen.getByText('3 resultados')).toBeInTheDocument()
  })

  it('ofrece agregar al carrito a un visitante, pero no al VENDEDOR', () => {
    const { unmount } = renderizar()
    expect(screen.getAllByRole('button', { name: /agregar al carrito/i })).toHaveLength(3)
    unmount()
    rol = 'VENDEDOR'
    renderizar()
    expect(screen.queryByRole('button', { name: /agregar al carrito/i })).not.toBeInTheDocument()
  })
})