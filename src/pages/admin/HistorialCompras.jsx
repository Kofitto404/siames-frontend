import { useCallback } from 'react'
import { Card, Col, Row } from 'react-bootstrap'
import { useParams } from 'react-router-dom'
import { boletaService } from '../../api/boletaService'
import { usuarioService } from '../../api/usuarioService'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import TablaOrdenes from '../../components/organisms/TablaOrdenes'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import useCarga from '../../hooks/useCarga'
import { formatearPrecio } from '../../utils/formatearPrecio'
import { aOrden } from '../../utils/ordenes'

const MENSAJE_CARGA = 'No se pudo cargar el historial de compras.'

// Historial de compras de un usuario (Usuario > Mostrar usuario > Historial de compras).
export default function HistorialCompras() {
  const { id } = useParams()

  // GET /usuarios/{id} y GET /boletas (ADMIN); se filtran las boletas de ese usuario.
  const cargar = useCallback(async () => {
    const [usuario, boletas] = await Promise.all([usuarioService.obtener(id), boletaService.listar()])
    const propias = boletas.filter((b) => b.usuario?.id === usuario.id)
    return {
      usuario,
      ordenes: propias.map(aOrden).sort((a, b) => b.id - a.id),
      total: propias.reduce((suma, b) => suma + (b.total ?? 0), 0),
    }
  }, [id])
  const { datos, cargando, error } = useCarga(cargar, MENSAJE_CARGA)

  const usuario = datos?.usuario
  const nombre = usuario ? [usuario.nombre, usuario.apellidos].filter(Boolean).join(' ') : ''

  return (
    <PlantillaPanel titulo="Historial de compras" volverA="/panel/admin/usuarios" textoVolver="Volver a usuarios">
      <EstadoCarga cargando={cargando} error={error}>
        {datos && (
          <>
            <Card className="shadow-sm border-0 p-4 mb-4">
              <Row className="g-3">
                <Col md={4}>
                  <p className="mb-1 text-muted small">Cliente</p>
                  <p className="mb-0 fw-semibold">{nombre || usuario.email}</p>
                  <p className="mb-0 small text-muted">{usuario.email}</p>
                </Col>
                <Col md={4}>
                  <p className="mb-1 text-muted small">Compras realizadas</p>
                  <p className="mb-0 fs-5 fw-bold">{datos.ordenes.length}</p>
                </Col>
                <Col md={4}>
                  <p className="mb-1 text-muted small">Total gastado</p>
                  <p className="mb-0 fs-5 fw-bold">{formatearPrecio(datos.total)}</p>
                </Col>
              </Row>
            </Card>
            <TablaOrdenes ordenes={datos.ordenes} rutaDetalle="/panel/vendedor/ordenes" />
          </>
        )}
      </EstadoCarga>
    </PlantillaPanel>
  )
}
