import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { autenticar } from '../../plugins/autenticacao'
import {
  cadastroSchema,
  loginSchema,
  respostaAuthSchema,
  usuarioPublicoSchema,
} from './auth.schemas'
import { autenticarUsuario, buscarUsuario, cadastrarUsuario } from './auth.servico'

export const authRotas: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/cadastro',
    {
      schema: {
        tags: ['Autenticação'],
        summary: 'Cria a conta de um responsável',
        body: cadastroSchema,
        response: { 201: respostaAuthSchema },
      },
    },
    async (request, reply) => {
      const usuario = await cadastrarUsuario(request.body)
      const token = await reply.jwtSign({ sub: usuario.id })
      return reply.code(201).send({ token, usuario })
    },
  )

  app.post(
    '/login',
    {
      schema: {
        tags: ['Autenticação'],
        summary: 'Autentica e devolve o token de acesso',
        body: loginSchema,
        response: { 200: respostaAuthSchema },
      },
    },
    async (request, reply) => {
      const usuario = await autenticarUsuario(request.body)
      const token = await reply.jwtSign({ sub: usuario.id })
      return { token, usuario }
    },
  )

  app.get(
    '/me',
    {
      preHandler: [autenticar],
      schema: {
        tags: ['Autenticação'],
        summary: 'Dados do usuário logado',
        security: [{ bearerAuth: [] }],
        response: { 200: usuarioPublicoSchema },
      },
    },
    async (request) => buscarUsuario(request.user.sub),
  )
}
