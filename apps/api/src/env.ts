import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa ter pelo menos 32 caracteres'),
})

const resultado = envSchema.safeParse(process.env)

if (!resultado.success) {
  console.error('Variáveis de ambiente inválidas:')
  console.error(z.prettifyError(resultado.error))
  process.exit(1)
}

export const env = resultado.data
