import { Stack, useRouter } from 'expo-router'
import { useState } from 'react'
import { Switch, Text, View } from 'react-native'
import { mensagemDeErro } from '../src/api'
import { useAuth } from '../src/auth'
import { Botao, Campo, cores, estilos, MensagemErro, Tela } from '../src/ui'

export default function Cadastro() {
  const { cadastrar } = useAuth()
  const router = useRouter()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [aceite, setAceite] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    setErro(null)
    if (!aceite) {
      setErro('É necessário aceitar os termos de uso.')
      return
    }
    setEnviando(true)
    try {
      await cadastrar({ nome, email, senha, aceiteTermos: true })
      router.replace('/criancas')
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Tela>
      <Stack.Screen options={{ title: 'Criar conta' }} />
      <Campo rotulo="Nome" value={nome} onChangeText={setNome} autoComplete="name" />
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Campo
        rotulo="Senha (mínimo 8 caracteres)"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Switch
          value={aceite}
          onValueChange={setAceite}
          trackColor={{ true: cores.primaria }}
          accessibilityLabel="Aceito os termos de uso"
        />
        <Text style={[estilos.subtitulo, { flex: 1 }]}>
          Li e aceito os termos de uso e a política de privacidade (LGPD).
        </Text>
      </View>
      <MensagemErro mensagem={erro} />
      <Botao titulo="Criar conta" onPress={enviar} carregando={enviando} />
    </Tela>
  )
}
