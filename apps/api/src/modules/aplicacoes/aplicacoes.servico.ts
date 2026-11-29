import { and, eq } from 'drizzle-orm'
import { db } from '../../db'
import { aplicacoes, dosesVacina } from '../../db/schema'
import { ErroDeNegocio } from '../../erros'
import { buscarCriancaDoUsuario } from '../criancas/criancas.servico'
import type { NovaAplicacaoInput } from './aplicacoes.schemas'

export async function registrarAplicacao(
  criancaId: string,
  usuarioId: string,
  dados: NovaAplicacaoInput,
) {
  const crianca = await buscarCriancaDoUsuario(criancaId, usuarioId)

  if (crianca.papel === 'LEITOR') {
    throw new ErroDeNegocio(403, 'Seu acesso a esta criança é somente leitura')
  }
  if (dados.dataAplicacao < crianca.dataNascimento) {
    throw new ErroDeNegocio(422, 'A data de aplicação é anterior ao nascimento')
  }

  // A dose precisa pertencer ao calendário da criança
  const [dose] = await db
    .select({ id: dosesVacina.id })
    .from(dosesVacina)
    .where(
      and(
        eq(dosesVacina.id, dados.doseVacinaId),
        eq(dosesVacina.calendarioId, crianca.calendarioId),
      ),
    )
  if (!dose) {
    throw new ErroDeNegocio(422, 'Dose não pertence ao calendário da criança')
  }

  // Dose repetida para a mesma criança: o UNIQUE do banco recusa (23505)
  // e o tratamento central de erros responde 409
  const [aplicacao] = await db
    .insert(aplicacoes)
    .values({ ...dados, criancaId: crianca.id, criadoPor: usuarioId })
    .returning({ id: aplicacoes.id })

  return aplicacao
}
