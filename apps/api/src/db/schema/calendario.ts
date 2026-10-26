import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  date,
  index,
  interval,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const calendarios = pgTable(
  'calendarios',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    versao: varchar('versao', { length: 20 }).notNull().unique(),
    vigenteDesde: date('vigente_desde').notNull(),
    fonte: text('fonte').notNull(),
    ativo: boolean('ativo').notNull().default(false),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('calendarios_um_ativo_uk').on(t.ativo).where(sql`ativo`)],
)

export const vacinas = pgTable('vacinas', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  nome: varchar('nome', { length: 100 }).notNull().unique(),
  descricao: text('descricao'),
  doencasEvitadas: text('doencas_evitadas'),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow(),
})

export const dosesVacina = pgTable(
  'doses_vacina',
  {
    id: uuid('id').primaryKey().default(sql`uuidv7()`),
    calendarioId: uuid('calendario_id')
      .notNull()
      .references(() => calendarios.id, { onDelete: 'restrict' }),
    vacinaId: uuid('vacina_id')
      .notNull()
      .references(() => vacinas.id, { onDelete: 'restrict' }),
    ordem: smallint('ordem').notNull(),
    nomeDose: varchar('nome_dose', { length: 50 }).notNull(),
    idadeRecomendada: interval('idade_recomendada').notNull(),
    idadeMinima: interval('idade_minima').notNull(),
    idadeMaxima: interval('idade_maxima'),
    intervaloMinAnterior: interval('intervalo_min_anterior'),
  },
  (t) => [
    unique('doses_vacina_calendario_vacina_ordem_uk').on(t.calendarioId, t.vacinaId, t.ordem),
    index('doses_vacina_vacina_idx').on(t.vacinaId),
    check('doses_vacina_ordem_ck', sql`ordem > 0`),
    check('doses_vacina_idade_minima_ck', sql`idade_minima <= idade_recomendada`),
    check(
      'doses_vacina_idade_maxima_ck',
      sql`idade_maxima IS NULL OR idade_maxima >= idade_recomendada`,
    ),
  ],
)
