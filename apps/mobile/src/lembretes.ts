import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import type { Caderneta } from './tipos'

// Lembretes LOCAIS: agendados no próprio celular, disparam mesmo sem internet (RNF02.2)
const CANAL = 'lembretes'
const HORA_DO_LEMBRETE = 9
// O iOS aceita até 64 notificações agendadas por app: limitamos por criança
const MAXIMO_POR_CRIANCA = 20

// Com o app aberto, a notificação também aparece
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

let preparacao: Promise<boolean> | null = null
// Canal efetivamente criado no Android (se a criação falhar, o sistema usa o canal padrão)
let canalAndroid: string | undefined

// Cria o canal (Android) e pede permissão uma única vez
export function prepararLembretes(): Promise<boolean> {
  preparacao ??= (async () => {
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync(CANAL, {
          name: 'Lembretes de vacina',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#0B6E4F',
        })
        canalAndroid = CANAL
      } catch {
        // Alguns ambientes (ex.: Expo Go) podem recusar o canal: segue com o canal padrão
        canalAndroid = undefined
      }
    }
    const atual = await Notifications.getPermissionsAsync()
    if (atual.granted) return true
    const pedido = await Notifications.requestPermissionsAsync()
    return pedido.granted
  })().catch((erro) => {
    preparacao = null // permite tentar de novo na próxima vez
    throw erro
  })
  return preparacao
}

// 'AAAA-MM-DD' -> data local às 9h, N dias antes
function momentoDoLembrete(dataIso: string, diasAntes: number): Date {
  const momento = new Date(`${dataIso}T0${HORA_DO_LEMBRETE}:00:00`)
  momento.setDate(momento.getDate() - diasAntes)
  return momento
}

// Refaz os lembretes de uma criança a partir da caderneta atual:
// 7 dias antes e no dia da data recomendada de cada dose ainda não aplicada
export async function agendarLembretes(caderneta: Caderneta): Promise<number> {
  if (!(await prepararLembretes())) return 0

  const prefixo = `crianca-${caderneta.crianca.id}-`
  const agendados = await Notifications.getAllScheduledNotificationsAsync()
  await Promise.all(
    agendados
      .filter((n) => n.identifier.startsWith(prefixo))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  )

  const agora = new Date()
  const lembretes = caderneta.doses
    .filter((d) => d.status === 'PREVISTA' || d.status === 'PENDENTE')
    .flatMap((d) => [
      { dose: d, diasAntes: 7, quando: momentoDoLembrete(d.dataRecomendada, 7) },
      { dose: d, diasAntes: 0, quando: momentoDoLembrete(d.dataRecomendada, 0) },
    ])
    .filter((l) => l.quando > agora)
    .sort((a, b) => a.quando.getTime() - b.quando.getTime())
    .slice(0, MAXIMO_POR_CRIANCA)

  for (const l of lembretes) {
    await Notifications.scheduleNotificationAsync({
      identifier: `${prefixo}${l.dose.doseVacinaId}-${l.diasAntes}`,
      content: {
        title: `Vacina de ${caderneta.crianca.nome}`,
        body: `${l.dose.vacina} (${l.dose.dose}): data recomendada ${
          l.diasAntes === 0 ? 'é hoje' : 'daqui a 7 dias'
        }.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: l.quando,
        channelId: canalAndroid,
      },
    })
  }
  return lembretes.length
}

// Para demonstração: dispara um lembrete em 10 segundos
export async function testarLembrete(): Promise<boolean> {
  if (!(await prepararLembretes())) return false
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Minha Vacina',
      body: 'Os lembretes de vacina estão funcionando.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
      channelId: canalAndroid,
    },
  })
  return true
}
