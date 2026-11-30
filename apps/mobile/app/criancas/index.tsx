import { Redirect, Stack, useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { Pressable, Text } from 'react-native'
import { api, mensagemDeErro } from '../../src/api'
import { useAuth } from '../../src/auth'
import { formatarData, formatarIdade } from '../../src/formatos'
import type { Crianca } from '../../src/tipos'
import { Botao, Carregando, cores, estilos, MensagemErro, Tela } from '../../src/ui'

export default function ListaCriancas() {
  const { usuario, sair } = useAuth()
  const router = useRouter()
  const [criancas, setCriancas] = useState<Crianca[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  // Recarrega sempre que a tela volta a ficar visível (ex.: depois de cadastrar)
  useFocusEffect(
    useCallback(() => {
      api<Crianca[]>('/criancas')
        .then(setCriancas)
        .catch((e) => setErro(mensagemDeErro(e)))
    }, []),
  )

  if (!usuario) return <Redirect href="/login" />

  async function sairDaConta() {
    await sair()
    router.replace('/login')
  }

  return (
    <Tela>
      <Stack.Screen
        options={{
          title: 'Minhas crianças',
          headerRight: () => (
            <Pressable onPress={sairDaConta} accessibilityRole="button">
              <Text style={{ color: cores.branco, fontSize: 16, fontWeight: '600' }}>Sair</Text>
            </Pressable>
          ),
        }}
      />
      <Text style={estilos.subtitulo}>Olá, {usuario.nome}!</Text>
      <MensagemErro mensagem={erro} />

      {criancas === null && !erro ? <Carregando /> : null}

      {criancas?.length === 0 ? (
        <Text style={estilos.subtitulo}>
          Nenhuma criança cadastrada ainda. Toque no botão abaixo para começar.
        </Text>
      ) : null}

      {criancas?.map((crianca) => (
        <Pressable
          key={crianca.id}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/criancas/[id]', params: { id: crianca.id } })}
          style={({ pressed }) => [estilos.cartao, pressed && { opacity: 0.7 }]}
        >
          <Text style={{ fontSize: 19, fontWeight: '700', color: cores.texto }}>
            {crianca.nome}
          </Text>
          <Text style={estilos.subtitulo}>
            {formatarIdade(crianca.idade)} · nasceu em {formatarData(crianca.dataNascimento)}
          </Text>
          <Text style={{ color: cores.primaria, fontWeight: '600' }}>Ver caderneta ›</Text>
        </Pressable>
      ))}

      <Botao titulo="Cadastrar criança" onPress={() => router.push('/criancas/nova')} />
    </Tela>
  )
}
