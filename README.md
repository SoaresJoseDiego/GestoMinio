# Gesto-minio

> Última atualização: 2026-12-31

Sistema web para registrar e acompanhar ocorrências de um condomínio. Os requisitos estão em [docs/prd/condominio-app.md](docs/prd/condominio-app.md) e o visual, em [docs/DESIGN.md](docs/DESIGN.md).

- [Visão geral do produto](docs/project-overview.md): o que o sistema faz, para quem e quais são os limites.
- [Arquitetura](docs/architecture.md): pastas, sessões, banco, fotos e testes.

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zod e Supabase.

## Preparação

1. Instale as dependências com `npm install`.
2. Crie um projeto no [Supabase](https://supabase.com) só para desenvolvimento.
3. Em Authentication, desligue o cadastro público e o login anônimo. Crie ali as contas de funcionários.
4. Copie `.env.example` para `.env.local` e preencha.
5. Vincule o projeto e aplique o banco:

   ```bash
   npx supabase login
   npx supabase link
   npm run db:push
   npm run db:types
   ```

6. Rode `npm run dev` e abra http://localhost:3000.

## Banco de dados

Todo o SQL fica em `supabase/migrations/`, em arquivos numerados na ordem de execução (`01_`, `02_`...). O `npm run db:push` aplica só os que faltam. Depois que um arquivo for aplicado, não o edite: crie o próximo número.

## Comandos

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | Roda em desenvolvimento |
| `npm test` | Testes de unidade e de componentes |
| `npm run test:login` | Só os testes de entrada e sessão de moradores e funcionários |
| `npm run test:db` | Testes de banco; exige `SUPABASE_DB_URL` e desfaz o que grava |
| `npm run typecheck` | Confere os tipos |
| `npm run build` | Gera a versão de produção |
| `npm start` | Roda a versão gerada pelo build |
| `npm run db:push` | Aplica as migrations que faltam no projeto vinculado |
| `npm run db:types` | Gera de novo os tipos do banco em `src/lib/supabase/database.types.ts` |

Os testes de banco consomem números de ocorrência. Use um projeto novo em produção para que os códigos comecem em #OC-1001.

## Commits

As mensagens seguem o [Conventional Commits](https://www.conventionalcommits.org/pt-br/), no formato `tipo: descrição`, com a descrição em minúsculas:

```text
feat: adiciona filtro por categoria
fix(moradores): corrige busca com acento
docs: atualiza a arquitetura
```

Os tipos aceitos são `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` e `revert`.

O Husky, ativado pelo `npm install`, roda `npm test` antes de cada commit e depois confere a mensagem com o commitlint. Se um dos dois falhar, o commit não é feito.

## Acessos

- **Funcionários** entram em `/login`, com contas criadas no painel do Supabase.
- **Moradores** entram em `/`, só com o email cadastrado. A sessão dura 30 dias e termina ao sair, ao desativar o morador ou ao trocar o email dele.
- Depois de 10 tentativas sem sucesso, o endereço IP fica bloqueado por 10 minutos. As entradas de moradores e de funcionários contam em separado. Quem usa a mesma rede, como o Wi-Fi do condomínio, divide o mesmo IP.
- Em produção, `CLIENT_IP_HEADER` é obrigatório: informe o cabeçalho de IP que a hospedagem sobrescreve. Sem ele, ninguém consegue entrar, e o log do servidor mostra o motivo.

### Limites de envio

Cada autor, morador ou funcionário, pode enviar até 20 fotos e 20 ocorrências por hora, e 30 comentários a cada 10 minutos. Ao atingir o limite, espera uma hora ou 10 minutos, respectivamente. Os valores ficam em `src/lib/rate-limit.ts`.

## Limpeza de fotos

De hora em hora, o `pg_cron` do Supabase chama `/api/tarefas/fotos-pendentes`, que apaga as fotos enviadas há mais de 24 horas e nunca usadas. Para ligar:

1. Gere um segredo com `openssl rand -hex 32` e grave-o em `CRON_SECRET`, na hospedagem.
2. No SQL Editor do Supabase, grave o endereço público do sistema e o mesmo segredo:

   ```sql
   select vault.create_secret('https://seu-endereco', 'app_url');
   select vault.create_secret('o-mesmo-segredo', 'cron_secret');
   ```

Para conferir as respostas, rode `select status_code, content, created from net._http_response order by created desc;`. O banco não alcança `localhost`, então a tarefa só funciona com o sistema publicado.

## Áreas

| Endereço | Quem usa | O que oferece |
| --- | --- | --- |
| `/ocorrencias` | Moradores | Lista com filtros, abertura com foto, detalhe e comentários |
| `/dashboard/ocorrencias` | Equipe | O mesmo, mais totais, contato do autor e mudança de status |
| `/dashboard/moradores` | Equipe | Cadastro, edição, desativação e reativação de moradores |

As fotos ficam em um bucket privado, sem os metadados originais, e só são entregues a quem tem sessão.

## Nome e logo do condomínio

São provisórios. Troque os dois em `src/lib/condominium.ts` antes de publicar.
