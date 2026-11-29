import { and, asc, eq } from 'drizzle-orm'
import { db } from '../../db'
import { calendarios, criancas, responsaveisCrianca } from '../../db/schema'
import { ErroDeNegocio } from '../../erros'
import { calcularIdade, hojeNoBrasil } from '../../utils/datas'
import type { NovaCriancaInput } from './criancas.schemas'

const colunasCrianca = {
  id: criancas.id,
  nome: criancas.nome,
  dataNascimento: criancas.dataNascimento,
  sexo: criancas.sexo,
  calendarioId: criancas.calendarioId,
  papel: responsaveisCrianca.papel,
}

function comIdade<T extends { dataNascimento: string }>(crianca: T) {
  return { ...crianca, idade: calcularIdade(crianca.dataNascimento, hojeNoBrasil()) }
}

export async function cadastrarCrianca(usuarioId: string, dados: NovaCriancaInput) {
  const [calendario] = await db
    .select({ id: calendarios.id })
    .from(calendarios)
    .where(eq(calendarios.ativo, true))
  if (!calendario) {
    throw new ErroDeNegocio(503, 'Calendário vacinal não carregado (rode pnpm db:seed)')
  }

  // Criança e vínculo de PROPRIETÁRIO gravados juntos
  const crianca = await db.transaction(async (tx) => {
    const [nova] = await tx
      .insert(criancas)
      .values({ ...dados, calendarioId: calendario.id })
      .returning({
        id: criancas.id,
        nome: criancas.nome,
        dataNascimento: criancas.dataNascimento,
        sexo: criancas.sexo,
      })
    await tx
      .insert(responsaveisCrianca)
      .values({ criancaId: nova.id, usuarioId, papel: 'PROPRIETARIO' })
    return nova
  })

  return comIdade(crianca)
}

export async function listarCriancas(usuarioId: string) {
  const linhas = await db
    .select(colunasCrianca)
    .from(criancas)
    .innerJoin(responsaveisCrianca, eq(responsaveisCrianca.criancaId, criancas.id))
    .where(eq(responsaveisCrianca.usuarioId, usuarioId))
    .orderBy(asc(criancas.nome))
  return linhas.map(comIdade)
}

// Só encontra a criança se o usuário tiver vínculo com ela.
// Sem vínculo, responde 404 (e não 403) para não revelar que a criança existe.
export async function buscarCriancaDoUsuario(criancaId: string, usuarioId: string) {
  const [linha] = await db
    .select(colunasCrianca)
    .from(criancas)
    .innerJoin(
      responsaveisCrianca,
      and(
        eq(responsaveisCrianca.criancaId, criancas.id),
        eq(responsaveisCrianca.usuarioId, usuarioId),
      ),
    )
    .where(eq(criancas.id, criancaId))

  if (!linha) throw new ErroDeNegocio(404, 'Criança não encontrada')
  return comIdade(linha)
}
