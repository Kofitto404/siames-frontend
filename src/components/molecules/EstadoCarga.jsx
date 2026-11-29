import { Alert, Spinner } from 'react-bootstrap'

// Muestra un spinner mientras se piden datos a la API, el error si falló,
// y el contenido cuando ya está listo.
export default function EstadoCarga({ cargando, error, children }) {
  if (cargando) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </div>
    )
  }
  if (error) return <Alert variant="danger" className="my-4">{error}</Alert>
  return children ?? null
}