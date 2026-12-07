import { useState } from 'react'
import { Alert, Col, Form, Modal, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import CampoFormulario from '../molecules/CampoFormulario'
import SelectorRegionComuna from '../molecules/SelectorRegionComuna'
import { ETIQUETAS_ROL, ROLES_EDITABLES } from '../../utils/roles'
import {
  erroresDesdeBackend,
  fechaHoy,
  validarEdicionUsuario,
} from '../../utils/validacionesUsuario'

// PUT /usuarios/{id}. El correo identifica la cuenta y no se puede cambiar.
// Solo el nombre y el rol son obligatorios: los usuarios antiguos pueden no tener
// RUN ni dirección. Un campo opcional vacío se envía como null y el backend conserva
// el valor que ya tenía.
export default function ModalEditarUsuario({ usuario, esPropio, onGuardar, onCerrar }) {
  const [valores, setValores] = useState({
    run: usuario.run ?? '',
    nombre: usuario.nombre ?? '',
    apellidos: usuario.apellidos ?? '',
    rol: usuario.rol,
    password: '',
    fechaNacimiento: usuario.fechaNacimiento ?? '',
    telefono: usuario.telefono ?? '',
    region: usuario.region ?? '',
    comuna: usuario.comuna ?? '',
    direccion: usuario.direccion ?? '',
  })
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo) => (e) => {
    setValores((v) => ({ ...v, [campo]: e.target.value }))
    setErrores((er) => ({ ...er, [campo]: undefined }))
    setErrorGeneral('')
  }

  const cambiarUbicacion = ({ region, comuna }) => {
    setValores((v) => ({ ...v, region, comuna }))
    setErrores((er) => ({ ...er, region: undefined, comuna: undefined }))
    setErrorGeneral('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    const nuevos = validarEdicionUsuario(valores)
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    const cambios = {
      run: valores.run.trim().toUpperCase() || null,
      nombre: valores.nombre.trim(),
      apellidos: valores.apellidos.trim() || null,
      rol: valores.rol,
      fechaNacimiento: valores.fechaNacimiento || null,
      telefono: valores.telefono.trim() || null,
      region: valores.region || null,
      comuna: valores.comuna || null,
      direccion: valores.direccion.trim() || null,
    }
    if (valores.password) cambios.password = valores.password

    setEnviando(true)
    try {
      await onGuardar(usuario.id, cambios)
    } catch (error) {
      const resultado = erroresDesdeBackend(error, 'No se pudo guardar el usuario.')
      setErrores(resultado.errores)
      setErrorGeneral(resultado.errorGeneral)
      setEnviando(false)
    }
  }

  return (
    <Modal show onHide={onCerrar} centered size="lg" scrollable>
      <Form onSubmit={enviar} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold">Editar usuario #{usuario.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <CampoFormulario
            id="editRun"
            etiqueta="RUN (opcional)"
            maxLength={9}
            placeholder="123456785 (sin puntos ni guion)"
            value={valores.run}
            onChange={(e) => cambiar('run')({ target: { value: e.target.value.toUpperCase() } })}
            error={errores.run}
          />

          <Row>
            <Col md={6}>
              <CampoFormulario
                id="editNombre"
                etiqueta="Nombre *"
                maxLength={50}
                value={valores.nombre}
                onChange={cambiar('nombre')}
                error={errores.nombre}
              />
            </Col>
            <Col md={6}>
              <CampoFormulario
                id="editApellidos"
                etiqueta="Apellidos"
                maxLength={100}
                value={valores.apellidos}
                onChange={cambiar('apellidos')}
                error={errores.apellidos}
              />
            </Col>
          </Row>

          <CampoFormulario id="editCorreo" etiqueta="Correo electrónico" type="email" value={usuario.email} disabled readOnly />

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="editRol">
                <Form.Label className="fw-semibold">Tipo de usuario</Form.Label>
                <Form.Select value={valores.rol} onChange={cambiar('rol')} disabled={esPropio}>
                  {ROLES_EDITABLES.map((rol) => (
                    <option key={rol} value={rol}>{ETIQUETAS_ROL[rol]}</option>
                  ))}
                </Form.Select>
                {esPropio && (
                  <Form.Text className="text-muted">No puedes cambiar tu propio rol.</Form.Text>
                )}
              </Form.Group>
            </Col>
            <Col md={6}>
              <CampoFormulario
                id="editPassword"
                etiqueta="Nueva contraseña (opcional)"
                type="password"
                maxLength={10}
                value={valores.password}
                onChange={cambiar('password')}
                error={errores.password}
              />
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <CampoFormulario
                id="editFecha"
                etiqueta="Fecha de nacimiento"
                type="date"
                max={fechaHoy()}
                value={valores.fechaNacimiento}
                onChange={cambiar('fechaNacimiento')}
                error={errores.fechaNacimiento}
              />
            </Col>
            <Col md={6}>
              <CampoFormulario
                id="editTelefono"
                etiqueta="Teléfono"
                type="tel"
                maxLength={20}
                value={valores.telefono}
                onChange={cambiar('telefono')}
                error={errores.telefono}
              />
            </Col>
          </Row>

          <SelectorRegionComuna
            idBase="edit"
            region={valores.region}
            comuna={valores.comuna}
            onChange={cambiarUbicacion}
            errorRegion={errores.region}
            errorComuna={errores.comuna}
            requerido={false}
          />

          <CampoFormulario
            id="editDireccion"
            etiqueta="Dirección"
            maxLength={300}
            value={valores.direccion}
            onChange={cambiar('direccion')}
            error={errores.direccion}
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