import { useCallback } from 'react'
import { Alert, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { productoService } from '../../api/productoService'
import Boton from '../../components/atoms/Boton'
import Icono from '../../components/atoms/Icono'
import BadgeNivelStock from '../../components/molecules/BadgeNivelStock'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import useCarga from '../../hooks/useCarga'
import { productosCriticos } from '../../utils/stock'

const MENSAJE_CARGA = 'No se pudieron cargar los productos.'

export default function ProductosCriticos() {
  const cargar = useCallback(() => productoService.listar(), [])
  const { datos, cargando, error } = useCarga(cargar, MENSAJE_CARGA)
  const criticos = productosCriticos(datos ?? [])

  return (
    <PlantillaPanel titulo="Productos con stock crítico" volverA="/panel/admin/productos" textoVolver="Volver a productos">
      <EstadoCarga cargando={cargando} error={error}>
        {criticos.length > 0 ? (
          <Alert variant="warning">
            <Icono nombre="triangle-exclamation" className="me-2" />
            {criticos.length} {criticos.length === 1 ? 'producto está' : 'productos están'} con stock igual o
            inferior a su umbral crítico.
          </Alert>
        ) : (
          <Alert variant="success">
            <Icono nombre="circle-check" className="me-2" />
            Ningún producto está en nivel crítico.
          </Alert>
        )}
        {criticos.length > 0 && (
          <Table responsive hover className="align-middle bg-white shadow-sm rounded mb-0">
            <thead className="table-light text-muted">
              <tr>
                <th className="ps-4 py-3">Código</th>
                <th className="py-3">Producto</th>
                <th className="py-3 text-center">Stock</th>
                <th className="py-3 text-center">Umbral crítico</th>
                <th className="py-3 text-center">Estado</th>
                <th className="py-3 text-center pe-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {criticos.map((p) => (
                <tr key={p.id}>
                  <td className="ps-4 fw-bold text-muted">{p.codigo}</td>
                  <td>
                    <span className="fw-semibold text-dark">{p.titulo}</span>
                    <span className="d-block small text-muted">{p.autor}</span>
                  </td>
                  <td className="text-center fw-bold text-danger">{p.stock}</td>
                  <td className="text-center">{p.stockCritico}</td>
                  <td className="text-center">
                    <BadgeNivelStock stock={p.stock} stockCritico={p.stockCritico} />
                  </td>
                  <td className="text-center pe-4 text-nowrap">
                    <Boton as={Link} to="/panel/inventario/stock" size="sm" className="me-1">
                      Reponer stock
                    </Boton>
                    <Boton
                      as={Link}
                      to={`/panel/admin/productos/${p.id}/editar`}
                      size="sm"
                      variant="outline-dark"
                      aria-label={`Editar ${p.titulo}`}
                    >
                      <Icono nombre="pen" />
                    </Boton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </EstadoCarga>
    </PlantillaPanel>
  )
}
