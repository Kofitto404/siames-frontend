import { useCallback } from 'react'
import { Card, Col, ProgressBar, Row, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { boletaService } from '../../api/boletaService'
import { productoService } from '../../api/productoService'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import TarjetaEstadistica from '../../components/molecules/TarjetaEstadistica'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import useCarga from '../../hooks/useCarga'
import { formatearPrecio } from '../../utils/formatearPrecio'
import { calcularReportes, nombreMes } from '../../utils/reportes'

const MENSAJE_CARGA = 'No se pudieron generar los reportes.'
const TOP = 5

function TablaReporte({ titulo, columnas, filas, vacio }) {
  return (
    <Card className="shadow-sm border-0 h-100">
      <Card.Header className="bg-light fw-semibold">{titulo}</Card.Header>
      <Table responsive className="align-middle mb-0">
        <thead className="text-muted small">
          <tr>
            {columnas.map((c, i) => (
              <th key={c} className={i === 0 ? 'ps-3' : 'text-end pe-3'}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.length === 0 ? (
            <tr>
              <td colSpan={columnas.length} className="text-center text-muted py-4">
                {vacio}
              </td>
            </tr>
          ) : (
            filas
          )}
        </tbody>
      </Table>
    </Card>
  )
}

export default function Reportes() {
  // GET /boletas y GET /productos (ADMIN): los reportes se calculan con esos datos.
  const cargar = useCallback(async () => {
    const [boletas, productos] = await Promise.all([boletaService.listar(), productoService.listar()])
    return calcularReportes(boletas, productos)
  }, [])
  const { datos: r, cargando, error } = useCarga(cargar, MENSAJE_CARGA)

  return (
    <PlantillaPanel titulo="Reportes" volverA="/panel/admin" textoVolver="Volver al dashboard">
      <EstadoCarga cargando={cargando} error={error}>
        {r && (
          <>
            <Row className="g-4 mb-4">
              <Col md={6} lg={3}>
                <TarjetaEstadistica titulo="Ventas totales" valor={formatearPrecio(r.totalVentas)} variante="primary" />
              </Col>
              <Col md={6} lg={3}>
                <TarjetaEstadistica titulo="Boletas emitidas" valor={r.cantidadBoletas} variante="success" />
              </Col>
              <Col md={6} lg={3}>
                <TarjetaEstadistica titulo="Unidades vendidas" valor={r.unidadesVendidas} variante="info" />
              </Col>
              <Col md={6} lg={3}>
                <TarjetaEstadistica titulo="Ticket promedio" valor={formatearPrecio(r.ticketPromedio)} variante="secondary" />
              </Col>
            </Row>

            <Row className="g-4">
              <Col lg={6}>
                <TablaReporte
                  titulo={`Productos más vendidos (top ${TOP})`}
                  columnas={['Producto', 'Unidades', 'Ingresos']}
                  vacio="Aún no hay ventas."
                  filas={r.porProducto.slice(0, TOP).map((p) => (
                    <tr key={p.clave}>
                      <td className="ps-3 fw-semibold">{p.titulo}</td>
                      <td className="text-end">{p.unidades}</td>
                      <td className="text-end pe-3">{formatearPrecio(p.ingresos)}</td>
                    </tr>
                  ))}
                />
              </Col>
              <Col lg={6}>
                <TablaReporte
                  titulo="Ventas por mes"
                  columnas={['Mes', 'Boletas', 'Total']}
                  vacio="Aún no hay ventas."
                  filas={r.porMes.map((m) => (
                    <tr key={m.mes}>
                      <td className="ps-3 fw-semibold text-capitalize">{nombreMes(m.mes)}</td>
                      <td className="text-end">{m.boletas}</td>
                      <td className="text-end pe-3">{formatearPrecio(m.total)}</td>
                    </tr>
                  ))}
                />
              </Col>
              <Col lg={8}>
                <Card className="shadow-sm border-0 h-100">
                  <Card.Header className="bg-light fw-semibold">Ingresos por categoría</Card.Header>
                  <Card.Body>
                    {r.porCategoria.length === 0 ? (
                      <p className="text-muted mb-0">Aún no hay ventas.</p>
                    ) : (
                      r.porCategoria.map((c) => {
                        const porcentaje = r.totalVentas ? Math.round((c.ingresos / r.totalVentas) * 100) : 0
                        return (
                          <div key={c.clave} className="mb-3">
                            <div className="d-flex justify-content-between small mb-1">
                              <span className="fw-semibold">{c.titulo}</span>
                              <span>
                                {formatearPrecio(c.ingresos)} · {porcentaje}%
                              </span>
                            </div>
                            <ProgressBar now={porcentaje} aria-label={`Ingresos de ${c.titulo}`} />
                          </div>
                        )
                      })
                    )}
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={4}>
                <Card className={`shadow-sm border-0 h-100 ${r.productosCriticos ? 'border-danger' : ''}`}>
                  <Card.Header className="bg-light fw-semibold">Inventario</Card.Header>
                  <Card.Body className="d-flex flex-column justify-content-center text-center">
                    <p className={`display-4 fw-bold mb-1 ${r.productosCriticos ? 'text-danger' : 'text-success'}`}>
                      {r.productosCriticos}
                    </p>
                    <p className="text-muted">
                      {r.productosCriticos === 1 ? 'producto con stock crítico' : 'productos con stock crítico'}
                    </p>
                    <Link to="/panel/admin/productos/criticos" className="btn btn-outline-primary btn-sm">
                      Ver listado
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </EstadoCarga>
    </PlantillaPanel>
  )
}
