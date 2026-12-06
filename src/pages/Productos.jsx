import { Col, Container, Row } from 'react-bootstrap'
import EncabezadoPagina from '../components/molecules/EncabezadoPagina'
import EstadoCarga from '../components/molecules/EstadoCarga'
import SeccionCatalogo from '../components/molecules/SeccionCatalogo'
import BarraLateral from '../components/organisms/BarraLateral'
import GrillaLibros from '../components/organisms/GrillaLibros'
import { useCarrito } from '../context/CarritoContext'
import usePuedeComprar from '../hooks/usePuedeComprar'
import { useCatalogo } from '../context/CatalogoContext'
import useScrollAlHash from '../hooks/useScrollAlHash'

const JUEGOS = 'juegos-de-mesa'

export default function Productos() {
    useScrollAlHash()
    const { agregar } = useCarrito()
    const puedeComprar = usePuedeComprar()
    const { libros, librosPorSeccion, librosPorCategoria, cargando, error } = useCatalogo()

    const seccionesLibros = [
        { id: 'destacados', titulo: 'Destacados', sub: 'Lo más popular de nuestra tienda', libros: librosPorSeccion('destacado') },
        { id: 'ofertas', titulo: 'Ofertas', sub: 'Libros con precio reducido', libros: librosPorSeccion('oferta') },
        { id: 'nuevos', titulo: 'Nuevos', sub: 'Recién llegados a la librería', libros: librosPorSeccion('nuevo') },
    ]

    // Productos creados después (sin sección asignada) que de otro modo no aparecerían.
    const otros = libros.filter((l) => !l.seccion && l.categoriaId !== JUEGOS)
    if (otros.length > 0) {
        seccionesLibros.push({ id: 'mas-titulos', titulo: 'Más títulos', sub: 'Otros productos del catálogo', libros: otros })
    }

    const seccionJuegos = {
        id: JUEGOS,
        titulo: 'Juegos de Mesa',
        sub: 'Para compartir en familia y con amigos',
        libros: librosPorCategoria(JUEGOS),
    }

    const grupos = [
        { titulo: 'Libros', enlaces: seccionesLibros.map(({ id, titulo }) => ({ id, texto: titulo })) },
        { titulo: 'Entretención', enlaces: [{ id: seccionJuegos.id, texto: seccionJuegos.titulo }] },
    ]

    return (
        <>
            <EncabezadoPagina titulo="Productos" sub="Explora nuestro catálogo completo" />
            <Container className="py-5">
                <Row className="g-5">
                    <Col lg={3}>
                        <BarraLateral grupos={grupos} />
                    </Col>
                    <Col lg={9}>
                        <EstadoCarga cargando={cargando} error={error}>
                            {[...seccionesLibros, seccionJuegos].map(({ id, titulo, sub, libros: lista }) => (
                                <SeccionCatalogo key={id} id={id} titulo={titulo} sub={sub}>
                                    <GrillaLibros libros={lista} onAgregar={puedeComprar ? agregar : undefined} />
                                </SeccionCatalogo>
                            ))}
                        </EstadoCarga>
                    </Col>
                </Row>
            </Container>
        </>
    )
}