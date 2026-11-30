# Arquitetura — MINHA VACINA

## Modelo de dados

O schema é definido em TypeScript (`apps/api/src/db/schema/`) e convertido em
migrations SQL pelo Drizzle (`apps/api/drizzle/`).

**Acesso**

- `usuarios` — responsáveis (pais, mães, cuidadores) e administradores.
- `consentimentos` — registro do aceite dos termos (LGPD), com a versão do termo.
- `refresh_tokens` — reservada para renovação de sessão (trabalho futuro).
- `codigos_recuperacao` — reservada para recuperação de senha (trabalho futuro).

**Calendário vacinal**

- `calendarios` — versões do calendário; só uma fica ativa por vez.
- `vacinas` — catálogo (BCG, Pentavalente...), independente de versão.
- `doses_vacina` — regras de cada dose dentro de uma versão do calendário
  (idades mínima, recomendada e máxima; intervalo desde a dose anterior).

**Crianças**

- `criancas` — dados da criança; aponta para a versão do calendário que segue.
- `responsaveis_crianca` — vínculo usuário–criança, com papel PROPRIETARIO,
  EDITOR ou LEITOR (no máximo um proprietário por criança).

**Vacinação**

- `aplicacoes` — doses aplicadas (data obrigatória; lote, local etc. opcionais).
  Uma mesma dose não pode ser registrada duas vezes para a criança.
- `agendamentos` — reservada para agendamento de doses (trabalho futuro).
- `auditoria` — reservada para o histórico de alterações (trabalho futuro).

Regras garantidas pelo próprio banco: e-mail sempre em minúsculas, valores
permitidos em campos como `sexo` e `papel`, idades coerentes nas doses, e as
ações ao excluir (excluir uma criança apaga as aplicações dela; um calendário
em uso não pode ser excluído).

## Arquitetura do app

O app (`apps/mobile`) usa **Expo Router**: cada arquivo em `app/` é uma tela, e a
pasta define o endereço.

- `app/index.tsx` — decide a tela inicial: com sessão, vai para as crianças;
  sem sessão, para o login.
- `app/login.tsx` e `app/cadastro.tsx` — acesso (o cadastro exige o aceite dos
  termos, gravado na API como consentimento LGPD).
- `app/criancas/index.tsx` — lista de crianças, com a idade.
- `app/criancas/nova.tsx` — cadastro de criança (data com máscara DD/MM/AAAA).
- `app/criancas/[id]/index.tsx` — caderneta: resumo por status e cada dose com
  cor e texto do status. `[id]` é o id da criança na rota.
- `app/criancas/[id]/registrar.tsx` — registro de vacinação.

Apoio, em `src/`:

- `api.ts` — chamadas à API: envia o token, transforma erros em mensagens
  legíveis e desiste após 10 segundos sem resposta.
- `auth.tsx` — sessão: entrar, cadastrar, sair e restaurar a sessão ao abrir o
  app (confirma o token com `GET /auth/me`).
- `lembretes.ts` — notificações locais.
- `status.ts`, `formatos.ts`, `ui.tsx`, `tipos.ts` — cores dos status, datas no
  formato brasileiro, componentes visuais e tipos dos dados da API.

**Sessão.** O token JWT fica no armazenamento seguro do celular
(`expo-secure-store`, criptografado). Ele vale 7 dias; não há renovação
automática no MVP.

**Status das doses.** O app não calcula status: recebe-os prontos da API e só
os exibe. A regra fica num lugar só (`apps/api/src/modules/caderneta/status.ts`).

**Lembretes.** São notificações **locais**, agendadas no próprio celular, por
isso funcionam sem internet:

- são refeitos sempre que a caderneta de uma criança é aberta (assim refletem
  doses recém-registradas);
- para cada dose ainda não aplicada (Prevista ou Pendente): um lembrete 7 dias
  antes e outro no dia da data recomendada, às 9h;
- no máximo 20 por criança (o iOS aceita até 64 notificações agendadas por app);
- se o celular recusar o canal de notificação ou a permissão, a caderneta
  continua funcionando e mostra um aviso.

**Endereço da API.** Definido em `apps/mobile/.env` (`EXPO_PUBLIC_API_URL`), com
o IP do computador na rede local.

## Qualidade

**Testes automatizados** (`pnpm test`, executor nativo do Node): 12 testes em
`apps/api/src/modules/caderneta/status.test.ts`, cobrindo a regra central —
soma de datas como o PostgreSQL faz, cálculo da idade, os cinco status (inclusive
os limites exatos) e o deslocamento de datas quando a dose anterior atrasa.

Não há testes automatizados das rotas, do acesso ao banco nem do app; esses
foram validados manualmente (Swagger e `scripts/testar-api.ps1`).

**Pipeline de CI** (`.github/workflows/ci.yml`, GitHub Actions): a cada push em
`main` ou `dev` e a cada pull request, numa máquina limpa, instala exatamente as
dependências do `pnpm-lock.yaml` e roda o Biome, a verificação de tipos da API e
do app e os testes. Se qualquer etapa falhar, o pipeline fica vermelho.

**Padronização.** Biome (formatação e lint), `.editorconfig`, `.gitattributes`
(finais de linha LF) e Conventional Commits.

## Decisões técnicas

- **Expo (app) em vez de Next.js (web):** o problema central é o esquecimento,
  e o app permite lembretes nativos que funcionam sem internet.
- **Fastify:** valida entrada e saída a partir de schemas e gera o Swagger
  automaticamente.
- **Drizzle ORM:** schema em TypeScript, próximo do SQL, com migrations geradas
  e legíveis.
- **Monorepo com pnpm:** API e app no mesmo repositório, com uma única
  configuração de ferramentas.
- **Docker só para o banco:** todos usam o mesmo PostgreSQL com um comando; a
  API roda direto no Node para recarregar rápido durante o desenvolvimento.
- **Status das doses calculado, não gravado:** evita dados desatualizados.
- **Calendário versionado:** mudanças do Ministério da Saúde não alteram o
  histórico das crianças.
- **Biome:** formatação e lint numa única ferramenta.
- **Token no armazenamento seguro do celular:** o app guarda o token de acesso
  com `expo-secure-store` (criptografado), e não em texto puro.
- **Expo Router:** navegação por arquivos; cada arquivo em `apps/mobile/app/` é
  uma tela.
