export type Usuario = { id: string; nome: string; email: string }

export type Idade = { anos: number; meses: number; dias: number }

export type Crianca = {
  id: string
  nome: string
  dataNascimento: string
  sexo: 'M' | 'F'
  idade: Idade
}

export type StatusDose = 'APLICADA' | 'PREVISTA' | 'PENDENTE' | 'ATRASADA' | 'PERDIDA'

export type Aplicacao = {
  id: string
  dataAplicacao: string
  lote: string | null
  fabricante: string | null
  localAplicacao: string | null
  profissional: string | null
  observacoes: string | null
}

export type DoseCaderneta = {
  doseVacinaId: string
  vacina: string
  doencasEvitadas: string | null
  dose: string
  ordem: number
  dataMinima: string
  dataRecomendada: string
  dataMaxima: string | null
  status: StatusDose
  aplicacao: Aplicacao | null
}

export type Caderneta = {
  crianca: Crianca
  calendario: { versao: string; fonte: string }
  resumo: Record<StatusDose, number>
  doses: DoseCaderneta[]
}
