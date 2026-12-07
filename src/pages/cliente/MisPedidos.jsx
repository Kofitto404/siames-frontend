import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { boletaService } from '../../api/boletaService'
import { mensajeError } from '../../api/errores'
import Boton from '../../components/atoms/Boton'
import Icono from '../../components/atoms/Icono'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import TarjetaPedido from '../../components/molecules/TarjetaPedido'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { formatearPrecio } from '../../utils/formatearPrecio'
import { aEntrega } from '../../utils/ordenes'

// Boleta de la API -> formato que muestra TarjetaPedido.
// El backend no maneja estados de despacho: una boleta es una compra ya pagada.
// El total es el de la boleta guardada: ya incluye el envío, igual que lo que vio el cliente al pagar.
const aPedido = (boleta) => {
  const entrega = aEntrega(boleta)
  const total = `Total pagado: ${formatearPrecio(boleta.total)}${
    entrega.costo > 0 ? ` (incluye envío de ${entrega.costoTexto})` : ''
  }`
  const modalidad = entrega.direccion ? `${entrega.texto}: ${entrega.direccion}` : entrega.texto
  return {
    id: boleta.id,
    fecha: boleta.fecha ? new Date(boleta.fecha).toLocaleDateString('es-CL') : '',
    estado: 'Pagado',
    items: boleta.detalles.map((d) => ({ nombre: d.producto.titulo, cantidad: d.cantidad })),
    detalle: modalidad ? `${total}. ${modalidad}` : total,
  }
}

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    boletaService
      .misCompras() // GET /boletas/mis-compras: solo las del usuario del token
      .then((boletas) => {
        if (activo) setPedidos(boletas.map(aPedido).sort((a, b) => b.id - a.id))
      })
      .catch((e) => {
        if (activo) setError(mensajeError(e, 'No se pudieron cargar tus pedidos.'))
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  return (
    <PlantillaPanel titulo="Mis pedidos">
      <EstadoCarga cargando={cargando} error={error}>
        {pedidos.length === 0 ? (
          <div className="text-center py-5">
            <Icono nombre="box-open" className="text-muted fs-1 mb-3" />
            <h5 className="text-muted fw-bold">No tienes pedidos recientes</h5>
            <p className="text-secondary">Tus próximas compras y reservas aparecerán aquí.</p>
            <Boton as={Link} to="/productos" variant="primary" className="mt-2">Ir a la tienda</Boton>
          </div>
        ) : (
          pedidos.map((pedido) => <TarjetaPedido key={pedido.id} pedido={pedido} />)
        )}
      </EstadoCarga>
    </PlantillaPanel>
  )
}