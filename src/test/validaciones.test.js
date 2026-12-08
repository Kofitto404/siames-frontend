import { describe, expect, it } from 'vitest'
import { correoPermitido, esCorreo, passwordLoginValida, passwordValida } from '../utils/validaciones'

describe('esCorreo', () => {
    it('acepta un correo con formato válido', () => {
        expect(esCorreo('persona@ejemplo.cl')).toBe(true)
    })

    it('rechaza un correo sin arroba', () => {
        expect(esCorreo('persona.ejemplo.cl')).toBe(false)
    })
})

describe('correoPermitido', () => {
    it.each(['a@gmail.com', 'a@duoc.cl', 'a@profesor.duoc.cl'])('permite %s', (correo) => {
        expect(correoPermitido(correo)).toBe(true)
    })

    it('rechaza dominios no permitidos', () => {
        expect(correoPermitido('a@hotmail.com')).toBe(false)
    })
})

describe('passwordLoginValida', () => {
    it('acepta de 4 a 20 caracteres, como la contraseña "vendedor123" (11)', () => {
        expect(passwordLoginValida('abcd')).toBe(true)
        expect(passwordLoginValida('vendedor123')).toBe(true)
        expect(passwordLoginValida('a'.repeat(20))).toBe(true)
    })

    it('rechaza menos de 4 o más de 20 caracteres', () => {
        expect(passwordLoginValida('abc')).toBe(false)
        expect(passwordLoginValida('a'.repeat(21))).toBe(false)
    })
})