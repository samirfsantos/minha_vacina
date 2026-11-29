import fastifyJwt from '@fastify/jwt'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import Fastify from 'fastify'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { env } from './env'
import { tratarErro } from './erros'
import { aplicacoesRotas } from './modules/aplicacoes/aplicacoes.rotas'
import { authRotas } from './modules/auth/auth.rotas'
import { cadernetaRotas } from './modules/caderneta/caderneta.rotas'
import { criancasRotas } from './modules/criancas/criancas.rotas'

export function criarApp() {
  const app = Fastify({ logger: true }).withTypeProvider<ZodTypeProvider>()

  // Os schemas Zod das rotas validam a entrada e a saída (RNF05.1)
  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  // MVP: token de acesso válido por 7 dias (refresh token fica como trabalho futuro)
  app.register(fastifyJwt, { secret: env.JWT_SECRET, sign: { expiresIn: '7d' } })

  app.setErrorHandler(tratarErro)

  // Documentação interativa (Swagger), gerada a partir dos schemas Zod das rotas.
  // Precisa ser registrada ANTES das rotas para enxergá-las.
  app.register(fastifySwagger, {
    openapi: {
      info: { title: 'MINHA VACINA — API', version: '0.1.0' },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
    transform: jsonSchemaTransform,
  })
  app.register(fastifySwaggerUi, { routePrefix: '/docs' })

  app.get('/health', async () => ({ status: 'ok' }))

  app.register(authRotas, { prefix: '/auth' })
  app.register(criancasRotas, { prefix: '/criancas' })
  app.register(cadernetaRotas, { prefix: '/criancas' })
  app.register(aplicacoesRotas, { prefix: '/criancas' })

  return app
}
