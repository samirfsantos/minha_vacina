# Desenvolvimento do projeto — MINHA VACINA

Este documento conta o projeto do início ao fim: como ele evoluiu, quais
requisitos foram atendidos, o que ficou de fora e por quê.

## 1. Linha do tempo

### Requisitos (outubro/2026)

- Revisão do documento de requisitos inicial. Principais mudanças:
  - **status das doses** separados em informados pelo usuário (Aplicada,
    Agendada) e **calculados** pelo sistema (Prevista, Pendente, Atrasada e o
    novo status **Perdida**, para doses cuja idade máxima passou);
  - **calendário com regras por dose** (idades mínima, recomendada e máxima;
    intervalo desde a dose anterior) e **versionado**;
  - remoção do tipo sanguíneo (princípio da necessidade da LGPD);
  - inclusão de administração do calendário, auditoria, testes e backup;
  - métricas de desempenho reescritas de forma mensurável (ex.: p95 < 200 ms).
- Requisitos classificados em **MVP** e **incremento**.
- Escolha de **Expo (aplicativo)** em vez de Next.js (web): o problema central é
  o esquecimento, e o app permite lembretes nativos que funcionam sem internet.

### Modelagem do banco (outubro/2026)

O modelo inicial tinha seis tabelas. A revisão:

- criou `calendarios` (versões) e moveu as regras para `doses_vacina`;
- trocou a idade em meses inteiros por `INTERVAL` (ex.: Rotavírus até 3 meses e
  15 dias);
- separou `aplicacoes` (fato, data obrigatória) de `agendamentos` (intenção);
- trocou os papéis por PROPRIETARIO, EDITOR e LEITOR, com no máximo um
  proprietário por criança (índice único parcial);
- acrescentou tabelas de acesso (tokens, recuperação de senha, consentimento) e
  de auditoria;
- adotou `TIMESTAMPTZ`, `NOT NULL`, `CHECK` e índices nas consultas frequentes;
- removeu o status "IGNORADA": não aplicar uma vacina já é representado pelos
  status calculados (Atrasada/Perdida).

### Ambiente (19 e 20/10/2026)

Repositório no GitHub, monorepo com pnpm, PostgreSQL 18 via Docker Compose,
Biome, padrões de editor e README de instalação.

### API (26/10 a 28/11/2026)

1. Esqueleto Fastify com rota de saúde.
2. Schema do banco em TypeScript (Drizzle) e migration inicial, conferida antes
   de ser aplicada (a conferência encontrou um `CHECK` que faltava).
3. Conexão com o banco, variáveis de ambiente validadas com Zod e carga do
   calendário vacinal (seed).
4. Cadastro, login, autenticação JWT, tratamento central de erros e Swagger.
5. Crianças, caderneta com status calculado (com testes) e registro de aplicação.

### App (28 e 29/11/2026)

1. Login, cadastro, sessão segura e lista/cadastro de crianças.
2. Caderneta com cores por status, registro de vacinação e lembretes locais.

### Integração contínua (29/11/2026)

Pipeline no GitHub Actions com Biome, verificação de tipos e testes.

### Problemas encontrados e o que ensinaram

- **Migration falhando sem mensagem:** a causa era o `.env` salvo com final de
  linha do Windows (CRLF), que gravou a senha do banco com um caractere
  invisível. Solução: `.env` em LF e banco recriado.
- **Seed recusado pelo banco:** o nome da versão do calendário tinha 21
  caracteres numa coluna `varchar(20)`. A transação impediu que ficasse um
  calendário pela metade.
- **Arquivos gerados reformatados:** o Biome reformatava os arquivos do Drizzle;
  a pasta foi excluída do Biome.
- **Notificações no Android:** a criação do canal foi recusada no Expo Go.
  Os lembretes passaram a ser independentes da caderneta e a usar o canal
  padrão quando necessário.
- **CI na primeira execução:** barrou um erro de formatação e um import sem uso
  que tinham passado sem `pnpm check` local.

## 2. Rastreabilidade dos requisitos

Situação de cada requisito do documento de requisitos revisado no MVP.

### Funcionais

| Requisito | Situação | Onde / observação |
|---|---|---|
| RF01.1 Cadastro e login | Atendido | `modules/auth`; app `login.tsx`, `cadastro.tsx`. Login social: futuro |
| RF01.2 Perfil do usuário | Parcial | Consulta (`GET /auth/me`); edição: futuro |
| RF01.3 Recuperação de acesso | Futuro | Tabela `codigos_recuperacao` pronta |
| RF02.1 Cadastro da criança | Parcial | `modules/criancas`; foto: futuro |
| RF02.2 Cálculo de idade | Atendido | `utils/datas.ts` (com testes) |
| RF02.3 Compartilhamento familiar | Futuro | Modelo pronto (`responsaveis_crianca` com papéis) |
| RF02.4 Transferência de propriedade | Futuro | O banco bloqueia excluir usuário com vínculo (`RESTRICT`) |
| RF03.1 Calendário mestre versionado | Atendido | `calendarios`, `doses_vacina`; carga simplificada no seed |
| RF03.2 Cronograma personalizado | Atendido | `caderneta/status.ts` (inclui intervalo entre doses) |
| RF03.3 Status da dose | Parcial | Aplicada, Prevista, Pendente, Atrasada, Perdida; Agendada: futuro |
| RF03.4 Vacinas particulares | Futuro | — |
| RF04.1 Registro da aplicação | Atendido | `modules/aplicacoes`; app `registrar.tsx` |
| RF04.2 Comprovante em foto | Futuro | — |
| RF04.3 Histórico e edição | Parcial | Histórico na caderneta; edição/exclusão: futuro |
| RF05.1 Lembretes de doses | Atendido | `apps/mobile/src/lembretes.ts` |
| RF05.2 Lembretes de atrasadas | Futuro | — |
| RF05.3 Campanhas | Futuro | — |
| RF06.1 PDF da caderneta | Futuro | — |
| RF06.2 Resumo de cobertura | Parcial | Resumo por status na caderneta; percentual: futuro |
| RF07.1 Gestão do calendário | Atendido | Via seed, como previsto para o MVP |
| RF07.2 Gestão de campanhas | Futuro | — |

### Não funcionais

| Requisito | Situação | Onde / observação |
|---|---|---|
| RNF01.1 Tempo de resposta da API | Não medido | Falta teste de carga |
| RNF01.2 Inicialização do app | Não medido | — |
| RNF01.3 Índices no banco | Atendido | Schema em `apps/api/src/db/schema` |
| RNF02.1 Cache offline | Futuro | — |
| RNF02.2 Notificações locais | Atendido | Agendadas no celular; até 20 por criança |
| RNF03.1 Autenticação e autorização | Parcial | JWT e acesso por vínculo com a criança; refresh token: futuro |
| RNF03.2 Senhas com bcrypt | Atendido | Custo 12 |
| RNF03.3 HTTPS | Futuro | Em desenvolvimento roda em HTTP na rede local |
| RNF03.4 LGPD | Parcial | Consentimento registrado e minimização de dados; exclusão de conta e criptografia em repouso: futuro |
| RNF04.1 Acessibilidade | Parcial | Fontes grandes, contraste, status com texto além da cor; sem avaliação formal |
| RNF04.2 Multiplataforma | Parcial | Testado em Android (Expo Go); iOS não testado |
| RNF05.1 Validação com Zod | Parcial | Entrada e saída na API; schemas não compartilhados com o app |
| RNF05.2 Migrations | Atendido | `apps/api/drizzle` |
| RNF05.3 Testes da regra de status | Atendido | 12 testes + pipeline de CI |
| RNF06.1 Auditoria | Futuro | Tabela `auditoria` pronta |
| RNF07.1 Backup | Futuro | — |

## 3. Limitações conhecidas

- O calendário carregado é uma **versão simplificada** do Calendário Nacional
  de Vacinação, para fins acadêmicos; deve ser conferido com a fonte oficial.
- O token vale 7 dias e não é renovado automaticamente.
- Uma vacina registrada por engano não pode ser editada nem excluída pelo app.
- Lembretes: até 20 por criança, refeitos apenas quando a caderneta é aberta.
- O app acessa a API pelo IP do computador na rede local (ambiente de
  desenvolvimento); não há implantação em servidor.
- Sem testes automatizados das rotas e do app.

## 4. Próximos passos


1. Testes de integração das rotas (cadastro, login, acesso, caderneta, aplicações).
2. Edição e exclusão de uma aplicação registrada por engano.
3. Fluxo de branches com `dev` e pull requests revisados.
4. Compartilhamento da criança com outros responsáveis.
5. Recuperação de senha e refresh token.
6. PDF da caderneta e percentual de cobertura.
7. Implantação da API com HTTPS.
