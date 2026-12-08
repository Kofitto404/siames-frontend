import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Ofertas from '../pages/Ofertas'
import { esOferta } from '../utils/catalogo'

let libros = []
let rol = null
vi.mock('../context/CatalogoContext', () => ({
  useCatalogo: () => ({ libros, cargando: false, error: '' }),
}))
vi.mock('../context/CarritoContext', () => ({ useCarrito: () => ({ agregar: vi.fn() }) }))
vi.mock('../context/SesionContext', () => ({
  useSesion: () => ({ usuario: rol ? { rol } : null }),
}))

const libro = (id, titulo, extra = {}) => ({
  id,
  titulo,
  autor: 'Autor',
  categoria: 'Novela',
  precio: 8000,
  stock: 10,
  img: '/portada.png',
  seccion: null,
  ...extra,
})

const renderizar = () =>
  render(
    <MemoryRouter>
      <Ofertas />
    </MemoryRouter>,
  )

describe('esOferta', () => {
  it('acepta la sección "oferta" o un precio anterior', () => {
    expect(esOferta({ seccion: 'oferta' })).toBe(true)
    expect(esOferta({ seccion: 'destacado', precioAntes: 9000 })).toBe(true)
  })

  it('rechaza los libros sin oferta', () => {
    expect(esOferta({ seccion: 'nuevo' })).toBe(false)
    expect(esOferta({ seccion: null })).toBe(false)
  })
})

describe('Ofertas', () => {
  beforeEach(() => {
    rol = null
    libros = [
      libro(1, 'Libro en oferta', { seccion: 'oferta' }),
      libro(2, 'Libro rebajado', { seccion: 'destacado', precioAntes: 10000, descuento: 20 }),
      libro(3, 'Libro normal'),
    ]
  })

  it('lista solo los productos en oferta', () => {
    renderizar()
    expect(screen.getByRole('heading', { name: 'Ofertas' })).toBeInTheDocument()
    expect(screen.getByText('Libro en oferta')).toBeInTheDocument()
    expect(screen.getByText('Libro rebajado')).toBeInTheDocument()
    expect(screen.queryByText('Libro normal')).not.toBeInTheDocument()
    expect(screen.getByText('2 productos en oferta')).toBeInTheDocument()
  })

  it('avisa y enlaza a /productos cuando no hay ofertas', () => {
    libros = [libro(3, 'Libro normal')]
    renderizar()
    expect(screen.getByText('Por ahora no hay ofertas disponibles.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todos los productos' })).toHaveAttribute('href', '/productos')
  })

  it('ofrece agregar al carrito a un visitante', () => {
    renderizar()
    expect(screen.getAllByRole('button', { name: /agregar al carrito/i })).toHaveLength(2)
  })

  it('no ofrece comprar al VENDEDOR', () => {
    rol = 'VENDEDOR'
    renderizar()
    expect(screen.queryByRole('button', { name: /agregar al carrito/i })).not.toBeInTheDocument()
  })
})