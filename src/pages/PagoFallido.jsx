import { Alert, Card, Container, Table } from 'react-bootstrap'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Boton from '../components/atoms/Boton'
import Icono from '../components/atoms/Icono'
import { useCarrito } from '../context/CarritoContext'
import { formatearPrecio } from '../utils/formatearPrecio'

// Vista "pago con error": Pago.jsx llega aquí cuando POST /boletas falla (sin stock, sin
// conexión, etc.). El carrito no se vacía, así que se puede reintentar sin volver a armarlo.
export default function PagoFallido() {
  const { state } = useLocation()
  const { items, total } = useCarrito()

  // Sin datos del intento (URL escrita a mano) no hay un pago fallido que explicar.
  if (!state) return <Navigate to="/carrito" replace />

  const { mensaje, entrega, direccion } = state

  return (
    <Container className="py-5">
      <Card className="shadow-sm border-0 p-4 mx-auto" style={{ maxWidth: 800 }}>
        <div className="text-center mb-4">
          <Icono nombre="circle-xmark" className="text-danger fs-1 mb-3" />
          <h2 className="fw-bold mb-1">No se pudo realizar el pago</h2>
          <p className="text-muted mb-3">El pedido no se registró y tu carrito sigue intacto.</p>
          {mensaje && <Alert variant="danger" className="d-inline-block mb-3">{mensaje}</Alert>}
          <div>
            <Boton as={Link} to="/pago" state={{ entrega, direccion }} variant="success" className="me-2">
              Volver a realizar el pago
            </Boton>
            <Boton as={Link} to="/carrito">Volver al carrito</Boton>
          </div>
        </div>

        <p className="mb-1 text-muted small">Entrega elegida</p>
        <p className="mb-4">
          {entrega === 'envio' ? `Envío a domicilio: ${direccion}` : 'Retiro en tienda'}
        </p>

        <Table responsive className="align-middle mb-0">
          <thead className="table-light text-muted">
            <tr>
              <th>Producto</th>
              <th className="text-center">Cantidad</th>
              <th className="text-end">Precio</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td className="fw-semibold">{i.titulo}</td>
                <td className="text-center">{i.cantidad}</td>
                <td className="text-end">{formatearPrecio(i.precio)}</td>
                <td className="text-end">{formatearPrecio(i.precio * i.cantidad)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="text-end fw-bold">Total del carrito</td>
              <td className="text-end fw-bold">{formatearPrecio(total)}</td>
            </tr>
          </tfoot>
        </Table>
      </Card>
    </Container>
  )
}