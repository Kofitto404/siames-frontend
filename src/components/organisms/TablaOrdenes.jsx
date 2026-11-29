import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Boton from '../atoms/Boton'

// Lista de órdenes (solo lectura). `rutaDetalle` es la base de la ruta del detalle.
export default function TablaOrdenes({ ordenes, rutaDetalle }) {
  return (
    <Table responsive hover className="align-middle bg-white shadow-sm rounded mb-0">
      <thead className="table-light text-muted">
        <tr>
          <th className="ps-4 py-3">N° orden</th>
          <th className="py-3">Fecha</th>
          <th className="py-3">Cliente</th>
          <th className="py-3 text-center">Unidades</th>
          <th className="py-3 text-end">Total</th>
          <th className="py-3 text-center pe-4">Detalle</th>
        </tr>
      </thead>
      <tbody>
        {ordenes.length === 0 ? (
          <tr>
            <td colSpan={6} className="text-center py-5 text-muted">
              No se encontraron órdenes.
            </td>
          </tr>
        ) : (
          ordenes.map((o) => (
            <tr key={o.id}>
              <td className="ps-4 fw-semibold text-dark">#{o.id}</td>
              <td>{o.fecha}</td>
              <td>{o.cliente}</td>
              <td className="text-center">{o.unidades}</td>
              <td className="text-end fw-semibold">{o.totalTexto}</td>
              <td className="text-center pe-4">
                <Boton as={Link} to={`${rutaDetalle}/${o.id}`} size="sm">
                  Ver detalle
                </Boton>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </Table>
  )
}
