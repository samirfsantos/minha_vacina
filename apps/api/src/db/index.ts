import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import { env } from '../env'
import * as schema from './schema'

// Pool: conjunto de conexões reaproveitadas entre as requisições
export const pool = new pg.Pool({ connectionString: env.DATABASE_URL })

export const db = drizzle(pool, { schema })
