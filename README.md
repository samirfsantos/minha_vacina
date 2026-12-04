# MINHA VACINA

Aplicativo para controle e acompanhamento da caderneta de vacinação infantil.
Projeto Integrador — Sistemas de Informação — Unifacisa 2026.2

## Stack

- App: Expo (React Native)
- API: Fastify + Drizzle ORM
- Banco: PostgreSQL 18 (via Docker)
- Formatação e lint: Biome
- Monorepo: pnpm workspaces

Estado atual: MVP completo — API e app com login, crianças, caderneta com status
das doses, registro de vacinação e lembretes no celular.

## Como o sistema funciona

```
App (Expo, no celular)  --HTTP/JSON-->  API (Fastify)  -->  PostgreSQL (Docker)
```

- O **app** mostra as telas e guarda o token de login no celular.
- A **API** concentra todas as regras: valida os dados, calcula o status das
  doses e grava no banco.
- O **banco** guarda usuários, crianças, o calendário vacinal e as doses aplicadas.

Caminho de uma requisição dentro da API:

1. a **rota** recebe a chamada (`*.rotas.ts`);
2. o **schema Zod** valida os dados de entrada (`*.schemas.ts`);
3. o **serviço** aplica a regra de negócio e acessa o banco (`*.servico.ts`);
4. a resposta volta validada pelo schema de saída.

Erros são tratados num lugar só (`erros.ts`): por exemplo, e-mail repetido vira
`409 E-mail já cadastrado`, e erros inesperados viram `500` sem expor detalhes.

## Regras de negócio

**Calendário vacinal.** Cada dose tem idade mínima, idade recomendada e, em
alguns casos, idade máxima e intervalo mínimo desde a dose anterior. O
calendário é versionado: quando o Ministério da Saúde mudar o calendário, uma
nova versão é cadastrada sem alterar o histórico das crianças.

**Status de cada dose.** O status é **calculado a cada consulta**, a partir das
datas, e não é gravado no banco (um status gravado ficaria desatualizado no dia
seguinte):

- **Prevista:** a criança ainda não tem a idade mínima;
- **Pendente:** já pode tomar, e está dentro do prazo recomendado;
- **Atrasada:** passou do prazo recomendado, mas ainda pode tomar;
- **Perdida:** passou da idade máxima, não pode mais tomar;
- **Aplicada:** existe registro de aplicação.

Se a dose anterior foi aplicada com atraso, as datas da próxima dose são
empurradas pelo intervalo mínimo entre doses. "Hoje" é sempre o dia no fuso
do Brasil.

A regra fica em `apps/api/src/modules/caderneta/status.ts` e tem testes
automatizados.

**Atenção:** o calendário carregado pelo seed é uma versão simplificada para
fins acadêmicos. Antes de qualquer uso real, conferir com o Calendário Nacional
de Vacinação vigente.

## Escopo do MVP

Pronto:

- cadastro e login com token JWT (válido por 7 dias);
- cadastro e lista de crianças, com cálculo da idade;
- caderneta com datas e status de cada dose;
- registro de aplicação de dose (lote, local, profissional etc.);
- testes automatizados da regra de status;
- app: login, cadastro (com aceite dos termos), sessão salva com segurança no
  celular, lista e cadastro de crianças;
- app: caderneta com cores por status, registro de vacinação e lembretes locais
  (7 dias antes e no dia da data recomendada), que funcionam sem internet;
- pipeline de CI no GitHub Actions (formatação, tipos e testes a cada push).

Trabalho futuro (boas tarefas para contribuir):

- recuperação de senha e refresh token;
- compartilhamento da criança com outros responsáveis;
- agendamento de doses;
- edição e exclusão de uma aplicação registrada por engano;
- PDF da caderneta;
- registro de auditoria das alterações;
- testes de integração das rotas.

## Estrutura

```
minha_vacina/
├─ apps/
│  ├─ mobile/            app Expo (React Native)
│  │  ├─ app/            telas (cada arquivo é uma tela, via Expo Router)
│  │  └─ src/            acesso à API, sessão, componentes e formatação
│  └─ api/
│     ├─ drizzle/        migrations geradas (não editar à mão)
│     └─ src/
│        ├─ db/          conexão, schema das tabelas e seed
│        ├─ modules/     um módulo por assunto (rotas, schemas, serviço)
│        ├─ plugins/     autenticação
│        ├─ app.ts       monta a aplicação
│        └─ server.ts    inicia o servidor
├─ docs/            arquitetura, modelo de dados e decisões técnicas
├─ scripts/         script de teste do fluxo da API
├─ compose.yaml     banco PostgreSQL (Docker)
└─ package.json     scripts do monorepo
```

## Como rodar

Siga as etapas na ordem. Os comandos são para PowerShell (Windows).

### 1. Instalar os programas

Instale Git, Node 24 LTS, Docker Desktop e VS Code:

```powershell
winget install Git.Git
winget install OpenJS.NodeJS.LTS
winget install Docker.DockerDesktop
winget install Microsoft.VisualStudioCode
```

Feche e reabra o terminal e instale o pnpm:

```powershell
npm install -g pnpm
```

Abra o Docker Desktop uma vez e aguarde ele terminar de iniciar.

Confira (o Node deve ser v24):

```powershell
git --version
node -v
pnpm -v
docker --version
```

### 2. Configurar o Git

Use o mesmo e-mail da sua conta do GitHub:

```powershell
git config --global user.name "Seu Nome Completo"
git config --global user.email "seu-email@exemplo.com"
git config --global core.autocrlf false
git config --global init.defaultBranch main
```

### 3. Clonar o repositório

Use uma pasta fora do OneDrive (ex.: `D:\Programacao`):

```powershell
cd D:\Programacao
git clone https://github.com/samirfsantos/minha_vacina.git
cd minha_vacina
```

### 4. Instalar as dependências

```powershell
pnpm install
pnpm check
```

O `pnpm check` deve terminar sem erros.

### 5. Criar o arquivo .env

```powershell
Copy-Item .env.example .env
code .env
```

Troque `troque_esta_senha` por uma senha sua (só letras e números) nos dois
lugares em que aparece. Faça isso antes do passo 6: o banco só lê a senha na
primeira vez que é criado.

Gere um segredo para o `JWT_SECRET` e cole no lugar do texto de exemplo:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 6. Subir o banco

Com o Docker Desktop aberto:

```powershell
docker compose up -d
docker compose ps
```

O status deve aparecer como `(healthy)`.

Crie as tabelas e carregue o calendário vacinal:

```powershell
pnpm db:migrate
pnpm db:seed
```

O seed deve terminar com `13 vacinas e 25 doses`.

Para conectar pelo pgAdmin ou DBeaver: host `localhost`, porta `5433`,
usuário, senha e banco conforme o seu `.env`.

### 7. Configurar o VS Code

```powershell
code .
```

Instale a extensão Biome quando o VS Code sugerir.
A formatação ao salvar já vem configurada pelo projeto.

### 8. Rodar a API

```powershell
pnpm dev:api
```

Abra http://localhost:3333/health no navegador. Deve aparecer `{"status":"ok"}`.

Na primeira execução, o Firewall do Windows pergunta se permite o acesso:
autorize apenas em redes privadas. Isso é necessário para o celular acessar
a API mais adiante.

O servidor reinicia sozinho ao salvar um arquivo. Para parar: `Ctrl+C`.

Documentação interativa (Swagger): http://localhost:3333/docs

Rotas disponíveis:

- `POST /auth/cadastro` — cria a conta (nome, email, senha, aceiteTermos)
- `POST /auth/login` — devolve o token de acesso
- `GET /auth/me` — dados do usuário logado (exige o token)
- `POST /criancas` — cadastra uma criança (exige o token)
- `GET /criancas` — lista as crianças do usuário
- `GET /criancas/:id` — detalha uma criança, com a idade
- `GET /criancas/:id/caderneta` — doses, datas e status (Prevista, Pendente,
  Atrasada, Perdida, Aplicada)
- `POST /criancas/:id/aplicacoes` — registra a aplicação de uma dose

### 9. Rodar o app no celular

Pré-requisitos: o app **Expo Go** instalado no celular, e o celular na **mesma
rede Wi-Fi** do computador.

Descubra o IPv4 do computador (adaptador Wi-Fi ou Ethernet):

```powershell
ipconfig
```

Crie o `.env` do app e coloque o seu IP:

```powershell
Copy-Item apps/mobile/.env.example apps/mobile/.env
code apps/mobile/.env
```

Exemplo: `EXPO_PUBLIC_API_URL=http://192.168.1.70:3333`

Com a API rodando (passo 8), em outro terminal:

```powershell
pnpm dev:mobile
```

Abra o Expo Go e escaneie o QR code do terminal (no iPhone, pela câmera).
Na primeira vez, autorize o Firewall do Windows em redes privadas.

## Como testar

- **Testes automatizados:** `pnpm test` (regra de datas e status das doses).
- **Fluxo completo da API:** com a API rodando, em outro terminal:

  ```powershell
  powershell -ExecutionPolicy Bypass -File .\scripts\testar-api.ps1
  ```

  Cadastra um usuário e uma criança, mostra a caderneta, registra uma dose e
  confere os erros esperados (409 e 401).
- **Lembretes:** na caderneta de uma criança, toque em "Testar lembrete em 10 segundos"
  e aguarde a notificação no celular.
- **Automático no GitHub:** a cada push, o pipeline de CI (aba **Actions** do
  repositório) roda o Biome, a verificação de tipos e os testes.
- **Manual:** pelo Swagger em http://localhost:3333/docs (faça login, clique em
  **Authorize** e cole o token).

## Comandos do dia a dia

- `git pull` — baixa as alterações do grupo (rode antes de começar)
- `pnpm install` — atualiza as dependências após um pull
- `pnpm check` — verifica o código (rode antes de cada commit)
- `pnpm check:fix` — corrige a formatação automaticamente
- `pnpm dev:api` — roda a API em modo de desenvolvimento
- `pnpm dev:mobile` — roda o app (abre o QR code para o Expo Go)
- `pnpm --filter @minha-vacina/api typecheck` — verifica os tipos da API
- `pnpm --filter @minha-vacina/mobile typecheck` — verifica os tipos do app
- `pnpm test` — roda os testes automatizados
- `docker compose up -d` — liga o banco
- `docker compose stop` — desliga o banco (mantém os dados)
- `docker compose down -v` — APAGA o banco inteiro
- `pnpm db:migrate` — aplica as migrations pendentes (rode após um pull)
- `pnpm db:seed` — carrega o calendário vacinal
- `pnpm db:studio` — abre o banco no navegador

## Como criar um módulo novo na API

Use o módulo `criancas` como modelo. Cada módulo tem três arquivos:

```
apps/api/src/modules/<nome>/
├─ <nome>.schemas.ts   schemas Zod de entrada e saída
├─ <nome>.servico.ts   regras de negócio e acesso ao banco
└─ <nome>.rotas.ts     rotas (chamam o serviço)
```

Depois, registre as rotas em `apps/api/src/app.ts`:

```ts
app.register(nomeRotas, { prefix: '/nome' })
```

Regras do projeto:

- rota não acessa o banco direto: isso é papel do serviço;
- erro de regra de negócio: `throw new ErroDeNegocio(status, 'mensagem')`;
- rota que exige login: `app.addHook('preHandler', autenticar)` no plugin;
- o banco só muda por migration: altere o schema em `src/db/schema/`, rode
  `pnpm db:generate`, **confira o SQL gerado** e rode `pnpm db:migrate`.

## Documentação

- [docs/arquitetura.md](docs/arquitetura.md) — modelo de dados, arquitetura do app,
  qualidade (testes e CI) e decisões técnicas.
- [docs/desenvolvimento.md](docs/desenvolvimento.md) — o projeto do início ao fim:
  linha do tempo, rastreabilidade dos requisitos, limitações e próximos passos.
- [docs/roteiro-apresentacao.md](docs/roteiro-apresentacao.md) — roteiro da
  demonstração e perguntas prováveis.
- [site/index.html](site/index.html) — página de apresentação do projeto, publicada na Vercel.

## Antes de cada commit

```powershell
pnpm check:fix
pnpm --filter @minha-vacina/api typecheck
pnpm --filter @minha-vacina/mobile typecheck
pnpm check
git status
```

## Padrão de commits

`tipo(escopo): descrição`

- Tipos: feat, fix, docs, refactor, test, chore
- Escopos: api, mobile, shared
- Exemplo: `feat(api): adiciona cadastro de criança`

## Problemas comuns

- **pnpm não é reconhecido:** feche todos os terminais e abra de novo.
- **"running scripts is disabled":** rode
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **Erro de conexão do Docker:** abra o Docker Desktop e aguarde iniciar.
- **"no configuration file provided" ou "No projects matched the filters":**
  o terminal não está na pasta do projeto. Use o terminal do VS Code.
- **Biome acusa erro de formatação com `␍`:** o arquivo foi salvo com final de
  linha do Windows. Rode `pnpm check:fix`.
- **"password authentication failed":** a senha do `.env` mudou depois de o banco
  ser criado. Rode `docker compose down -v` e `docker compose up -d`
  (isso apaga os dados locais).
- **"Variáveis de ambiente inválidas" ao rodar a API:** falta alguma variável no
  `.env` (compare com o `.env.example`).
- **"relation ... does not exist":** as tabelas não foram criadas. Rode `pnpm db:migrate`.
- **App mostra "Não foi possível conectar à API":** confira se a API está
  rodando, se o IP em `apps/mobile/.env` é o atual (ele pode mudar ao trocar de
  rede) e se o celular está no mesmo Wi-Fi. Depois de mudar o `.env`, reinicie
  o `pnpm dev:mobile`.
- **Todos os arquivos aparecem como modificados:** confira o passo 2
  (`core.autocrlf false`).

## Equipe

Adnan Medeiros Bezerra, Cristian Vieira Silva Lins, Pedro Lucas da Silva,
Samir Freitas dos Santos, Victor David Inocêncio dos Santos

Orientador: Prof. Genilson Medeiros Martins