// Datas civis no formato ISO 'AAAA-MM-DD'.
// Strings nesse formato podem ser comparadas diretamente ('2026-01-05' < '2026-02-01').

export type Intervalo = { meses: number; dias: number }

function partes(data: string): [number, number, number] {
  const [ano, mes, dia] = data.split('-').map(Number)
  return [ano, mes, dia]
}

// Último dia do mês (mes de 1 a 12; mes 0 = dezembro do ano anterior)
function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate()
}

// "Hoje" no fuso do Brasil (Nordeste), e não em UTC: depois das 21h, UTC já é "amanhã"
export function hojeNoBrasil(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date())
}

// Soma meses e dias como o PostgreSQL faz: primeiro os meses (31/01 + 1 mês = 28/02),
// depois os dias
export function somarIntervalo(data: string, intervalo: Intervalo): string {
  const [ano, mes, dia] = partes(data)
  const totalMeses = mes - 1 + intervalo.meses
  const anoFinal = ano + Math.floor(totalMeses / 12)
  const mesFinal = (totalMeses % 12) + 1
  const diaFinal = Math.min(dia, diasNoMes(anoFinal, mesFinal))
  const resultado = new Date(Date.UTC(anoFinal, mesFinal - 1, diaFinal + intervalo.dias))
  return resultado.toISOString().slice(0, 10)
}

export function maiorData(a: string, b: string): string {
  return a > b ? a : b
}

export function calcularIdade(nascimento: string, hoje: string) {
  const [anoN, mesN, diaN] = partes(nascimento)
  const [anoH, mesH, diaH] = partes(hoje)
  let meses = (anoH - anoN) * 12 + (mesH - mesN)
  let dias = diaH - diaN
  if (dias < 0) {
    meses -= 1
    dias += diasNoMes(anoH, mesH - 1)
  }
  return { anos: Math.floor(meses / 12), meses: meses % 12, dias }
}
