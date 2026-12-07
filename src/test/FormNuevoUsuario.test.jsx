import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FormNuevoUsuario from '../components/organisms/FormNuevoUsuario'

const escribir = (etiqueta, valor) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })

const enviar = () => fireEvent.click(screen.getByRole('button', { name: /registrar usuario/i }))

function llenarFormularioValido() {
    escribir(/^RUN/, '123456785')
    escribir(/^nombre/i, 'Ana')
    escribir(/^apellidos/i, 'Pérez Soto')
    escribir(/correo electrónico/i, 'ana@gmail.com')
    escribir(/^contraseña/i, 'clave123')
    escribir(/repetir contraseña/i, 'clave123')
    escribir(/tipo de usuario/i, 'VENDEDOR')
    escribir(/^región/i, 'Región de Ñuble')
    escribir(/^comuna/i, 'Chillán')
    escribir(/^dirección/i, 'Av. Grecia 1234')
}

describe('FormNuevoUsuario', () => {
    it('muestra errores y no envía cuando el formulario está vacío', () => {
        const onCrear = vi.fn()
        render(<FormNuevoUsuario onCrear={onCrear} />)

        enviar()

        expect(screen.getByText('El RUN es obligatorio.')).toBeInTheDocument()
        expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument()
        expect(screen.getByText('La dirección es obligatoria.')).toBeInTheDocument()
        expect(onCrear).not.toHaveBeenCalled()
    })

    it('rechaza un RUN con dígito verificador incorrecto', () => {
        const onCrear = vi.fn()
        render(<FormNuevoUsuario onCrear={onCrear} />)

        escribir(/^RUN/, '123456786')
        enviar()

        expect(screen.getByText(/RUN inválido/i)).toBeInTheDocument()
        expect(onCrear).not.toHaveBeenCalled()
    })

    it('habilita las comunas solo después de elegir una región', () => {
        render(<FormNuevoUsuario onCrear={vi.fn()} />)

        expect(screen.getByLabelText(/^comuna/i)).toBeDisabled()

        escribir(/^región/i, 'Región de Ñuble')

        expect(screen.getByLabelText(/^comuna/i)).toBeEnabled()
        expect(screen.getByRole('option', { name: 'Chillán' })).toBeInTheDocument()
    })

    it('envía los datos normalizados y sin la confirmación de contraseña', async () => {
        const onCrear = vi.fn().mockResolvedValue({})
        render(<FormNuevoUsuario onCrear={onCrear} />)

        llenarFormularioValido()
        enviar()

        await waitFor(() => expect(onCrear).toHaveBeenCalledTimes(1))
        const datos = onCrear.mock.calls[0][0]
        expect(datos).toMatchObject({
            run: '123456785',
            nombre: 'Ana',
            apellidos: 'Pérez Soto',
            email: 'ana@gmail.com',
            password: 'clave123',
            rol: 'VENDEDOR',
            region: 'Región de Ñuble',
            comuna: 'Chillán',
            direccion: 'Av. Grecia 1234',
            fechaNacimiento: null,
            telefono: null,
        })
        expect(datos).not.toHaveProperty('confirmar')
    })

    it('muestra el error de correo repetido cuando el backend responde 409', async () => {
        const onCrear = vi.fn().mockRejectedValue({
            response: { status: 409, data: { message: 'El email ya está registrado' } },
        })
        render(<FormNuevoUsuario onCrear={onCrear} />)

        llenarFormularioValido()
        enviar()

        expect(
            await screen.findByText('Este correo electrónico ya se encuentra registrado.'),
        ).toBeInTheDocument()
    })
})