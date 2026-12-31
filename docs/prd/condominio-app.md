# PRD — Gesto-minio: Sistema de Ocorrências do Condomínio

> Tipo: PRD inicial · Data: 2026-12-30
> **Status:** Implementada
>
> <!-- Valores possíveis: "Aguardando implementação" | "Implementada". Atualize para "Implementada" quando todas as specs estiverem concluídas. -->

## 1. Visão geral

O Gesto-minio é um sistema web para registrar e acompanhar as ocorrências de um condomínio. Tem duas áreas:

- **Área do morador:** acessada por um link, informando apenas o email. O morador vê todas as ocorrências, filtra, abre novas, acessa os detalhes e comenta.
- **Dashboard:** exclusivo dos funcionários, com email e senha. A equipe cadastra moradores, abre e acompanha ocorrências, vê os totais, muda o status e comenta.

### Decisões confirmadas

| Tema | Decisão |
| --- | --- |
| Acesso do morador | Só digitar o email cadastrado, sem senha e sem verificação |
| Cadastro de moradores | Feito somente por funcionários |
| Visibilidade | Todo morador ativo vê e comenta em todas as ocorrências |
| Status | Aberta, Em andamento, Resolvida e Cancelada |
| Categorias | Lista fixa: Manutenção, Limpeza, Segurança, Barulho, Área comum e Outros |
| Contas de funcionários | Email e senha, criadas no painel do Supabase, todas com as mesmas permissões |
| Depois de abrir a ocorrência | O morador só comenta; não edita nem exclui |
| Local | Texto livre |
| Ocorrências encerradas | Continuam aceitando comentários |
| Saída de morador | O cadastro é desativado e o histórico é mantido |
| Ações da equipe na ocorrência | Abrir, listar, filtrar, ver detalhes, mudar status e comentar |
| Totais no dashboard | Três cartões: total, abertas/em andamento e resolvidas no mês |
| Código da ocorrência | Identificador curto, como #OC-1042 |
| Cores dos status | Aberta em laranja, Em andamento em azul, Resolvida em verde e Cancelada em cinza |
| Layout do dashboard | Segue a tela de referência `docs/images/screen.png`, com os ajustes da seção 15 |
| Menu do dashboard | Só Nova Ocorrência, Ocorrências, Cadastro de Moradores e Sair |
| Nome do sistema | Gesto-minio, no lugar de "CondoManager" |
| Nome e logo do condomínio | A definir; "Residencial Aurora" e seu logo são exemplos |

### Suposições a validar

Estes pontos não foram confirmados. Valem como padrão até que alguém decida o contrário.

- **S1.** A ocorrência também tem **título** e **descrição**, pois categoria e local não bastam para entender o problema.
- **S2.** Cada ocorrência aceita no máximo **uma foto**, em JPG, PNG ou WebP, de até 5 MB.
- **S3.** Moradores veem apenas o **nome** de quem abriu ou comentou. Torre/apartamento, email e telefone aparecem só para funcionários.
- **S4.** O funcionário pode mudar de qualquer status para qualquer outro, o que inclui reabrir.
- **S5.** O sistema atende **um único condomínio**.
- **S6.** O link dos moradores é o mesmo para todos, e não um link individual.
- **S7.** As listas mostram os itens mais recentes primeiro, em páginas de 20.
- **S8.** Comentários não podem ser editados. O autor pode excluir o próprio, conforme o [PRD de exclusão](feature-excluir-comentario.md).
- **S9.** A numeração dos códigos é única para o condomínio e começa em #OC-1001.
- **S10.** "Resolvidas (mês)" conta as ocorrências que estão Resolvidas e receberam esse status no mês atual, no horário de Brasília.
- **S11.** A ocorrência aberta pela equipe não fica vinculada a um morador. Se veio de um relato, a equipe pode citar isso na descrição, que é visível a todos.

### Risco aceito: acesso só com o email

Quem souber o email de um morador ativo consegue entrar como ele, ver todas as ocorrências e publicar em seu nome. A escolha foi feita pela simplicidade. As regras RN03, RN04 e RN05 limitam o impacto, mas não eliminam o risco.

**Recomendação:** antes de usar com dados reais, reavaliar o envio de um link ou código de uso único por email, que mantém o acesso sem senha.

## 2. Problema que resolve

Hoje não há um canal único para os moradores relatarem problemas. A suposição é que os relatos chegam por conversa, telefone ou grupos de mensagem, com estas consequências:

- relatos se perdem ou se repetem;
- o morador não sabe se alguém está cuidando do problema;
- a equipe não tem uma visão organizada do que está aberto.

O sistema centraliza o registro, o acompanhamento e a conversa sobre cada ocorrência.

## 3. Público-alvo

- **Moradores** de um condomínio, usando principalmente o celular.
- **Funcionários** do condomínio (administração, zeladoria, portaria), usando principalmente o computador.

## 4. Objetivo do recorte atual

Entregar o ciclo completo de uma ocorrência: o funcionário cadastra o morador, o morador entra com o email e abre a ocorrência, a equipe acompanha e muda o status, e ambos conversam por comentários.

## 5. Funcionalidades

**Essenciais:**

- Login de funcionários com email e senha.
- Cadastro, edição, busca, desativação e reativação de moradores.
- Acesso do morador com o email.
- Abertura de ocorrência por moradores e funcionários, com categoria, local e foto opcional.
- Código curto em cada ocorrência.
- Lista de ocorrências com filtros por status e categoria.
- Detalhe da ocorrência.
- Comentários de moradores e funcionários.
- Mudança de status por funcionários.
- Cartões de totais no dashboard.

**Desejáveis:**

- Copiar o link de acesso dos moradores a partir do dashboard.

## 6. Fora do escopo

- Verificação do email do morador por link ou código.
- Autocadastro de moradores.
- Tela para criar ou gerenciar funcionários, perfis de permissão e recuperação de senha.
- Vínculo de uma ocorrência aberta pela equipe com um morador.
- Moderação de comentários. Como todos veem tudo, um comentário ofensivo de outra pessoa só poderá ser removido diretamente no banco. A exclusão pelo próprio autor está no [PRD de exclusão](feature-excluir-comentario.md).
- Gráficos, relatórios e indicadores além dos três cartões de totais.
- Itens da tela de referência sem função neste recorte: Dashboard, Configurações, Suporte, sino de notificações, busca no topo, campo "Buscar Ocorrência" e foto do funcionário. Eles não devem aparecer, nem desativados.
- Edição ou exclusão de ocorrências.
- Gerenciamento de categorias.
- Notificações por email, WhatsApp ou push. O morador precisa entrar no sistema para ver novidades.
- Histórico de mudanças de status, busca por texto nas ocorrências e fotos em comentários.
- Vários condomínios, aplicativo nativo, reservas, visitantes e financeiro, mesmo que o design system cite exemplos desses temas.
- Pagamentos Cartão/Boleto, Pix

## 7. Regras de negócio

- **RN01:** Só funcionários autenticados acessam o dashboard.
- **RN02:** Só moradores cadastrados e ativos acessam a área do morador.
- **RN03:** Nenhum morador recebe o email, o telefone ou a torre/apartamento de outro morador, nem na tela nem nos dados enviados ao navegador.
- **RN04:** O acesso de morador nunca dá acesso ao dashboard ou a ações de funcionário.
- **RN05:** Toda permissão é verificada no servidor a cada leitura e a cada ação. Esconder um botão não basta.
- **RN06:** O email do morador é único, sem diferenciar maiúsculas de minúsculas e ignorando espaços nas pontas.
- **RN07:** Um apartamento pode ter vários moradores.
- **RN08:** Moradores são desativados, nunca excluídos. Suas ocorrências e comentários permanecem visíveis.
- **RN09:** Toda ocorrência começa como **Aberta** e tem como autor um morador ou um funcionário.
- **RN10:** Só funcionários mudam o status.
- **RN11:** O autor de uma ocorrência ou comentário é definido pela sessão de quem está usando o sistema, nunca por um dado enviado no formulário.
- **RN12:** Depois de criada, a ocorrência não pode ser editada nem excluída. Só o status muda.
- **RN13:** Comentários são aceitos em qualquer status e não alteram o status.
- **RN14:** Ocorrências e comentários de funcionários são identificados como "Equipe do condomínio".
- **RN15:** Cada ocorrência recebe, ao ser criada, um código único e sequencial, que nunca muda nem é reutilizado.
- **RN16:** Os totais são visíveis só para funcionários e consideram todas as ocorrências, sem depender dos filtros aplicados.

## 8. Fluxos principais

### Fluxo 1 — Funcionário cadastra um morador

1. O funcionário entra no dashboard com email e senha.
2. Acessa Cadastro de Moradores e escolhe cadastrar.
3. Informa nome completo, email, torre, apartamento e telefone.
4. O sistema valida, salva e mostra o morador na lista.
5. O funcionário copia o link de acesso e envia ao morador por fora do sistema.

### Fluxo 2 — Morador abre uma ocorrência

1. O morador acessa o link e digita o email.
2. O sistema reconhece o cadastro ativo e mostra a lista de ocorrências.
3. O morador escolhe abrir uma nova ocorrência.
4. Preenche título, descrição, categoria e local e, se quiser, adiciona uma foto.
5. O sistema cria a ocorrência como Aberta e mostra o detalhe dela.

### Fluxo 3 — Morador acompanha e comenta

1. O morador filtra a lista por status, categoria ou ambos.
2. Abre uma ocorrência.
3. Lê os dados e os comentários.
4. Escreve e envia um comentário, que aparece ao final da conversa.

### Fluxo 4 — Equipe trata a ocorrência

1. O funcionário filtra as ocorrências com status Aberta.
2. Abre uma delas, vê os detalhes e o contato do morador.
3. Muda o status para Em andamento e comenta, se necessário.
4. Ao concluir, muda para Resolvida. Se for indevida ou duplicada, muda para Cancelada.
5. Os cartões de totais refletem a mudança.

### Fluxo 5 — Equipe abre uma ocorrência

1. O funcionário escolhe Nova Ocorrência no menu lateral.
2. Preenche os mesmos campos do morador.
3. O sistema cria a ocorrência como Aberta, com autoria "Equipe do condomínio".
4. Os moradores passam a vê-la na lista.

## 9. Critérios de aceite

- O funcionário consegue cadastrar um morador, e esse morador consegue entrar só com o email.
- O morador e o funcionário conseguem abrir uma ocorrência com ou sem foto.
- O usuário consegue identificar cada ocorrência pelo código, na lista e no detalhe.
- O funcionário consegue ver os três totais no topo da lista de ocorrências.
- O dashboard deve seguir a estrutura descrita na seção 15.
- O morador consegue ver e comentar em ocorrências de outros moradores.
- O usuário consegue combinar os filtros de status e categoria.
- O sistema deve mostrar a mudança de status ao morador quando ele voltar a consultar a ocorrência.
- O sistema não deve permitir acesso de email não cadastrado ou de morador desativado.
- O sistema não deve expor dados de contato de um morador a outro.
- O sistema não deve permitir que um morador mude um status ou acesse o dashboard.
- Quando um morador é desativado, o sistema deve bloquear sua próxima ação, mesmo que ele já estivesse com a sessão aberta.
- Quando uma ação falha, o sistema deve avisar e preservar o que o usuário digitou.

## 10. Stack

| Necessidade | Tecnologia |
| --- | --- |
| Aplicação web | Next.js (versão 16, já instalada no projeto) |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS |
| Componentes de interface | shadcn/ui |
| Autenticação, banco de dados e fotos | Supabase (Auth, Database e Storage) |
| Dados assíncronos, cache e revalidação | TanStack Query |
| Formulários e validação | React Hook Form e Zod, conforme as regras do projeto |

A identidade visual segue o design system em `docs/DESIGN.md` e a tela de referência `docs/images/screen.png`, com os ajustes da seção 15.

## 11. Justificativa da stack

- **Next.js, TypeScript e Tailwind** já estão no projeto.
- **shadcn/ui** fornece componentes acessíveis e adaptáveis ao design system, sem criar tudo do zero.
- **Supabase** reúne login, banco e fotos em um só serviço, o que reduz a configuração.
- **TanStack Query** mantém listas, detalhes e comentários em cache e os atualiza após cada ação, sem recarregar a página.

**Pontos de atenção:**

- **O login do Supabase atende os funcionários.** Digitar só o email não é uma autenticação do Supabase, portanto o acesso do morador precisa de uma sessão própria, controlada pelo servidor. As regras de acesso aos dados devem considerar essa diferença.
- **O cache não pode vazar entre usuários.** Ao sair ou trocar de usuário, os dados em cache da sessão anterior devem ser descartados.

## 12. Fases de construção

### Fase 1 — Base

Objetivo: ter os dados, as listas fixas e a identidade visual que as demais specs usam.
Specs:

- Spec 01 — Base de dados, listas fixas e identidade visual

### Fase 2 — Acesso

Objetivo: permitir que cada público entre somente na sua área.
Specs:

- Spec 02 — Login de funcionários e proteção do dashboard
- Spec 03 — Gestão de moradores
- Spec 04 — Acesso do morador pelo email

### Fase 3 — Ocorrências

Objetivo: registrar e consultar ocorrências.
Specs:

- Spec 05 — Abertura de ocorrência
- Spec 06 — Lista de ocorrências com filtros
- Spec 07 — Detalhe da ocorrência

### Fase 4 — Acompanhamento

Objetivo: permitir a conversa e o tratamento da ocorrência.
Specs:

- Spec 08 — Comentários
- Spec 09 — Mudança de status
- Spec 10 — Cartões de totais

## 13. Specs funcionais detalhadas

> Cada spec deve ser lida junto com as dependências citadas. Os códigos RN se referem à seção 7, e os códigos S, às suposições da seção 1. Toda spec com tela segue também a seção 15.

### Spec 01 — Base de dados, listas fixas e identidade visual

- **Fase:** 1 — Base
- **Objetivo (o quê):** Preparar as informações centrais do sistema, as listas de status e categorias e a aparência comum das duas áreas.
- **Intenção (por quê):** Evitar que cada spec defina dados, nomes e cores por conta própria, e garantir que os dados já nasçam protegidos.
- **Contexto:** O projeto contém apenas a página inicial padrão do Next.js. O design system está em `docs/DESIGN.md`, e a tela de referência, em `docs/images/screen.png`, com os ajustes descritos na seção 15.
- **Atores:** Nenhum diretamente; serve às demais specs.
- **Descrição do comportamento:** O sistema passa a guardar moradores, ocorrências, comentários e fotos. Status e categorias têm os mesmos nomes em todas as telas. A página padrão é substituída por uma entrada que leva ao acesso do morador e oferece um link discreto para o acesso de funcionários.
- **Entradas e saídas:** Entram as definições deste PRD e o design system. Saem a base de dados pronta, as listas fixas e o visual comum.
- **Dados/entidades envolvidos (conceitual):**
  - Morador: nome completo, email, torre, apartamento, telefone, situação (ativo ou inativo) e data de cadastro.
  - Ocorrência: código, título, descrição, categoria, local, foto opcional, status, autor (morador ou funcionário), data de abertura e data da última mudança de status.
  - Comentário: ocorrência, autor (morador ou funcionário), texto e data.
  - Funcionário: conta de acesso existente no Supabase.
- **Estados e transições:** Define os status Aberta, Em andamento, Resolvida e Cancelada. As transições estão na Spec 09.
- **Regras de negócio:** RN03, RN05, RN06, RN08, RN09 e RN15. As cores dos status são: Aberta em laranja, Em andamento em azul, Resolvida em verde e Cancelada em cinza neutro. O status sempre aparece com texto, nunca só pela cor. O nome do sistema é Gesto-minio. O nome e o logo do condomínio são provisórios e devem poder ser trocados em um só lugar.
- **Validações:** A base recusa email repetido, código repetido, status ou categoria fora das listas, ocorrência sem autor e comentário sem ocorrência ou sem autor.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa acessa o endereço principal do sistema.
  2. Vê a entrada do morador e o link para funcionários.
- **Casos de borda e erros:** Uma leitura ou gravação sem sessão válida é recusada. Fotos não ficam acessíveis a quem não tem sessão. Se o Supabase estiver indisponível, o sistema mostra uma mensagem compreensível, sem detalhes técnicos.
- **Impacto no existente:** Substitui a página inicial padrão, as fontes e as cores do template.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que existe um morador com o email ana@exemplo.com, Quando se tenta gravar outro com ANA@exemplo.com, Então a base recusa.
  - Dado que não há sessão, Quando se tenta ler moradores, ocorrências, comentários ou fotos, Então nenhum dado é retornado.
  - Dado um status qualquer, Quando ele aparece em telas diferentes, Então o nome e a cor são os mesmos.
- **Definição de pronto:** Os dados podem ser guardados com as restrições descritas, o acesso sem sessão é recusado e a entrada do sistema segue o design system.
- **Dependências:** Nenhuma.
- **Fora do escopo desta spec:** Telas de login, cadastros, listas e gerenciamento de categorias.

### Spec 02 — Login de funcionários e proteção do dashboard

- **Fase:** 2 — Acesso
- **Objetivo (o quê):** Permitir que funcionários entrem com email e senha e impedir o acesso de qualquer outra pessoa ao dashboard.
- **Intenção (por quê):** O dashboard mostra dados pessoais e controla o andamento das ocorrências, por isso exige um acesso mais forte que o do morador.
- **Contexto:** As contas são criadas manualmente no painel do Supabase. Não há cadastro no sistema.
- **Atores:** Funcionário.
- **Descrição do comportamento:** O funcionário informa email e senha. Se estiverem corretos, entra no dashboard, já na área Ocorrências. Esta spec também entrega a estrutura comum do dashboard descrita na seção 15: barra superior e menu lateral com Nova Ocorrência, Ocorrências, Cadastro de Moradores e Sair. Cada item do menu só aparece quando sua área estiver pronta. A sessão permanece ativa entre visitas até ele sair ou ela expirar.
- **Entradas e saídas:** Entram email e senha. Sai a sessão de funcionário ou uma mensagem de erro.
- **Dados/entidades envolvidos (conceitual):** Conta de funcionário: email e senha, mantidos pelo Supabase.
- **Estados e transições:** Sem sessão → com sessão, ao entrar. Com sessão → sem sessão, ao sair ou expirar.
- **Regras de negócio:** RN01, RN04 e RN05. Todos os funcionários têm as mesmas permissões. O cadastro público de contas deve ficar desabilitado, para que ninguém crie sua própria conta de funcionário.
- **Validações:** Email em formato válido e senha preenchida.
- **Fluxo do usuário (passo a passo):**
  1. Acessa a entrada de funcionários.
  2. Informa email e senha.
  3. É levado ao dashboard.
  4. Ao terminar, escolhe sair e volta à entrada.
- **Casos de borda e erros:**
  - Credencial errada: mensagem "Email ou senha inválidos", sem dizer qual dos dois.
  - Página do dashboard sem sessão: vai para o login e, depois de entrar, volta à página pedida.
  - Sessão expirada durante uma ação: a ação não é executada e o sistema pede novo login.
  - Funcionário já autenticado na tela de login: vai direto ao dashboard.
  - Falha de conexão: avisa e permite tentar de novo.
- **Impacto no existente:** Usa a entrada criada na Spec 01.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um funcionário com conta, Quando informa credenciais corretas, Então entra no dashboard.
  - Dado um funcionário, Quando erra a senha, Então vê a mensagem genérica e continua fora.
  - Dado que não há sessão de funcionário, Quando alguém acessa um endereço do dashboard, Então é levado ao login sem ver nenhum dado.
  - Dado um funcionário autenticado, Quando sai, Então o dashboard fica inacessível e os dados em cache são descartados.
- **Definição de pronto:** Login, permanência, saída e bloqueio funcionam, e ninguém consegue criar conta de funcionário pelo sistema.
- **Dependências:** Spec 01 — base e identidade visual.
- **Fora do escopo desta spec:** Gestão de funcionários, perfis de permissão e recuperação de senha.

### Spec 03 — Gestão de moradores

- **Fase:** 2 — Acesso
- **Objetivo (o quê):** Permitir que funcionários cadastrem, listem, busquem, editem, desativem e reativem moradores.
- **Intenção (por quê):** O cadastro define quem pode entrar. Como o acesso é só pelo email, esta é a principal barreira contra pessoas de fora.
- **Contexto:** Fica dentro do dashboard protegido pela Spec 02.
- **Atores:** Funcionário.
- **Descrição do comportamento:** A área mostra a lista em ordem alfabética, com nome, torre/apartamento, email, telefone e situação. O funcionário busca por nome, email ou apartamento, cadastra um morador, edita os dados e desativa ou reativa o cadastro. Também pode copiar o link de acesso dos moradores.
- **Entradas e saídas:** Entram nome completo, email, torre, apartamento e telefone. Saem o cadastro salvo, a lista atualizada e a confirmação da ação.
- **Dados/entidades envolvidos (conceitual):** Morador, conforme a Spec 01.
- **Estados e transições:** Ativo → Inativo, ao desativar. Inativo → Ativo, ao reativar. Todo cadastro novo começa ativo.
- **Regras de negócio:** RN01, RN05, RN06, RN07 e RN08.
- **Validações:**
  - Nome completo: obrigatório, com nome e sobrenome.
  - Email: obrigatório, válido e único, inclusive entre inativos.
  - Torre e apartamento: obrigatórios, aceitando letras e números.
  - Telefone: obrigatório, com DDD e 10 ou 11 dígitos.
- **Fluxo do usuário (passo a passo):**
  1. Acessa Cadastro de Moradores.
  2. Escolhe cadastrar e preenche os dados.
  3. Salva e vê o morador na lista.
  4. Para desativar, escolhe a ação e confirma.
- **Casos de borda e erros:**
  - Email já usado por morador ativo: aponta o campo e não salva.
  - Email já usado por morador inativo: informa que o cadastro existe e pode ser reativado.
  - Lista vazia: explica e oferece o primeiro cadastro.
  - Busca sem resultado: informa e permite limpar a busca.
  - Envio repetido: cria um único cadastro.
  - Falha ao salvar: avisa e mantém os dados digitados.
  - Email alterado: o próximo acesso exige o novo email, e o antigo deixa de funcionar.
- **Impacto no existente:** Acrescenta a área Cadastro de Moradores ao dashboard, com o mesmo padrão visual da tela de referência: título, bloco de busca e tabela com ações à direita.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um funcionário autenticado, Quando cadastra dados válidos, Então o morador aparece na lista como ativo.
  - Dado um email já cadastrado, Quando o funcionário tenta usá-lo de novo, Então o sistema recusa e explica o motivo.
  - Dado um morador com ocorrências, Quando é desativado, Então perde o acesso e suas ocorrências continuam visíveis.
  - Dado um morador inativo, Quando é reativado, Então volta a poder entrar.
  - Dado alguém sem sessão de funcionário, Quando tenta consultar ou alterar moradores, Então a ação é recusada.
- **Definição de pronto:** Todas as ações funcionam com as validações, e a lista se atualiza sem recarregar a página.
- **Dependências:** Spec 01 — entidade Morador; Spec 02 — sessão de funcionário.
- **Fora do escopo desta spec:** Exclusão, importação em lote, autocadastro e envio automático do link.

### Spec 04 — Acesso do morador pelo email

- **Fase:** 2 — Acesso
- **Objetivo (o quê):** Permitir que o morador ativo entre informando apenas o email cadastrado.
- **Intenção (por quê):** Eliminar a senha para que qualquer morador use o sistema sem dificuldade. A falta de verificação é um risco aceito, descrito na seção 1.
- **Contexto:** Os moradores são cadastrados na Spec 03. Este acesso é separado do login de funcionários.
- **Atores:** Morador.
- **Descrição do comportamento:** O morador acessa o link, comum a todos, e digita o email. Se o cadastro existir e estiver ativo, o sistema cria uma sessão de morador e abre a lista de ocorrências. A sessão é lembrada no aparelho por 30 dias (suposição) ou até ele sair. O nome do morador e a opção de sair ficam visíveis.
- **Entradas e saídas:** Entra o email. Sai a sessão de morador ou uma mensagem de erro.
- **Dados/entidades envolvidos (conceitual):** Morador: email, nome e situação. Sessão: morador e validade.
- **Estados e transições:** Sem sessão → com sessão, ao entrar. Com sessão → sem sessão, ao sair, expirar ou ser desativado.
- **Regras de negócio:** RN02, RN04, RN05, RN06 e RN11. A sessão não pode ser criada ou alterada pelo navegador para assumir outra identidade. A situação do morador é conferida a cada leitura e ação.
- **Validações:** Email preenchido e em formato válido. Maiúsculas e espaços nas pontas são ignorados. Tentativas repetidas em pouco tempo são limitadas, para dificultar a descoberta de emails.
- **Fluxo do usuário (passo a passo):**
  1. Acessa o link.
  2. Digita o email e confirma.
  3. Vê a lista de ocorrências.
- **Casos de borda e erros:**
  - Email não cadastrado ou inativo: a mesma mensagem, "Não foi possível entrar com este email. Procure a administração do condomínio".
  - Muitas tentativas: pede para aguardar antes de tentar de novo.
  - Morador desativado com sessão aberta: a próxima leitura ou ação é recusada e ele volta à entrada.
  - Página interna sem sessão: vai para a entrada e, depois de entrar, volta à página pedida.
  - Troca de morador no mesmo aparelho: nenhum dado em cache da sessão anterior é mostrado.
- **Impacto no existente:** Usa a entrada criada na Spec 01.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador ativo, Quando informa seu email, Então entra sem senha.
  - Dado um email não cadastrado ou inativo, Quando é informado, Então o acesso é negado com a mesma mensagem.
  - Dado um morador com sessão, Quando é desativado, Então sua próxima ação é recusada.
  - Dado um morador com sessão, Quando tenta acessar o dashboard, Então o acesso é negado.
- **Definição de pronto:** Entrada, permanência, saída e bloqueio funcionam, e uma sessão de morador não abre nada do dashboard.
- **Dependências:** Spec 01 — entrada e base; Spec 03 — moradores cadastrados.
- **Fora do escopo desta spec:** Verificação por email, senha, links individuais e edição do perfil pelo morador.

### Spec 05 — Abertura de ocorrência

- **Fase:** 3 — Ocorrências
- **Objetivo (o quê):** Permitir que moradores e funcionários registrem uma ocorrência com categoria, local e foto opcional.
- **Intenção (por quê):** É a função central do sistema: transformar um relato solto em um registro que a equipe consegue tratar.
- **Contexto:** Existe nas duas áreas, com os mesmos campos e regras. Na área do morador, é pensada primeiro para o celular. No dashboard, é aberta pelo botão Nova Ocorrência do menu lateral.
- **Atores:** Morador e funcionário.
- **Descrição do comportamento:** A pessoa preenche o formulário e pode adicionar uma foto da câmera ou da galeria, vendo a prévia antes do envio. O sistema cria a ocorrência como Aberta, gera o código, registra o autor e a data e abre o detalhe na mesma área em que a pessoa está.
- **Entradas e saídas:** Entram título, descrição, categoria, local e foto opcional. Saem a ocorrência criada, seu código e uma confirmação.
- **Dados/entidades envolvidos (conceitual):** Ocorrência, conforme a Spec 01.
- **Estados e transições:** Inexistente → Aberta.
- **Regras de negócio:** RN01, RN02, RN05, RN09, RN11, RN12, RN14 e RN15. O formulário avisa que a ocorrência será visível a todos os moradores e não poderá ser editada. Para o morador, avisa também que o nome dele será mostrado.
- **Validações:**
  - Título: obrigatório, de 5 a 100 caracteres.
  - Descrição: obrigatória, de 10 a 2.000 caracteres.
  - Categoria: obrigatória, uma das seis da lista.
  - Local: obrigatório, de 3 a 120 caracteres.
  - Foto: opcional, uma só, em JPG, PNG ou WebP, de até 5 MB. O conteúdo é conferido no servidor, não só a extensão.
- **Fluxo do usuário (passo a passo):**
  1. Escolhe abrir nova ocorrência.
  2. Preenche os campos e, se quiser, adiciona a foto.
  3. Envia.
  4. Vê o detalhe da ocorrência criada.
- **Casos de borda e erros:**
  - Campo inválido: a mensagem aparece junto ao campo e nada é enviado.
  - Foto em formato não aceito, como HEIC, ou grande demais: explica o limite e permite trocar ou remover.
  - Falha no envio da foto: a ocorrência não é criada pela metade; os dados são mantidos e a pessoa pode tentar de novo ou enviar sem foto.
  - Envio repetido: cria uma única ocorrência.
  - Aberturas ao mesmo tempo: cada ocorrência recebe um código diferente. Pode haver saltos na numeração.
  - Sessão encerrada: nada é criado e o sistema pede nova entrada.
- **Impacto no existente:** A nova ocorrência passa a aparecer nas listas da Spec 06.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador ativo, Quando envia dados válidos sem foto, Então a ocorrência é criada como Aberta.
  - Dado um morador ativo, Quando envia dados válidos com foto, Então a foto aparece no detalhe.
  - Dado um arquivo de 8 MB, Quando é escolhido, Então o sistema o recusa e informa o limite.
  - Dado um envio que tenta indicar outro autor, Quando é processado, Então o autor gravado é o usuário da sessão.
  - Dado um funcionário autenticado, Quando abre uma ocorrência, Então ela aparece para os moradores com autoria "Equipe do condomínio".
  - Dado que a última ocorrência é a #OC-1042, Quando outra é criada, Então ela recebe um código maior e único.
- **Definição de pronto:** É possível abrir ocorrências com e sem foto nas duas áreas, com código único e validação também no servidor.
- **Dependências:** Spec 01 — base e fotos; Spec 02 — sessão de funcionário e menu; Spec 04 — sessão de morador. O detalhe usado ao final vem da Spec 07; até lá, basta a confirmação.
- **Fora do escopo desta spec:** Várias fotos, vídeo, edição, exclusão, rascunho e abertura em nome de um morador.

### Spec 06 — Lista de ocorrências com filtros

- **Fase:** 3 — Ocorrências
- **Objetivo (o quê):** Mostrar todas as ocorrências a moradores e funcionários, com filtros por status e categoria.
- **Intenção (por quê):** Dar ao morador transparência e evitar relatos repetidos, e dar à equipe uma visão do que precisa de atenção.
- **Contexto:** Existe nas duas áreas, com a mesma regra de filtros e apresentação adequada a cada público.
- **Atores:** Morador e funcionário.
- **Descrição do comportamento:** A lista mostra as ocorrências da mais recente para a mais antiga, em páginas de 20, com o intervalo exibido, o total de resultados e botões de anterior e próxima. Os filtros funcionam sozinhos ou juntos. Filtros e página ficam no endereço, para que voltar, recarregar ou compartilhar preserve a seleção.
  - **No dashboard:** tabela com código, categoria e título (com ícone da categoria), local, data, status e ação de ver detalhes. Os filtros são aplicados pelo botão Filtrar. O autor aparece no detalhe, não na tabela.
  - **Na área do morador:** cartões em uma coluna, com código, título, categoria, local, data, status e nome do autor. Os filtros são aplicados assim que escolhidos, e há uma ação visível para abrir nova ocorrência.
- **Entradas e saídas:** Entram o status, a categoria e a página, todos opcionais. Saem a lista correspondente e o total de resultados.
- **Dados/entidades envolvidos (conceitual):** Ocorrência e nome do autor.
- **Estados e transições:** Não se aplica, pois a lista só consulta. A tela prevê carregando, com resultados, vazia e com erro.
- **Regras de negócio:** RN01, RN02, RN03, RN05, RN14 e RN15. Sem filtro, todos os status aparecem. Cada filtro aceita um valor por vez ou "Todos". Mudar um filtro volta à primeira página.
- **Validações:** Um valor de filtro desconhecido no endereço é tratado como "Todos", e uma página inválida, como a primeira.
- **Fluxo do usuário (passo a passo):**
  1. Acessa a lista.
  2. Escolhe um status, uma categoria ou ambos.
  3. Vê a lista atualizada.
  4. Abre uma ocorrência ou limpa os filtros.
- **Casos de borda e erros:**
  - Nenhuma ocorrência cadastrada: explica, e o morador recebe a opção de abrir a primeira.
  - Filtro sem resultado: informa e oferece limpar os filtros.
  - Falha ao carregar: avisa e permite tentar de novo.
  - Autor desativado: o nome continua aparecendo normalmente.
- **Impacto no existente:** Torna-se a primeira tela após a entrada nas duas áreas.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador ativo, Quando acessa a lista, Então vê ocorrências próprias e de outros moradores.
  - Dado os filtros Aberta e Limpeza, Quando são aplicados juntos, Então aparecem só ocorrências que atendem aos dois.
  - Dado um filtro aplicado, Quando a página é recarregada, Então a seleção permanece.
  - Dado um morador, Quando a lista é carregada, Então os dados recebidos não incluem email, telefone nem torre/apartamento de outros.
  - Dado que há 45 ocorrências, Quando o usuário vai à segunda página, Então vê os itens 21 a 40 e o total de 45.
  - Dado que o usuário está na primeira página, Quando a lista é mostrada, Então o botão de anterior está desativado.
  - Dado um funcionário, Quando escolhe um status e aciona Filtrar, Então a tabela mostra só ocorrências daquele status.
- **Definição de pronto:** A lista e os filtros funcionam nas duas áreas, em celular e computador, com todos os estados de tela.
- **Dependências:** Spec 01 — listas fixas; Specs 02 e 04 — sessões; Spec 05 — ocorrências criadas.
- **Fora do escopo desta spec:** Busca por texto, filtros por local, data ou autor, ordenação escolhida pelo usuário, exportação e cartões de totais, que ficam na Spec 10.

### Spec 07 — Detalhe da ocorrência

- **Fase:** 3 — Ocorrências
- **Objetivo (o quê):** Mostrar todas as informações de uma ocorrência a moradores e funcionários.
- **Intenção (por quê):** Dar o contexto necessário para acompanhar, conversar e resolver o problema.
- **Contexto:** É aberto a partir da lista da Spec 06. Os comentários entram na Spec 08, e a mudança de status, na Spec 09.
- **Atores:** Morador e funcionário.
- **Descrição do comportamento:** Mostra código, título, descrição, categoria, local, status, foto, autor, data de abertura e data da última mudança de status. A foto pode ser ampliada. Quando o autor é um morador, o funcionário vê também a torre/apartamento, o email e o telefone dele. Voltar à lista mantém os filtros.
- **Entradas e saídas:** Entra a ocorrência escolhida. Saem suas informações, conforme o tipo de usuário.
- **Dados/entidades envolvidos (conceitual):** Ocorrência e autor. Contato só para funcionários.
- **Estados e transições:** Não se aplica, pois esta spec só exibe o status atual.
- **Regras de negócio:** RN01, RN02, RN03, RN05, RN12, RN14 e RN15.
- **Validações:** A ocorrência deve existir, e o usuário deve ter sessão válida.
- **Fluxo do usuário (passo a passo):**
  1. Escolhe uma ocorrência na lista.
  2. Lê os dados e amplia a foto, se houver.
  3. Volta à lista.
- **Casos de borda e erros:**
  - Ocorrência inexistente: mostra "Ocorrência não encontrada" e um caminho de volta.
  - Sem foto: a área da foto não aparece.
  - Ocorrência aberta pela equipe: o autor aparece como "Equipe do condomínio" e a área de contato não aparece.
  - Falha ao carregar a foto: mostra um aviso no lugar dela, sem afetar os demais dados.
  - Texto longo ou com código: é mostrado como texto comum, sem quebrar a tela nem ser executado.
- **Impacto no existente:** Os itens da lista passam a abrir o detalhe.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador ativo, Quando abre a ocorrência de outro, Então vê os dados e o nome do autor, sem contato nem apartamento.
  - Dado um funcionário, Quando abre uma ocorrência criada por morador, Então vê também o contato e a torre/apartamento do autor.
  - Dado um endereço de ocorrência inexistente, Quando é acessado, Então aparece a mensagem de não encontrada.
  - Dado que não há sessão, Quando alguém acessa o endereço da foto, Então a foto não é entregue.
- **Definição de pronto:** O detalhe funciona nas duas áreas e entrega a cada público apenas os dados permitidos.
- **Dependências:** Spec 05 — ocorrências e fotos; Spec 06 — navegação a partir da lista.
- **Fora do escopo desta spec:** Comentários, mudança de status, edição, exclusão e histórico de status.

### Spec 08 — Comentários

- **Fase:** 4 — Acompanhamento
- **Objetivo (o quê):** Permitir que moradores e funcionários conversem abaixo de cada ocorrência.
- **Intenção (por quê):** Manter informações adicionais e respostas da equipe junto da ocorrência, visíveis a todos.
- **Contexto:** Os comentários ficam abaixo dos dados mostrados na Spec 07.
- **Atores:** Morador e funcionário.
- **Descrição do comportamento:** O detalhe mostra os comentários do mais antigo para o mais recente, com autor, data e texto. Quem tem sessão válida escreve e envia um novo comentário, que aparece no fim da conversa sem recarregar a página.
- **Entradas e saídas:** Entra o texto do comentário. Sai a conversa atualizada.
- **Dados/entidades envolvidos (conceitual):** Comentário: ocorrência, autor, tipo de autor, texto e data.
- **Estados e transições:** Publicado → Excluído, só pelo autor, conforme o [PRD de exclusão](feature-excluir-comentario.md). O texto não muda depois de publicado.
- **Regras de negócio:** RN02, RN03, RN05, RN11, RN13 e RN14. Moradores aparecem pelo nome. Funcionários aparecem como "Equipe do condomínio", com destaque visual.
- **Validações:** Texto obrigatório, de 1 a 1.000 caracteres, sem contar espaços nas pontas.
- **Fluxo do usuário (passo a passo):**
  1. Abre a ocorrência e lê a conversa.
  2. Escreve o comentário.
  3. Envia e o vê no fim da conversa.
- **Casos de borda e erros:**
  - Nenhum comentário: convida a escrever o primeiro.
  - Texto vazio ou só com espaços: não permite enviar.
  - Falha no envio: avisa, não mostra o comentário como publicado e mantém o texto.
  - Envio repetido: publica uma única vez.
  - Morador desativado durante a escrita: o envio é recusado.
  - Texto com código: é mostrado como texto comum.
- **Impacto no existente:** Acrescenta a conversa ao detalhe da Spec 07.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um morador ativo, Quando comenta na ocorrência de outro, Então o comentário aparece com seu nome.
  - Dado um funcionário, Quando comenta, Então o autor aparece como "Equipe do condomínio".
  - Dado uma ocorrência Resolvida ou Cancelada, Quando alguém comenta, Então o comentário é aceito e o status não muda.
  - Dado um texto só com espaços, Quando se tenta enviar, Então o sistema recusa.
- **Definição de pronto:** Os dois públicos comentam em qualquer ocorrência, com autoria correta e conversa atualizada após o envio.
- **Dependências:** Spec 02 — sessão de funcionário; Spec 04 — sessão de morador; Spec 07 — detalhe.
- **Fora do escopo desta spec:** Edição, moderação, remoção pelo autor (está no [PRD de exclusão](feature-excluir-comentario.md)), respostas aninhadas, menções, anexos, notificações e atualização em tempo real.

### Spec 09 — Mudança de status

- **Fase:** 4 — Acompanhamento
- **Objetivo (o quê):** Permitir que funcionários atualizem o andamento de uma ocorrência.
- **Intenção (por quê):** Mostrar aos moradores que o problema está sendo tratado e ajudar a equipe a separar o que falta resolver.
- **Contexto:** A ação fica no detalhe da ocorrência dentro do dashboard.
- **Atores:** Funcionário.
- **Descrição do comportamento:** O funcionário vê o status atual e escolhe outro. O sistema salva, registra a data da mudança e atualiza o detalhe e as listas. Cancelar pede confirmação.
- **Entradas e saídas:** Entra o novo status. Saem a ocorrência atualizada e uma confirmação.
- **Dados/entidades envolvidos (conceitual):** Ocorrência: status e data da última mudança de status.
- **Estados e transições:**
  - Caminho usual: Aberta → Em andamento → Resolvida.
  - Aberta ou Em andamento → Cancelada, para casos indevidos ou duplicados.
  - Resolvida ou Cancelada → Aberta ou Em andamento, para reabrir.
  - Qualquer outra mudança entre status diferentes também é permitida (S4).
- **Regras de negócio:** RN01, RN05, RN10 e RN12. Mudar o status não exige comentário.
- **Validações:** O novo status deve ser um dos quatro e diferente do atual.
- **Fluxo do usuário (passo a passo):**
  1. Abre a ocorrência no dashboard.
  2. Escolhe o novo status.
  3. Confirma, se for um cancelamento.
  4. Vê o status atualizado.
- **Casos de borda e erros:**
  - Falha ao salvar: avisa e volta a mostrar o status anterior.
  - Dois funcionários ao mesmo tempo: se o status mudou desde que a tela foi carregada, a alteração não é aplicada; o sistema mostra o status atual e pede nova escolha.
  - Tentativa feita por morador: é recusada no servidor.
  - Sessão expirada: nada muda e o sistema pede novo login.
- **Impacto no existente:** Acrescenta a ação ao detalhe da Spec 07 no dashboard e afeta os filtros da Spec 06.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado uma ocorrência Aberta, Quando o funcionário escolhe Em andamento, Então o novo status aparece no detalhe e na lista.
  - Dado uma ocorrência Resolvida, Quando o funcionário escolhe Em andamento, Então ela é reaberta com os comentários preservados.
  - Dado um funcionário que escolhe Cancelada, Quando não confirma, Então o status não muda.
  - Dado um morador, Quando acessa o detalhe, Então vê o status sem opção de mudá-lo.
  - Dado um morador, Quando tenta mudar o status por fora da tela, Então a ação é recusada.
- **Definição de pronto:** Funcionários mudam e reabrem ocorrências, as telas refletem a mudança e moradores não conseguem executá-la.
- **Dependências:** Spec 02 — sessão de funcionário; Spec 06 — listas e filtros; Spec 07 — detalhe.
- **Fora do escopo desta spec:** Histórico de mudanças, responsável, prazo, prioridade, mudança em lote e notificações.

### Spec 10 — Cartões de totais

- **Fase:** 4 — Acompanhamento
- **Objetivo (o quê):** Mostrar três totais no topo da área Ocorrências do dashboard.
- **Intenção (por quê):** Permitir que a equipe perceba de imediato o volume de trabalho pendente e o que foi resolvido no mês.
- **Contexto:** Os cartões ficam entre o título da página e o bloco de filtros da Spec 06, como na seção 15.
- **Atores:** Funcionário.
- **Descrição do comportamento:** Ao abrir a área Ocorrências, o funcionário vê os cartões abaixo. Eles se atualizam depois que ele abre uma ocorrência ou muda um status.
  - **Total de ocorrências:** todas as registradas, em qualquer status, inclusive Cancelada.
  - **Abertas / Em andamento:** soma das que estão nesses dois status.
  - **Resolvidas (mês):** as que estão Resolvidas e receberam esse status no mês atual (S10).
- **Entradas e saídas:** Não há entrada do usuário. Saem os três números.
- **Dados/entidades envolvidos (conceitual):** Ocorrência: status e data da última mudança de status.
- **Estados e transições:** Não se aplica aos dados, pois a spec só consulta. Os cartões preveem carregando, com valor e com erro.
- **Regras de negócio:** RN01, RN05 e RN16.
- **Validações:** Sessão de funcionário válida.
- **Fluxo do usuário (passo a passo):**
  1. Acessa Ocorrências.
  2. Lê os totais.
  3. Usa os filtros da lista para ver os itens.
- **Casos de borda e erros:**
  - Nenhuma ocorrência: os cartões mostram zero.
  - Falha ao carregar: os cartões indicam que o valor está indisponível, sem mostrar zero, e a lista continua funcionando.
  - Ocorrência resolvida e depois reaberta: deixa de contar em Resolvidas (mês).
  - Virada do mês: Resolvidas (mês) recomeça a contagem.
- **Impacto no existente:** Acrescenta os cartões à tela da Spec 06 no dashboard. A área do morador não muda.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado 3 ocorrências Abertas, 2 Em andamento, 4 Resolvidas neste mês e 1 Cancelada, Quando o funcionário acessa a área, Então vê 10, 5 e 4.
  - Dado um filtro aplicado, Quando a lista muda, Então os totais permanecem iguais.
  - Dado uma ocorrência Aberta, Quando o funcionário a muda para Resolvida, Então o segundo cartão diminui em 1 e o terceiro aumenta em 1.
  - Dado uma ocorrência resolvida no mês anterior, Quando os totais são mostrados, Então ela conta só no total.
  - Dado um morador, Quando tenta consultar os totais, Então o acesso é negado.
- **Definição de pronto:** Os três números conferem com os dados e se atualizam após as ações do funcionário.
- **Dependências:** Spec 06 — tela de ocorrências; Spec 09 — data da mudança de status.
- **Fora do escopo desta spec:** Gráficos, comparação entre períodos, escolha de mês e cartões clicáveis.

## 14. Ordem recomendada de implementação

1. Spec 01 — Base de dados, listas fixas e identidade visual
2. Spec 02 — Login de funcionários e proteção do dashboard
3. Spec 03 — Gestão de moradores
4. Spec 04 — Acesso do morador pelo email
5. Spec 05 — Abertura de ocorrência
6. Spec 06 — Lista de ocorrências com filtros
7. Spec 07 — Detalhe da ocorrência
8. Spec 08 — Comentários
9. Spec 09 — Mudança de status
10. Spec 10 — Cartões de totais

A ordem respeita as dependências: os acessos vêm antes das ocorrências, e sem ocorrências não há o que comentar, tratar ou contar. Cada spec pode ser validada antes de iniciar a próxima.

## 15. Referência de UI e layout

Há duas fontes de design:

- **`docs/DESIGN.md`** define cores, tipografia, espaçamentos, cantos, sombras e componentes.
- **`docs/images/screen.png`**, a tela de referência "Gestão de Ocorrências", define a estrutura do dashboard.

![Tela de referência Gestão de Ocorrências](../images/screen.png)

A imagem não deve ser copiada literalmente. Se houver conflito, este PRD prevalece. Casos conhecidos:

- **Nomes na imagem:** "CondoManager" vira Gesto-minio, "Pendente" vira Aberta, "Em Análise" vira Em andamento, "Resolvido" vira Resolvida e "Ruído" vira Barulho.
- **Itens da imagem que não entram:** estão listados na seção 6.
- **Cores dos status:** valem as da tabela abaixo, e não as do `docs/DESIGN.md`.
- **Azul principal:** botões primários usam o tom `primary` (`#00355F`), como na tela de referência.

### Estrutura do dashboard

- **Barra superior:** fundo branco, com o nome Gesto-minio à esquerda. À direita, apenas a identificação do funcionário, sem foto.
- **Menu lateral:** 240px, em cinza claro, com esta ordem:
  1. logo e nome do condomínio, com a legenda "Administração";
  2. botão primário Nova Ocorrência, com ícone de adicionar;
  3. Ocorrências;
  4. Cadastro de Moradores;
  5. Sair, no rodapé, separado por uma linha.
- **Item ativo do menu:** fundo azul claro. Cada item tem ícone e texto.
- **Área de conteúdo:** ocupa o restante da tela, até 1440px, sobre fundo cinza muito claro.
- **Telas pequenas:** o menu lateral vira um menu que abre e fecha, e a tabela continua legível sem cortar informações.

### Tela Ocorrências (dashboard)

De cima para baixo:

1. Título "Gestão de Ocorrências" e o texto "Acompanhe e gerencie as solicitações do condomínio."
2. Três cartões de totais lado a lado, com rótulo, número em destaque e ícone em círculo colorido. Em telas pequenas, ficam empilhados.
3. Bloco de filtros com Status, Categoria e o botão Filtrar. O campo de busca da referência não entra.
4. Tabela com as colunas ID, Categoria / Título, Local, Data, Status e Ações. O título fica acima da categoria, ao lado de um ícone próprio de cada categoria. A ação é um ícone de olho, com nome acessível "Ver detalhes".
5. Rodapé da tabela com "Mostrando 1 a 20 de 142 resultados" e botões de anterior e próxima.

As demais telas do dashboard repetem este padrão: título com texto de apoio, conteúdo em cartões brancos e ações da tabela à direita.

### Área do morador

A tela de referência não mostra esta área. Ela segue o `docs/DESIGN.md`: primeiro para celular, uma coluna, margens laterais de 16px e cartões. Usa os mesmos status, ícones de categoria e códigos do dashboard, sem o menu lateral e sem os totais.

### Status

| Status | Cor da etiqueta |
| --- | --- |
| Aberta | Laranja |
| Em andamento | Azul |
| Resolvida | Verde |
| Cancelada | Cinza |

As etiquetas têm formato de pílula, fundo claro e texto escuro o bastante para boa leitura.

### Conteúdo provisório

"Residencial Aurora", o logo e os dados da tabela na imagem são exemplos. O nome e o logo do condomínio precisam ser informados antes da publicação. Até lá, usar "Nome do condomínio" e um ícone neutro.
