import { describe, expect, it } from 'vitest'
import { filtrarLibros } from '../utils/busqueda'

const libro = (id, titulo, autor, categoria, categoriaId, precio, extra = {}) => ({
  id,
  titulo,
  autor,
  categoria,
  categoriaId,
  precio,
  ...extra,
})

const catalogo = [
  libro(1, 'El Principito', 'Antoine de Saint-Exupéry', 'Infantiles', 'infantiles', 12000),
  libro(2, 'La Casa de los Espíritus', 'Isabel Allende', 'Novela', 'novela', 18000, { chileno: true }),
  libro(3, 'Hábitos Atómicos', 'James Clear', 'Autoayuda', 'autoayuda', 22000),
  libro(4, 'Fundamentos de Programación', 'Luis Joyanes', 'Académico', 'academico', 35000),
]

const ids = (lista) => lista.map((l) => l.id)

describe('filtrarLibros: texto', () => {
  it('sin texto devuelve todo el catálogo', () => {
    expect(ids(filtrarLibros(catalogo))).toEqual([1, 2, 3, 4])
  })

  it('ignora mayúsculas y tildes', () => {
    expect(ids(filtrarLibros(catalogo, { texto: 'HABITOS atomicos' }))).toEqual([3])
    expect(ids(filtrarLibros(catalogo, { texto: 'espíritus' }))).toEqual([2])
  })

  it('busca también por autor y por categoría', () => {
    expect(ids(filtrarLibros(catalogo, { texto: 'allende' }))).toEqual([2])
    expect(ids(filtrarLibros(catalogo, { texto: 'autoayuda' }))).toEqual([3])
  })

  it('exige que aparezcan todas las palabras escritas', () => {
    expect(ids(filtrarLibros(catalogo, { texto: 'isabel allende' }))).toEqual([2])
    expect(filtrarLibros(catalogo, { texto: 'casa clear' })).toEqual([])
  })

  it('devuelve una lista vacía si nada coincide', () => {
    expect(filtrarLibros(catalogo, { texto: 'zzz' })).toEqual([])
  })
})

describe('filtrarLibros: categoría', () => {
  it('filtra por la categoría elegida', () => {
    expect(ids(filtrarLibros(catalogo, { categoria: 'autoayuda' }))).toEqual([3])
  })

  it('"chilenos" usa la marca del libro y no una categoría de la BD', () => {
    expect(ids(filtrarLibros(catalogo, { categoria: 'chilenos' }))).toEqual([2])
  })

  it('combina texto y categoría', () => {
    expect(ids(filtrarLibros(catalogo, { texto: 'casa', categoria: 'novela' }))).toEqual([2])
    expect(filtrarLibros(catalogo, { texto: 'casa', categoria: 'autoayuda' })).toEqual([])
  })
})

describe('filtrarLibros: orden', () => {
  it('ordena por precio de menor a mayor y de mayor a menor', () => {
    expect(ids(filtrarLibros(catalogo, { orden: 'precio-asc' }))).toEqual([1, 2, 3, 4])
    expect(ids(filtrarLibros(catalogo, { orden: 'precio-desc' }))).toEqual([4, 3, 2, 1])
  })

  it('ordena por título de la A a la Z', () => {
    expect(ids(filtrarLibros(catalogo, { orden: 'titulo' }))).toEqual([1, 4, 3, 2])
  })

  it('en relevancia pone primero a los que tienen el texto en el título', () => {
    const lista = [
      libro(1, 'Cocina chilena', 'Ana Pérez', 'Gastronomía', 'gastronomia', 9000),
      libro(2, 'Ana y la luna', 'Pedro Soto', 'Infantiles', 'infantiles', 7000),
    ]
    expect(ids(filtrarLibros(lista, { texto: 'ana' }))).toEqual([2, 1])
  })

  it('no modifica la lista original', () => {
    const copia = [...catalogo]
    filtrarLibros(catalogo, { orden: 'precio-desc' })
    expect(catalogo).toEqual(copia)
  })
})