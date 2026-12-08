export const DOMINIOS_PERMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com']

export const PASSWORD_MIN = 4
export const PASSWORD_MAX = 20
export const MENSAJE_PASSWORD = `La contraseña debe tener entre ${PASSWORD_MIN} y ${PASSWORD_MAX} caracteres.`

export const PASSWORD_LOGIN_MAX = 20
export const MENSAJE_PASSWORD_LOGIN = `La contraseña debe tener entre ${PASSWORD_MIN} y ${PASSWORD_LOGIN_MAX} caracteres.`

const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const esCorreo = (correo) => regexCorreo.test(correo.trim())

export const correoPermitido = (correo) => {
    const c = correo.trim()
    return esCorreo(c) && DOMINIOS_PERMITIDOS.some((d) => c.endsWith(d))
}

export const passwordValida = (password) =>
    password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX

export const passwordLoginValida = (password) =>
    password.length >= PASSWORD_MIN && password.length <= PASSWORD_LOGIN_MAX