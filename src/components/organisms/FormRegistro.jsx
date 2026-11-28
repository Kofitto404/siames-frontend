import { useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import Icono from '../atoms/Icono'
import CampoFormulario from '../molecules/CampoFormulario'
import { useSesion } from '../../context/SesionContext'
import { mensajeError } from '../../api/errores'
import { correoPermitido, DOMINIOS_PERMITIDOS } from '../../utils/validaciones'

const inicial = {
    nombre: '',
    correo: '',
    password: '',
    confirmar: '',
}

// El backend exige mínimo 6 caracteres; el máximo de 72 es el límite de BCrypt.
function validar(v) {
    const errores = {}
    if (!v.nombre.trim()) errores.nombre = 'El nombre es obligatorio.'
    if (!correoPermitido(v.correo)) {
        errores.correo = `El correo es obligatorio y debe pertenecer a ${DOMINIOS_PERMITIDOS.join(', ')}.`
    }
    if (v.password.length < 6 || v.password.length > 72) {
        errores.password = 'La contraseña debe tener entre 6 y 72 caracteres.'
    }
    if (v.confirmar !== v.password || v.confirmar === '') errores.confirmar = 'Las contraseñas no coinciden.'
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

    const enviar = async (e) => {
        e.preventDefault()
        const nuevos = validar(valores)
        setErrores(nuevos)
        if (Object.keys(nuevos).length > 0) return

        setEnviando(true)
        try {
            // El backend responde con un token: el usuario queda con la sesión iniciada.
            await registrarse({
                nombre: valores.nombre.trim(),
                email: valores.correo.trim(),
                password: valores.password,
            })
        } catch (error) {
            if (error.response?.status === 409) {
                setErrores({ correo: 'Este correo electrónico ya se encuentra registrado.' })
            } else {
                setErrorGeneral(
                    error.response?.status === 400
                        ? 'Revisa los datos ingresados.'
                        : mensajeError(error, 'No se pudo crear la cuenta.'),
                )
            }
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
                    id="nombre"
                    etiqueta="Nombre *"
                    maxLength={100}
                    value={valores.nombre}
                    onChange={cambiar('nombre')}
                    error={errores.nombre}
                />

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
                        <CampoFormulario id="registroPassword" etiqueta="Contraseña *" type="password" value={valores.password} onChange={cambiar('password')} error={errores.password} />
                    </Col>
                    <Col md={6}>
                        <CampoFormulario id="confirmarPassword" etiqueta="Repetir contraseña *" type="password" value={valores.confirmar} onChange={cambiar('confirmar')} error={errores.confirmar} />
                    </Col>
                </Row>

                <Boton type="submit" variant="primary" className="w-100 py-2 fw-bold mt-2" disabled={enviando}>
                    <Icono nombre="user-plus" className="me-2" />
                    Crear cuenta
                </Boton>
            </Form>
        </>
    )
}