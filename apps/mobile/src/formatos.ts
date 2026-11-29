import type { Idade } from './tipos'

// 'AAAA-MM-DD' (formato da API) -> 'DD/MM/AAAA' (formato de exibição)
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

// 'DD/MM/AAAA' digitado pelo usuário -> 'AAAA-MM-DD', ou null se for inválida
export function paraDataIso(texto: string): string | null {
  const partes = texto.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!partes) return null
  const [, dia, mes, ano] = partes
  const data = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia)))
  // Recusa datas inexistentes, como 31/02
  if (data.getUTCDate() !== Number(dia) || data.getUTCMonth() !== Number(mes) - 1) return null
  return `${ano}-${mes}-${dia}`
}

// Insere as barras enquanto o usuário digita: 20062026 -> 20/06/2026
export function mascaraData(texto: string): string {
  const numeros = texto.replace(/\D/g, '').slice(0, 8)
  if (numeros.length <= 2) return numeros
  if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`
  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`
}

function plural(n: number, singular: string, plural: string) {
  return `${n} ${n === 1 ? singular : plural}`
}

export function formatarIdade({ anos, meses, dias }: Idade): string {
  if (anos === 0 && meses === 0) return plural(dias, 'dia', 'dias')
  const partes: string[] = []
  if (anos > 0) partes.push(plural(anos, 'ano', 'anos'))
  if (meses > 0) partes.push(plural(meses, 'mês', 'meses'))
  return partes.join(' e ')
}
