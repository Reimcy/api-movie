import express from 'express'
import path from 'node:path'
import { corsMiddleware } from './middlewares/cors.js'
import { readJson } from './utils.js'
import { moviesRouter } from './routes/movies.js'
// import { movies } from '../src/DataJson/movies.json'
// import {createRequire} from 'module'
// const require = createRequire(import.meta.url)
// const movies = require('../src/DataJson/movies.json') esta es la forma mas acertada de importar un archivo JSON
const app = express()

app.disable('x-powered-by') // Deshabilitar la cabecera que indica que el servidor usa express

const PORT = process.env.PORT ?? 1234

app.use(corsMiddleware) // Middleware para habilitar CORS

app.use(express.json()) // Middleware para parsear JSON

//  Middleware para cargar las peliculas desde el archivo JSON en cada solicitud
app.use(async (req, res, next) => {
  try {
    /* const dir = path.resolve('../', 'src', 'DataJson', 'movies.json')
    const data = await fs.readFile(dir, 'utf-8')
    req.movies = JSON.parse(data) */
    const movies = await readJson(path.resolve('./', 'src', 'DataJson', 'movies.json'))
    req.movies = movies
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
// Acceso a la ruta de movies
app.use('/movies', moviesRouter)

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
