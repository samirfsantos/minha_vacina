import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Text } from 'react-native'
import { api, mensagemDeErro } from '../../../src/api'
import { useAuth } from '../../../src/auth'
import { formatarData, mascaraData, paraDataIso } from '../../../src/formatos'
import { Botao, Campo, estilos, MensagemErro, Tela } from '../../../src/ui'

function hojeIso(): string {
  const agora = new Date()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}-${dia}`
}

export default function RegistrarAplicacao() {
  const { usuario } = useAuth()
  const router = useRouter()
  const { id, doseVacinaId, titulo } = useLocalSearchParams<{
    id: string
    doseVacinaId: string
    titulo: string
  }>()
  const [data, setData] = useState(formatarData(hojeIso()))
  const [lote, setLote] = useState('')
  const [localAplicacao, setLocalAplicacao] = useState('')
  const [profissional, setProfissional] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (!usuario) return <Redirect href="/login" />

  async function salvar() {
    setErro(null)
    const dataAplicacao = paraDataIso(data)
    if (!dataAplicacao) {
      setErro('Informe a data no formato DD/MM/AAAA.')
      return
    }
    setEnviando(true)
    try {
      // Campos vazios não são enviados: na API eles são opcionais
      await api(`/criancas/${id}/aplicacoes`, {
        metodo: 'POST',
        corpo: {
          doseVacinaId,
          dataAplicacao,
          lote: lote.trim() || undefined,
          localAplicacao: localAplicacao.trim() || undefined,
          profissional: profissional.trim() || undefined,
        },
      })
      router.back()
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Tela>
      <Stack.Screen options={{ title: 'Registrar vacina' }} />
      <Text style={estilos.titulo}>{titulo}</Text>
      <Campo
        rotulo="Data da aplicação"
        placeholder="DD/MM/AAAA"
        value={data}
        onChangeText={(texto) => setData(mascaraData(texto))}
        keyboardType="number-pad"
      />
      <Campo
        rotulo="Lote (opcional)"
        value={lote}
        onChangeText={setLote}
        autoCapitalize="characters"
      />
      <Campo
        rotulo="Local / posto de saúde (opcional)"
        value={localAplicacao}
        onChangeText={setLocalAplicacao}
      />
      <Campo rotulo="Profissional (opcional)" value={profissional} onChangeText={setProfissional} />
      <MensagemErro mensagem={erro} />
      <Botao titulo="Salvar" onPress={salvar} carregando={enviando} />
    </Tela>
  )
}
