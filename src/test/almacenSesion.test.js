import { beforeEach, describe, expect, it } from 'vitest'
import {
  borrarSesion,
  guardarSesion,
  leerSesion,
  leerToken,
  tokenExpirado,
} from '../utils/almacenSesion'

function crearToken(exp) {
  const base64url = (obj) =>
    btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  return `${base64url({ alg: 'HS256' })}.${base64url({ sub: 'a@b.cl', rol: 'CLIENTE', exp })}.firma`
}

describe('almacenSesion', () => {
  beforeEach(() => localStorage.clear())

  it('guarda, lee y borra la sesión', () => {
    const sesion = { token: 'abc', email: 'a@b.cl', nombre: 'Ana', rol: 'CLIENTE' }
    guardarSesion(sesion)
    expect(leerSesion()).toEqual(sesion)
    expect(leerToken()).toBe('abc')
    borrarSesion()
    expect(leerSesion()).toBeNull()
    expect(leerToken()).toBeNull()
  })

  it('devuelve null si el contenido guardado está corrupto', () => {
    localStorage.setItem('siames_sesion', '{no es json')
    expect(leerSesion()).toBeNull()
  })
})

describe('tokenExpirado', () => {
  const ahora = Math.floor(Date.now() / 1000)

  it('false si el token aún es válido', () => {
    expect(tokenExpirado(crearToken(ahora + 3600))).toBe(false)
  })

  it('true si el token ya venció', () => {
    expect(tokenExpirado(crearToken(ahora - 10))).toBe(true)
  })

  it('true si falta poco y se pide margen', () => {
    expect(tokenExpirado(crearToken(ahora + 30), 60)).toBe(true)
  })

  it('true si el token no se puede leer', () => {
    expect(tokenExpirado('basura')).toBe(true)
    expect(tokenExpirado(null)).toBe(true)
  })
})
