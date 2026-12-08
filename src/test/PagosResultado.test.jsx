import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PagoExitoso from '../pages/PagoExitoso'
import PagoFallido from '../pages/PagoFallido'

// Las vistas de resultado solo dependen de la sesión y del carrito: se simulan sus contextos.
let rolActual = 'CLIENTE'
vi.mock('../context/SesionContext', () => ({
  useSesion: () => ({ usuario: { rol: rolActual, nombre: 'Ana', email: 'ana@duoc.cl' } }),
}))
vi.mock('../context/CarritoContext', () => ({
  useCarrito: () => ({
    items: [{ id: 1, titulo: 'El Principito', precio: 10000, cantidad: 2 }],
    total: 20000,
  }),
}))

const boleta = {
  id: 7,
  total: 22000,
  costoEnvio: 2000,
  tipoEntrega: 'ENVIO',
  direccionEnvio: 'Av. Siempre Viva 123',
  usuario: { nombre: 'Ana', apellidos: 'Pérez', email: 'ana@duoc.cl' },
  detalles: [
    { id: 1, cantidad: 2, precioUnitario: 10000, producto: { titulo: 'El Principito', autor: 'Saint-Exupéry' } },
  ],
}

function renderizar(ruta, elemento, state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: ruta, state }]}>
      <Routes>
        <Route path={ruta} element={elemento} />
        <Route path="/" element={<p>Pantalla de inicio</p>} />
        <Route path="/carrito" element={<p>Pantalla del carrito</p>} />
        <Route path="/pago" element={<p>Pantalla de pago</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PagoExitoso', () => {
  beforeEach(() => {
    rolActual = 'CLIENTE'
  })

  it('muestra el número de pedido, la entrega, el detalle y el total de la boleta', () => {
    renderizar('/pago/exito', <PagoExitoso />, { boleta, fechaEstimada: new Date() })
    expect(screen.getByText(/Pedido #7/)).toBeInTheDocument()
    expect(screen.getByText('Ana Pérez')).toBeInTheDocument()
    expect(screen.getByText('Envío a domicilio')).toBeInTheDocument()
    expect(screen.getByText('Av. Siempre Viva 123')).toBeInTheDocument()
    expect(screen.getByText('El Principito')).toBeInTheDocument()
    expect(screen.getByText('$22.000')).toBeInTheDocument()
  })

  it('ofrece "Ver mis pedidos" solo al CLIENTE', () => {
    renderizar('/pago/exito', <PagoExitoso />, { boleta })
    expect(screen.getByRole('link', { name: 'Ver mis pedidos' })).toBeInTheDocument()
  })

  it('no ofrece "Ver mis pedidos" al ADMIN', () => {
    rolActual = 'ADMIN'
    renderizar('/pago/exito', <PagoExitoso />, { boleta })
    expect(screen.queryByRole('link', { name: 'Ver mis pedidos' })).not.toBeInTheDocument()
  })

  it('"Imprimir boleta en PDF" abre el diálogo de impresión', () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
    renderizar('/pago/exito', <PagoExitoso />, { boleta })
    fireEvent.click(screen.getByRole('button', { name: /Imprimir boleta en PDF/ }))
    expect(imprimir).toHaveBeenCalledTimes(1)
  })

  it('"Enviar boleta por email" arma un mailto al correo del cliente con el pedido', () => {
    renderizar('/pago/exito', <PagoExitoso />, { boleta })
    const enlace = screen.getByRole('link', { name: /Enviar boleta por email/ })
    const href = enlace.getAttribute('href')
    expect(href.startsWith('mailto:ana@duoc.cl?subject=')).toBe(true)
    expect(decodeURIComponent(href)).toContain('Pedido #7')
    expect(decodeURIComponent(href)).toContain('Total pagado: $22.000')
  })

  it('vuelve al inicio si se entra sin una boleta', () => {
    renderizar('/pago/exito', <PagoExitoso />, undefined)
    expect(screen.getByText('Pantalla de inicio')).toBeInTheDocument()
  })
})

describe('PagoFallido', () => {
  const intento = { mensaje: 'Stock insuficiente de El Principito', entrega: 'envio', direccion: 'Av. Siempre Viva 123' }

  it('muestra el motivo del error y el carrito que sigue intacto', () => {
    renderizar('/pago/error', <PagoFallido />, intento)
    expect(screen.getByText('No se pudo realizar el pago')).toBeInTheDocument()
    expect(screen.getByText('Stock insuficiente de El Principito')).toBeInTheDocument()
    expect(screen.getByText('Envío a domicilio: Av. Siempre Viva 123')).toBeInTheDocument()
    expect(screen.getByText('$20.000', { selector: 'td.fw-bold' })).toBeInTheDocument()
  })

  it('"Volver a realizar el pago" lleva a /pago y "Volver al carrito" a /carrito', () => {
    renderizar('/pago/error', <PagoFallido />, intento)
    expect(screen.getByRole('link', { name: 'Volver a realizar el pago' })).toHaveAttribute('href', '/pago')
    expect(screen.getByRole('link', { name: 'Volver al carrito' })).toHaveAttribute('href', '/carrito')
  })

  it('vuelve al carrito si se entra sin un intento de pago', () => {
    renderizar('/pago/error', <PagoFallido />, undefined)
    expect(screen.getByText('Pantalla del carrito')).toBeInTheDocument()
  })
})