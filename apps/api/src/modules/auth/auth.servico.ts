import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { consentimentos, usuarios } from '../../db/schema'
import { ErroDeNegocio } from '../../erros'
import type { CadastroInput, LoginInput } from './auth.schemas'

const VERSAO_TERMO = 'v1'

export async function cadastrarUsuario(dados: CadastroInput) {
  const senhaHash = await bcrypt.hash(dados.senha, 12)

  // Usuário e consentimento (LGPD) gravados juntos: ou os dois, ou nenhum
  return db.transaction(async (tx) => {
    const [usuario] = await tx
      .insert(usuarios)
      .values({ nome: dados.nome, email: dados.email, senhaHash })
      .returning({ id: usuarios.id, nome: usuarios.nome, email: usuarios.email })

    await tx.insert(consentimentos).values({ usuarioId: usuario.id, versaoTermo: VERSAO_TERMO })

    return usuario
  })
}

export async function autenticarUsuario(dados: LoginInput) {
  const [usuario] = await db.select().from(usuarios).where(eq(usuarios.email, dados.email))

  // Mesma mensagem para e-mail inexistente e senha errada:
  // assim ninguém descobre quais e-mails estão cadastrados
  const senhaConfere = usuario ? await bcrypt.compare(dados.senha, usuario.senhaHash) : false
  if (!usuario || !senhaConfere) {
    throw new ErroDeNegocio(401, 'E-mail ou senha inválidos')
  }

  return { id: usuario.id, nome: usuario.nome, email: usuario.email }
}

export async function buscarUsuario(id: string) {
  const [usuario] = await db
    .select({ id: usuarios.id, nome: usuarios.nome, email: usuarios.email })
    .from(usuarios)
    .where(eq(usuarios.id, id))

  if (!usuario) throw new ErroDeNegocio(404, 'Usuário não encontrado')
  return usuario
}
