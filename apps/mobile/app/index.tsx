import { Redirect } from 'expo-router'
import { useAuth } from '../src/auth'
import { Carregando } from '../src/ui'

// Tela inicial: decide para onde ir conforme exista ou não uma sessão
export default function Inicio() {
  const { carregando, usuario } = useAuth()
  if (carregando) return <Carregando />
  return <Redirect href={usuario ? '/criancas' : '/login'} />
}
