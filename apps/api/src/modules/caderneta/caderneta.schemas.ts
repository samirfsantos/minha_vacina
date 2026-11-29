import { z } from 'zod'
import { criancaSchema } from '../criancas/criancas.schemas'
import { STATUS_DOSE } from './status'

const aplicacaoSchema = z.object({
  id: z.uuid(),
  dataAplicacao: z.string(),
  lote: z.string().nullable(),
  fabricante: z.string().nullable(),
  localAplicacao: z.string().nullable(),
  profissional: z.string().nullable(),
  observacoes: z.string().nullable(),
})

const doseCadernetaSchema = z.object({
  doseVacinaId: z.uuid(),
  vacina: z.string(),
  doencasEvitadas: z.string().nullable(),
  dose: z.string(),
  ordem: z.number(),
  dataMinima: z.string(),
  dataRecomendada: z.string(),
  dataMaxima: z.string().nullable(),
  status: z.enum(STATUS_DOSE),
  aplicacao: aplicacaoSchema.nullable(),
})

export const cadernetaSchema = z.object({
  crianca: criancaSchema,
  calendario: z.object({ versao: z.string(), fonte: z.string() }),
  resumo: z.record(z.enum(STATUS_DOSE), z.number()),
  doses: z.array(doseCadernetaSchema),
})
