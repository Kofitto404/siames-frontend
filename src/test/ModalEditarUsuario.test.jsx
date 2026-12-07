import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ModalEditarUsuario from '../components/organisms/ModalEditarUsuario'

const usuario = {
    id: 7,
    run: '123456785',
    nombre: 'Ana',
    apellidos: 'Pérez',
    email: 'ana@gmail.com',
    rol: 'CLIENTE',
    region: 'Región de Ñuble',
    comuna: 'Chillán',
    direccion: 'Av. Grecia 1234',
    telefono: null,
    fechaNacimiento: null,
}

const renderizar = (onGuardar = vi.fn().mockResolvedValue({})) =>
    render(<ModalEditarUsuario usuario={usuario} esPropio={false} onGuardar={onGuardar} onCerrar={vi.fn()} />)

const escribir = (etiqueta, valor) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })

const guardar = () => fireEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))

describe('ModalEditarUsuario', () => {
    it('muestra los datos actuales y el correo no se puede editar', () => {
        renderizar()

        expect(screen.getByLabelText(/^RUN/)).toHaveValue('123456785')
        expect(screen.getByLabelText(/^nombre/i)).toHaveValue('Ana')
        expect(screen.getByLabelText(/^apellidos/i)).toHaveValue('Pérez')
        expect(screen.getByLabelText(/^región/i)).toHaveValue('Región de Ñuble')
        expect(screen.getByLabelText(/^comuna/i)).toHaveValue('Chillán')
        expect(screen.getByLabelText(/correo electrónico/i)).toBeDisabled()
    })

    it('envía los cambios y no incluye la contraseña si no se escribió', async () => {
        const onGuardar = vi.fn().mockResolvedValue({})
        renderizar(onGuardar)

        escribir(/^apellidos/i, 'Soto')
        guardar()

        await waitFor(() => expect(onGuardar).toHaveBeenCalledTimes(1))
        const [id, cambios] = onGuardar.mock.calls[0]
        expect(id).toBe(7)
        expect(cambios).toMatchObject({
            run: '123456785',
            nombre: 'Ana',
            apellidos: 'Soto',
            rol: 'CLIENTE',
            region: 'Región de Ñuble',
            comuna: 'Chillán',
            direccion: 'Av. Grecia 1234',
            telefono: null,
            fechaNacimiento: null,
        })
        expect(cambios).not.toHaveProperty('password')
    })

    it('rechaza un RUN con dígito verificador incorrecto', () => {
        const onGuardar = vi.fn()
        renderizar(onGuardar)

        escribir(/^RUN/, '123456786')
        guardar()

        expect(screen.getByText(/RUN inválido/i)).toBeInTheDocument()
        expect(onGuardar).not.toHaveBeenCalled()
    })

    it('rechaza una contraseña nueva fuera de 4 a 10 caracteres', () => {
        const onGuardar = vi.fn()
        renderizar(onGuardar)

        escribir(/nueva contraseña/i, 'abc')
        guardar()

        expect(screen.getByText('La contraseña debe tener entre 4 y 10 caracteres.')).toBeInTheDocument()
        expect(onGuardar).not.toHaveBeenCalled()
    })

    it('exige elegir comuna si se cambia de región', () => {
        const onGuardar = vi.fn()
        renderizar(onGuardar)

        escribir(/^región/i, 'Región de la Araucanía')
        guardar()

        expect(screen.getByText('Selecciona una comuna.')).toBeInTheDocument()
        expect(onGuardar).not.toHaveBeenCalled()
    })
})