import { z } from 'zod'
import { hojeNoBrasil } from '../../utils/datas'

const textoOpcional = (max: number) => z.string().trim().max(max).optional()

export const novaAplicacaoSchema = z.object({
  doseVacinaId: z.uuid(),
  dataAplicacao: z.iso
    .date('Use o formato AAAA-MM-DD')
    .refine((data) => data <= hojeNoBrasil(), 'A data de aplicação não pode estar no futuro'),
  // Opcionais para permitir transcrever cadernetas antigas (RF04.1)
  lote: textoOpcional(50),
  fabricante: textoOpcional(100),
  localAplicacao: textoOpcional(200),
  profissional: textoOpcional(150),
  observacoes: textoOpcional(1000),
})

export type NovaAplicacaoInput = z.infer<typeof novaAplicacaoSchema>
