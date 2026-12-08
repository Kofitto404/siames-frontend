import { useState } from 'react'
import { Alert, Form, InputGroup } from 'react-bootstrap'
import { mensajeError } from '../../api/errores'
import Icono from '../../components/atoms/Icono'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import TablaStock from '../../components/organisms/TablaStock'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { useCatalogo } from '../../context/CatalogoContext'

export default function GestionStock() {
  const [busqueda, setBusqueda] = useState('')
  const [errorGuardar, setErrorGuardar] = useState('')
  const { libros, cargando, error, establecerStock } = useCatalogo()

  const termino = busqueda.trim().toLowerCase()
  const productos = libros
    .filter((l) => l.titulo.toLowerCase().includes(termino))
    .map((l) => ({ id: l.id, titulo: l.titulo, stock: l.stock, stockCritico: l.stockCritico }))

  // PUT /productos/{id}: el stock queda guardado en la base de datos.
  const guardar = async (id, valor) => {
    setErrorGuardar('')
    try {
      await establecerStock(id, valor)
    } catch (e) {
      setErrorGuardar(mensajeError(e, 'No se pudo guardar el stock.'))
      throw e
    }
  }

  return (
    <PlantillaPanel titulo="Gestión de stock">
      <InputGroup className="mb-4">
        <InputGroup.Text>
          <Icono nombre="magnifying-glass" />
        </InputGroup.Text>
        <Form.Control placeholder="Buscar producto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </InputGroup>
      {errorGuardar && <Alert variant="danger">{errorGuardar}</Alert>}
      <EstadoCarga cargando={cargando} error={error}>
        <TablaStock productos={productos} editable onGuardar={guardar} />
      </EstadoCarga>
    </PlantillaPanel>
  )
}