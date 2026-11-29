import type { ReactNode } from 'react'
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native'

// Cores com bom contraste e fontes grandes (RNF04.1: uso fácil no dia a dia)
export const cores = {
  primaria: '#0B6E4F',
  texto: '#1B1B1B',
  textoSecundario: '#555555',
  fundo: '#F6F8F7',
  borda: '#C9D3CF',
  erro: '#B3261E',
  branco: '#FFFFFF',
}

export function Tela({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      {children}
    </ScrollView>
  )
}

export function Carregando() {
  return (
    <View style={estilos.centro}>
      <ActivityIndicator size="large" color={cores.primaria} />
    </View>
  )
}

type CampoProps = TextInputProps & { rotulo: string }

export function Campo({ rotulo, ...props }: CampoProps) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput style={estilos.entrada} placeholderTextColor="#888" {...props} />
    </View>
  )
}

type BotaoProps = {
  titulo: string
  onPress: () => void
  carregando?: boolean
  variante?: 'principal' | 'secundario'
}

export function Botao({ titulo, onPress, carregando, variante = 'principal' }: BotaoProps) {
  const principal = variante === 'principal'
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={carregando}
      style={({ pressed }) => [
        estilos.botao,
        principal ? estilos.botaoPrincipal : estilos.botaoSecundario,
        (pressed || carregando) && { opacity: 0.7 },
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={principal ? cores.branco : cores.primaria} />
      ) : (
        <Text style={principal ? estilos.textoBotaoPrincipal : estilos.textoBotaoSecundario}>
          {titulo}
        </Text>
      )}
    </Pressable>
  )
}

export function MensagemErro({ mensagem }: { mensagem: string | null }) {
  if (!mensagem) return null
  return <Text style={estilos.erro}>{mensagem}</Text>
}

export const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 20, gap: 16 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo },
  titulo: { fontSize: 26, fontWeight: '700', color: cores.texto },
  subtitulo: { fontSize: 16, color: cores.textoSecundario },
  campo: { gap: 6 },
  rotulo: { fontSize: 16, fontWeight: '600', color: cores.texto },
  entrada: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    backgroundColor: cores.branco,
    color: cores.texto,
  },
  botao: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  botaoPrincipal: { backgroundColor: cores.primaria },
  botaoSecundario: { borderWidth: 1.5, borderColor: cores.primaria },
  textoBotaoPrincipal: { color: cores.branco, fontSize: 17, fontWeight: '700' },
  textoBotaoSecundario: { color: cores.primaria, fontSize: 17, fontWeight: '700' },
  erro: { color: cores.erro, fontSize: 15, fontWeight: '600' },
  cartao: {
    backgroundColor: cores.branco,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    gap: 4,
  },
})
