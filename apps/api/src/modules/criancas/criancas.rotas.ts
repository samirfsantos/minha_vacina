import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { autenticar } from '../../plugins/autenticacao'
import { criancaIdParams, criancaSchema, novaCriancaSchema } from './criancas.schemas'
import { buscarCriancaDoUsuario, cadastrarCrianca, listarCriancas } from './criancas.servico'

export const criancasRotas: FastifyPluginAsyncZod = async (app) => {
  // Hook no escopo deste plugin: TODAS as rotas abaixo exigem token
  app.addHook('preHandler', autenticar)

  const docs = { tags: ['Crianças'], security: [{ bearerAuth: [] }] }

  app.post(
    '/',
    {
      schema: {
        ...docs,
        summary: 'Cadastra uma criança',
        body: novaCriancaSchema,
        response: { 201: criancaSchema },
      },
    },
    async (request, reply) => {
      const crianca = await cadastrarCrianca(request.user.sub, request.body)
      return reply.code(201).send(crianca)
    },
  )

  app.get(
    '/',
    {
      schema: {
        ...docs,
        summary: 'Lista as crianças do usuário',
        response: { 200: z.array(criancaSchema) },
      },
    },
    async (request) => listarCriancas(request.user.sub),
  )

  app.get(
    '/:id',
    {
      schema: {
        ...docs,
        summary: 'Detalha uma criança',
        params: criancaIdParams,
        response: { 200: criancaSchema },
      },
    },
    async (request) => buscarCriancaDoUsuario(request.params.id, request.user.sub),
  )
}
