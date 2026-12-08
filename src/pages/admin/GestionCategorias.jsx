import { useCallback, useState } from 'react'
import { Alert, Card, Form, InputGroup, Table } from 'react-bootstrap'
import { categoriaService } from '../../api/categoriaService'
import { mensajeError } from '../../api/errores'
import { productoService } from '../../api/productoService'
import Boton from '../../components/atoms/Boton'
import Icono from '../../components/atoms/Icono'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { useCatalogo } from '../../context/CatalogoContext'
import useCarga from '../../hooks/useCarga'
import { validarCategoria } from '../../utils/validacionesProducto'

const MENSAJE_CARGA = 'No se pudieron cargar las categorías.'

export default function GestionCategorias() {
  const { recargar: recargarCatalogo } = useCatalogo()

  // GET /categorias y GET /productos (para saber cuántos productos tiene cada una)
  const cargar = useCallback(async () => {
    const [categorias, productos] = await Promise.all([categoriaService.listar(), productoService.listar()])
    return { categorias, productos }
  }, [])
  const { datos, cargando, error, setDatos } = useCarga(cargar, MENSAJE_CARGA)

  const [nombreNuevo, setNombreNuevo] = useState('')
  const [errorNuevo, setErrorNuevo] = useState('')
  const [editandoId, setEditandoId] = useState(null)
  const [nombreEdicion, setNombreEdicion] = useState('')
  const [errorEdicion, setErrorEdicion] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [mensajeOk, setMensajeOk] = useState('')

  const categorias = [...(datos?.categorias ?? [])].sort((a, b) => a.nombre.localeCompare(b.nombre))
  const cantidadDe = (id) => (datos?.productos ?? []).filter((p) => p.categoria?.id === id).length

  const avisar = (mensaje) => {
    setMensajeOk(mensaje)
    setErrorAccion('')
    recargarCatalogo()
  }

  // POST /categorias (409 si el nombre ya existe)
  const crear = async (e) => {
    e.preventDefault()
    const problema = validarCategoria(nombreNuevo)
    setErrorNuevo(problema)
    if (problema) return
    try {
      const creada = await categoriaService.crear({ nombre: nombreNuevo.trim() })
      setDatos((prev) => ({ ...prev, categorias: [...prev.categorias, creada] }))
      setNombreNuevo('')
      avisar(`Categoría "${creada.nombre}" creada.`)
    } catch (err) {
      setErrorNuevo(mensajeError(err, 'No se pudo crear la categoría.'))
    }
  }

  const empezarEdicion = (c) => {
    setEditandoId(c.id)
    setNombreEdicion(c.nombre)
    setErrorEdicion('')
    setMensajeOk('')
  }

  // PUT /categorias/{id}
  const guardarEdicion = async (c) => {
    const problema = validarCategoria(nombreEdicion)
    setErrorEdicion(problema)
    if (problema) return
    try {
      const actualizada = await categoriaService.actualizar(c.id, { nombre: nombreEdicion.trim() })
      setDatos((prev) => ({
        ...prev,
        categorias: prev.categorias.map((x) => (x.id === c.id ? actualizada : x)),
      }))
      setEditandoId(null)
      avisar(`Categoría "${actualizada.nombre}" actualizada.`)
    } catch (err) {
      setErrorEdicion(mensajeError(err, 'No se pudo guardar la categoría.'))
    }
  }

  // DELETE /categorias/{id}: el backend responde 409 si tiene productos.
  const borrar = async (c) => {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return
    setMensajeOk('')
    try {
      await categoriaService.eliminar(c.id)
      setDatos((prev) => ({ ...prev, categorias: prev.categorias.filter((x) => x.id !== c.id) }))
      avisar(`Categoría "${c.nombre}" eliminada.`)
    } catch (err) {
      setErrorAccion(mensajeError(err, 'No se pudo eliminar la categoría.'))
    }
  }

  return (
    <PlantillaPanel titulo="Gestión de categorías">
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Form onSubmit={crear} noValidate>
            <Form.Label htmlFor="categoriaNueva" className="fw-semibold">
              Nueva categoría
            </Form.Label>
            <InputGroup hasValidation>
              <Form.Control
                id="categoriaNueva"
                placeholder="Nombre de la categoría"
                maxLength={100}
                value={nombreNuevo}
                isInvalid={Boolean(errorNuevo)}
                onChange={(e) => {
                  setNombreNuevo(e.target.value)
                  setErrorNuevo('')
                }}
              />
              <Boton type="submit" variant="primary">
                <Icono nombre="plus" className="me-2" />
                Agregar
              </Boton>
              <Form.Control.Feedback type="invalid">{errorNuevo}</Form.Control.Feedback>
            </InputGroup>
          </Form>
        </Card.Body>
      </Card>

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
              <th className="ps-4 py-3">ID</th>
              <th className="py-3">Nombre</th>
              <th className="py-3 text-center">Productos</th>
              <th className="py-3 text-center pe-4">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categorias.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-5 text-muted">
                  No hay categorías registradas.
                </td>
              </tr>
            ) : (
              categorias.map((c) => {
                const cantidad = cantidadDe(c.id)
                const enEdicion = editandoId === c.id
                return (
                  <tr key={c.id}>
                    <td className="ps-4 fw-bold text-muted">#{c.id}</td>
                    <td>
                      {enEdicion ? (
                        <InputGroup size="sm" hasValidation>
                          <Form.Control
                            aria-label={`Nombre de la categoría ${c.nombre}`}
                            maxLength={100}
                            value={nombreEdicion}
                            isInvalid={Boolean(errorEdicion)}
                            onChange={(e) => {
                              setNombreEdicion(e.target.value)
                              setErrorEdicion('')
                            }}
                          />
                          <Form.Control.Feedback type="invalid">{errorEdicion}</Form.Control.Feedback>
                        </InputGroup>
                      ) : (
                        <span className="fw-semibold">{c.nombre}</span>
                      )}
                    </td>
                    <td className="text-center">{cantidad}</td>
                    <td className="text-center pe-4 text-nowrap">
                      {enEdicion ? (
                        <>
                          <Boton size="sm" variant="success" className="me-1" aria-label="Guardar" onClick={() => guardarEdicion(c)}>
                            <Icono nombre="check" />
                          </Boton>
                          <Boton size="sm" variant="outline-secondary" aria-label="Cancelar" onClick={() => setEditandoId(null)}>
                            <Icono nombre="xmark" />
                          </Boton>
                        </>
                      ) : (
                        <>
                          <Boton size="sm" variant="outline-dark" className="me-1" aria-label={`Editar ${c.nombre}`} onClick={() => empezarEdicion(c)}>
                            <Icono nombre="pen" />
                          </Boton>
                          <Boton
                            size="sm"
                            variant="outline-danger"
                            aria-label={`Eliminar ${c.nombre}`}
                            disabled={cantidad > 0}
                            title={cantidad > 0 ? 'Tiene productos asociados' : 'Eliminar categoría'}
                            onClick={() => borrar(c)}
                          >
                            <Icono nombre="trash" />
                          </Boton>
                        </>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </Table>
      </EstadoCarga>
    </PlantillaPanel>
  )
}
