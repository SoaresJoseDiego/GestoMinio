# Arquitetura

> Última atualização: 2026-12-31

Como o Gesto-minio funciona por dentro. Para o que o produto faz, veja [project-overview.md](project-overview.md). Para instalar e rodar, veja o [README](../README.md).

## Stack

| Uso | Tecnologia |
| --- | --- |
| Aplicação | Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 5 |
| Interface | Tailwind CSS 4.3.3, shadcn/ui, Radix UI, lucide-react |
| Formulários e validação | React Hook Form 7, Zod 4 |
| Leituras no navegador | TanStack Query 5 |
| Banco, login da equipe e fotos | Supabase (Postgres, Auth e Storage) |
| Tratamento de imagens | sharp |
| Testes | Jest 30, React Testing Library, `pg` |

O Supabase é o único serviço externo usado em execução. O [next.config.ts](../next.config.ts) liga `cacheComponents`, `partialPrefetching` e o React Compiler. Por causa do `cacheComponents`, o que depende da requisição fica dentro de `<Suspense>`.

## Pastas

```text
src/
  proxy.ts              Renova a sessão da equipe e redireciona quem não tem sessão
  app/
    page.tsx            Entrada do morador
    login/              Entrada da equipe
    ocorrencias/        Área do morador
    dashboard/          Área da equipe: ocorrencias/ e moradores/
    api/equipe/         Leituras da equipe
    api/morador/        Leituras do morador
  components/           Componentes comuns; ui/ guarda os do shadcn
  hooks/                Hooks comuns
  lib/
    auth/               Sessões das duas áreas
    occurrences/        Regras e consultas de ocorrências
    schemas/            Validações Zod, usadas no navegador e no servidor
    supabase/           Clientes e tipos gerados do banco
supabase/migrations/    SQL numerado
tests/                  unit/, components/ e database/
```

Cada rota guarda o que é só dela em `_components/`, `actions/` (escritas) e `data-access/` (leituras com sessão conferida). O que as duas áreas usam fica em `src/components/occurrences/` e `src/lib/occurrences/`.

## Leitura

```text
Página (servidor) ─ confere a sessão ─ prefetch ──┐
                                                  ├─ data-access ─ lib ─ banco
Navegador (TanStack Query) ─ Route Handler GET ───┘
```

1. A página confere a sessão e chama `prefetch`, para a tela já abrir com dados.
2. No navegador, o TanStack Query assume e atualiza pelos Route Handlers em `/api`.
3. Os dois caminhos usam a mesma função de `data-access/`, que confere a sessão de novo.

As consultas `query*` de `src/lib/occurrences/` **não** conferem a sessão. Chame-as sempre por `data-access/`.

### Rotas de leitura

| Rota | Entrega |
| --- | --- |
| `/api/{equipe,morador}/ocorrencias` | Página da lista, com `status`, `categoria` e `pagina` |
| `/api/{equipe,morador}/ocorrencias/[codigo]` | Detalhe; só a equipe recebe o contato |
| `/api/{equipe,morador}/ocorrencias/[codigo]/comentarios` | Conversa completa |
| `/api/{equipe,morador}/ocorrencias/[codigo]/foto` | Foto em WebP |
| `/api/equipe/totais` | Números dos cartões |
| `/api/equipe/moradores` | Página de moradores, com busca |

`[codigo]` é só o número, como `1001`. As falhas são 401 (`sem_sessao`), 404 (`nao_encontrado`) e 500 (`indisponivel`). Nenhuma resposta fica em cache HTTP.

## Escrita

Toda escrita passa por uma Server Action, que segue estes passos:

1. `runAction` envolve a action e transforma exceções em uma resposta segura para mostrar.
2. `requireStaff` ou `requireResident` confere a sessão. As actions de entrada e de saída não têm esse passo.
3. O Zod valida os dados.
4. O banco grava e aplica as próprias restrições.

A resposta é sempre um `ActionResult`: `{ ok: true, data }` ou `{ ok: false, code, message, fieldErrors? }`. No navegador, `unwrapAction` a converte no formato que o TanStack Query espera.

## Sessões e autorização

| | Equipe | Morador |
| --- | --- | --- |
| Mecanismo | Supabase Auth | Cookie próprio `gm_morador` e tabela `resident_sessions` |
| Conferência | `requireStaff` | `requireResident` |
| Duração | Definida pelo Supabase | 30 dias |
| Código | [staff.ts](../src/lib/auth/staff.ts) | [resident.ts](../src/lib/auth/resident.ts) |

- **O `proxy.ts` não autoriza ninguém.** Ele só renova a sessão da equipe e redireciona cedo. Quem autoriza são as funções `require*`, em cada página, leitura e ação.
- **O layout também não protege as páginas.** Uma página nova precisa chamar `requireStaffPage` ou `requireResidentPage`.
- **O token do morador é aleatório.** O banco guarda só o hash SHA-256 dele.
- **O acesso do morador cai na requisição seguinte** se ele for desativado ou trocar de email, pois a sessão é apagada no banco.
- **O parâmetro `next` só aceita caminhos da própria área**, o que evita redirecionar para outro site.

### Limites

As duas entradas têm limite de tentativas por IP. Fotos, ocorrências e comentários têm limite por autor da sessão. Todos usam [rate-limit.ts](../src/lib/rate-limit.ts) e a função `register_access_attempt`, com uma chave por tipo de limite. Os valores estão no [README](../README.md#acessos).

## Banco de dados

| Tabela | Guarda |
| --- | --- |
| `residents` | Moradores e sua situação |
| `resident_sessions` | Sessões abertas dos moradores |
| `access_attempts` | Tentativas de acesso e envios, para os limites, com prazo em `expires_at` |
| `occurrences` | Ocorrências e status atual |
| `comments` | Comentários, inclusive os excluídos, com a data em `deleted_at` |

As contas da equipe ficam em `auth.users`, do Supabase.

### Permissões

O RLS está ligado em todas as tabelas, **sem nenhuma política**, e `anon` e `authenticated` não têm privilégios. O navegador não lê nem grava nas tabelas. Só o servidor acessa os dados, com `createAdminClient` e a chave secreta.

Como essa chave ignora o RLS, a proteção depende da conferência de sessão no código. O banco ainda limita o próprio servidor: ele não apaga moradores, ocorrências nem comentários, em `occurrences` só altera a coluna `status` e, em `comments`, só `deleted_at`.

### Regras aplicadas pelo banco

| Regra | Como |
| --- | --- |
| Ocorrência começa como Aberta | Trigger `occurrences_start_open` |
| Status novo difere do atual; data e versão são atualizadas | Trigger `occurrences_track_status` |
| Registro da equipe tem autor ao ser criado | Triggers `*_require_staff_author` |
| Trocar o email encerra as sessões | Trigger `residents_end_sessions_on_email_change` |
| Só o autor exclui um comentário, e não com a ocorrência encerrada | Função `delete_comment` |
| Email único, sem diferenciar maiúsculas | `unique` e `check` em `residents.email` |

As funções chamadas pelo servidor são `occurrence_totals`, `search_residents` e `set_resident_active`, em [05_funcoes.sql](../supabase/migrations/05_funcoes.sql), `delete_comment`, em [08_excluir_comentario.sql](../supabase/migrations/08_excluir_comentario.sql), e `register_access_attempt` e `list_expired_pending_photos`, em [09_limites_e_limpeza.sql](../supabase/migrations/09_limites_e_limpeza.sql).

Ao mudar o banco, crie uma nova migration, rode `npm run db:push` e depois `npm run db:types`. Status e categorias existem em dois lugares: nos `check` do banco e em [constants.ts](../src/lib/occurrences/constants.ts).

## Fotos

1. O navegador pede uma URL assinada e envia o arquivo direto ao Storage, em `pendentes/<tipo>/<id do autor>/`.
2. Ao criar a ocorrência, o servidor confere o conteúdo com o sharp, corrige a rotação, reduz para até 2560 px e converte para WebP. Os metadados, como a localização, são descartados.
3. A versão final vai para `fotos/`, e a pendente é apagada.
4. A foto é entregue pelo Route Handler, que confere a sessão.

O bucket `ocorrencias` é privado e aceita JPG, PNG e WebP de até 5 MB. Fotos pendentes com mais de 24 horas são apagadas quando o mesmo autor pede outro envio e, para todos os autores, por uma tarefa de hora em hora. Nela, o `pg_cron` chama `POST /api/tarefas/fotos-pendentes`, que exige o `CRON_SECRET`. A [configuração](../README.md#limpeza-de-fotos) fica no README.

## Consistência

- **Envio repetido:** ocorrências e comentários levam um `submission_id` único. Repetir o envio devolve o registro já criado.
- **Mudança simultânea de status:** a tela envia o `status_version` que mostrava. Se ele já mudou, nada é gravado e a pessoa vê o status atual.
- **Exclusão de comentário:** a leitura ignora os excluídos e indica quais são de quem está vendo, sem enviar o id do autor. A função trava a ocorrência, para que nada seja excluído depois do encerramento.
- **Cache por pessoa:** as chaves do TanStack Query incluem a área e o usuário. Sair recarrega o navegador e descarta o cache.
- **Sessão encerrada:** em uma leitura, o [AreaProvider](../src/components/area-provider.tsx) leva à entrada. Em um envio, avisa antes, para que o texto digitado não se perca.
- **Filtros no endereço:** status, categoria e página ficam na URL. Valores inválidos viram o padrão.

## Testes

| Pasta | Cobre | Comando |
| --- | --- | --- |
| `tests/unit/` | Validações, filtros, fotos e funções isoladas | `npm test` |
| `tests/components/` | Formulários e telas | `npm test` |
| `tests/database/` | Restrições, permissões e funções do Postgres | `npm run test:db` |

Os testes de banco rodam em um Postgres real, cada um em uma transação desfeita ao final.
