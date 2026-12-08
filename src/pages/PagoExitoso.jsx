import { Card, Col, Container, Row, Table } from 'react-bootstrap'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Boton from '../components/atoms/Boton'
import Icono from '../components/atoms/Icono'
import { useSesion } from '../context/SesionContext'
import '../styles/boleta.css'
import { formatearFecha } from '../utils/fechas'
import { aOrden } from '../utils/ordenes'

// Vista "compra exitosa": Pago.jsx llega aquí con la boleta que devolvió POST /boletas.
// Si se entra directo a la URL (sin boleta) no hay nada que mostrar y se vuelve al inicio.
export default function PagoExitoso() {
  const { state } = useLocation()
  const { usuario } = useSesion()

  if (!state?.boleta) return <Navigate to="/" replace />

  const { boleta, fechaEstimada } = state
  // Los montos son los de la boleta guardada, no la estimación del carrito.
  const orden = aOrden(boleta)
  const cliente = [boleta.usuario?.nombre ?? usuario?.nombre, boleta.usuario?.apellidos]
    .filter(Boolean)
    .join(' ')
  const email = boleta.usuario?.email ?? usuario?.email ?? ''

  return (
    <Container className="py-5">
      <Card className="boleta-imprimible shadow-sm border-0 p-4 mx-auto" style={{ maxWidth: 800 }}>
        <div className="text-center mb-4">
          <Icono nombre="circle-check" className="text-success fs-1 mb-3" />
          <h2 className="fw-bold mb-1">¡Se ha realizado la compra! Pedido #{orden.id}</h2>
          <p className="text-muted mb-0">Guarda este resumen: es el comprobante de tu compra.</p>
        </div>

        <Row className="g-3 mb-4">
          <Col md={4}>
            <p className="mb-1 text-muted small">Cliente</p>
            <p className="mb-0 fw-semibold">{cliente || '—'}</p>
            {email && <p className="mb-0 small text-muted">{email}</p>}
          </Col>
          <Col md={4}>
            <p className="mb-1 text-muted small">Entrega</p>
            <p className="mb-0">{orden.entrega.texto || '—'}</p>
            {orden.entrega.direccion && <p className="mb-0 small text-muted">{orden.entrega.direccion}</p>}
          </Col>
          <Col md={4}>
            <p className="mb-1 text-muted small">Fecha estimada</p>
            <p className="mb-0">{fechaEstimada ? formatearFecha(new Date(fechaEstimada)) : '—'}</p>
          </Col>
        </Row>

        <Table responsive className="align-middle mb-4">
          <thead className="table-light text-muted">
            <tr>
              <th>Producto</th>
              <th className="text-center">Cantidad</th>
              <th className="text-end">Precio</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {orden.detalles.map((d) => (
              <tr key={d.id}>
                <td>
                  <span className="fw-semibold">{d.titulo}</span>
                  {d.autor && <span className="d-block small text-muted">{d.autor}</span>}
                </td>
                <td className="text-center">{d.cantidad}</td>
                <td className="text-end">{d.precioTexto}</td>
                <td className="text-end">{d.subtotalTexto}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="text-end text-muted">Subtotal productos</td>
              <td className="text-end">{orden.subtotalTexto}</td>
            </tr>
            <tr>
              <td colSpan={3} className="text-end text-muted">Envío</td>
              <td className="text-end">{orden.entrega.costoTexto}</td>
            </tr>
            <tr>
              <td colSpan={3} className="text-end fw-bold">Total pagado</td>
              <td className="text-end fw-bold">{orden.totalTexto}</td>
            </tr>
          </tfoot>
        </Table>

        <div className="d-flex flex-wrap justify-content-center gap-2 mb-3 d-print-none">
          <Boton variant="danger" onClick={() => window.print()}>
            <Icono nombre="file-pdf" className="me-2" />
            Imprimir boleta en PDF
          </Boton>
        </div>

        <div className="d-flex flex-wrap justify-content-center gap-2 d-print-none">
          <Boton as={Link} to="/" variant="primary">Volver a la tienda</Boton>
          {usuario?.rol === 'CLIENTE' && (
            <Boton as={Link} to="/mi-cuenta/pedidos">Ver mis pedidos</Boton>
          )}
        </div>
      </Card>
    </Container>
  )
}