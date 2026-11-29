import { type Intervalo, maiorData, somarIntervalo } from '../../utils/datas'

export const STATUS_DOSE = ['APLICADA', 'PREVISTA', 'PENDENTE', 'ATRASADA', 'PERDIDA'] as const
export type StatusDose = (typeof STATUS_DOSE)[number]

export type RegraDose = {
  recomendada: Intervalo
  minima: Intervalo
  maxima: Intervalo | null
  intervaloAnterior: Intervalo | null
}

export type DatasDose = {
  dataMinima: string
  dataRecomendada: string
  dataMaxima: string | null
}

// Calcula as datas de uma dose a partir do nascimento e, quando houver,
// da data em que a dose anterior foi aplicada (intervalo mínimo entre doses)
export function calcularDatasDose(
  dataNascimento: string,
  regra: RegraDose,
  dataAplicacaoAnterior: string | null,
): DatasDose {
  let dataMinima = somarIntervalo(dataNascimento, regra.minima)
  if (regra.intervaloAnterior && dataAplicacaoAnterior) {
    dataMinima = maiorData(
      dataMinima,
      somarIntervalo(dataAplicacaoAnterior, regra.intervaloAnterior),
    )
  }

  return {
    dataMinima,
    // Se a dose anterior atrasou, a data recomendada é empurrada para a nova data mínima
    dataRecomendada: maiorData(somarIntervalo(dataNascimento, regra.recomendada), dataMinima),
    dataMaxima: regra.maxima ? somarIntervalo(dataNascimento, regra.maxima) : null,
  }
}

// Status calculado na consulta (não gravado no banco), conforme o RF03.3
export function calcularStatus(
  datas: DatasDose,
  hoje: string,
  dataAplicacao: string | null,
): StatusDose {
  if (dataAplicacao) return 'APLICADA'
  if (hoje < datas.dataMinima) return 'PREVISTA'
  if (datas.dataMaxima && hoje > datas.dataMaxima) return 'PERDIDA'
  if (hoje > datas.dataRecomendada) return 'ATRASADA'
  return 'PENDENTE'
}
