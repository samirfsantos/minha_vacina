import { createContext, type ReactNode, useContext, useEffect, useState } from 'react'
import { api, armazenamentoToken } from './api'
import type { Usuario } from './tipos'

type RespostaAuth = { token: string; usuario: Usuario }

type DadosCadastro = { nome: string; email: string; senha: string; aceiteTermos: true }

type ContextoAuth = {
  carregando: boolean
  usuario: Usuario | null
  entrar: (email: string, senha: string) => Promise<void>
  cadastrar: (dados: DadosCadastro) => Promise<void>
  sair: () => Promise<void>
}

const AuthContext = createContext<ContextoAuth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [carregando, setCarregando] = useState(true)
  const [usuario, setUsuario] = useState<Usuario | null>(null)

  // Ao abrir o app: se houver token salvo, confirma com a API se ele ainda vale
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const token = await armazenamentoToken.obter()
        if (token) setUsuario(await api<Usuario>('/auth/me'))
      } catch {
        await armazenamentoToken.remover()
      } finally {
        setCarregando(false)
      }
    }
    restaurarSessao()
  }, [])

  async function iniciarSessao(resposta: RespostaAuth) {
    await armazenamentoToken.salvar(resposta.token)
    setUsuario(resposta.usuario)
  }

  const valor: ContextoAuth = {
    carregando,
    usuario,
    entrar: async (email, senha) =>
      iniciarSessao(
        await api<RespostaAuth>('/auth/login', { metodo: 'POST', corpo: { email, senha } }),
      ),
    cadastrar: async (dados) =>
      iniciarSessao(await api<RespostaAuth>('/auth/cadastro', { metodo: 'POST', corpo: dados })),
    sair: async () => {
      await armazenamentoToken.remover()
      setUsuario(null)
    },
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth precisa estar dentro do AuthProvider')
  return contexto
}
