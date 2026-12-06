import { useSesion } from '../context/SesionContext'
import { puedeComprar } from '../utils/roles'

// true si el usuario actual puede usar carrito y pago (visitante, CLIENTE o ADMIN).
export default function usePuedeComprar() {
  const { usuario } = useSesion()
  return puedeComprar(usuario?.rol)
}
