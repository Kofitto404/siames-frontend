import { useCallback, useState } from 'react'
import { Alert, Form, InputGroup, Table } from 'react-bootstrap'
import { Link, useLocation } from 'react-router-dom'
import { mensajeError } from '../../api/errores'
import { productoService } from '../../api/productoService'
import Boton from '../../components/atoms/Boton'
import Icono from '../../components/atoms/Icono'
import BadgeNivelStock from '../../components/molecules/BadgeNivelStock'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { useCatalogo } from '../../context/CatalogoContext'
import useCarga from '../../hooks/useCarga'
import { formatearPrecio } from '../../utils/formatearPrecio'

const MENSAJE_CARGA = 'No se pudieron cargar los productos.'

export default function GestionProductos() {
  const location = useLocation()
  const { recargar: recargarCatalogo } = useCatalogo()
  const cargar = useCallback(() => productoService.listar(), [])
  const { datos, cargando, error, setDatos } = useCarga(cargar, MENSAJE_CARGA)
  const [busqueda, setBusqueda] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [mensajeOk, setMensajeOk] = useState(location.state?.mensaje ?? '')

  const termino = busqueda.trim().toLowerCase()
  const productos = (datos ?? [])
    .filter(
      (p) =>
        p.titulo.toLowerCase().includes(termino) ||
        p.autor.toLowerCase().includes(termino) ||
        p.codigo.toLowerCase().includes(termino),
    )
    .sort((a, b) => a.id - b.id)

  // DELETE /productos/{id}: el backend responde 409 si el producto figura en boletas.
  const borrar = async (p) => {
    if (!window.confirm(`¿Eliminar el producto "${p.titulo}"? Esta acción no se puede deshacer.`)) return
    setErrorAccion('')
    setMensajeOk('')
    try {
      await productoService.eliminar(p.id)
      setDatos((prev) => prev.filter((x) => x.id !== p.id))
      setMensajeOk(`Producto "${p.titulo}" eliminado.`)
      recargarCatalogo()
    } catch (e) {
      setErrorAccion(mensajeError(e, 'No se pudo eliminar el producto.'))
    }
  }

  const acciones = (
    <>
      <Boton as={Link} to="/panel/admin/productos/criticos" size="sm" variant="outline-danger">
        <Icono nombre="triangle-exclamation" className="me-2" />
        Productos críticos
      </Boton>
      <Boton as={Link} to="/panel/admin/productos/nuevo" size="sm" variant="primary">
        <Icono nombre="plus" className="me-2" />
        Nuevo producto
      </Boton>
    </>
  )

  return (
    <PlantillaPanel titulo="Gestión de productos" acciones={acciones}>
      <InputGroup className="mb-4">
        <InputGroup.Text>
          <Icono nombre="magnifying-glass" />
        </InputGroup.Text>
        <Form.Control
          placeholder="Buscar por código, nombre o autor..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </InputGroup>
      {mensajeOk && (
        <Alert variant="success" dismissible onClose={() => setMensajeOk('')}>
          {mensajeOk}
        </Alert>
      )}
      {errorAccion && <Alert variant="danger">{errorAccion}</Alert>}
      <EstadoCarga cargando={cargando} error={error}>
        <Table responsive hover className="align-middle bg-white shadow-sm rounded mb-0">
          <thead className="table-light text-muted">
            <tr>
              <th className="ps-4 py-3">Código</th>
              <th className="py-3">Nombre</th>
              <th className="py-3">Categoría</th>
              <th className="py-3 text-end">Precio</th>
              <th className="py-3 text-center">Stock</th>
              <th className="py-3 text-center">Estado</th>
              <th className="py-3 text-center pe-4">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-5 text-muted">
                  No se encontraron productos.
                </td>
              </tr>
            ) : (
              productos.map((p) => (
                <tr key={p.id}>
                  <td className="ps-4 fw-bold text-muted">{p.codigo}</td>
                  <td>
                    <Link to={`/productos/${p.id}`} className="fw-semibold text-dark text-decoration-none">
                      {p.titulo}
                    </Link>
                    <span className="d-block small text-muted">{p.autor}</span>
                  </td>
                  <td>{p.categoria?.nombre ?? '—'}</td>
                  <td className="text-end">{p.precio === 0 ? 'FREE' : formatearPrecio(p.precio)}</td>
                  <td className="text-center">{p.stock}</td>
                  <td className="text-center">
                    <BadgeNivelStock stock={p.stock} stockCritico={p.stockCritico} />
                  </td>
                  <td className="text-center pe-4 text-nowrap">
                    <Boton
                      as={Link}
                      to={`/panel/admin/productos/${p.id}/editar`}
                      size="sm"
                      variant="outline-dark"
                      className="me-1"
                      aria-label={`Editar ${p.titulo}`}
                    >
                      <Icono nombre="pen" />
                    </Boton>
                    <Boton
                      size="sm"
                      variant="outline-danger"
                      aria-label={`Eliminar ${p.titulo}`}
                      onClick={() => borrar(p)}
                    >
                      <Icono nombre="trash" />
                    </Boton>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </EstadoCarga>
    </PlantillaPanel>
  )
}
