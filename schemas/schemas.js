import z, { number } from 'zod'

const movieSchema = z.object({
  title: z.string({
    invalid_type_error: 'Title must be a string',
    required_error: 'Title is required'
  }),
  year: z.number().int().min(1900).max(2024),
  director: z.string(),
  duration: z.number().int().positive(),
  rate: z.number().min(0).max(10).default(5.5),
  poster: z.string().url({
    message: 'Poster must be a valid URL'
  }),
  genre: z.array(z.enum(['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance'])).nonempty({
    message: 'At least one genre is required'
  })
})

export function validateMovie (input) {
  return movieSchema.safeParse(input)
}

export function validateMovieUpdate (input) {
  return movieSchema.partial().omit({ rate: true }).extend({ rate: z.number().min(0).max(10).optional() }).safeParse(input)
}
