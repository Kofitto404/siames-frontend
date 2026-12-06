import { useState } from 'react'
import { Alert, Card, Col, Container, Row } from 'react-bootstrap'
import { Link, Navigate } from 'react-router-dom'
import { boletaService } from '../api/boletaService'
import { mensajeError } from '../api/errores'
import Boton from '../components/atoms/Boton'
import Icono from '../components/atoms/Icono'
import EstadoCarga from '../components/molecules/EstadoCarga.jsx'
import FormPago from '../components/organisms/FormPago'
import ResumenCompra from '../components/organisms/ResumenCompra'
import { useCarrito } from '../context/CarritoContext'
import { useCatalogo } from '../context/CatalogoContext'
import { useSesion } from '../context/SesionContext'
import { fechaHabilTras, formatearFecha } from '../utils/fechas'
import { formatearPrecio } from '../utils/formatearPrecio'
import { aEntrega } from '../utils/ordenes'

// Estimación para mostrar el resumen antes de pagar. El monto definitivo lo calcula el backend
// (BoletaService usa estos mismos valores) y es el que queda guardado en la boleta.
const UMBRAL_ENVIO_GRATIS = 30000
const COSTO_ENVIO = 2000
const HORAS_HABILES_ENTREGA = 48

export default function Pago() {
    const { estaIniciado } = useSesion()
    const { items, total, vaciar } = useCarrito()
    const { cargando, recargar } = useCatalogo()
    const [entrega, setEntrega] = useState('retiro')
    const [direccion, setDireccion] = useState('')
    const [errorDireccion, setErrorDireccion] = useState(false)
    const [errorPago, setErrorPago] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [ordenConfirmada, setOrdenConfirmada] = useState(null)
    const [fechaEstimada] = useState(() => fechaHabilTras(HORAS_HABILES_ENTREGA))

    if (!estaIniciado) {
        return <Navigate to="/login" replace state={{ desde: '/pago' }} />
    }
    // Los productos del carrito se leen de la API: hay que esperar a que carguen.
    if (cargando) {
        return (
            <Container className="py-5">
                <EstadoCarga cargando />
            </Container>
        )
    }
    if (!ordenConfirmada && items.length === 0) {
        return <Navigate to="/carrito" replace />
    }

    const envioGratis = total >= UMBRAL_ENVIO_GRATIS
    const costoEnvio = entrega === 'envio' && !envioGratis ? COSTO_ENVIO : 0
    const envioTexto =
        entrega === 'retiro'
            ? '$0 (Retiro en tienda)'
            : envioGratis
                ? '¡Gratis! (Compra mayor a $30.000)'
                : `${formatearPrecio(COSTO_ENVIO)} CLP`

    const confirmarPago = async (e) => {
        e.preventDefault()
        if (enviando) return
        if (entrega === 'envio' && !direccion.trim()) {
            setErrorDireccion(true)
            return
        }

        setEnviando(true)
        setErrorPago('')
        try {
            // POST /boletas: el backend valida el stock, lo descuenta, fija el precio vigente de
            // cada producto, calcula el envío y el total y guarda la entrega, todo en una transacción.
            const boleta = await boletaService.crear(
                items.map(({ id, cantidad }) => ({ productoId: id, cantidad })),
                {
                    tipoEntrega: entrega === 'envio' ? 'ENVIO' : 'RETIRO',
                    direccionEnvio: entrega === 'envio' ? direccion.trim() : null,
                },
            )
            vaciar()
            setOrdenConfirmada(boleta)
        } catch (error) {
            setErrorPago(mensajeError(error, 'No se pudo registrar el pedido. Inténtalo nuevamente.'))
        } finally {
            setEnviando(false)
            recargar() // el stock cambió (o cambió mientras se compraba)
        }
    }

    if (ordenConfirmada) {
        // Desde aquí los montos son los de la boleta guardada, no la estimación del carrito.
        const entregaConfirmada = aEntrega(ordenConfirmada)
        return (
            <Container className="py-5 text-center">
                <Icono nombre="circle-check" className="text-success fs-1 mb-3" />
                <h2 className="fw-bold mb-2">¡Pedido #{ordenConfirmada.id} registrado con éxito!</h2>
                <p className="fs-5 fw-semibold mb-1">Total pagado: {formatearPrecio(ordenConfirmada.total)}</p>
                {entregaConfirmada.costo > 0 && (
                    <p className="text-muted mb-1">Incluye {formatearPrecio(entregaConfirmada.costo)} de envío.</p>
                )}
                <p className="text-muted mb-4">Fecha estimada: {formatearFecha(fechaEstimada)}</p>
                <Boton as={Link} to="/" variant="primary">Volver a la tienda</Boton>
            </Container>
        )
    }

    return (
        <Container className="py-5">
            <h2 className="fw-bold mb-4">Finalizar compra</h2>
            {errorPago && <Alert variant="danger">{errorPago}</Alert>}
            <Row className="g-4">
                <Col lg={7}>
                    <Card className="shadow-sm border-0 p-4">
                        <FormPago
                            entrega={entrega}
                            onEntregaChange={setEntrega}
                            direccion={direccion}
                            onDireccionChange={(valor) => {
                                setDireccion(valor)
                                setErrorDireccion(false)
                            }}
                            errorDireccion={errorDireccion}
                            onSubmit={confirmarPago}
                        />
                    </Card>
                </Col>
                <Col lg={5}>
                    <ResumenCompra
                        subtotal={total}
                        envioTexto={envioTexto}
                        totalFinal={total + costoEnvio}
                        fechaEstimada={formatearFecha(fechaEstimada)}
                    />
                </Col>
            </Row>
        </Container>
    )
}