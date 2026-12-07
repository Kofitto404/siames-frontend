import { useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import Icono from '../atoms/Icono'
import CampoFormulario from '../molecules/CampoFormulario'
import SelectorRegionComuna from '../molecules/SelectorRegionComuna'
import { useSesion } from '../../context/SesionContext'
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
    fechaNacimiento: '',
    telefono: '',
    region: '',
    comuna: '',
    direccion: '',
}

export default function FormRegistro({ onExito }) {
    const { registrarse } = useSesion()
    const [valores, setValores] = useState(inicial)
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [enviando, setEnviando] = useState(false)

    const cambiar = (campo) => (e) => {
        setValores((v) => ({ ...v, [campo]: e.target.value }))
        setErrores((er) => ({ ...er, [campo]: undefined }))
        setErrorGeneral('')
    }

    // El selector entrega el par { region, comuna } ya reiniciado si cambió la región.
    const cambiarUbicacion = ({ region, comuna }) => {
        setValores((v) => ({ ...v, region, comuna }))
        setErrores((er) => ({ ...er, region: undefined, comuna: undefined }))
        setErrorGeneral('')
    }

    const enviar = async (e) => {
        e.preventDefault()
        const nuevos = validarDatosUsuario(valores)
        setErrores(nuevos)
        if (Object.keys(nuevos).length > 0) return

        setEnviando(true)
        try {
            // El backend responde con un token: el usuario queda con la sesión iniciada.
            await registrarse({
                run: valores.run.trim().toUpperCase(),
                nombre: valores.nombre.trim(),
                apellidos: valores.apellidos.trim(),
                email: valores.correo.trim(),
                password: valores.password,
                fechaNacimiento: valores.fechaNacimiento || null,
                telefono: valores.telefono.trim() || null,
                region: valores.region,
                comuna: valores.comuna,
                direccion: valores.direccion.trim(),
            })
        } catch (error) {
            const resultado = erroresDesdeBackend(error, 'No se pudo crear la cuenta.')
            setErrores(resultado.errores)
            setErrorGeneral(resultado.errorGeneral)
            setEnviando(false)
            return
        }
        onExito?.()
    }

    return (
        <>
            {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

            <Form onSubmit={enviar} noValidate>
                <CampoFormulario
                    id="registroRun"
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
                            id="registroNombre"
                            etiqueta="Nombre *"
                            maxLength={50}
                            value={valores.nombre}
                            onChange={cambiar('nombre')}
                            error={errores.nombre}
                        />
                    </Col>
                    <Col md={6}>
                        <CampoFormulario
                            id="registroApellidos"
                            etiqueta="Apellidos *"
                            maxLength={100}
                            value={valores.apellidos}
                            onChange={cambiar('apellidos')}
                            error={errores.apellidos}
                        />
                    </Col>
                </Row>

                <CampoFormulario
                    id="registroCorreo"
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
                            id="registroPassword"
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
                            id="confirmarPassword"
                            etiqueta="Repetir contraseña *"
                            type="password"
                            maxLength={10}
                            value={valores.confirmar}
                            onChange={cambiar('confirmar')}
                            error={errores.confirmar}
                        />
                    </Col>
                </Row>

                <Row>
                    <Col md={6}>
                        <CampoFormulario
                            id="registroFecha"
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
                            id="registroTelefono"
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
                    idBase="registro"
                    region={valores.region}
                    comuna={valores.comuna}
                    onChange={cambiarUbicacion}
                    errorRegion={errores.region}
                    errorComuna={errores.comuna}
                />

                <CampoFormulario
                    id="registroDireccion"
                    etiqueta="Dirección *"
                    maxLength={300}
                    placeholder="Calle, número, departamento"
                    value={valores.direccion}
                    onChange={cambiar('direccion')}
                    error={errores.direccion}
                />

                <Boton type="submit" variant="primary" className="w-100 py-2 fw-bold mt-2" disabled={enviando}>
                    <Icono nombre="user-plus" className="me-2" />
                    Crear cuenta
                </Boton>
            </Form>
        </>
    )
}