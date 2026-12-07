import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import BadgeNivelStock from '../components/molecules/BadgeNivelStock'

describe('BadgeNivelStock', () => {
    it.each([
        [3, 5, 'Crítico'],
        [5, 5, 'Crítico'],
        [8, 5, 'Óptimo'],
        [20, 10, 'Óptimo'],
        [3, null, 'Sin umbral'],
    ])('con stock %i y umbral %s muestra "%s"', (stock, stockCritico, texto) => {
        render(<BadgeNivelStock stock={stock} stockCritico={stockCritico} />)
        expect(screen.getByText(texto)).toBeInTheDocument()
    })
})