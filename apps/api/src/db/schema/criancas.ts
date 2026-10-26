import { sql } from 'drizzle-orm'
import {
  char,
  check,
  date,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { calendarios } from './calendario'
import { usuarios } from './usuarios'

export const criancas = pgTable(
  'criancas',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    calendarioId: uuid('calendario_id')
      .notNull()
      .references(() => calendarios.id, { onDelete: 'restrict' }),
    nome: varchar('nome', { length: 150 }).notNull(),
    dataNascimento: date('data_nascimento').notNull(),
    sexo: char('sexo', { length: 1, enum: ['M', 'F'] }).notNull(),
    fotoUrl: text('foto_url'),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp('atualizado_em', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index('criancas_calendario_idx').on(t.calendarioId),
    check('criancas_sexo_ck', sql`sexo IN ('M', 'F')`),
  ],
)

export const responsaveisCrianca = pgTable(
  'responsaveis_crianca',
  {
    criancaId: uuid('crianca_id')
      .notNull()
      .references(() => criancas.id, { onDelete: 'cascade' }),
    // RESTRICT de propósito: excluir usuário exige tratar a transferência (RF02.4) antes
    usuarioId: uuid('usuario_id')
      .notNull()
      .references(() => usuarios.id, { onDelete: 'restrict' }),
    papel: varchar('papel', { length: 12, enum: ['PROPRIETARIO', 'EDITOR', 'LEITOR'] }).notNull(),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.criancaId, t.usuarioId] }),
    index('responsaveis_usuario_idx').on(t.usuarioId),
    uniqueIndex('responsaveis_um_proprietario_uk')
      .on(t.criancaId)
      .where(sql`papel = 'PROPRIETARIO'`),
    check('responsaveis_papel_ck', sql`papel IN ('PROPRIETARIO', 'EDITOR', 'LEITOR')`),
  ],
)
