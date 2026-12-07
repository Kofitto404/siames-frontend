import { Navigate, Outlet } from 'react-router-dom'
import usePuedeComprar from '../../hooks/usePuedeComprar'

// Protege /carrito y /pago: el VENDEDOR no compra, así que se le devuelve a su cuenta.
// Los visitantes sí pasan (Pago los envía a iniciar sesión).
export default function RutaComprador() {
  const puedeComprar = usePuedeComprar()
  return puedeComprar ? <Outlet /> : <Navigate to="/mi-cuenta" replace />
}
