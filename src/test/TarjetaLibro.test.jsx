import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import TarjetaLibro from '../components/molecules/TarjetaLibro'

const libro = {
  id: 1,
  titulo: 'El Hobbit',
  autor: 'J.R.R. Tolkien',
  categoria: 'Fantasía',
  precio: 16000,
  stock: 23,
  img: '/portada.png',
}

const renderizar = (props) =>
  render(
    <MemoryRouter>
      <TarjetaLibro libro={libro} {...props} />
    </MemoryRouter>,
  )

describe('TarjetaLibro', () => {
  it('muestra el botón de agregar cuando recibe onAgregar', () => {
    renderizar({ onAgregar: vi.fn() })
    expect(screen.getByRole('button', { name: /agregar al carrito/i })).toBeInTheDocument()
  })

  it('no ofrece comprar cuando no recibe onAgregar (VENDEDOR)', () => {
    renderizar({})
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('El Hobbit')).toBeInTheDocument()
  })
})
