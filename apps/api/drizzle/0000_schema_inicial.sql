CREATE TABLE "auditoria" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "auditoria_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"tabela" varchar(50) NOT NULL,
	"registro_id" uuid NOT NULL,
	"operacao" char(1) NOT NULL,
	"usuario_id" uuid,
	"dados_anteriores" jsonb,
	"dados_novos" jsonb,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auditoria_operacao_ck" CHECK (operacao IN ('I', 'U', 'D'))
);
--> statement-breakpoint
CREATE TABLE "calendarios" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"versao" varchar(20) NOT NULL,
	"vigente_desde" date NOT NULL,
	"fonte" text NOT NULL,
	"ativo" boolean DEFAULT false NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "calendarios_versao_unique" UNIQUE("versao")
);
--> statement-breakpoint
CREATE TABLE "doses_vacina" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"calendario_id" uuid NOT NULL,
	"vacina_id" uuid NOT NULL,
	"ordem" smallint NOT NULL,
	"nome_dose" varchar(50) NOT NULL,
	"idade_recomendada" interval NOT NULL,
	"idade_minima" interval NOT NULL,
	"idade_maxima" interval,
	"intervalo_min_anterior" interval,
	CONSTRAINT "doses_vacina_calendario_vacina_ordem_uk" UNIQUE("calendario_id","vacina_id","ordem"),
	CONSTRAINT "doses_vacina_ordem_ck" CHECK (ordem > 0),
	CONSTRAINT "doses_vacina_idade_minima_ck" CHECK (idade_minima <= idade_recomendada),
	CONSTRAINT "doses_vacina_idade_maxima_ck" CHECK (idade_maxima IS NULL OR idade_maxima >= idade_recomendada)
);
--> statement-breakpoint
CREATE TABLE "vacinas" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nome" varchar(100) NOT NULL,
	"descricao" text,
	"doencas_evitadas" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vacinas_nome_unique" UNIQUE("nome")
);
--> statement-breakpoint
CREATE TABLE "criancas" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"calendario_id" uuid NOT NULL,
	"nome" varchar(150) NOT NULL,
	"data_nascimento" date NOT NULL,
	"sexo" char(1) NOT NULL,
	"foto_url" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "criancas_sexo_ck" CHECK (sexo IN ('M', 'F'))
);
--> statement-breakpoint
CREATE TABLE "responsaveis_crianca" (
	"crianca_id" uuid NOT NULL,
	"usuario_id" uuid NOT NULL,
	"papel" varchar(12) NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "responsaveis_crianca_crianca_id_usuario_id_pk" PRIMARY KEY("crianca_id","usuario_id"),
	CONSTRAINT "responsaveis_papel_ck" CHECK (papel IN ('PROPRIETARIO', 'EDITOR', 'LEITOR'))
);
--> statement-breakpoint
CREATE TABLE "codigos_recuperacao" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"usuario_id" uuid NOT NULL,
	"codigo_hash" varchar(255) NOT NULL,
	"expira_em" timestamp with time zone NOT NULL,
	"usado_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "consentimentos" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"usuario_id" uuid NOT NULL,
	"versao_termo" varchar(20) NOT NULL,
	"aceito_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "refresh_tokens" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"usuario_id" uuid NOT NULL,
	"token_hash" varchar(255) NOT NULL,
	"expira_em" timestamp with time zone NOT NULL,
	"revogado_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "refresh_tokens_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nome" varchar(150) NOT NULL,
	"email" varchar(255) NOT NULL,
	"telefone" varchar(20),
	"foto_url" text,
	"senha_hash" varchar(255) NOT NULL,
	"perfil" varchar(10) DEFAULT 'USUARIO' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_email_unique" UNIQUE("email"),
	CONSTRAINT "usuarios_email_minusculo_ck" CHECK (email = lower(email)),
	CONSTRAINT "usuarios_perfil_ck" CHECK (perfil IN ('USUARIO', 'ADMIN'))
);
--> statement-breakpoint
CREATE TABLE "agendamentos" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"crianca_id" uuid NOT NULL,
	"dose_vacina_id" uuid NOT NULL,
	"data_agendada" date NOT NULL,
	"criado_por" uuid,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agendamentos_crianca_dose_uk" UNIQUE("crianca_id","dose_vacina_id")
);
--> statement-breakpoint
CREATE TABLE "aplicacoes" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"crianca_id" uuid NOT NULL,
	"dose_vacina_id" uuid NOT NULL,
	"data_aplicacao" date NOT NULL,
	"lote" varchar(50),
	"fabricante" varchar(100),
	"local_aplicacao" varchar(200),
	"profissional" varchar(150),
	"observacoes" text,
	"criado_por" uuid,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "aplicacoes_crianca_dose_uk" UNIQUE("crianca_id","dose_vacina_id")
);
--> statement-breakpoint
ALTER TABLE "doses_vacina" ADD CONSTRAINT "doses_vacina_calendario_id_calendarios_id_fk" FOREIGN KEY ("calendario_id") REFERENCES "public"."calendarios"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doses_vacina" ADD CONSTRAINT "doses_vacina_vacina_id_vacinas_id_fk" FOREIGN KEY ("vacina_id") REFERENCES "public"."vacinas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "criancas" ADD CONSTRAINT "criancas_calendario_id_calendarios_id_fk" FOREIGN KEY ("calendario_id") REFERENCES "public"."calendarios"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "responsaveis_crianca" ADD CONSTRAINT "responsaveis_crianca_crianca_id_criancas_id_fk" FOREIGN KEY ("crianca_id") REFERENCES "public"."criancas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "responsaveis_crianca" ADD CONSTRAINT "responsaveis_crianca_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "codigos_recuperacao" ADD CONSTRAINT "codigos_recuperacao_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consentimentos" ADD CONSTRAINT "consentimentos_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_crianca_id_criancas_id_fk" FOREIGN KEY ("crianca_id") REFERENCES "public"."criancas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_dose_vacina_id_doses_vacina_id_fk" FOREIGN KEY ("dose_vacina_id") REFERENCES "public"."doses_vacina"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_criado_por_usuarios_id_fk" FOREIGN KEY ("criado_por") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aplicacoes" ADD CONSTRAINT "aplicacoes_crianca_id_criancas_id_fk" FOREIGN KEY ("crianca_id") REFERENCES "public"."criancas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aplicacoes" ADD CONSTRAINT "aplicacoes_dose_vacina_id_doses_vacina_id_fk" FOREIGN KEY ("dose_vacina_id") REFERENCES "public"."doses_vacina"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aplicacoes" ADD CONSTRAINT "aplicacoes_criado_por_usuarios_id_fk" FOREIGN KEY ("criado_por") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "auditoria_registro_idx" ON "auditoria" USING btree ("tabela","registro_id");--> statement-breakpoint
CREATE UNIQUE INDEX "calendarios_um_ativo_uk" ON "calendarios" USING btree ("ativo") WHERE ativo;--> statement-breakpoint
CREATE INDEX "doses_vacina_vacina_idx" ON "doses_vacina" USING btree ("vacina_id");--> statement-breakpoint
CREATE INDEX "criancas_calendario_idx" ON "criancas" USING btree ("calendario_id");--> statement-breakpoint
CREATE INDEX "responsaveis_usuario_idx" ON "responsaveis_crianca" USING btree ("usuario_id");--> statement-breakpoint
CREATE UNIQUE INDEX "responsaveis_um_proprietario_uk" ON "responsaveis_crianca" USING btree ("crianca_id") WHERE papel = 'PROPRIETARIO';--> statement-breakpoint
CREATE INDEX "codigos_recuperacao_usuario_idx" ON "codigos_recuperacao" USING btree ("usuario_id");--> statement-breakpoint
CREATE INDEX "consentimentos_usuario_idx" ON "consentimentos" USING btree ("usuario_id");--> statement-breakpoint
CREATE INDEX "refresh_tokens_usuario_idx" ON "refresh_tokens" USING btree ("usuario_id");