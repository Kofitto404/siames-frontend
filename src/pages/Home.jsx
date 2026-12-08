import { Link, useNavigate } from 'react-router-dom'
import Boton from '../components/atoms/Boton'
import Seccion from '../components/molecules/Seccion'
import Banner from '../components/organisms/Banner'
import GrillaCategorias from '../components/organisms/GrillaCategorias'
import EstadoCarga from '../components/molecules/EstadoCarga'
import GrillaLibros from '../components/organisms/GrillaLibros'
import { useCarrito } from '../context/CarritoContext'
import usePuedeComprar from '../hooks/usePuedeComprar'
import { useCatalogo } from '../context/CatalogoContext'
import { categoriasPopulares } from '../data/categorias'


// claro alterna el fondo gris/blanco.
const secciones = [
  { clave: 'destacado', titulo: 'Libros Destacados', sub: 'Echa un vistazo a lo más popular de nuestra tienda', claro: false },
  { clave: 'nuevo', titulo: 'Libros Nuevos', sub: 'Recién llegados', claro: true },
  { clave: 'oferta', titulo: 'Últimas Ofertas', sub: 'Libros con precio reducido', claro: false },
]

export default function Home() {
  const navigate = useNavigate()
  const { agregar } = useCarrito()
  const puedeComprar = usePuedeComprar()
  const { librosPorSeccion, cargando, error } = useCatalogo()

  return (
    <>
      <Banner textoBoton="Ver productos" onIrInicio={() => navigate('/productos')} />

      <EstadoCarga cargando={cargando} error={error}>
        {secciones.map(({ clave, titulo, sub, claro }) => (
          <Seccion key={clave} titulo={titulo} sub={sub} claro={claro}>
            <GrillaLibros libros={librosPorSeccion(clave)} onAgregar={puedeComprar ? agregar : undefined} />
            {clave === 'oferta' && (
              <div className="text-center mt-4">
                <Boton as={Link} to="/ofertas">Ver todas las ofertas</Boton>
              </div>
            )}
          </Seccion>
        ))}
      </EstadoCarga>

      <Seccion titulo="Categorías populares" sub="Destacadas del último tiempo" claro>
        <GrillaCategorias categorias={categoriasPopulares()} />
      </Seccion>
    </>
  )
}