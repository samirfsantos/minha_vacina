# Roteiro de apresentação — MINHA VACINA

## Antes de começar (10 minutos antes)

1. Notebook e celular na **mesma rede Wi-Fi**. Se a rede for outra, confira o IP
   (`ipconfig`) e atualize `apps/mobile/.env`.
2. Abra o **Docker Desktop** e aguarde iniciar.
3. Terminal 1: `docker compose up -d` e depois `pnpm dev:api`.
4. Confira http://localhost:3333/health → `{"status":"ok"}`.
5. Terminal 2: `pnpm dev:mobile` e abra o app no **Expo Go**.
6. Deixe abertas no navegador: o Swagger (http://localhost:3333/docs) e a aba
   **Actions** do repositório no GitHub.
7. Deixe uma conta já criada e uma criança cadastrada com cerca de 5 meses de
   idade (a caderneta mostra status variados). Assim, se a rede falhar no
   cadastro ao vivo, a demonstração continua.

## Demonstração (cerca de 10 minutos)

**1. O problema (1 min).** Pais esquecem datas de vacinação; o app centraliza a
caderneta, mostra o que está pendente ou atrasado e lembra as próximas doses.

**2. Cadastro e login (1 min).** Criar conta mostrando o aceite dos termos
(LGPD). Comentar que a senha é gravada como hash bcrypt.

**3. Criança e caderneta (3 min).** Cadastrar uma criança e abrir a caderneta:

- resumo no topo (quantas aplicadas, atrasadas, que podem ser tomadas...);
- cada status com cor **e** texto;
- exemplo de **Perdida**: Rotavírus, que tem idade máxima;
- a fonte do calendário no rodapé.

Ponto a destacar: o status **não é gravado**, é calculado a cada consulta.

**4. Registro de vacinação (1 min).** Registrar uma dose atrasada e mostrar que
ela volta como **Aplicada**.

**5. Lembrete (1 min).** Tocar em "Testar lembrete em 10 segundos", bloquear o
celular e mostrar a notificação. Explicar que os lembretes reais são agendados
7 dias antes e no dia, e funcionam sem internet.

**6. Por dentro (3 min).**

- Swagger: as rotas e a documentação gerada a partir dos schemas;
- arquitetura: app → API → banco (README, "Como o sistema funciona");
- testes: rodar `pnpm test` (12 testes passando);
- pipeline de CI verde na aba Actions;
- rastreabilidade dos requisitos (`docs/desenvolvimento.md`).

## Perguntas prováveis

**Por que o status das doses não fica gravado no banco?**
Porque depende da data de hoje: um status gravado ficaria desatualizado no dia
seguinte. O banco guarda os fatos (nascimento, regras, aplicações) e a API
calcula o status a cada consulta.

**E se o Ministério da Saúde mudar o calendário?**
O calendário é versionado. Uma nova versão é cadastrada sem alterar as regras
que as crianças já seguem.

**Por que aplicativo e não site?**
O problema é o esquecimento. O app agenda lembretes no próprio celular, que
funcionam sem internet; num site, isso dependeria de notificações enviadas por
um servidor.

**Como as senhas e os dados são protegidos?**
Senhas com hash bcrypt; token de acesso JWT guardado criptografado no celular;
cada usuário só acessa as crianças às quais está vinculado (as outras respondem
"não encontrada"); consentimento LGPD registrado com a versão do termo.

**O que é testado?**
A regra central (datas e status das doses) tem 12 testes automatizados, que o
pipeline de CI roda a cada push. As rotas foram validadas manualmente pelo
Swagger e por um script de teste; testes de integração são o próximo passo.

**Os dados do calendário são oficiais?**
É uma versão simplificada do Calendário Nacional de Vacinação, para fins
acadêmicos. O sistema registra a fonte e deve ser conferido com o calendário
oficial antes de qualquer uso real.

**O que ficou de fora do MVP?**
Está em `docs/desenvolvimento.md`: compartilhamento familiar, recuperação de
senha, PDF, edição de registros, entre outros. Foram cortes conscientes para
entregar o fluxo principal funcionando de ponta a ponta.

**Por que Docker só para o banco?**
Para que todos usem o mesmo PostgreSQL com um comando. A API roda direto no
Node para recarregar rápido durante o desenvolvimento; containerizá-la fica para
a implantação.
