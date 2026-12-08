import { useCallback } from 'react'
import { Card } from 'react-bootstrap'
import { useNavigate, useParams } from 'react-router-dom'
import { categoriaService } from '../../api/categoriaService'
import { productoService } from '../../api/productoService'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import FormProducto from '../../components/organisms/FormProducto'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { useCatalogo } from '../../context/CatalogoContext'
import useCarga from '../../hooks/useCarga'
import { aValoresFormulario } from '../../utils/validacionesProducto'

const RUTA_LISTA = '/panel/admin/productos'
const MENSAJE_CARGA = 'No se pudo cargar el formulario.'

// Misma pantalla para "Nuevo producto" (sin :id) y "Editar producto" (con :id).
export default function PaginaProducto() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { recargar: recargarCatalogo } = useCatalogo()
  const editando = Boolean(id)

  // GET /categorias (+ GET /productos/{id} al editar)
  const cargar = useCallback(async () => {
    const [categorias, producto] = await Promise.all([
      categoriaService.listar(),
      editando ? productoService.obtener(id) : Promise.resolve(null),
    ])
    return { categorias, producto }
  }, [id, editando])
  const { datos, cargando, error } = useCarga(cargar, MENSAJE_CARGA)

  // POST /productos o PUT /productos/{id} (solo ADMIN). Si falla, el error
  // llega al formulario, que lo muestra junto al campo correspondiente.
  const guardar = async (cuerpo) => {
    const guardado = editando
      ? await productoService.actualizar(id, cuerpo)
      : await productoService.crear(cuerpo)
    recargarCatalogo()
    navigate(RUTA_LISTA, {
      state: { mensaje: `Producto "${guardado.titulo}" ${editando ? 'actualizado' : 'creado'} correctamente.` },
    })
  }

  return (
    <PlantillaPanel
      titulo={editando ? 'Editar producto' : 'Nuevo producto'}
      volverA={RUTA_LISTA}
      textoVolver="Volver a productos"
    >
      <EstadoCarga cargando={cargando} error={error}>
        {datos && (
          <Card className="shadow-sm border-0 mx-auto" style={{ maxWidth: 760 }}>
            <Card.Header className="bg-light fw-semibold">
              {editando ? `Producto #${id}` : 'Datos del producto'}
            </Card.Header>
            <Card.Body className="p-4">
              <FormProducto
                inicial={datos.producto ? aValoresFormulario(datos.producto) : undefined}
                categorias={datos.categorias}
                onGuardar={guardar}
                onCancelar={() => navigate(RUTA_LISTA)}
                textoGuardar={editando ? 'Guardar cambios' : 'Crear producto'}
              />
            </Card.Body>
          </Card>
        )}
      </EstadoCarga>
    </PlantillaPanel>
  )
}
