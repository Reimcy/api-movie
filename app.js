import express from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import cors from 'cors'
import { validateMovie, validateMovieUpdate } from './schemas/schemas.js'
// import { movies } from '../src/DataJson/movies.json'

const app = express()

app.disable('x-powered-by') // Deshabilitar la cabecera que indica que el servidor usa express

const PORT = process.env.PORT ?? 1234

app.use(cors(
  {
    origin: (origin, callback) => {
      const ACCEPTED_ORIGINS = ['http://localhost:5500', 'http://localhost:8080']
      if (ACCEPTED_ORIGINS.includes(origin) || !origin) {
        return callback(null, true)
      }

      return callback(new Error('Not allowed by CORS'))
    }
  }
)) // Middleware para habilitar CORS

app.use(express.json()) // Middleware para parsear JSON

//  Middleware para cargar las peliculas desde el archivo JSON en cada solicitud
app.use(async (req, res, next) => {
  try {
    const dir = path.resolve('../', 'src', 'DataJson', 'movies.json')
    const data = await fs.readFile(dir, 'utf-8')
    req.movies = JSON.parse(data)
    next()
  } catch (error) {
    next(error)
  }
})

// metodos normales: GET/HEAD/POST
// metodos complejos: PUT/PATCH/DELETE
// CORS: Cross-Origin Resource Sharing, es un mecanismo que permite controlar el acceso a recursos en un servidor desde un origen diferente al del servidor. Esto es importante para la seguridad, ya que evita que sitios maliciosos puedan acceder a recursos sensibles en tu servidor.
// CORS PRE-FLIGHT
// OPTIONS

// Origenes permitidos para CORS
// const ACCEPTED_ORIGINS = ['http://localhost:5500', 'http://localhost:8080']

// Get para la pagina principal
app.get('/', (req, res) => {
  res.status(200).send('<h1>Hola, esta es la pagina principal</h1>')
})
// Get para obtener todas las peliculas o filtrar por genero
app.get('/movies', (req, res) => {
  /* if (ACCEPTED_ORIGINS.includes(req.headers.origin)) {
    res.header('access-control-allow-origin', req.headers.origin) // Permitir solicitudes desde cualquier origen
  // Cuando la peticion es del mismo origin, no envia el header
  } */
  const { genre } = req.query
  if (genre) {
    const filteredMovies = req.movies.filter(movie => movie.genre.some(g => g.toLowerCase() === genre.toLowerCase()))
    return res.status(200).json(filteredMovies)
  }
  res.status(200).json(req.movies)
})

app.get('/movies/:id', (req, res) => {
  const { id } = req.params
  const movies = req.movies
  const movie = movies.find((movie) => movie.id === id)
  if (movie) return res.json(movie)
  res.status(404).json({ message: 'Movie not found' })
})

app.post('/movies', (req, res) => {
  const result = validateMovie(req.body)
  if (!result.success) {
    return res.status(400).json({ error: JSON.parse(result.error.message) })
  }

  const newMovie = {
    id: crypto.randomUUID(),
    ...result.data
  }

  req.movies.push(newMovie)
  res.status(201).json(newMovie)
})

app.patch('/movies/:id', (req, res) => {
  const result = validateMovieUpdate(req.body)
  if (!result.success) {
    return res.status(400).json({ error: JSON.parse(result.error.message) })
  }
  const { id } = req.params
  const movies = req.movies
  const movie = movies.find((movie) => movie.id === id)

  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' })
  }

  const updatedMovie = { ...movie, ...result.data }
  const index = movies.findIndex((movie) => movie.id === id)
  movies[index] = updatedMovie
  res.json(updatedMovie)
})

app.delete('/movies/:id', (req, res) => {
  const { id } = req.params
  const movieIndex = req.movies.findIndex((movie) => movie.id === id)
  if (movieIndex === -1) {
    return res.status(404).json({ message: 'Movie not found' })
  }
  req.movies.splice(movieIndex, 1)
  return res.json({ message: 'Movie deleted successfully' })
})

/* app.options('/movies/:id', (req, res) => {
  if (ACCEPTED_ORIGINS.includes(req.headers.origin)) {
    res.header('access-control-allow-origin', req.headers.origin)
  }
  res.header('access-control-allow-methods', 'GET, POST, PUT, PATCH, DELETE')
  res.status(200).send()
}) */

app.use((req, res) => {
  res.status(404).send('<h1>404 - No se encontro la pagina</h1>')
})

app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`)
})
