import { Card } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { usuarioService } from '../../api/usuarioService'
import FormNuevoUsuario from '../../components/organisms/FormNuevoUsuario'
import PlantillaPanel from '../../components/templates/PlantillaPanel'

const RUTA_LISTA = '/panel/admin/usuarios'

export default function NuevoUsuario() {
  const navigate = useNavigate()

  // POST /usuarios (solo ADMIN). Si falla, el error llega al formulario,
  // que lo muestra junto al campo correspondiente.
  const crear = async (datos) => {
    const creado = await usuarioService.crear(datos)
    navigate(RUTA_LISTA, { state: { creado: creado.email } })
  }

  return (
    <PlantillaPanel titulo="Nuevo usuario" volverA={RUTA_LISTA} textoVolver="Volver a usuarios">
      <Card className="shadow-sm border-0 mx-auto" style={{ maxWidth: 760 }}>
        <Card.Header className="bg-light fw-semibold">Registro de usuario</Card.Header>
        <Card.Body className="p-4">
          <FormNuevoUsuario onCrear={crear} onCancelar={() => navigate(RUTA_LISTA)} />
        </Card.Body>
      </Card>
    </PlantillaPanel>
  )
}