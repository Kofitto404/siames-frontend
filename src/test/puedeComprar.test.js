import { describe, expect, it } from 'vitest'
import { puedeComprar } from '../utils/roles'

describe('puedeComprar', () => {
  it('permite comprar a CLIENTE y ADMIN (el backend acepta POST /boletas de ambos)', () => {
    expect(puedeComprar('CLIENTE')).toBe(true)
    expect(puedeComprar('ADMIN')).toBe(true)
  })

  it('permite armar el carrito a un visitante sin sesión', () => {
    expect(puedeComprar(undefined)).toBe(true)
  })

  it('no permite comprar al VENDEDOR (el backend le respondería 403)', () => {
    expect(puedeComprar('VENDEDOR')).toBe(false)
  })
})
