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
