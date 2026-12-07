import { useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import Icono from '../atoms/Icono'
import CampoFormulario from '../molecules/CampoFormulario'
import SelectorRegionComuna from '../molecules/SelectorRegionComuna'
import { ETIQUETAS_ROL, ROLES_EDITABLES } from '../../utils/roles'
import {
    erroresDesdeBackend,
    fechaHoy,
    validarDatosUsuario,
} from '../../utils/validacionesUsuario'

const inicial = {
    run: '',
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    confirmar: '',
    rol: 'CLIENTE',
    fechaNacimiento: '',
    telefono: '',
    region: '',
    comuna: '',
    direccion: '',
}

// onCrear(datos) debe lanzar el error si el backend rechaza la petición.
export default function FormNuevoUsuario({ onCrear, onCancelar }) {
    const [valores, setValores] = useState(inicial)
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
        const nuevos = validarDatosUsuario(valores)
        if (!valores.rol) nuevos.rol = 'Selecciona el tipo de usuario.'
        setErrores(nuevos)
        if (Object.keys(nuevos).length > 0) return

        setEnviando(true)
        try {
            await onCrear({
                run: valores.run.trim().toUpperCase(),
                nombre: valores.nombre.trim(),
                apellidos: valores.apellidos.trim(),
                email: valores.correo.trim(),
                password: valores.password,
                rol: valores.rol,
                fechaNacimiento: valores.fechaNacimiento || null,
                telefono: valores.telefono.trim() || null,
                region: valores.region,
                comuna: valores.comuna,
                direccion: valores.direccion.trim(),
            })
        } catch (error) {
            const resultado = erroresDesdeBackend(error, 'No se pudo crear el usuario.')
            setErrores(resultado.errores)
            setErrorGeneral(resultado.errorGeneral)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <>
            {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

            <Form onSubmit={enviar} noValidate>
                <CampoFormulario
                    id="nuevoRun"
                    etiqueta="RUN *"
                    maxLength={9}
                    placeholder="123456785 (sin puntos ni guion)"
                    value={valores.run}
                    onChange={(e) => cambiar('run')({ target: { value: e.target.value.toUpperCase() } })}
                    error={errores.run}
                />

                <Row>
                    <Col md={6}>
                        <CampoFormulario
                            id="nuevoNombre"
                            etiqueta="Nombre *"
                            maxLength={50}
                            value={valores.nombre}
                            onChange={cambiar('nombre')}
                            error={errores.nombre}
                        />
                    </Col>
                    <Col md={6}>
                        <CampoFormulario
                            id="nuevoApellidos"
                            etiqueta="Apellidos *"
                            maxLength={100}
                            value={valores.apellidos}
                            onChange={cambiar('apellidos')}
                            error={errores.apellidos}
                        />
                    </Col>
                </Row>

                <CampoFormulario
                    id="nuevoCorreo"
                    etiqueta="Correo electrónico *"
                    type="email"
                    maxLength={100}
                    placeholder="ejemplo@gmail.com"
                    value={valores.correo}
                    onChange={cambiar('correo')}
                    error={errores.correo}
                />

                <Row>
                    <Col md={6}>
                        <CampoFormulario
                            id="nuevoPassword"
                            etiqueta="Contraseña *"
                            type="password"
                            maxLength={10}
                            value={valores.password}
                            onChange={cambiar('password')}
                            error={errores.password}
                        />
                    </Col>
                    <Col md={6}>
                        <CampoFormulario
                            id="nuevoConfirmar"
                            etiqueta="Repetir contraseña *"
                            type="password"
                            maxLength={10}
                            value={valores.confirmar}
                            onChange={cambiar('confirmar')}
                            error={errores.confirmar}
                        />
                    </Col>
                </Row>

                <Form.Group className="mb-3" controlId="nuevoRol">
                    <Form.Label className="fw-semibold">Tipo de usuario *</Form.Label>
                    <Form.Select value={valores.rol} onChange={cambiar('rol')} isInvalid={Boolean(errores.rol)}>
                        {ROLES_EDITABLES.map((rol) => (
                            <option key={rol} value={rol}>
                                {ETIQUETAS_ROL[rol]}
                            </option>
                        ))}
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">{errores.rol}</Form.Control.Feedback>
                </Form.Group>

                <Row>
                    <Col md={6}>
                        <CampoFormulario
                            id="nuevoFecha"
                            etiqueta="Fecha de nacimiento (opcional)"
                            type="date"
                            max={fechaHoy()}
                            value={valores.fechaNacimiento}
                            onChange={cambiar('fechaNacimiento')}
                            error={errores.fechaNacimiento}
                        />
                    </Col>
                    <Col md={6}>
                        <CampoFormulario
                            id="nuevoTelefono"
                            etiqueta="Teléfono (opcional)"
                            type="tel"
                            maxLength={20}
                            placeholder="+56912345678"
                            value={valores.telefono}
                            onChange={cambiar('telefono')}
                            error={errores.telefono}
                        />
                    </Col>
                </Row>

                <SelectorRegionComuna
                    idBase="nuevo"
                    region={valores.region}
                    comuna={valores.comuna}
                    onChange={cambiarUbicacion}
                    errorRegion={errores.region}
                    errorComuna={errores.comuna}
                />

                <CampoFormulario
                    id="nuevoDireccion"
                    etiqueta="Dirección *"
                    maxLength={300}
                    placeholder="Calle, número, departamento"
                    value={valores.direccion}
                    onChange={cambiar('direccion')}
                    error={errores.direccion}
                />

                <div className="d-flex justify-content-end gap-2 mt-3">
                    {onCancelar && (
                        <Boton variant="outline-secondary" onClick={onCancelar} disabled={enviando}>
                            Cancelar
                        </Boton>
                    )}
                    <Boton type="submit" variant="primary" className="fw-bold" disabled={enviando}>
                        <Icono nombre="user-plus" className="me-2" />
                        Registrar usuario
                    </Boton>
                </div>
            </Form>
        </>
    )
}