import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest no expone afterEach como global, así que Testing Library no limpia
// el DOM por sí sola: sin esto los formularios de un test se acumulan en el siguiente.
afterEach(() => {
  cleanup()
})