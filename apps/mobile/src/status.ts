import type { StatusDose } from './tipos'

// Cor + texto para cada status (o texto garante que a informação não dependa só da cor)
export const aparenciaStatus: Record<StatusDose, { rotulo: string; cor: string; fundo: string }> = {
  APLICADA: { rotulo: 'Aplicada', cor: '#0B6E4F', fundo: '#E3F4EC' },
  PENDENTE: { rotulo: 'Pode tomar', cor: '#0A58CA', fundo: '#E5EEFC' },
  ATRASADA: { rotulo: 'Atrasada', cor: '#9A4A00', fundo: '#FDEFD9' },
  PERDIDA: { rotulo: 'Perdida', cor: '#B3261E', fundo: '#FBE4E2' },
  PREVISTA: { rotulo: 'Prevista', cor: '#555555', fundo: '#ECEEED' },
}

export const ordemResumo: StatusDose[] = ['ATRASADA', 'PENDENTE', 'APLICADA', 'PREVISTA', 'PERDIDA']
