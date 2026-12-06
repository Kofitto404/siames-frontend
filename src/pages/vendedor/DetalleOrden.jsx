import { useEffect, useState } from 'react'
import { Card, Col, Row, Table } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import { boletaService } from '../../api/boletaService'
import { mensajeError } from '../../api/errores'
import Boton from '../../components/atoms/Boton'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { aOrden } from '../../utils/ordenes'

export default function DetalleOrden() {
  const { id } = useParams()
  const [orden, setOrden] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // GET /boletas/{id} (ADMIN y VENDEDOR); 404 si la orden no existe.
  useEffect(() => {
    let activo = true
    boletaService
      .obtener(id)
      .then((boleta) => {
        if (activo) setOrden(aOrden(boleta))
      })
      .catch((e) => {
        if (!activo) return
        setError(
          e.response?.status === 404 ? 'La orden no existe.' : mensajeError(e, 'No se pudo cargar la orden.'),
        )
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [id])

  return (
    <PlantillaPanel titulo={`Orden #${id}`}>
      <Boton as={Link} to="/panel/vendedor/ordenes" size="sm" className="mb-4">
        Volver a la lista
      </Boton>
      <EstadoCarga cargando={cargando} error={error}>
        {orden && (
          <>
            <Card className="shadow-sm border-0 p-4 mb-4">
              <Row className="g-3">
                <Col md={3}>
                  <p className="mb-1 text-muted small">Cliente</p>
                  <p className="mb-0 fw-semibold">{orden.cliente}</p>
                  <p className="mb-0 small text-muted">{orden.email}</p>
                </Col>
                <Col md={3}>
                  <p className="mb-1 text-muted small">Fecha</p>
                  <p className="mb-0">{orden.fecha}</p>
                </Col>
                <Col md={3}>
                  <p className="mb-1 text-muted small">Entrega</p>
                  <p className="mb-0">{orden.entrega.texto || '—'}</p>
                  {orden.entrega.direccion && (
                    <p className="mb-0 small text-muted">{orden.entrega.direccion}</p>
                  )}
                </Col>
                <Col md={3}>
                  <p className="mb-1 text-muted small">Total</p>
                  <p className="mb-0 fs-5 fw-bold">{orden.totalTexto}</p>
                </Col>
              </Row>
            </Card>
            <Table responsive className="align-middle bg-white shadow-sm rounded mb-0">
              <thead className="table-light text-muted">
                <tr>
                  <th className="ps-4 py-3">Producto</th>
                  <th className="py-3 text-center">Cantidad</th>
                  <th className="py-3 text-end">Precio unitario</th>
                  <th className="py-3 text-end pe-4">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {orden.detalles.map((d) => (
                  <tr key={d.id}>
                    <td className="ps-4">
                      <span className="fw-semibold text-dark">{d.titulo}</span>
                      {d.autor && <span className="d-block small text-muted">{d.autor}</span>}
                    </td>
                    <td className="text-center">{d.cantidad}</td>
                    <td className="text-end">{d.precioTexto}</td>
                    <td className="text-end pe-4">{d.subtotalTexto}</td>
                  </tr>
                ))}
              </tbody>
              {orden.entrega.tipo && (
                <tfoot>
                  <tr>
                    <td colSpan={3} className="text-end text-muted">Subtotal productos</td>
                    <td className="text-end pe-4">{orden.subtotalTexto}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="text-end text-muted">Envío</td>
                    <td className="text-end pe-4">{orden.entrega.costoTexto}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="text-end fw-bold">Total</td>
                    <td className="text-end pe-4 fw-bold">{orden.totalTexto}</td>
                  </tr>
                </tfoot>
              )}
            </Table>
          </>
        )}
      </EstadoCarga>
    </PlantillaPanel>
  )
}