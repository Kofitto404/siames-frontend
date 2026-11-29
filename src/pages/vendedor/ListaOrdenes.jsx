import { useEffect, useState } from 'react'
import { Form, InputGroup } from 'react-bootstrap'
import { boletaService } from '../../api/boletaService'
import { mensajeError } from '../../api/errores'
import Icono from '../../components/atoms/Icono'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import TablaOrdenes from '../../components/organisms/TablaOrdenes'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { aOrden, filtrarOrdenes } from '../../utils/ordenes'

export default function ListaOrdenes() {
  const [ordenes, setOrdenes] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // GET /boletas (ADMIN y VENDEDOR)
  useEffect(() => {
    let activo = true
    boletaService
      .listar()
      .then((boletas) => {
        if (activo) setOrdenes(boletas.map(aOrden).sort((a, b) => b.id - a.id))
      })
      .catch((e) => {
        if (activo) setError(mensajeError(e, 'No se pudieron cargar las órdenes.'))
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  return (
    <PlantillaPanel titulo="Órdenes de compra">
      <InputGroup className="mb-4">
        <InputGroup.Text>
          <Icono nombre="magnifying-glass" />
        </InputGroup.Text>
        <Form.Control
          placeholder="Buscar por N° de orden, cliente o correo..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </InputGroup>
      <EstadoCarga cargando={cargando} error={error}>
        <TablaOrdenes ordenes={filtrarOrdenes(ordenes, busqueda)} rutaDetalle="/panel/vendedor/ordenes" />
      </EstadoCarga>
    </PlantillaPanel>
  )
}
