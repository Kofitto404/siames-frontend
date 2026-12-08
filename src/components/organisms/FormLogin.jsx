import { useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import Icono from '../atoms/Icono'
import CampoFormulario from '../molecules/CampoFormulario'
import { useSesion } from '../../context/SesionContext'
import { mensajeError } from '../../api/errores'
import {
    correoPermitido,
    passwordLoginValida,
    MENSAJE_PASSWORD_LOGIN,
    DOMINIOS_PERMITIDOS,
} from '../../utils/validaciones'

const VACIO = { correo: '', password: '' }

function validar({ correo, password }) {
    const errores = {}

    const c = correo.trim()
    if (!c) {
        errores.correo = 'El correo es obligatorio.'
    } else if (c.length > 100) {
        errores.correo = 'El correo no puede superar los 100 caracteres.'
    } else if (!correoPermitido(c)) {
        errores.correo = `Solo se permiten correos ${DOMINIOS_PERMITIDOS.join(', ')}.`
    }

    if (!password) errores.password = 'La contraseña es obligatoria.'
    else if (!passwordLoginValida(password)) errores.password = MENSAJE_PASSWORD_LOGIN

    return errores
}

export default function FormLogin({ onExito }) {
    const { iniciarSesion } = useSesion()
    const [valores, setValores] = useState(VACIO)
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
            await iniciarSesion(valores.correo.trim(), valores.password)
        } catch (error) {
            setErrorGeneral(
                error.response?.status === 401
                    ? 'Credenciales incorrectas. Verifique correo y contraseña.'
                    : mensajeError(error, 'No se pudo iniciar sesión.'),
            )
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
                    id="loginCorreo"
                    etiqueta="Correo electrónico"
                    type="email"
                    maxLength={100}
                    placeholder="ejemplo@gmail.com"
                    value={valores.correo}
                    onChange={cambiar('correo')}
                    error={errores.correo}
                />

                <CampoFormulario
                    id="loginPassword"
                    etiqueta="Contraseña"
                    type="password"
                    maxLength={20}
                    value={valores.password}
                    onChange={cambiar('password')}
                    error={errores.password}
                />

                <Boton type="submit" variant="primary" className="w-100 py-2 fw-bold mt-2" disabled={enviando}>
                    <Icono nombre="right-to-bracket" className="me-2" />
                    Iniciar sesión
                </Boton>
            </Form>
        </>
    )
}