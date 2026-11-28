import { sql } from 'drizzle-orm'
import {
  bigint,
  char,
  check,
  index,
  jsonb,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const auditoria = pgTable(
  'auditoria',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    tabela: varchar('tabela', { length: 50 }).notNull(),
    registroId: uuid('registro_id').notNull(),
    operacao: char('operacao', { length: 1, enum: ['I', 'U', 'D'] }).notNull(),
    // Sem FK de propósito: o log não depende de o usuário continuar existindo
    usuarioId: uuid('usuario_id'),
    dadosAnteriores: jsonb('dados_anteriores'),
    dadosNovos: jsonb('dados_novos'),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('auditoria_registro_idx').on(t.tabela, t.registroId),
    check('auditoria_operacao_ck', sql`operacao IN ('I', 'U', 'D')`),
  ],
)
