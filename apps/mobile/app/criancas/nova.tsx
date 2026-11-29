import { Redirect, Stack, useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { api, mensagemDeErro } from '../../src/api'
import { useAuth } from '../../src/auth'
import { mascaraData, paraDataIso } from '../../src/formatos'
import { Botao, Campo, cores, estilos, MensagemErro, Tela } from '../../src/ui'

type Sexo = 'M' | 'F'

export default function NovaCrianca() {
  const { usuario } = useAuth()
  const router = useRouter()
  const [nome, setNome] = useState('')
  const [nascimento, setNascimento] = useState('')
  const [sexo, setSexo] = useState<Sexo | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (!usuario) return <Redirect href="/login" />

  async function salvar() {
    setErro(null)
    const dataNascimento = paraDataIso(nascimento)
    if (!dataNascimento) {
      setErro('Informe a data de nascimento no formato DD/MM/AAAA.')
      return
    }
    if (!sexo) {
      setErro('Selecione o sexo.')
      return
    }
    setEnviando(true)
    try {
      await api('/criancas', { metodo: 'POST', corpo: { nome, dataNascimento, sexo } })
      router.back()
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Tela>
      <Stack.Screen options={{ title: 'Nova criança' }} />
      <Campo rotulo="Nome completo" value={nome} onChangeText={setNome} />
      <Campo
        rotulo="Data de nascimento"
        placeholder="DD/MM/AAAA"
        value={nascimento}
        onChangeText={(texto) => setNascimento(mascaraData(texto))}
        keyboardType="number-pad"
      />
      <View style={estilos.campo}>
        <Text style={estilos.rotulo}>Sexo</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {(
            [
              ['F', 'Feminino'],
              ['M', 'Masculino'],
            ] as const
          ).map(([valor, rotulo]) => {
            const selecionado = sexo === valor
            return (
              <Pressable
                key={valor}
                accessibilityRole="radio"
                accessibilityState={{ selected: selecionado }}
                onPress={() => setSexo(valor)}
                style={[
                  estilos.botao,
                  { flex: 1 },
                  selecionado ? estilos.botaoPrincipal : estilos.botaoSecundario,
                ]}
              >
                <Text
                  style={selecionado ? estilos.textoBotaoPrincipal : estilos.textoBotaoSecundario}
                >
                  {rotulo}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>
      <MensagemErro mensagem={erro} />
      <Botao titulo="Salvar" onPress={salvar} carregando={enviando} />
    </Tela>
  )
}
