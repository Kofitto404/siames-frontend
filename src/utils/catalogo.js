import { libros as presentacion } from '../data/libros'

// La API entrega codigo, titulo, autor, descripcion, precio, stock, stockCritico,
// imagen y categoria. La portada, la sección del home (destacado / nuevo / oferta)
// y la marca "chileno" son solo de presentación y viven en data/libros.js; se unen
// al producto por título.
const IMAGEN_POR_DEFECTO = '/icon-no-bg.png'

export const normalizar = (texto = '') =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

// "Juegos de Mesa" -> "juegos-de-mesa" (coincide con los ids de data/categorias.js)
export const slugCategoria = (nombre = '') => normalizar(nombre).replace(/\s+/g, '-')

const presentacionPorTitulo = new Map(presentacion.map((p) => [normalizar(p.titulo), p]))

// Producto de la API -> objeto "libro" que usan las tarjetas, el carrito y el detalle.
export function aLibro(producto) {
  const extra = presentacionPorTitulo.get(normalizar(producto.titulo)) ?? {}
  const nombreCategoria = producto.categoria?.nombre ?? ''
  // El precio "antes" solo se muestra si sigue siendo mayor al precio actual de la BD.
  const hayOferta = extra.precioAntes > producto.precio

  return {
    id: producto.id,
    codigo: producto.codigo,
    titulo: producto.titulo,
    autor: producto.autor,
    descripcion: producto.descripcion ?? null,
    precio: producto.precio,
    stock: producto.stock,
    stockCritico: producto.stockCritico ?? null,
    categoria: nombreCategoria,
    categoriaId: slugCategoria(nombreCategoria),
    categoriaApiId: producto.categoria?.id,
    tipo: extra.tipo ?? 'libro',
    seccion: extra.seccion ?? null,
    chileno: extra.chileno ?? false,
    img: extra.img ?? producto.imagen ?? IMAGEN_POR_DEFECTO,
    precioAntes: hayOferta ? extra.precioAntes : undefined,
    descuento: hayOferta ? extra.descuento : undefined,
  }
}

// Cuerpo que espera PUT /productos/{id}: incluye todos los campos para que el
// backend no pierda datos (codigo es obligatorio).
export const aCuerpoProducto = (producto, cambios = {}) => ({
  codigo: producto.codigo,
  titulo: producto.titulo,
  autor: producto.autor,
  descripcion: producto.descripcion ?? null,
  precio: producto.precio,
  stock: producto.stock,
  stockCritico: producto.stockCritico ?? null,
  imagen: producto.imagen ?? null,
  categoria: { id: producto.categoria.id },
  ...cambios,
})

// Una oferta es un libro marcado en la sección "oferta" o con un precio anterior mayor al actual.
export const esOferta = (libro) => libro.seccion === 'oferta' || Boolean(libro.precioAntes)