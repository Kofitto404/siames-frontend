import { useCallback, useState } from 'react'
import { Alert, Card, Col, Row } from 'react-bootstrap'
import { usuarioService } from '../../api/usuarioService'
import Boton from '../../components/atoms/Boton'
import Icono from '../../components/atoms/Icono'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import ModalEditarUsuario from '../../components/organisms/ModalEditarUsuario'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { useSesion } from '../../context/SesionContext'
import useCarga from '../../hooks/useCarga'
import { BADGE_ROL, ETIQUETAS_ROL } from '../../utils/roles'

const MENSAJE_CARGA = 'No se pudo cargar tu perfil.'

export default function PerfilAdmin() {
  const { usuario: yo, actualizarNombre } = useSesion()
  const [editando, setEditando] = useState(false)
  const [mensajeOk, setMensajeOk] = useState('')

  // La sesión solo guarda correo, nombre y rol: el resto se busca en GET /usuarios.
  const cargar = useCallback(async () => {
    const lista = await usuarioService.listar()
    const propio = lista.find((u) => u.email.toLowerCase() === yo.email.toLowerCase())
    if (!propio) throw new Error('Perfil no encontrado')
    return propio
  }, [yo.email])
  const { datos: perfil, cargando, error, setDatos } = useCarga(cargar, MENSAJE_CARGA)

  // PUT /usuarios/{id}
  const guardar = async (id, cambios) => {
    const actualizado = await usuarioService.actualizar(id, cambios)
    setDatos(actualizado)
    actualizarNombre(actualizado.nombre)
    setEditando(false)
    setMensajeOk('Tus datos se actualizaron correctamente.')
  }

  const filas = perfil
    ? [
        ['Nombre', [perfil.nombre, perfil.apellidos].filter(Boolean).join(' ')],
        ['Correo', perfil.email],
        ['RUN', perfil.run],
        ['Teléfono', perfil.telefono],
        ['Fecha de nacimiento', perfil.fechaNacimiento],
        ['Región', perfil.region],
        ['Comuna', perfil.comuna],
        ['Dirección', perfil.direccion],
      ]
    : []

  return (
    <PlantillaPanel
      titulo="Mi perfil"
      volverA="/panel/admin"
      textoVolver="Volver al dashboard"
      acciones={
        perfil && (
          <Boton size="sm" variant="primary" onClick={() => setEditando(true)}>
            <Icono nombre="pen" className="me-2" />
            Editar mis datos
          </Boton>
        )
      }
    >
      {mensajeOk && (
        <Alert variant="success" dismissible onClose={() => setMensajeOk('')}>
          {mensajeOk}
        </Alert>
      )}
      <EstadoCarga cargando={cargando} error={error}>
        {perfil && (
          <Card className="shadow-sm border-0 p-4">
            <div className="mb-4">
              <span className={`badge ${BADGE_ROL[perfil.rol] ?? 'bg-secondary'}`}>
                {ETIQUETAS_ROL[perfil.rol] ?? perfil.rol}
              </span>
            </div>
            <Row className="g-3">
              {filas.map(([etiqueta, valor]) => (
                <Col md={6} key={etiqueta}>
                  <p className="mb-1 text-muted small">{etiqueta}</p>
                  <p className="fs-5 mb-0">{valor || '—'}</p>
                </Col>
              ))}
            </Row>
          </Card>
        )}
      </EstadoCarga>
      {editando && perfil && (
        <ModalEditarUsuario
          usuario={perfil}
          esPropio
          onGuardar={guardar}
          onCerrar={() => setEditando(false)}
        />
      )}
    </PlantillaPanel>
  )
}
