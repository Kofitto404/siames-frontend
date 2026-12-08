import { normalizar } from './catalogo'

export const ORDENES = [
  { valor: 'relevancia', texto: 'Relevancia' },
  { valor: 'precio-asc', texto: 'Precio: menor a mayor' },
  { valor: 'precio-desc', texto: 'Precio: mayor a menor' },
  { valor: 'titulo', texto: 'Título (A-Z)' },
]

const coincideCategoria = (libro, categoria) =>
  // "Chilenos" no es una categoría de la BD: es una marca del libro (igual que en /categorias).
  categoria === 'chilenos' ? Boolean(libro.chileno) : libro.categoriaId === categoria

// Busca por título, autor, categoría y código. Ignora mayúsculas y tildes, y exige que
// aparezcan todas las palabras escritas ("isabel allende" no encuentra a "isabel clear").
export function filtrarLibros(libros, { texto = '', categoria = '', orden = 'relevancia' } = {}) {
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean)

  const resultado = libros.filter((libro) => {
    if (categoria && !coincideCategoria(libro, categoria)) return false
    const campos = normalizar(`${libro.titulo} ${libro.autor ?? ''} ${libro.categoria ?? ''} ${libro.codigo ?? ''}`)
    return palabras.every((palabra) => campos.includes(palabra))
  })

  switch (orden) {
    case 'precio-asc':
      return resultado.sort((a, b) => a.precio - b.precio)
    case 'precio-desc':
      return resultado.sort((a, b) => b.precio - a.precio)
    case 'titulo':
      return resultado.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'))
    default: {
      // Relevancia: primero los que tienen el texto en el título; el resto conserva el orden del catálogo.
      if (palabras.length === 0) return resultado
      const enTitulo = (l) => {
        const titulo = normalizar(l.titulo)
        return palabras.every((p) => titulo.includes(p)) ? 0 : 1
      }
      return resultado.sort((a, b) => enTitulo(a) - enTitulo(b))
    }
  }
}