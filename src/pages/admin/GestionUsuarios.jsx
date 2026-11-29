import { useEffect, useState } from 'react'
import { Alert } from 'react-bootstrap'
import { mensajeError } from '../../api/errores'
import { usuarioService } from '../../api/usuarioService'
import EstadoCarga from '../../components/molecules/EstadoCarga'
import ModalEditarUsuario from '../../components/organisms/ModalEditarUsuario'
import TablaUsuarios from '../../components/organisms/TablaUsuarios'
import PlantillaPanel from '../../components/templates/PlantillaPanel'
import { useSesion } from '../../context/SesionContext'

export default function GestionUsuarios() {
  const { usuario: yo } = useSesion()
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [editando, setEditando] = useState(null)

  // GET /usuarios (solo ADMIN)
  useEffect(() => {
    let activo = true
    usuarioService
      .listar()
      .then((lista) => {
        if (activo) setUsuarios([...lista].sort((a, b) => a.id - b.id))
      })
      .catch((e) => {
        if (activo) setError(mensajeError(e, 'No se pudieron cargar los usuarios.'))
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  // DELETE /usuarios/{id}: el backend responde 409 si el usuario tiene boletas.
  const borrar = async (u) => {
    if (!window.confirm(`¿Estás seguro de eliminar permanentemente al usuario ${u.email}?`)) return
    setErrorAccion('')
    try {
      await usuarioService.eliminar(u.id)
      setUsuarios((prev) => prev.filter((x) => x.id !== u.id))
    } catch (e) {
      setErrorAccion(mensajeError(e, 'No se pudo eliminar el usuario.'))
    }
  }

  // PUT /usuarios/{id}: si falla, lanza el error para que lo muestre el modal.
  const guardar = async (id, cambios) => {
    const actualizado = await usuarioService.actualizar(id, cambios)
    setUsuarios((prev) => prev.map((u) => (u.id === id ? actualizado : u)))
    setEditando(null)
  }

  return (
    <PlantillaPanel titulo="Gestión de usuarios">
      {errorAccion && <Alert variant="danger">{errorAccion}</Alert>}
      <EstadoCarga cargando={cargando} error={error}>
        <TablaUsuarios
          usuarios={usuarios}
          emailActual={yo.email}
          onEditar={setEditando}
          onEliminar={borrar}
        />
      </EstadoCarga>
      {editando && (
        <ModalEditarUsuario
          key={editando.id}
          usuario={editando}
          esPropio={editando.email === yo.email}
          onGuardar={guardar}
          onCerrar={() => setEditando(null)}
        />
      )}
    </PlantillaPanel>
  )
}