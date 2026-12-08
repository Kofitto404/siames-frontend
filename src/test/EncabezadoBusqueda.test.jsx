import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Encabezado from '../components/organisms/Encabezado'

vi.mock('../context/CarritoContext', () => ({ useCarrito: () => ({ totalItems: 0 }) }))
vi.mock('../context/SesionContext', () => ({
  useSesion: () => ({ estaIniciado: false, usuario: null }),
}))

// Muestra a dónde navegó el buscador.
function Ubicacion() {
  const { pathname, search } = useLocation()
  return <p data-testid="ubicacion">{pathname + search}</p>
}

const renderizar = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <Encabezado />
              <Ubicacion />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  )

describe('Buscador del encabezado', () => {
  it('lleva a /buscar con el texto escrito', () => {
    renderizar()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar productos' }), {
      target: { value: 'hábitos atómicos' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByTestId('ubicacion')).toHaveTextContent('/buscar?q=h%C3%A1bitos%20at%C3%B3micos')
  })

  it('sin texto lleva a /buscar sin filtros', () => {
    renderizar()
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByTestId('ubicacion')).toHaveTextContent(/^\/buscar$/)
  })
})