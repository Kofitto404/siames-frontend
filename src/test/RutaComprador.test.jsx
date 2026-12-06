import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import RutaComprador from '../components/templates/RutaComprador'
import { SesionProvider } from '../context/SesionContext'
import { guardarSesion } from '../utils/almacenSesion'

// Token con vencimiento futuro: SesionProvider descarta las sesiones vencidas al leerlas.
function crearToken() {
  const base64url = (obj) =>
    btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const exp = Math.floor(Date.now() / 1000) + 3600
  return `${base64url({ alg: 'HS256' })}.${base64url({ sub: 'a@b.cl', exp })}.firma`
}

function renderizar(rol) {
  if (rol) guardarSesion({ token: crearToken(), email: 'a@b.cl', nombre: 'Ana', rol })
  return render(
    <SesionProvider>
      <MemoryRouter initialEntries={['/carrito']}>
        <Routes>
          <Route element={<RutaComprador />}>
            <Route path="/carrito" element={<p>Pantalla del carrito</p>} />
          </Route>
          <Route path="/mi-cuenta" element={<p>Pantalla de mi cuenta</p>} />
        </Routes>
      </MemoryRouter>
    </SesionProvider>,
  )
}

describe('RutaComprador', () => {
  beforeEach(() => localStorage.clear())

  it.each([
    ['un visitante sin sesión', undefined],
    ['un CLIENTE', 'CLIENTE'],
    ['un ADMIN', 'ADMIN'],
  ])('deja pasar a %s', (_nombre, rol) => {
    renderizar(rol)
    expect(screen.getByText('Pantalla del carrito')).toBeInTheDocument()
  })

  it('envía al VENDEDOR a su cuenta en vez de mostrar el carrito', () => {
    renderizar('VENDEDOR')
    expect(screen.queryByText('Pantalla del carrito')).not.toBeInTheDocument()
    expect(screen.getByText('Pantalla de mi cuenta')).toBeInTheDocument()
  })
})
