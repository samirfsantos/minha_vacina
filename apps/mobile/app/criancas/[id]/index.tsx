import { Redirect, Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { api, mensagemDeErro } from '../../../src/api'
import { useAuth } from '../../../src/auth'
import { formatarData, formatarIdade } from '../../../src/formatos'
import { agendarLembretes, testarLembrete } from '../../../src/lembretes'
import { aparenciaStatus, ordemResumo } from '../../../src/status'
import type { Caderneta, DoseCaderneta } from '../../../src/tipos'
import { Botao, Carregando, cores, estilos, MensagemErro, Tela } from '../../../src/ui'

export default function TelaCaderneta() {
  const { usuario } = useAuth()
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const [caderneta, setCaderneta] = useState<Caderneta | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  // Recarrega ao voltar da tela de registro, e refaz os lembretes com os dados atuais
  useFocusEffect(
    useCallback(() => {
      api<Caderneta>(`/criancas/${id}/caderneta`)
        .then((dados) => {
          setCaderneta(dados)
          // Lembretes são complementares: uma falha neles não pode impedir a caderneta
          agendarLembretes(dados)
            .then((quantidade) =>
              setAviso(
                quantidade > 0
                  ? `${quantidade} lembretes agendados neste celular.`
                  : 'Nenhum lembrete agendado (sem doses futuras ou notificações desativadas).',
              ),
            )
            .catch((e) => setAviso(`Lembretes indisponíveis: ${mensagemDeErro(e)}`))
        })
        .catch((e) => setErro(mensagemDeErro(e)))
    }, [id]),
  )

  if (!usuario) return <Redirect href="/login" />
  if (erro) {
    return (
      <Tela>
        <Stack.Screen options={{ title: 'Caderneta' }} />
        <MensagemErro mensagem={erro} />
      </Tela>
    )
  }
  if (!caderneta) {
    return (
      <>
        <Stack.Screen options={{ title: 'Caderneta' }} />
        <Carregando />
      </>
    )
  }

  function abrirRegistro(dose: DoseCaderneta) {
    router.push({
      pathname: '/criancas/[id]/registrar',
      params: { id, doseVacinaId: dose.doseVacinaId, titulo: `${dose.vacina} — ${dose.dose}` },
    })
  }

  async function lembreteDeTeste() {
    try {
      const ok = await testarLembrete()
      setAviso(
        ok
          ? 'Lembrete de teste agendado: ele aparece em 10 segundos.'
          : 'Ative as notificações do app nas configurações do celular.',
      )
    } catch (e) {
      setAviso(`Não foi possível agendar o lembrete: ${mensagemDeErro(e)}`)
    }
  }

  const { crianca, resumo, doses, calendario } = caderneta

  return (
    <Tela>
      <Stack.Screen options={{ title: crianca.nome }} />
      <Text style={estilos.subtitulo}>
        {formatarIdade(crianca.idade)} · nasceu em {formatarData(crianca.dataNascimento)}
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ordemResumo.map((status) => {
          const aparencia = aparenciaStatus[status]
          return (
            <View
              key={status}
              style={{
                backgroundColor: aparencia.fundo,
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text style={{ color: aparencia.cor, fontWeight: '700' }}>
                {aparencia.rotulo}: {resumo[status]}
              </Text>
            </View>
          )
        })}
      </View>

      {aviso ? <Text style={estilos.subtitulo}>{aviso}</Text> : null}

      <Text style={estilos.subtitulo}>
        Toque numa dose ainda não aplicada para registrar a vacinação.
      </Text>

      {doses.map((dose) => {
        const aparencia = aparenciaStatus[dose.status]
        const aplicada = dose.aplicacao !== null
        return (
          <Pressable
            key={dose.doseVacinaId}
            disabled={aplicada}
            accessibilityRole="button"
            accessibilityLabel={`${dose.vacina}, ${dose.dose}, ${aparencia.rotulo}`}
            onPress={() => abrirRegistro(dose)}
            style={({ pressed }) => [
              estilos.cartao,
              { borderLeftWidth: 6, borderLeftColor: aparencia.cor },
              pressed && { opacity: 0.7 },
            ]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: cores.texto }}>
                {dose.vacina}
              </Text>
              <Text style={{ color: aparencia.cor, fontWeight: '700' }}>{aparencia.rotulo}</Text>
            </View>
            <Text style={estilos.subtitulo}>{dose.dose}</Text>
            {dose.aplicacao ? (
              <Text style={estilos.subtitulo}>
                Aplicada em {formatarData(dose.aplicacao.dataAplicacao)}
                {dose.aplicacao.lote ? ` · lote ${dose.aplicacao.lote}` : ''}
              </Text>
            ) : (
              <Text style={estilos.subtitulo}>
                Recomendada em {formatarData(dose.dataRecomendada)}
                {dose.dataMaxima ? ` · até ${formatarData(dose.dataMaxima)}` : ''}
              </Text>
            )}
          </Pressable>
        )
      })}

      <Botao
        titulo="Testar lembrete em 10 segundos"
        variante="secundario"
        onPress={lembreteDeTeste}
      />

      <Text style={[estilos.subtitulo, { fontSize: 13 }]}>
        Calendário {calendario.versao}. Fonte: {calendario.fonte}
      </Text>
    </Tela>
  )
}
