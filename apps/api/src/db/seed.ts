import { eq, inArray } from 'drizzle-orm'
import { db, pool } from './index'
import { calendarios, dosesVacina, vacinas } from './schema'

// ATENÇÃO: versão SIMPLIFICADA do calendário infantil, para fins acadêmicos (MVP).
// Antes de qualquer uso real, conferir com o Calendário Nacional de Vacinação vigente.
const VERSAO = '2026.1-mvp' // máx. 20 caracteres (varchar(20))
const FONTE =
  'Calendário Nacional de Vacinação da Criança (Ministério da Saúde) — versão simplificada ' +
  'para o MVP acadêmico. Conferir com o calendário oficial vigente (gov.br/saude).'

type Dose = {
  ordem: number
  nome: string
  recomendada: string // idade recomendada (intervalo PostgreSQL, ex.: '2 months')
  minima?: string // idade mínima; se omitida, igual à recomendada
  maxima?: string // idade máxima; se omitida, sem limite
  intervaloAnterior?: string // intervalo mínimo desde a dose anterior
}

type Vacina = { nome: string; doencas: string; doses: Dose[] }

const calendario: Vacina[] = [
  {
    nome: 'BCG',
    doencas: 'Formas graves de tuberculose',
    doses: [
      { ordem: 1, nome: 'Dose única', recomendada: '0 days', maxima: '4 years 11 months 29 days' },
    ],
  },
  {
    nome: 'Hepatite B',
    doencas: 'Hepatite B',
    doses: [{ ordem: 1, nome: 'Dose ao nascer', recomendada: '0 days', maxima: '30 days' }],
  },
  {
    nome: 'Pentavalente',
    doencas: 'Difteria, tétano, coqueluche, Haemophilus influenzae b e hepatite B',
    doses: [
      {
        ordem: 1,
        nome: '1ª dose',
        recomendada: '2 months',
        minima: '42 days',
        maxima: '6 years 11 months 29 days',
      },
      {
        ordem: 2,
        nome: '2ª dose',
        recomendada: '4 months',
        minima: '72 days',
        maxima: '6 years 11 months 29 days',
        intervaloAnterior: '30 days',
      },
      {
        ordem: 3,
        nome: '3ª dose',
        recomendada: '6 months',
        minima: '102 days',
        maxima: '6 years 11 months 29 days',
        intervaloAnterior: '30 days',
      },
    ],
  },
  {
    nome: 'Poliomielite inativada (VIP)',
    doencas: 'Poliomielite',
    doses: [
      { ordem: 1, nome: '1ª dose', recomendada: '2 months', minima: '42 days' },
      {
        ordem: 2,
        nome: '2ª dose',
        recomendada: '4 months',
        minima: '72 days',
        intervaloAnterior: '30 days',
      },
      {
        ordem: 3,
        nome: '3ª dose',
        recomendada: '6 months',
        minima: '102 days',
        intervaloAnterior: '30 days',
      },
      { ordem: 4, nome: 'Reforço', recomendada: '15 months', minima: '12 months' },
    ],
  },
  {
    nome: 'Pneumocócica 10-valente',
    doencas: 'Pneumonia, meningite e otite causadas por pneumococo',
    doses: [
      { ordem: 1, nome: '1ª dose', recomendada: '2 months', minima: '42 days' },
      {
        ordem: 2,
        nome: '2ª dose',
        recomendada: '4 months',
        minima: '72 days',
        intervaloAnterior: '30 days',
      },
      { ordem: 3, nome: 'Reforço', recomendada: '12 months' },
    ],
  },
  {
    nome: 'Rotavírus humano',
    doencas: 'Diarreia por rotavírus',
    doses: [
      {
        ordem: 1,
        nome: '1ª dose',
        recomendada: '2 months',
        minima: '1 month 15 days',
        maxima: '3 months 15 days',
      },
      {
        ordem: 2,
        nome: '2ª dose',
        recomendada: '4 months',
        minima: '3 months 15 days',
        maxima: '7 months 29 days',
        intervaloAnterior: '30 days',
      },
    ],
  },
  {
    nome: 'Meningocócica C',
    doencas: 'Doença meningocócica do sorogrupo C',
    doses: [
      { ordem: 1, nome: '1ª dose', recomendada: '3 months' },
      { ordem: 2, nome: '2ª dose', recomendada: '5 months', intervaloAnterior: '30 days' },
      { ordem: 3, nome: 'Reforço', recomendada: '12 months' },
    ],
  },
  {
    nome: 'Febre amarela',
    doencas: 'Febre amarela',
    doses: [
      { ordem: 1, nome: 'Dose', recomendada: '9 months' },
      { ordem: 2, nome: 'Reforço', recomendada: '4 years' },
    ],
  },
  {
    nome: 'Tríplice viral',
    doencas: 'Sarampo, caxumba e rubéola',
    doses: [{ ordem: 1, nome: '1ª dose', recomendada: '12 months' }],
  },
  {
    nome: 'Tetra viral',
    doencas: 'Sarampo, caxumba, rubéola e varicela',
    doses: [{ ordem: 1, nome: 'Dose', recomendada: '15 months' }],
  },
  {
    nome: 'Hepatite A',
    doencas: 'Hepatite A',
    doses: [{ ordem: 1, nome: 'Dose', recomendada: '15 months' }],
  },
  {
    nome: 'DTP',
    doencas: 'Difteria, tétano e coqueluche',
    doses: [
      { ordem: 1, nome: '1º reforço', recomendada: '15 months' },
      { ordem: 2, nome: '2º reforço', recomendada: '4 years' },
    ],
  },
  {
    nome: 'Varicela',
    doencas: 'Varicela (catapora)',
    doses: [{ ordem: 1, nome: 'Dose', recomendada: '4 years' }],
  },
]

async function main() {
  const existente = await db
    .select({ id: calendarios.id })
    .from(calendarios)
    .where(eq(calendarios.versao, VERSAO))

  if (existente.length > 0) {
    console.log(`Calendário ${VERSAO} já carregado. Nada a fazer.`)
    return
  }

  // Transação: ou tudo é gravado, ou nada é (evita um calendário pela metade)
  await db.transaction(async (tx) => {
    const [cal] = await tx
      .insert(calendarios)
      .values({ versao: VERSAO, vigenteDesde: '2026-01-01', fonte: FONTE, ativo: true })
      .returning({ id: calendarios.id })

    await tx
      .insert(vacinas)
      .values(calendario.map((v) => ({ nome: v.nome, doencasEvitadas: v.doencas })))
      .onConflictDoNothing()

    const linhas = await tx
      .select({ id: vacinas.id, nome: vacinas.nome })
      .from(vacinas)
      .where(
        inArray(
          vacinas.nome,
          calendario.map((v) => v.nome),
        ),
      )
    const idPorNome = new Map(linhas.map((l) => [l.nome, l.id]))

    const doses = calendario.flatMap((v) => {
      const vacinaId = idPorNome.get(v.nome)
      if (!vacinaId) throw new Error(`Vacina não encontrada: ${v.nome}`)
      return v.doses.map((d) => ({
        calendarioId: cal.id,
        vacinaId,
        ordem: d.ordem,
        nomeDose: d.nome,
        idadeRecomendada: d.recomendada,
        idadeMinima: d.minima ?? d.recomendada,
        idadeMaxima: d.maxima,
        intervaloMinAnterior: d.intervaloAnterior,
      }))
    })

    await tx.insert(dosesVacina).values(doses)
    console.log(`Calendário ${VERSAO}: ${calendario.length} vacinas e ${doses.length} doses.`)
  })
}

try {
  await main()
} finally {
  await pool.end()
}
