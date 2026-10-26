import { sql } from 'drizzle-orm'
import { date, pgTable, text, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core'
import { dosesVacina } from './calendario'
import { criancas } from './criancas'
import { usuarios } from './usuarios'

export const agendamentos = pgTable(
  'agendamentos',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    criancaId: uuid('crianca_id')
      .notNull()
      .references(() => criancas.id, { onDelete: 'cascade' }),
    doseVacinaId: uuid('dose_vacina_id')
      .notNull()
      .references(() => dosesVacina.id, { onDelete: 'restrict' }),
    dataAgendada: date('data_agendada').notNull(),
    criadoPor: uuid('criado_por').references(() => usuarios.id, { onDelete: 'set null' }),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique('agendamentos_crianca_dose_uk').on(t.criancaId, t.doseVacinaId)],
)

export const aplicacoes = pgTable(
  'aplicacoes',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    criancaId: uuid('crianca_id')
      .notNull()
      .references(() => criancas.id, { onDelete: 'cascade' }),
    doseVacinaId: uuid('dose_vacina_id')
      .notNull()
      .references(() => dosesVacina.id, { onDelete: 'restrict' }),
    dataAplicacao: date('data_aplicacao').notNull(),
    lote: varchar('lote', { length: 50 }),
    fabricante: varchar('fabricante', { length: 100 }),
    localAplicacao: varchar('local_aplicacao', { length: 200 }),
    profissional: varchar('profissional', { length: 150 }),
    observacoes: text('observacoes'),
    criadoPor: uuid('criado_por').references(() => usuarios.id, { onDelete: 'set null' }),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp('atualizado_em', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [unique('aplicacoes_crianca_dose_uk').on(t.criancaId, t.doseVacinaId)],
)
