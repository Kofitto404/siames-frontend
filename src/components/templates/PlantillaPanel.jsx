import { Container } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Boton from '../atoms/Boton'

export default function PlantillaPanel({
  titulo,
  children,
  acciones = null,
  volverA = '/mi-cuenta',
  textoVolver = 'Volver a mi cuenta',
}) {
  return (
    <Container className="py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h2 className="fw-bold mb-0">{titulo}</h2>
        <div className="d-flex flex-wrap gap-2">
          {acciones}
          <Boton as={Link} to={volverA} size="sm">{textoVolver}</Boton>
        </div>
      </div>
      {children}
    </Container>
  )
}