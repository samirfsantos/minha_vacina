import { z } from 'zod'
import { hojeNoBrasil } from '../../utils/datas'

export const criancaIdParams = z.object({ id: z.uuid() })

export const novaCriancaSchema = z.object({
  nome: z.string().trim().min(2).max(150),
  dataNascimento: z.iso
    .date('Use o formato AAAA-MM-DD')
    .refine((data) => data <= hojeNoBrasil(), 'A data de nascimento não pode estar no futuro'),
  sexo: z.enum(['M', 'F']),
})

export const criancaSchema = z.object({
  id: z.uuid(),
  nome: z.string(),
  dataNascimento: z.string(),
  sexo: z.enum(['M', 'F']),
  idade: z.object({ anos: z.number(), meses: z.number(), dias: z.number() }),
})

export type NovaCriancaInput = z.infer<typeof novaCriancaSchema>
