import { useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import Icono from '../atoms/Icono'
import CampoFormulario from '../molecules/CampoFormulario'
import { useSesion } from '../../context/SesionContext'
import { mensajeError } from '../../api/errores'
import { REGIONES, comunasDeRegion } from '../../data/regiones'
import { rutValido } from '../../utils/rut'
import {
    correoPermitido,
    passwordValida,
    MENSAJE_PASSWORD,
    DOMINIOS_PERMITIDOS,
} from '../../utils/validaciones'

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

// Los nombres del backend difieren en un caso: "email" se muestra como "correo".
const CAMPO_BACKEND = {
    run: 'run',
    nombre: 'nombre',
    apellidos: 'apellidos',
    email: 'correo',
    password: 'password',
    fechaNacimiento: 'fechaNacimiento',
    telefono: 'telefono',
    region: 'region',
    comuna: 'comuna',
    direccion: 'direccion',
}

const hoy = () => new Date().toISOString().split('T')[0]

function validar(v) {
    const errores = {}

    const run = v.run.trim().toUpperCase()
    if (!run) {
        errores.run = 'El RUN es obligatorio.'
    } else if (!/^\d{6,8}[0-9K]$/.test(run) || !rutValido(run)) {
        errores.run = 'RUN inválido. Ingrésalo sin puntos ni guion, con dígito verificador (ej: 19011022K).'
    }

    if (!v.nombre.trim()) errores.nombre = 'El nombre es obligatorio.'
    else if (v.nombre.trim().length > 50) errores.nombre = 'El nombre no puede superar los 50 caracteres.'

    if (!v.apellidos.trim()) errores.apellidos = 'Los apellidos son obligatorios.'
    else if (v.apellidos.trim().length > 100) errores.apellidos = 'Los apellidos no pueden superar los 100 caracteres.'

    if (!correoPermitido(v.correo)) {
        errores.correo = `El correo es obligatorio y debe pertenecer a ${DOMINIOS_PERMITIDOS.join(', ')}.`
    } else if (v.correo.trim().length > 100) {
        errores.correo = 'El correo no puede superar los 100 caracteres.'
    }

    if (!passwordValida(v.password)) errores.password = MENSAJE_PASSWORD
    if (v.confirmar === '' || v.confirmar !== v.password) errores.confirmar = 'Las contraseñas no coinciden.'

    if (v.fechaNacimiento && v.fechaNacimiento >= hoy()) {
        errores.fechaNacimiento = 'La fecha de nacimiento debe ser anterior a hoy.'
    }

    if (v.telefono.trim().length > 20) errores.telefono = 'El teléfono no puede superar los 20 caracteres.'

    if (!v.region) errores.region = 'Selecciona una región.'
    if (!v.comuna) errores.comuna = 'Selecciona una comuna.'

    if (!v.direccion.trim()) errores.direccion = 'La dirección es obligatoria.'
    else if (v.direccion.trim().length > 300) errores.direccion = 'La dirección no puede superar los 300 caracteres.'

    return errores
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

    // Al cambiar de región se reinicia la comuna: depende de la región elegida.
    const cambiarRegion = (e) => {
        const region = e.target.value
        setValores((v) => ({ ...v, region, comuna: '' }))
        setErrores((er) => ({ ...er, region: undefined, comuna: undefined }))
        setErrorGeneral('')
    }

    const enviar = async (e) => {
        e.preventDefault()
        const nuevos = validar(valores)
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
            const status = error.response?.status
            const detalle = error.response?.data?.errors

            if (status === 409) {
                const mensaje = String(error.response?.data?.message ?? '')
                if (mensaje.toLowerCase().includes('run')) {
                    setErrores({ run: 'Este RUN ya se encuentra registrado.' })
                } else {
                    setErrores({ correo: 'Este correo electrónico ya se encuentra registrado.' })
                }
            } else if (status === 400 && detalle) {
                // Muestra cada mensaje del backend junto a su campo.
                const porCampo = {}
                Object.entries(detalle).forEach(([campoBackend, mensaje]) => {
                    porCampo[CAMPO_BACKEND[campoBackend] ?? campoBackend] = mensaje
                })
                setErrores(porCampo)
                setErrorGeneral('Revisa los datos ingresados.')
            } else {
                setErrorGeneral(mensajeError(error, 'No se pudo crear la cuenta.'))
            }
            setEnviando(false)
            return
        }
        onExito?.()
    }

    const comunas = comunasDeRegion(valores.region)

    return (
        <>
            {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

            <Form onSubmit={enviar} noValidate>
                <CampoFormulario
                    id="registroRun"
                    etiqueta="RUN *"
                    maxLength={9}
                    placeholder="19011022K (sin puntos ni guion)"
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
                            max={hoy()}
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

                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3" controlId="registroRegion">
                            <Form.Label className="fw-semibold">Región *</Form.Label>
                            <Form.Select
                                value={valores.region}
                                onChange={cambiarRegion}
                                isInvalid={Boolean(errores.region)}
                            >
                                <option value="">-- Selecciona la región --</option>
                                {REGIONES.map((r) => (
                                    <option key={r.nombre} value={r.nombre}>
                                        {r.nombre}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errores.region}</Form.Control.Feedback>
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3" controlId="registroComuna">
                            <Form.Label className="fw-semibold">Comuna *</Form.Label>
                            <Form.Select
                                value={valores.comuna}
                                onChange={cambiar('comuna')}
                                disabled={!valores.region}
                                isInvalid={Boolean(errores.comuna)}
                            >
                                <option value="">-- Selecciona la comuna --</option>
                                {comunas.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errores.comuna}</Form.Control.Feedback>
                        </Form.Group>
                    </Col>
                </Row>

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