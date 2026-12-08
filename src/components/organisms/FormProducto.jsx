import { useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import Icono from '../atoms/Icono'
import CampoFormulario from '../molecules/CampoFormulario'
import {
  aCuerpoFormulario,
  erroresProductoDesdeBackend,
  FORMULARIO_PRODUCTO_VACIO,
  LIMITES,
  validarProducto,
} from '../../utils/validacionesProducto'

// Formulario compartido por "Nuevo producto" y "Editar producto".
// onGuardar(cuerpo) debe lanzar el error si el backend rechaza la petición.
export default function FormProducto({
  inicial = FORMULARIO_PRODUCTO_VACIO,
  categorias,
  onGuardar,
  onCancelar,
  textoGuardar = 'Guardar producto',
}) {
  const [valores, setValores] = useState(inicial)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo) => (e) => {
    setValores((v) => ({ ...v, [campo]: e.target.value }))
    setErrores((er) => ({ ...er, [campo]: undefined }))
    setErrorGeneral('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    const nuevos = validarProducto(valores)
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setEnviando(true)
    try {
      await onGuardar(aCuerpoFormulario(valores))
    } catch (error) {
      const resultado = erroresProductoDesdeBackend(error, 'No se pudo guardar el producto.')
      setErrores(resultado.errores)
      setErrorGeneral(resultado.errorGeneral)
      setEnviando(false)
    }
  }

  const stockCritico = valores.stockCritico !== '' && Number(valores.stock) <= Number(valores.stockCritico)

  return (
    <>
      {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

      <Form onSubmit={enviar} noValidate>
        <Row>
          <Col md={4}>
            <CampoFormulario
              id="productoCodigo"
              etiqueta="Código *"
              maxLength={LIMITES.codigoMax}
              placeholder="LIB-013"
              value={valores.codigo}
              onChange={cambiar('codigo')}
              error={errores.codigo}
            />
          </Col>
          <Col md={8}>
            <CampoFormulario
              id="productoTitulo"
              etiqueta="Nombre *"
              maxLength={LIMITES.titulo}
              value={valores.titulo}
              onChange={cambiar('titulo')}
              error={errores.titulo}
            />
          </Col>
        </Row>

        <Row>
          <Col md={6}>
            <CampoFormulario
              id="productoAutor"
              etiqueta="Autor *"
              maxLength={LIMITES.autor}
              value={valores.autor}
              onChange={cambiar('autor')}
              error={errores.autor}
            />
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3" controlId="productoCategoria">
              <Form.Label className="fw-semibold">Categoría *</Form.Label>
              <Form.Select
                value={valores.categoriaId}
                onChange={cambiar('categoriaId')}
                isInvalid={Boolean(errores.categoriaId)}
              >
                <option value="">-- Elige una categoría --</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{errores.categoriaId}</Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <CampoFormulario
          id="productoDescripcion"
          etiqueta="Descripción (opcional)"
          as="textarea"
          rows={3}
          maxLength={LIMITES.descripcion}
          value={valores.descripcion}
          onChange={cambiar('descripcion')}
          error={errores.descripcion}
        >
          <Form.Text className="text-muted">{valores.descripcion.length}/{LIMITES.descripcion}</Form.Text>
        </CampoFormulario>

        <Row>
          <Col md={4}>
            <CampoFormulario
              id="productoPrecio"
              etiqueta="Precio (CLP) *"
              type="number"
              min={0}
              step={1}
              value={valores.precio}
              onChange={cambiar('precio')}
              error={errores.precio}
            >
              <Form.Text className="text-muted">0 = producto gratuito.</Form.Text>
            </CampoFormulario>
          </Col>
          <Col md={4}>
            <CampoFormulario
              id="productoStock"
              etiqueta="Stock *"
              type="number"
              min={0}
              step={1}
              value={valores.stock}
              onChange={cambiar('stock')}
              error={errores.stock}
            />
          </Col>
          <Col md={4}>
            <CampoFormulario
              id="productoStockCritico"
              etiqueta="Stock crítico (opcional)"
              type="number"
              min={0}
              step={1}
              value={valores.stockCritico}
              onChange={cambiar('stockCritico')}
              error={errores.stockCritico}
            />
          </Col>
        </Row>

        {stockCritico && (
          <Alert variant="warning" className="py-2">
            <Icono nombre="triangle-exclamation" className="me-2" />
            Con este stock el producto quedará marcado como crítico.
          </Alert>
        )}

        <CampoFormulario
          id="productoImagen"
          etiqueta="Imagen (opcional)"
          maxLength={LIMITES.imagen}
          placeholder="https://... o /images/portada.png"
          value={valores.imagen}
          onChange={cambiar('imagen')}
          error={errores.imagen}
        />

        <div className="d-flex justify-content-end gap-2 mt-3">
          {onCancelar && (
            <Boton variant="outline-secondary" onClick={onCancelar} disabled={enviando}>
              Cancelar
            </Boton>
          )}
          <Boton type="submit" variant="primary" className="fw-bold" disabled={enviando}>
            <Icono nombre="floppy-disk" className="me-2" />
            {textoGuardar}
          </Boton>
        </div>
      </Form>
    </>
  )
}
