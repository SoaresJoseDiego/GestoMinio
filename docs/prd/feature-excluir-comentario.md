# PRD — Excluir o próprio comentário

> Tipo: PRD de feature · Data: 2026-12-31
> **Status:** Aguardando implementação
>
> <!-- Valores possíveis: "Aguardando implementação" | "Implementada". Atualize para "Implementada" quando todas as specs estiverem concluídas. -->

## 1. Visão geral

Moradores e funcionários passam a poder excluir um comentário que eles mesmos escreveram em uma ocorrência, enquanto ela estiver Aberta ou Em andamento. O comentário some da conversa para todos, e quem excluiu não consegue recuperá-lo.

Este documento complementa o [PRD inicial](condominio-app.md). As regras RN01 a RN16 citadas aqui estão na seção 7 dele.

### O que muda em relação ao PRD inicial

Nos pontos abaixo, este PRD prevalece:

| Trecho do PRD inicial | Dizia | Passa a valer |
| --- | --- | --- |
| Suposição S8 | Ninguém edita nem exclui comentários | O autor pode excluir o próprio; ninguém edita |
| Seção 6 | Remoção de comentários fora do escopo | Só a moderação continua fora do escopo |
| Spec 08, estados | Comentários não mudam depois de publicados | Um comentário publicado pode ser excluído pelo autor |

### Decisões confirmadas

| Tema | Decisão |
| --- | --- |
| Quem exclui | Morador e funcionário, cada um só o que escreveu pessoalmente |
| Efeito | O comentário é ocultado; o registro fica guardado com a data da exclusão |
| Recuperação | Quem excluiu não consegue recuperar; não há opção de restaurar no sistema |
| Na conversa | O comentário some por completo, sem aviso no lugar |
| Quando | Só com a ocorrência Aberta ou Em andamento |
| Reabertura | Vale o status atual; reabrir libera a exclusão de novo |
| Confirmação | A exclusão pede confirmação em um diálogo |
| Ocorrência encerrada | A opção de excluir some, e uma linha discreta explica o motivo a quem tem comentário próprio ali |

### Suposições a validar

Estes pontos não foram decididos um a um. Valem como padrão até que alguém decida o contrário.

- **S1.** Excluir de novo um comentário já excluído pelo próprio autor, como em duas abas, conta como sucesso.
- **S2.** Repetir o envio de um comentário já excluído não o traz de volta.
- **S3.** Tentar excluir o comentário de outra pessoa ou um que não existe dá a mesma resposta: comentário não encontrado.
- **S4.** Se a exclusão falhar, o diálogo continua aberto com o erro, e a pessoa pode tentar de novo ou voltar.
- **S5.** Depois da exclusão, o sistema mostra uma confirmação breve.

### Riscos aceitos

- **Exclusão invisível.** Ninguém percebe na tela que um comentário foi excluído, e uma resposta a ele pode perder o sentido.
- **Acesso só com o email.** Quem entrar com o email de um morador pode excluir os comentários dele. A recuperação exige acesso direto ao banco.
- **Contorno pela equipe.** Um funcionário pode reabrir a ocorrência, excluir o próprio comentário e encerrá-la de novo.
- **Engano após o encerramento.** Um comentário publicado em ocorrência encerrada só pode ser excluído se a equipe reabri-la.
- **O texto continua guardado.** Se alguém publicar um dado pessoal por engano, a remoção definitiva ainda é manual, no banco.

## 2. Problema que resolve

Hoje, um comentário publicado por engano, na ocorrência errada ou com erro, fica visível a todos os moradores e à equipe. O autor não pode fazer nada, e a remoção depende de alguém com acesso ao banco.

## 3. Público-alvo

- **Moradores ativos** que comentam em ocorrências, usando principalmente o celular.
- **Funcionários** que respondem pelo dashboard, usando principalmente o computador.

## 4. Objetivo do recorte atual

Permitir que o autor retire da conversa o próprio comentário, com segurança e sem perder o registro guardado.

## 5. Funcionalidades

**Essenciais:**

- Excluir o próprio comentário, nas duas áreas.
- Confirmar antes de excluir.
- Impedir a exclusão de comentários de outras pessoas e em ocorrências encerradas.
- Explicar por que não é possível excluir em uma ocorrência encerrada.

**Desejáveis:**

- Nenhuma neste recorte.

## 6. Fora do escopo

- Editar comentários.
- Moderar, ou seja, excluir comentários de outra pessoa, inclusive entre funcionários.
- Desfazer, restaurar ou consultar comentários excluídos pelo sistema.
- Apagar definitivamente o texto guardado.
- Avisar na conversa ou notificar alguém sobre uma exclusão.
- Excluir vários comentários de uma vez.
- Editar ou excluir ocorrências (RN12).
- Guardar o histórico de status.

## 7. Regras de negócio

A numeração continua a do PRD inicial.

- **RN17:** Só o autor exclui um comentário. O autor é a pessoa da sessão, nunca um dado enviado pela tela (RN11).
- **RN18:** Entre funcionários, vale a conta de quem escreveu, embora todos apareçam como "Equipe do condomínio" (RN14).
- **RN19:** A exclusão só é aceita se a ocorrência estiver Aberta ou Em andamento no momento em que é processada.
- **RN20:** Um comentário excluído não é mostrado a ninguém nem enviado ao navegador, em nenhuma das áreas.
- **RN21:** O registro excluído permanece guardado, com seu conteúdo e a data da exclusão.
- **RN22:** O sistema não oferece forma de restaurar um comentário excluído.
- **RN23:** Excluir um comentário não altera o status da ocorrência nem a data da última mudança de status.
- **RN24:** O navegador recebe apenas a indicação de que um comentário pertence a quem está vendo, sem identificador do autor. Isso vale também para os comentários da equipe.

## 8. Fluxos principais

### Fluxo 1 — Autor exclui um comentário

1. A pessoa abre uma ocorrência Aberta ou Em andamento.
2. Escolhe excluir em um comentário seu.
3. Lê o aviso e confirma.
4. O comentário some da conversa.

### Fluxo 2 — Autor desiste

1. A pessoa escolhe excluir em um comentário seu.
2. Escolhe Voltar no diálogo.
3. O comentário continua na conversa.

### Fluxo 3 — Ocorrência encerrada

1. A pessoa abre uma ocorrência Resolvida ou Cancelada em que comentou.
2. Não vê a opção de excluir e lê a explicação.
3. Se a equipe reabrir a ocorrência, a opção volta a aparecer.

## 9. Critérios de aceite

- O morador e o funcionário conseguem excluir um comentário próprio em ocorrência Aberta ou Em andamento.
- O sistema não deve permitir excluir o comentário de outra pessoa, mesmo por fora da tela.
- O sistema não deve permitir excluir em ocorrência Resolvida ou Cancelada, mesmo por fora da tela.
- O sistema não deve excluir sem confirmação.
- O sistema não deve enviar ao navegador comentários excluídos nem o identificador do autor.
- O sistema deve manter guardado o registro do comentário excluído.
- Quando a exclusão falha, o sistema deve avisar e manter o comentário na conversa.
- Quando uma ocorrência é reaberta, o sistema deve voltar a permitir a exclusão.

## 10. Stack

A mesma do projeto, sem nenhuma tecnologia nova: Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zod e Supabase.

## 11. Justificativa da stack

O projeto já tem tudo o que a funcionalidade precisa: sessões separadas por área, registro de quem escreveu cada comentário, atualização da conversa sem recarregar a página e um padrão de diálogo de confirmação.

## 12. Fases de construção

### Fase 1 — Regra de exclusão

Objetivo: garantir quem pode excluir, quando e o que acontece com o registro.
Specs:

- Spec 01 — Exclusão protegida do próprio comentário

### Fase 2 — Uso nas telas

Objetivo: oferecer a exclusão na conversa das duas áreas.
Specs:

- Spec 02 — Excluir comentário na conversa

## 13. Specs funcionais detalhadas

> Cada spec deve ser lida junto com as dependências citadas. RN01 a RN16 estão na seção 7 do [PRD inicial](condominio-app.md); RN17 a RN24 e as suposições S1 a S5, neste documento.

### Spec 01 — Exclusão protegida do próprio comentário

- **Fase:** 1 — Regra de exclusão
- **Objetivo (o quê):** Fazer o sistema aceitar a exclusão de um comentário apenas quando pedida pelo autor, em ocorrência não encerrada, e deixar de entregá-lo nas leituras.
- **Intenção (por quê):** A exclusão não tem volta para o autor e mexe em uma conversa pública. A proteção precisa estar no servidor, porque esconder um botão não basta (RN05).
- **Contexto:** Os comentários já registram o morador ou o funcionário que os escreveu. A leitura da conversa hoje entrega só o nome do autor e se ele é da equipe. O servidor não tem permissão para alterar nem apagar comentários, e um teste do projeto garante isso.
- **Atores:** Morador ativo e funcionário autenticado.
- **Descrição do comportamento:** Ao receber um pedido de exclusão, o sistema identifica a pessoa pela sessão, confere se o comentário é dela e se a ocorrência está Aberta ou Em andamento e registra a data da exclusão. A partir daí, o comentário deixa de aparecer em qualquer leitura da conversa. A leitura passa também a indicar, em cada comentário, se ele pertence a quem está vendo.
- **Entradas e saídas:** Entram a ocorrência e o comentário escolhido; o autor vem da sessão. Sai a confirmação da exclusão ou o motivo da recusa. Na leitura, sai a conversa sem os excluídos, com a indicação de comentário próprio.
- **Dados/entidades envolvidos (conceitual):** Comentário: ocorrência, autor, texto, data de publicação e, agora, data de exclusão, vazia enquanto ele estiver publicado. Ocorrência: status atual.
- **Estados e transições:** Publicado → Excluído. Não há transição de volta pelo sistema.
- **Regras de negócio:** RN01, RN02, RN04, RN05, RN11, RN14 e RN17 a RN24.
- **Validações:**
  - A sessão deve ser válida para a área em que o pedido foi feito.
  - A ocorrência e o comentário informados devem ter formato válido.
  - O comentário deve pertencer à ocorrência informada e à pessoa da sessão.
  - A ocorrência deve estar Aberta ou Em andamento.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa pede a exclusão de um comentário seu.
  2. O sistema confere a sessão, a autoria e o status.
  3. O sistema registra a exclusão e responde com sucesso.
- **Casos de borda e erros:**
  - Comentário de outra pessoa ou inexistente: recusa com a mesma mensagem, "Este comentário não foi encontrado." (S3).
  - Funcionário tentando excluir o comentário de um colega: recusado da mesma forma.
  - Comentário já excluído pelo próprio autor: responde com sucesso e mantém a data original, mesmo que a ocorrência já esteja encerrada (S1).
  - Ocorrência encerrada: recusa e informa que comentários não podem ser excluídos depois do encerramento.
  - Encerramento e exclusão ao mesmo tempo: se o encerramento for concluído primeiro, a exclusão é recusada. Nenhuma exclusão é registrada depois do encerramento.
  - Sessão encerrada ou morador desativado: nada é excluído e o sistema pede nova entrada.
  - Conta do funcionário removida: o comentário dele fica sem autor identificável, e ninguém pode excluí-lo pelo sistema.
  - Repetição do envio de um comentário já excluído: não publica de novo nem devolve o comentário como publicado (S2).
  - Falha ao gravar: o comentário permanece publicado e a resposta não traz detalhes técnicos.
- **Impacto no existente:** Altera o que a leitura da conversa entrega nas duas áreas e o tratamento de envio repetido. O servidor passa a poder registrar a data de exclusão, mas continua sem poder apagar comentários ou alterar texto, autor e data de publicação.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador ativo e um comentário seu em ocorrência Aberta, Quando pede a exclusão, Então o comentário deixa de ser entregue a moradores e à equipe.
  - Dado um funcionário e um comentário seu em ocorrência Em andamento, Quando pede a exclusão, Então ela é aceita.
  - Dado um morador, Quando tenta excluir o comentário de outro morador ou da equipe por fora da tela, Então o pedido é recusado e o comentário permanece.
  - Dado um funcionário, Quando tenta excluir o comentário de um colega, Então o pedido é recusado.
  - Dado uma ocorrência Resolvida ou Cancelada, Quando o autor pede a exclusão, Então o pedido é recusado com o motivo.
  - Dado uma ocorrência Resolvida que foi reaberta, Quando o autor pede a exclusão, Então ela é aceita.
  - Dado um comentário excluído, Quando o registro é consultado no banco, Então o conteúdo e a data da exclusão estão guardados.
  - Dado um comentário já excluído, Quando o autor repete o pedido, Então recebe sucesso e a data original não muda.
  - Dado um comentário excluído, Quando seu envio original é repetido, Então ele não volta à conversa.
  - Dado um morador, Quando carrega a conversa, Então recebe a indicação dos próprios comentários e nenhum identificador de autor.
  - Dado o acesso usado pelo servidor, Quando se tenta apagar um comentário ou alterar seu texto, Então o banco recusa.
- **Definição de pronto:** As regras valem nas duas áreas mesmo sem passar pela tela, com testes automatizados de autoria, status, permissões do banco, repetição e leitura sem excluídos.
- **Dependências:** Nenhuma spec deste PRD. Usa as sessões, os comentários e os status já implementados.
- **Fora do escopo desta spec:** Botão, diálogo e mensagens na tela, que ficam na Spec 02; restauração, moderação e remoção definitiva.

### Spec 02 — Excluir comentário na conversa

- **Fase:** 2 — Uso nas telas
- **Objetivo (o quê):** Oferecer a exclusão nos comentários próprios, com confirmação, retorno claro e explicação quando a ocorrência está encerrada.
- **Intenção (por quê):** Permitir que a pessoa corrija um engano sozinha, sem excluir por acidente e sem achar que a falta da opção é um defeito.
- **Contexto:** A conversa fica no detalhe da ocorrência e é igual nas duas áreas. O detalhe já conhece o status atual. O sistema já usa diálogos de confirmação para cancelar uma ocorrência e desativar um morador, e esta spec segue o mesmo padrão.
- **Atores:** Morador ativo e funcionário autenticado.
- **Descrição do comportamento:** Em ocorrência Aberta ou Em andamento, cada comentário próprio mostra a opção de excluir. Ao escolhê-la, a pessoa vê o diálogo:

  > **Excluir este comentário?**
  > Ele deixará de aparecer para os moradores e a equipe. Você não poderá recuperá-lo.
  > [Voltar] [Excluir]

  Ao confirmar, o comentário some depois que o servidor aceita, sem recarregar a página. Em ocorrência Resolvida ou Cancelada, a opção não aparece. Se a pessoa tiver algum comentário próprio na conversa, vê uma única linha discreta: "Comentários não podem ser excluídos depois que a ocorrência é encerrada."
- **Entradas e saídas:** Entram a escolha do comentário e a confirmação. Saem a conversa atualizada e uma confirmação breve (S5) ou uma mensagem de erro.
- **Dados/entidades envolvidos (conceitual):** Comentário e a indicação de que é próprio, entregue pela Spec 01. Ocorrência: status atual.
- **Estados e transições:** Diálogo fechado → aberto → excluindo → fechado, em caso de sucesso, ou aberto com erro, em caso de falha.
- **Regras de negócio:** RN05, RN13, RN14 e RN17 a RN24.
- **Validações:** A tela só oferece a opção em comentário próprio e ocorrência não encerrada. O servidor confere tudo de novo, conforme a Spec 01.
- **Fluxo do usuário (passo a passo):**
  1. Abre a ocorrência e encontra o próprio comentário.
  2. Escolhe excluir.
  3. Lê o aviso e confirma.
  4. Vê a conversa sem o comentário.
- **Casos de borda e erros:**
  - Desistência: Voltar fecha o diálogo e nada muda.
  - Exclusão em andamento: os botões ficam desativados e o diálogo não fecha, para evitar pedido repetido.
  - Falha de conexão ou do servidor: o comentário continua visível e o diálogo mostra o erro (S4).
  - Ocorrência encerrada com a tela aberta: a exclusão é recusada com o motivo, o comentário continua visível, e o status e a conversa se atualizam para refletir o encerramento.
  - Sessão encerrada: segue o comportamento já usado nos envios, com aviso e nova entrada.
  - Último comentário excluído: volta a mensagem "Ainda não há comentários. Escreva o primeiro."
  - Texto de novo comentário em digitação: é preservado durante e após a exclusão.
  - Outra pessoa com a conversa aberta: deixa de ver o comentário na próxima atualização, pois não há tempo real.
- **Impacto no existente:** Acrescenta a opção, o diálogo e a linha explicativa à conversa das duas áreas. Escrever comentários e mudar o status continuam como hoje. O PRD inicial e os documentos de visão geral e de arquitetura devem ser atualizados com o novo comportamento.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador em ocorrência Aberta, Quando vê a conversa, Então a opção de excluir aparece só nos comentários dele.
  - Dado um funcionário, Quando vê vários comentários da "Equipe do condomínio", Então a opção aparece só nos que ele escreveu.
  - Dado um comentário próprio, Quando a pessoa confirma a exclusão, Então ele some sem recarregar a página e sem deixar aviso no lugar.
  - Dado o diálogo aberto, Quando a pessoa escolhe Voltar, Então o comentário permanece.
  - Dado uma falha no servidor, Quando a exclusão é confirmada, Então o erro aparece e o comentário permanece.
  - Dado uma ocorrência Resolvida ou Cancelada com comentário próprio, Quando a pessoa vê a conversa, Então não há opção de excluir e a linha explicativa aparece uma vez.
  - Dado uma ocorrência encerrada sem comentário próprio, Quando a pessoa vê a conversa, Então a linha explicativa não aparece.
  - Dado que a equipe encerrou a ocorrência com a tela do morador aberta, Quando ele confirma a exclusão, Então vê o motivo da recusa e o comentário permanece.
  - Dado que o único comentário foi excluído, Quando a conversa se atualiza, Então aparece o convite para escrever o primeiro.
  - Dado o uso só com teclado ou leitor de tela, Quando a pessoa exclui um comentário, Então consegue identificar a opção, confirmar e continuar na conversa sem perder a posição do foco.
- **Definição de pronto:** A exclusão funciona nas duas áreas, em celular e computador, com todos os estados cobertos por testes de tela e a documentação atualizada.
- **Dependências:** Spec 01 — exclusão protegida e indicação de comentário próprio.
- **Fora do escopo desta spec:** Edição, desfazer, moderação, aviso de comentário excluído e atualização em tempo real.

## 14. Ordem recomendada de implementação

1. Spec 01 — Exclusão protegida do próprio comentário
2. Spec 02 — Excluir comentário na conversa

A Spec 01 vem primeiro porque define quem pode excluir e informa à tela quais comentários são próprios. Assim, a opção só chega ao usuário quando a proteção já existe.
