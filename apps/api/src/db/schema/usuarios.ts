import { sql } from 'drizzle-orm'
import { check, index, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

export const usuarios = pgTable(
  'usuarios',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    nome: varchar('nome', { length: 150 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    telefone: varchar('telefone', { length: 20 }),
    fotoUrl: text('foto_url'),
    senhaHash: varchar('senha_hash', { length: 255 }).notNull(),
    perfil: varchar('perfil', { length: 10, enum: ['USUARIO', 'ADMIN'] })
      .notNull()
      .default('USUARIO'),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp('atualizado_em', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  () => [
    check('usuarios_email_minusculo_ck', sql`email = lower(email)`),
    check('usuarios_perfil_ck', sql`perfil IN ('USUARIO', 'ADMIN')`),
  ],
)

export const consentimentos = pgTable(
  'consentimentos',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    usuarioId: uuid('usuario_id')
      .notNull()
      .references(() => usuarios.id, { onDelete: 'cascade' }),
    versaoTermo: varchar('versao_termo', { length: 20 }).notNull(),
    aceitoEm: timestamp('aceito_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('consentimentos_usuario_idx').on(t.usuarioId)],
)

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    usuarioId: uuid('usuario_id')
      .notNull()
      .references(() => usuarios.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull().unique(),
    expiraEm: timestamp('expira_em', { withTimezone: true }).notNull(),
    revogadoEm: timestamp('revogado_em', { withTimezone: true }),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('refresh_tokens_usuario_idx').on(t.usuarioId)],
)

export const codigosRecuperacao = pgTable(
  'codigos_recuperacao',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    usuarioId: uuid('usuario_id')
      .notNull()
      .references(() => usuarios.id, { onDelete: 'cascade' }),
    codigoHash: varchar('codigo_hash', { length: 255 }).notNull(),
    expiraEm: timestamp('expira_em', { withTimezone: true }).notNull(),
    usadoEm: timestamp('usado_em', { withTimezone: true }),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('codigos_recuperacao_usuario_idx').on(t.usuarioId)],
)
