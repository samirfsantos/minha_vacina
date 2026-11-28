import { criarApp } from './app'
import { env } from './env'

const app = criarApp()

try {
  // 0.0.0.0: aceita conexões da rede local (necessário para o celular com Expo Go)
  await app.listen({ port: env.API_PORT, host: '0.0.0.0' })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
