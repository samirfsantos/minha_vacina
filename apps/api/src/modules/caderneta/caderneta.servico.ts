import { eq, sql } from 'drizzle-orm'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { db } from '../../db'
import { aplicacoes, calendarios, dosesVacina, vacinas } from '../../db/schema'
import { hojeNoBrasil, type Intervalo } from '../../utils/datas'
import { buscarCriancaDoUsuario } from '../criancas/criancas.servico'
import { calcularDatasDose, calcularStatus, STATUS_DOSE } from './status'

// O PostgreSQL devolve INTERVAL como texto ('1 mon 15 days'). Em vez de interpretar
// esse texto em TypeScript, pedimos ao próprio banco os meses e os dias como números.
const mesesDe = (coluna: AnyPgColumn) =>
  sql<number | null>`(extract(year from ${coluna}) * 12 + extract(month from ${coluna}))::int`
const diasDe = (coluna: AnyPgColumn) => sql<number | null>`extract(day from ${coluna})::int`

function paraIntervalo(meses: number | null, dias: number | null): Intervalo | null {
  return meses === null || dias === null ? null : { meses, dias }
}

function obrigatorio(intervalo: Intervalo | null): Intervalo {
  if (!intervalo) throw new Error('Regra de dose sem intervalo obrigatório')
  return intervalo
}

export async function obterCaderneta(criancaId: string, usuarioId: string) {
  const crianca = await buscarCriancaDoUsuario(criancaId, usuarioId)
  const hoje = hojeNoBrasil()

  const [calendario] = await db
    .select({ versao: calendarios.versao, fonte: calendarios.fonte })
    .from(calendarios)
    .where(eq(calendarios.id, crianca.calendarioId))

  const regras = await db
    .select({
      doseVacinaId: dosesVacina.id,
      vacinaId: vacinas.id,
      vacina: vacinas.nome,
      doencasEvitadas: vacinas.doencasEvitadas,
      dose: dosesVacina.nomeDose,
      ordem: dosesVacina.ordem,
      recMeses: mesesDe(dosesVacina.idadeRecomendada),
      recDias: diasDe(dosesVacina.idadeRecomendada),
      minMeses: mesesDe(dosesVacina.idadeMinima),
      minDias: diasDe(dosesVacina.idadeMinima),
      maxMeses: mesesDe(dosesVacina.idadeMaxima),
      maxDias: diasDe(dosesVacina.idadeMaxima),
      intMeses: mesesDe(dosesVacina.intervaloMinAnterior),
      intDias: diasDe(dosesVacina.intervaloMinAnterior),
    })
    .from(dosesVacina)
    .innerJoin(vacinas, eq(vacinas.id, dosesVacina.vacinaId))
    .where(eq(dosesVacina.calendarioId, crianca.calendarioId))

  const registros = await db
    .select({
      id: aplicacoes.id,
      doseVacinaId: aplicacoes.doseVacinaId,
      dataAplicacao: aplicacoes.dataAplicacao,
      lote: aplicacoes.lote,
      fabricante: aplicacoes.fabricante,
      localAplicacao: aplicacoes.localAplicacao,
      profissional: aplicacoes.profissional,
      observacoes: aplicacoes.observacoes,
    })
    .from(aplicacoes)
    .where(eq(aplicacoes.criancaId, crianca.id))

  const aplicacaoPorDose = new Map(registros.map((r) => [r.doseVacinaId, r]))
  const dosePorVacinaEOrdem = new Map(
    regras.map((r) => [`${r.vacinaId}:${r.ordem}`, r.doseVacinaId]),
  )

  const doses = regras
    .map((r) => {
      const anterior = dosePorVacinaEOrdem.get(`${r.vacinaId}:${r.ordem - 1}`)
      const dataAplicacaoAnterior = anterior
        ? (aplicacaoPorDose.get(anterior)?.dataAplicacao ?? null)
        : null

      const datas = calcularDatasDose(
        crianca.dataNascimento,
        {
          recomendada: obrigatorio(paraIntervalo(r.recMeses, r.recDias)),
          minima: obrigatorio(paraIntervalo(r.minMeses, r.minDias)),
          maxima: paraIntervalo(r.maxMeses, r.maxDias),
          intervaloAnterior: paraIntervalo(r.intMeses, r.intDias),
        },
        dataAplicacaoAnterior,
      )

      const registro = aplicacaoPorDose.get(r.doseVacinaId)
      const aplicacao = registro
        ? {
            id: registro.id,
            dataAplicacao: registro.dataAplicacao,
            lote: registro.lote,
            fabricante: registro.fabricante,
            localAplicacao: registro.localAplicacao,
            profissional: registro.profissional,
            observacoes: registro.observacoes,
          }
        : null

      return {
        doseVacinaId: r.doseVacinaId,
        vacina: r.vacina,
        doencasEvitadas: r.doencasEvitadas,
        dose: r.dose,
        ordem: r.ordem,
        ...datas,
        status: calcularStatus(datas, hoje, aplicacao?.dataAplicacao ?? null),
        aplicacao,
      }
    })
    .sort(
      (a, b) =>
        a.dataRecomendada.localeCompare(b.dataRecomendada) || a.vacina.localeCompare(b.vacina),
    )

  const resumo = Object.fromEntries(
    STATUS_DOSE.map((status) => [status, doses.filter((d) => d.status === status).length]),
  ) as Record<(typeof STATUS_DOSE)[number], number>

  return {
    crianca: {
      id: crianca.id,
      nome: crianca.nome,
      dataNascimento: crianca.dataNascimento,
      sexo: crianca.sexo,
      idade: crianca.idade,
    },
    calendario,
    resumo,
    doses,
  }
}
