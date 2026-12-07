import { useState } from 'react'
import { Alert, Form, Modal } from 'react-bootstrap'
import { mensajeError } from '../../api/errores'
import Boton from '../atoms/Boton'
import CampoFormulario from '../molecules/CampoFormulario'
import { ETIQUETAS_ROL, ROLES_EDITABLES } from '../../utils/roles'
import { passwordValida, MENSAJE_PASSWORD } from '../../utils/validaciones'

// PUT /usuarios/{id} solo actualiza nombre, rol y (opcionalmente) la contraseña.
// El correo identifica la cuenta y no se puede cambiar.
export default function ModalEditarUsuario({ usuario, esPropio, onGuardar, onCerrar }) {
  const [valores, setValores] = useState({
    nombre: usuario.nombre ?? '',
    rol: usuario.rol,
    password: '',
  })
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo) => (e) => {
    setValores((v) => ({ ...v, [campo]: e.target.value }))
    setErrores((er) => ({ ...er, [campo]: undefined }))
    setErrorGeneral('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    const nuevos = {}
    if (!valores.nombre.trim()) nuevos.nombre = 'El nombre es obligatorio.'
    if (valores.password && !passwordValida(valores.password)) {
      nuevos.password = MENSAJE_PASSWORD
    }
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    const cambios = { nombre: valores.nombre.trim(), rol: valores.rol }
    if (valores.password) cambios.password = valores.password

    setEnviando(true)
    try {
      await onGuardar(usuario.id, cambios)
    } catch (error) {
      setErrorGeneral(mensajeError(error, 'No se pudo guardar el usuario.'))
      setEnviando(false)
    }
  }

  return (
    <Modal show onHide={onCerrar} centered>
      <Form onSubmit={enviar} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold">Editar usuario #{usuario.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <CampoFormulario id="editNombre" etiqueta="Nombre" value={valores.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
          <CampoFormulario id="editCorreo" etiqueta="Correo electrónico" type="email" value={usuario.email} disabled readOnly />

          <Form.Group className="mb-3" controlId="editRol">
            <Form.Label className="fw-semibold">Asignar rol</Form.Label>
            <Form.Select value={valores.rol} onChange={cambiar('rol')} disabled={esPropio}>
              {ROLES_EDITABLES.map((rol) => (
                <option key={rol} value={rol}>{ETIQUETAS_ROL[rol]}</option>
              ))}
            </Form.Select>
            {esPropio && (
              <Form.Text className="text-muted">No puedes cambiar tu propio rol.</Form.Text>
            )}
          </Form.Group>

          <CampoFormulario
            id="editPassword"
            etiqueta="Nueva contraseña (opcional)"
            type="password"
            value={valores.password}
            onChange={cambiar('password')}
            error={errores.password}
          />
        </Modal.Body>
        <Modal.Footer>
          <Boton variant="outline-secondary" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" variant="primary" disabled={enviando}>Guardar cambios</Boton>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}