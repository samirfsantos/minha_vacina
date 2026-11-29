import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { autenticar } from '../../plugins/autenticacao'
import { criancaIdParams } from '../criancas/criancas.schemas'
import { cadernetaSchema } from './caderneta.schemas'
import { obterCaderneta } from './caderneta.servico'

export const cadernetaRotas: FastifyPluginAsyncZod = async (app) => {
  app.addHook('preHandler', autenticar)

  app.get(
    '/:id/caderneta',
    {
      schema: {
        tags: ['Caderneta'],
        summary: 'Caderneta da criança: doses, datas e status calculado',
        security: [{ bearerAuth: [] }],
        params: criancaIdParams,
        response: { 200: cadernetaSchema },
      },
    },
    async (request) => obterCaderneta(request.params.id, request.user.sub),
  )
}
