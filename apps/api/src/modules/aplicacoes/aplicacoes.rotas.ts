import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { autenticar } from '../../plugins/autenticacao'
import { criancaIdParams } from '../criancas/criancas.schemas'
import { novaAplicacaoSchema } from './aplicacoes.schemas'
import { registrarAplicacao } from './aplicacoes.servico'

export const aplicacoesRotas: FastifyPluginAsyncZod = async (app) => {
  app.addHook('preHandler', autenticar)

  app.post(
    '/:id/aplicacoes',
    {
      schema: {
        tags: ['Caderneta'],
        summary: 'Registra a aplicação de uma dose',
        security: [{ bearerAuth: [] }],
        params: criancaIdParams,
        body: novaAplicacaoSchema,
        response: { 201: z.object({ id: z.uuid() }) },
      },
    },
    async (request, reply) => {
      const aplicacao = await registrarAplicacao(request.params.id, request.user.sub, request.body)
      return reply.code(201).send(aplicacao)
    },
  )
}
