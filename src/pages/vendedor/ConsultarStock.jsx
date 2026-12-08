import { useState } from 'react'
import { Form, InputGroup } from 'react-bootstrap'
import Icono from '../../components/atoms/Icono'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import TablaStock from '../../components/organisms/TablaStock'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { useCatalogo } from '../../context/CatalogoContext'

export default function ConsultarStock() {
  const [busqueda, setBusqueda] = useState('')
  const { libros, cargando, error } = useCatalogo()

  const termino = busqueda.trim().toLowerCase()
  const productos = libros
    .filter((l) => l.titulo.toLowerCase().includes(termino))
    .map((l) => ({ id: l.id, titulo: l.titulo, stock: l.stock, stockCritico: l.stockCritico }))

  return (
    <PlantillaPanel titulo="Consultar stock">
      <InputGroup className="mb-4">
        <InputGroup.Text>
          <Icono nombre="magnifying-glass" />
        </InputGroup.Text>
        <Form.Control placeholder="Buscar producto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </InputGroup>
      <EstadoCarga cargando={cargando} error={error}>
        <TablaStock productos={productos} />
      </EstadoCarga>
    </PlantillaPanel>
  )
}