# MINHA VACINA

Aplicativo para controle e acompanhamento da caderneta de vacinação infantil.
Projeto Integrador — Sistemas de Informação — Unifacisa 2026.2

## Stack

- App: Expo (React Native)
- API: Fastify + Drizzle ORM
- Banco: PostgreSQL 18 (via Docker)
- Formatação e lint: Biome
- Monorepo: pnpm workspaces

Estado atual: ambiente, banco e esqueleto da API configurados. O app ainda não foi criado.

## Estrutura

```
minha_vacina/
├─ apps/
│  └─ api/          API Fastify (TypeScript)
├─ docs/            documentação e modelo do banco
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

Troque `troque_esta_senha` por uma senha sua e salve. Faça isso antes do passo 6:
o banco só lê a senha na primeira vez que é criado.

### 6. Subir o banco

Com o Docker Desktop aberto:

```powershell
docker compose up -d
docker compose ps
```

O status deve aparecer como `(healthy)`.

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

## Comandos do dia a dia

- `git pull` — baixa as alterações do grupo (rode antes de começar)
- `pnpm install` — atualiza as dependências após um pull
- `pnpm check` — verifica o código (rode antes de cada commit)
- `pnpm check:fix` — corrige a formatação automaticamente
- `pnpm dev:api` — roda a API em modo de desenvolvimento
- `pnpm --filter @minha-vacina/api typecheck` — verifica os tipos da API
- `docker compose up -d` — liga o banco
- `docker compose stop` — desliga o banco (mantém os dados)
- `docker compose down -v` — APAGA o banco inteiro

## COmandos de checagem

- pnpm check:fix
- pnpm --filter @minha-vacina/api typecheck
- pnpm check
- git status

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
- **Todos os arquivos aparecem como modificados:** confira o passo 2
  (`core.autocrlf false`).

## Equipe

Adnan Medeiros Bezerra, Cristian Vieira Silva Lins, Pedro Lucas da Silva,
Samir Freitas dos Santos, Victor David Inocêncio dos Santos

Orientador: Prof. Genilson Medeiros Martins