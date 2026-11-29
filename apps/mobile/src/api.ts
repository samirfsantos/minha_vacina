import * as SecureStore from 'expo-secure-store'

// Definida em apps/mobile/.env (o Expo embute variáveis EXPO_PUBLIC_* no app)
const API_URL = process.env.EXPO_PUBLIC_API_URL
const CHAVE_TOKEN = 'minha-vacina.token'
const TEMPO_LIMITE_MS = 10_000

export class ErroApi extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

// O token fica criptografado no armazenamento seguro do celular (RNF03)
export const armazenamentoToken = {
  obter: () => SecureStore.getItemAsync(CHAVE_TOKEN),
  salvar: (token: string) => SecureStore.setItemAsync(CHAVE_TOKEN, token),
  remover: () => SecureStore.deleteItemAsync(CHAVE_TOKEN),
}

type Opcoes = { metodo?: 'GET' | 'POST'; corpo?: unknown }

export async function api<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  if (!API_URL) {
    throw new ErroApi(0, 'EXPO_PUBLIC_API_URL não configurada no .env do app')
  }

  const cabecalhos: Record<string, string> = {}
  if (opcoes.corpo !== undefined) cabecalhos['Content-Type'] = 'application/json'
  const token = await armazenamentoToken.obter()
  if (token) cabecalhos.Authorization = `Bearer ${token}`

  // Sem limite de tempo, um IP errado deixaria o app "carregando" por minutos
  const controle = new AbortController()
  const temporizador = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS)

  let resposta: Response
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: opcoes.metodo ?? 'GET',
      headers: cabecalhos,
      body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
      signal: controle.signal,
    })
  } catch {
    throw new ErroApi(
      0,
      'Não foi possível conectar à API. Confira se ela está rodando e se o celular está no mesmo Wi-Fi.',
    )
  } finally {
    clearTimeout(temporizador)
  }

  const dados = await resposta.json().catch(() => null)
  if (!resposta.ok) {
    throw new ErroApi(resposta.status, dados?.mensagem ?? `Erro ${resposta.status}`)
  }
  return dados as T
}

export function mensagemDeErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Erro inesperado'
}
