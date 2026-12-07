import { mensajeError } from '../api/errores'
import { rutValido } from './rut'
import {
    correoPermitido,
    passwordValida,
    MENSAJE_PASSWORD,
    DOMINIOS_PERMITIDOS,
} from './validaciones'

// Fecha local de hoy (AAAA-MM-DD), para el atributo max de un input date.
export const fechaHoy = () => {
    const d = new Date()
    const mes = String(d.getMonth() + 1).padStart(2, '0')
    const dia = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${mes}-${dia}`
}

// Nombre del campo en el backend -> nombre del campo en el formulario.
export const CAMPO_BACKEND = {
    run: 'run',
    nombre: 'nombre',
    apellidos: 'apellidos',
    email: 'correo',
    password: 'password',
    rol: 'rol',
    fechaNacimiento: 'fechaNacimiento',
    telefono: 'telefono',
    region: 'region',
    comuna: 'comuna',
    direccion: 'direccion',
}

const MENSAJE_RUN = 'RUN inválido. Ingrésalo sin puntos ni guion, con dígito verificador (ej: 123456785).'

// El RUN va sin puntos ni guion (7 a 9 caracteres) y con dígito verificador correcto.
const runInvalido = (run) => !/^\d{6,8}[0-9K]$/.test(run) || !rutValido(run)

// Reglas de campos opcionales que son iguales al crear y al editar.
function validarOpcionales(v, errores) {
    if (v.fechaNacimiento && v.fechaNacimiento >= fechaHoy()) {
        errores.fechaNacimiento = 'La fecha de nacimiento debe ser anterior a hoy.'
    }
    if (v.telefono.trim().length > 20) errores.telefono = 'El teléfono no puede superar los 20 caracteres.'
}

// Registro público y creación por el admin: casi todo es obligatorio (sin el rol).
export function validarDatosUsuario(v) {
    const errores = {}

    const run = v.run.trim().toUpperCase()
    if (!run) errores.run = 'El RUN es obligatorio.'
    else if (runInvalido(run)) errores.run = MENSAJE_RUN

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

    validarOpcionales(v, errores)

    if (!v.region) errores.region = 'Selecciona una región.'
    if (!v.comuna) errores.comuna = 'Selecciona una comuna.'

    if (!v.direccion.trim()) errores.direccion = 'La dirección es obligatoria.'
    else if (v.direccion.trim().length > 300) errores.direccion = 'La dirección no puede superar los 300 caracteres.'

    return errores
}

// Edición por el admin: solo el nombre es obligatorio. Los demás datos son opcionales
// porque los usuarios antiguos pueden no tenerlos; lo que se escribe sí se valida.
export function validarEdicionUsuario(v) {
    const errores = {}

    const run = v.run.trim().toUpperCase()
    if (run && runInvalido(run)) errores.run = MENSAJE_RUN

    if (!v.nombre.trim()) errores.nombre = 'El nombre es obligatorio.'
    else if (v.nombre.trim().length > 50) errores.nombre = 'El nombre no puede superar los 50 caracteres.'

    if (v.apellidos.trim().length > 100) errores.apellidos = 'Los apellidos no pueden superar los 100 caracteres.'

    if (v.password && !passwordValida(v.password)) errores.password = MENSAJE_PASSWORD

    validarOpcionales(v, errores)

    if (v.region && !v.comuna) errores.comuna = 'Selecciona una comuna.'

    if (v.direccion.trim().length > 300) errores.direccion = 'La dirección no puede superar los 300 caracteres.'

    return errores
}

// Traduce un error de axios a { errores por campo, errorGeneral }.
export function erroresDesdeBackend(error, mensajeDefecto) {
    const status = error.response?.status
    const detalle = error.response?.data?.errors

    if (status === 409) {
        const mensaje = String(error.response?.data?.message ?? '').toLowerCase()
        return mensaje.includes('run')
            ? { errores: { run: 'Este RUN ya se encuentra registrado.' }, errorGeneral: '' }
            : { errores: { correo: 'Este correo electrónico ya se encuentra registrado.' }, errorGeneral: '' }
    }

    if (status === 400 && detalle) {
        const errores = {}
        Object.entries(detalle).forEach(([campo, mensaje]) => {
            errores[CAMPO_BACKEND[campo] ?? campo] = mensaje
        })
        return { errores, errorGeneral: 'Revisa los datos ingresados.' }
    }

    return { errores: {}, errorGeneral: mensajeError(error, mensajeDefecto) }
}