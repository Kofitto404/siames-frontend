import { Col, Container, Form, InputGroup, Row } from 'react-bootstrap'
import { useSearchParams } from 'react-router-dom'
import Boton from '../components/atoms/Boton'
import Icono from '../components/atoms/Icono'
import EncabezadoPagina from '../components/molecules/EncabezadoPagina'
import EstadoCarga from '../components/molecules/EstadoCarga'
import GrillaLibros from '../components/organisms/GrillaLibros'
import { useCarrito } from '../context/CarritoContext'
import { useCatalogo } from '../context/CatalogoContext'
import usePuedeComprar from '../hooks/usePuedeComprar'
import { filtrarLibros, ORDENES } from '../utils/busqueda'

// Búsqueda del catálogo público. El texto, la categoría y el orden viven en la URL
// (/buscar?q=...&categoria=...&orden=...): se puede compartir y el botón "atrás" funciona.
export default function Busqueda() {
    const [params, setParams] = useSearchParams()
    const texto = params.get('q') ?? ''
    const categoria = params.get('categoria') ?? ''
    const orden = params.get('orden') ?? 'relevancia'

    const { agregar } = useCarrito()
    const puedeComprar = usePuedeComprar()
    const { libros, categorias, cargando, error } = useCatalogo()

    const cambiar = (clave, valor) => {
        const siguiente = new URLSearchParams(params)
        if (valor && valor !== 'relevancia') siguiente.set(clave, valor)
        else siguiente.delete(clave)
        setParams(siguiente, { replace: true })
    }

    const resultados = filtrarLibros(libros, { texto, categoria, orden })
    const hayFiltros = Boolean(texto.trim() || categoria)

    return (
        <>
            <EncabezadoPagina titulo="Buscar" sub="Encuentra un producto por título, autor o categoría" />
            <Container className="py-5">
                <Row className="g-3 mb-4">
                    <Col md={6}>
                        <InputGroup>
                            <InputGroup.Text>
                                <Icono nombre="magnifying-glass" />
                            </InputGroup.Text>
                            <Form.Control
                                type="search"
                                placeholder="Título, autor o categoría..."
                                aria-label="Buscar por título, autor o categoría"
                                value={texto}
                                onChange={(e) => cambiar('q', e.target.value)}
                            />
                        </InputGroup>
                    </Col>
                    <Col md={3}>
                        <Form.Select aria-label="Categoría" value={categoria} onChange={(e) => cambiar('categoria', e.target.value)}>
                            <option value="">Todas las categorías</option>
                            {categorias.map((c) => (
                                <option key={c.id} value={c.id}>{c.nombre}</option>
                            ))}
                        </Form.Select>
                    </Col>
                    <Col md={3}>
                        <Form.Select aria-label="Ordenar por" value={orden} onChange={(e) => cambiar('orden', e.target.value)}>
                            {ORDENES.map((o) => (
                                <option key={o.valor} value={o.valor}>{o.texto}</option>
                            ))}
                        </Form.Select>
                    </Col>
                </Row>

                <EstadoCarga cargando={cargando} error={error}>
                    {resultados.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="text-muted fs-5">No encontramos productos con esa búsqueda.</p>
                            {hayFiltros && (
                                <Boton variant="primary" onClick={() => setParams({}, { replace: true })}>
                                    Limpiar búsqueda
                                </Boton>
                            )}
                        </div>
                    ) : (
                        <>
                            <p className="text-muted mb-4">
                                {resultados.length} {resultados.length === 1 ? 'resultado' : 'resultados'}
                            </p>
                            <GrillaLibros libros={resultados} onAgregar={puedeComprar ? agregar : undefined} />
                        </>
                    )}
                </EstadoCarga>
            </Container>
        </>
    )
}