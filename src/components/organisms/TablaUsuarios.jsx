import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Boton from '../atoms/Boton'
import Icono from '../atoms/Icono'
import { BADGE_ROL, ETIQUETAS_ROL } from '../../utils/roles'

export default function TablaUsuarios({ usuarios, emailActual, onEditar, onEliminar }) {
  return (
    <Table responsive hover className="align-middle bg-white shadow-sm rounded mb-0">
      <thead className="table-light text-muted">
        <tr>
          <th className="ps-4 py-3">ID</th>
          <th className="py-3">RUN</th>
          <th className="py-3">Nombre</th>
          <th className="py-3">Correo</th>
          <th className="py-3 text-center">Rol</th>
          <th className="py-3 text-center pe-4">Acciones</th>
        </tr>
      </thead>
      <tbody>
        {usuarios.length === 0 ? (
          <tr>
            <td colSpan={6} className="text-center py-5 text-muted">No hay usuarios registrados.</td>
          </tr>
        ) : (
          usuarios.map((u) => {
            const esPropio = u.email === emailActual
            return (
              <tr key={u.id}>
                <td className="ps-4 fw-bold text-muted">#{u.id}</td>
                <td className="text-muted">{u.run ?? '—'}</td>
                <td className="fw-medium">{[u.nombre, u.apellidos].filter(Boolean).join(' ')}</td>
                <td>{u.email}</td>
                <td className="text-center">
                  <span className={`badge ${BADGE_ROL[u.rol] ?? 'bg-secondary'}`}>
                    {ETIQUETAS_ROL[u.rol] ?? u.rol}
                  </span>
                </td>
                <td className="text-center pe-4 text-nowrap">
                  <Boton
                    as={Link}
                    to={`/panel/admin/usuarios/${u.id}/compras`}
                    size="sm"
                    variant="outline-primary"
                    className="me-1"
                    aria-label="Historial de compras"
                    title="Historial de compras"
                  >
                    <Icono nombre="clock-rotate-left" />
                  </Boton>
                  <Boton size="sm" variant="outline-dark" className="me-1" aria-label="Editar" onClick={() => onEditar(u)}>
                    <Icono nombre="pen" />
                  </Boton>
                  <Boton
                    size="sm"
                    variant="outline-danger"
                    aria-label="Eliminar"
                    disabled={esPropio}
                    title={esPropio ? 'No puedes eliminarte a ti mismo' : 'Eliminar usuario'}
                    onClick={() => onEliminar(u)}
                  >
                    <Icono nombre="trash" />
                  </Boton>
                </td>
              </tr>
            )
          })
        )}
      </tbody>
    </Table>
  )
}