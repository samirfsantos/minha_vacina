import { z } from 'zod'

// Mesma regra do banco (CHECK email = lower(email)): a API normaliza, o banco garante
const email = z.string().trim().toLowerCase().pipe(z.email('E-mail inválido'))

export const cadastroSchema = z.object({
  nome: z.string().trim().min(2).max(150),
  email,
  senha: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres').max(72),
  aceiteTermos: z.literal(true, 'É necessário aceitar os termos de uso'),
})

export const loginSchema = z.object({
  email,
  senha: z.string().min(1),
})

export const usuarioPublicoSchema = z.object({
  id: z.uuid(),
  nome: z.string(),
  email: z.string(),
})

export const respostaAuthSchema = z.object({
  token: z.string(),
  usuario: usuarioPublicoSchema,
})

export type CadastroInput = z.infer<typeof cadastroSchema>
export type LoginInput = z.infer<typeof loginSchema>
