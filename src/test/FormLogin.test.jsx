import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FormLogin from '../components/organisms/FormLogin'
import { SesionProvider } from '../context/SesionContext'
import { leerSesion } from '../utils/almacenSesion'
import { login } from '../api/authService'

// Se simula la API: estos tests no necesitan el backend levantado.
vi.mock('../api/authService', () => ({
    login: vi.fn(),
    registrar: vi.fn(),
    refrescar: vi.fn(),
}))

const renderizar = (onExito = vi.fn()) =>
    render(
        <SesionProvider>
            <FormLogin onExito={onExito} />
        </SesionProvider>,
    )

const escribir = (etiqueta, valor) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })

const enviar = () => fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

describe('FormLogin', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.clearAllMocks()
    })

    it('muestra un error con credenciales incorrectas (401)', async () => {
        login.mockRejectedValue({ response: { status: 401 } })
        renderizar()
        escribir(/correo electrónico/i, 'usuario@gmail.com')
        escribir(/contraseña/i, 'incorrecta')
        enviar()
        expect(await screen.findByText(/credenciales incorrectas/i)).toBeInTheDocument()
        expect(leerSesion()).toBeNull()
    })

    it('guarda la sesión y llama a onExito con credenciales válidas', async () => {
        const respuesta = { token: 'token-de-prueba', email: 'usuario@gmail.com', nombre: 'Ana', rol: 'CLIENTE' }
        login.mockResolvedValue(respuesta)
        const onExito = vi.fn()
        renderizar(onExito)
        escribir(/correo electrónico/i, 'usuario@gmail.com')
        escribir(/contraseña/i, 'secreto1')
        enviar()
        await waitFor(() => expect(onExito).toHaveBeenCalledTimes(1))
        expect(login).toHaveBeenCalledWith('usuario@gmail.com', 'secreto1')
        expect(leerSesion()).toEqual(respuesta)
    })

    it('avisa si no hay conexión con el servidor', async () => {
        login.mockRejectedValue({ request: {} })
        renderizar()
        escribir(/correo electrónico/i, 'usuario@gmail.com')
        escribir(/contraseña/i, 'secreto1')
        enviar()
        expect(await screen.findByText(/no se pudo conectar/i)).toBeInTheDocument()
    })

    it('muestra validación si el correo no es válido y no llama a la API', () => {
        renderizar()
        escribir(/correo electrónico/i, 'no-es-correo')
        enviar()
        expect(screen.getByText(/solo se permiten correos/i)).toBeInTheDocument()
        expect(login).not.toHaveBeenCalled()
    })
})