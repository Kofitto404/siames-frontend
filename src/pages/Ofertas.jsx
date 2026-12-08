import { Container } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Boton from '../components/atoms/Boton'
import EncabezadoPagina from '../components/molecules/EncabezadoPagina'
import EstadoCarga from '../components/molecules/EstadoCarga'
import GrillaLibros from '../components/organisms/GrillaLibros'
import { useCarrito } from '../context/CarritoContext'
import { useCatalogo } from '../context/CatalogoContext'
import usePuedeComprar from '../hooks/usePuedeComprar'
import { esOferta } from '../utils/catalogo'

// Vista pública que muestra todos los productos en oferta (antes era solo una sección de /productos).
export default function Ofertas() {
    const { agregar } = useCarrito()
    const puedeComprar = usePuedeComprar()
    const { libros, cargando, error } = useCatalogo()

    const ofertas = libros.filter(esOferta)

    return (
        <>
            <EncabezadoPagina titulo="Ofertas" sub="Libros y juegos con precio reducido" />
            <Container className="py-5">
                <EstadoCarga cargando={cargando} error={error}>
                    {ofertas.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted fs-5">Por ahora no hay ofertas disponibles.</p>
                            <Boton as={Link} to="/productos" variant="primary">Ver todos los productos</Boton>
                        </div>
                    ) : (
                        <>
                            <p className="text-muted mb-4">
                                {ofertas.length} {ofertas.length === 1 ? 'producto en oferta' : 'productos en oferta'}
                            </p>
                            <GrillaLibros libros={ofertas} onAgregar={puedeComprar ? agregar : undefined} />
                        </>
                    )}
                </EstadoCarga>
            </Container>
        </>
    )
}