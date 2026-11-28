import type { FastifyReply, FastifyRequest } from 'fastify'

// Tipagem do conteúdo do token: `sub` (subject) é o id do usuário
declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string }
    user: { sub: string }
  }
}

// Usado como preHandler nas rotas protegidas (equivale ao Depends do FastAPI)
export async function autenticar(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify()
  } catch {
    return reply.code(401).send({ mensagem: 'Não autenticado' })
  }
}
