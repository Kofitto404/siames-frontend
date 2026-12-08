// Reglas de la pauta para Producto (Nuevo / Editar). El backend las repite
// con Bean Validation: aquí se validan antes de enviar y se muestran por campo.
export const LIMITES = {
  codigoMin: 3,
  codigoMax: 50,
  titulo: 100,
  autor: 100,
  descripcion: 500,
  imagen: 255,
  categoria: 100,
}

const MAX_ENTERO = 2147483647
const ENTERO = /^\d+$/
const texto = (valor) => String(valor ?? '')

export const FORMULARIO_PRODUCTO_VACIO = {
  codigo: '',
  titulo: '',
  autor: '',
  descripcion: '',
  precio: '',
  stock: '',
  stockCritico: '',
  categoriaId: '',
  imagen: '',
}

// Valida un campo numérico entero >= 0. Devuelve el mensaje o undefined.
function validarEntero(valor, nombre, { obligatorio }) {
  const v = texto(valor).trim()
  if (v === '') return obligatorio ? `${nombre} es obligatorio.` : undefined
  if (!ENTERO.test(v)) return `${nombre} debe ser un número entero igual o mayor a 0.`
  if (Number(v) > MAX_ENTERO) return `${nombre} es demasiado grande.`
  return undefined
}

export function validarProducto(v) {
  const errores = {}

  const codigo = texto(v.codigo).trim()
  if (!codigo) errores.codigo = 'El código es obligatorio.'
  else if (codigo.length < LIMITES.codigoMin) errores.codigo = `El código debe tener al menos ${LIMITES.codigoMin} caracteres.`
  else if (codigo.length > LIMITES.codigoMax) errores.codigo = `El código no puede superar los ${LIMITES.codigoMax} caracteres.`

  const titulo = texto(v.titulo).trim()
  if (!titulo) errores.titulo = 'El nombre es obligatorio.'
  else if (titulo.length > LIMITES.titulo) errores.titulo = `El nombre no puede superar los ${LIMITES.titulo} caracteres.`

  const autor = texto(v.autor).trim()
  if (!autor) errores.autor = 'El autor es obligatorio.'
  else if (autor.length > LIMITES.autor) errores.autor = `El autor no puede superar los ${LIMITES.autor} caracteres.`

  if (texto(v.descripcion).trim().length > LIMITES.descripcion) {
    errores.descripcion = `La descripción no puede superar los ${LIMITES.descripcion} caracteres.`
  }

  const precio = validarEntero(v.precio, 'El precio', { obligatorio: true })
  if (precio) errores.precio = precio
  const stock = validarEntero(v.stock, 'El stock', { obligatorio: true })
  if (stock) errores.stock = stock
  const critico = validarEntero(v.stockCritico, 'El stock crítico', { obligatorio: false })
  if (critico) errores.stockCritico = critico

  if (!texto(v.categoriaId)) errores.categoriaId = 'Selecciona una categoría.'

  if (texto(v.imagen).trim().length > LIMITES.imagen) {
    errores.imagen = `La ruta de la imagen no puede superar los ${LIMITES.imagen} caracteres.`
  }

  return errores
}

export function validarCategoria(nombre) {
  const n = texto(nombre).trim()
  if (!n) return 'El nombre de la categoría es obligatorio.'
  if (n.length > LIMITES.categoria) return `El nombre no puede superar los ${LIMITES.categoria} caracteres.`
  return ''
}

// Valores del formulario -> cuerpo de POST/PUT /productos.
export const aCuerpoFormulario = (v) => ({
  codigo: texto(v.codigo).trim().toUpperCase(),
  titulo: texto(v.titulo).trim(),
  autor: texto(v.autor).trim(),
  descripcion: texto(v.descripcion).trim() || null,
  precio: Number(v.precio),
  stock: Number(v.stock),
  stockCritico: texto(v.stockCritico).trim() === '' ? null : Number(v.stockCritico),
  imagen: texto(v.imagen).trim() || null,
  categoria: { id: Number(v.categoriaId) },
})

// Producto de la API -> valores (texto) del formulario.
export const aValoresFormulario = (p) => ({
  codigo: p.codigo ?? '',
  titulo: p.titulo ?? '',
  autor: p.autor ?? '',
  descripcion: p.descripcion ?? '',
  precio: p.precio ?? '',
  stock: p.stock ?? '',
  stockCritico: p.stockCritico ?? '',
  categoriaId: p.categoria?.id ? String(p.categoria.id) : '',
  imagen: p.imagen ?? '',
})

const CAMPO_BACKEND = { categoria: 'categoriaId' }

// Error de axios -> { errores por campo, errorGeneral }.
export function erroresProductoDesdeBackend(error, mensajePorDefecto) {
  const status = error.response?.status
  const data = error.response?.data

  if (status === 400 && data?.errors) {
    const errores = {}
    Object.entries(data.errors).forEach(([campo, mensaje]) => {
      errores[CAMPO_BACKEND[campo] ?? campo] = mensaje
    })
    return { errores, errorGeneral: '' }
  }
  if (status === 409 && typeof data?.message === 'string') {
    return { errores: { codigo: data.message }, errorGeneral: '' }
  }
  if (!error.response) return { errores: {}, errorGeneral: 'No se pudo conectar con el servidor.' }
  if (status === 403) return { errores: {}, errorGeneral: 'No tienes permisos para realizar esta acción.' }
  const mensaje = typeof data?.message === 'string' && data.message.trim() ? data.message : mensajePorDefecto
  return { errores: {}, errorGeneral: mensaje }
}
