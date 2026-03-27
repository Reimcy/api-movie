import { Router } from 'express'
import { validateMovie, validateMovieUpdate } from '../schemas/schemas.js'
import crypto from 'node:crypto'
export const moviesRouter = Router()

moviesRouter.get('/', (req, res) => {
  const { genre } = req.query
  if (genre) {
    const filteredMovies = req.movies.filter(movie => movie.genre.some(g => g.toLowerCase() === genre.toLowerCase()))
    return res.status(200).json(filteredMovies)
  }
  res.status(200).json(req.movies)
})

moviesRouter.get('/:id', (req, res) => {
  const { id } = req.params
  const movies = req.movies
  const movie = movies.find((movie) => movie.id === id)
  if (movie) return res.json(movie)
  res.status(404).json({ message: 'Movie not found' })
})

moviesRouter.post('/', (req, res) => {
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

moviesRouter.patch('/:id', (req, res) => {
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

moviesRouter.delete('/:id', (req, res) => {
  const { id } = req.params
  const movieIndex = req.movies.findIndex((movie) => movie.id === id)
  if (movieIndex === -1) {
    return res.status(404).json({ message: 'Movie not found' })
  }
  req.movies.splice(movieIndex, 1)
  return res.json({ message: 'Movie deleted successfully' })
})
