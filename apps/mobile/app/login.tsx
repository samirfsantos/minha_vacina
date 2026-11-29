import { Link, Stack, useRouter } from 'expo-router'
import { useState } from 'react'
import { Text } from 'react-native'
import { mensagemDeErro } from '../src/api'
import { useAuth } from '../src/auth'
import { Botao, Campo, estilos, MensagemErro, Tela } from '../src/ui'

export default function Login() {
  const { entrar } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    setErro(null)
    setEnviando(true)
    try {
      await entrar(email, senha)
      router.replace('/criancas')
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Tela>
      <Stack.Screen options={{ title: 'Minha Vacina' }} />
      <Text style={estilos.titulo}>Entrar</Text>
      <Text style={estilos.subtitulo}>Acompanhe a caderneta de vacinação dos seus filhos.</Text>
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
      <MensagemErro mensagem={erro} />
      <Botao titulo="Entrar" onPress={enviar} carregando={enviando} />
      <Link href="/cadastro" style={[estilos.subtitulo, { textAlign: 'center' }]}>
        Não tem conta? Cadastre-se
      </Link>
    </Tela>
  )
}
