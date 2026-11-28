import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'

// Erro de regra de negócio: a mensagem é segura para mostrar ao usuário
export class ErroDeNegocio extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message)
  }
}

// Mensagens amigáveis para violações de UNIQUE conhecidas (código 23505)
const mensagensDeDuplicidade: Record<string, string> = {
  usuarios_email_unique: 'E-mail já cadastrado',
  aplicacoes_crianca_dose_uk: 'Esta dose já foi registrada para a criança',
}

type ErroPg = { code: string; constraint?: string }

// O Drizzle embrulha o erro do PostgreSQL no campo `cause`
function extrairErroPostgres(erro: unknown): ErroPg | undefined {
  const causa = (erro as { cause?: unknown })?.cause ?? erro
  if (typeof causa === 'object' && causa !== null && 'code' in causa) {
    const code = (causa as { code: unknown }).code
    if (typeof code === 'string' && /^[0-9A-Z]{5}$/.test(code)) return causa as ErroPg
  }
  return undefined
}

export function tratarErro(erro: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  if (erro instanceof ErroDeNegocio) {
    return reply.code(erro.statusCode).send({ mensagem: erro.message })
  }

  // Dados de entrada fora do schema Zod da rota
  if (erro.validation) {
    return reply.code(400).send({ mensagem: 'Dados inválidos', detalhes: erro.message })
  }

  const pg = extrairErroPostgres(erro)
  if (pg?.code === '23505') {
    const mensagem =
      (pg.constraint && mensagensDeDuplicidade[pg.constraint]) ?? 'Registro duplicado'
    return reply.code(409).send({ mensagem })
  }
  if (pg?.code === '23503') {
    return reply.code(409).send({ mensagem: 'Registro relacionado inexistente ou em uso' })
  }

  // Qualquer outro erro: registra o detalhe no log e NÃO o expõe ao cliente
  request.log.error(erro)
  return reply.code(500).send({ mensagem: 'Erro interno' })
}
