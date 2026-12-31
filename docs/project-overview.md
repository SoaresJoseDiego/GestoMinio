# Visão geral do produto

> Última atualização: 2026-12-31

O Gesto-minio é um sistema web para registrar e acompanhar as ocorrências de um único condomínio. Moradores relatam problemas, a equipe trata cada um e todos acompanham pelo mesmo lugar.

Este documento resume o que existe hoje. Os requisitos completos estão no [PRD](prd/condominio-app.md) e no [PRD de exclusão de comentário](prd/feature-excluir-comentario.md), e o funcionamento técnico, em [architecture.md](architecture.md).

## Quem usa

| Público | Entrada | Como entra |
| --- | --- | --- |
| Morador | `/` | Só com o email cadastrado pela equipe, sem senha |
| Equipe | `/login` | Email e senha de uma conta criada no painel do Supabase |

Todos os funcionários têm as mesmas permissões.

## O que cada público faz

| Ação | Morador | Equipe |
| --- | --- | --- |
| Ver todas as ocorrências e filtrar por status e categoria | Sim | Sim |
| Abrir ocorrência, com uma foto opcional | Sim | Sim |
| Ver o detalhe e comentar | Sim | Sim |
| Excluir o próprio comentário, com a ocorrência Aberta ou Em andamento | Sim | Sim |
| Ver o contato e o apartamento de quem abriu | Não | Sim |
| Mudar o status | Não | Sim |
| Ver os totais | Não | Sim |
| Cadastrar, buscar, editar, desativar e reativar moradores | Não | Sim |

Os três totais são: todas as ocorrências, abertas ou em andamento, e resolvidas no mês (horário de Brasília). Eles não dependem dos filtros da lista.

## Ciclo de uma ocorrência

1. Um morador ou a equipe abre a ocorrência, que recebe um código como `#OC-1001` e começa como **Aberta**.
2. A equipe muda o status para **Em andamento**, **Resolvida** ou **Cancelada**.
3. Moradores e equipe comentam em qualquer status, inclusive depois do encerramento.

A equipe pode passar de um status para qualquer outro, o que inclui reabrir. Cancelar pede confirmação.

As categorias são fixas: Manutenção, Limpeza, Segurança, Barulho, Área comum e Outros.

## Regras que orientam o código

Os códigos RN aparecem nos comentários do código e estão definidos na seção 7 dos PRDs.

- **A sessão define o autor (RN11).** Um autor enviado pelo formulário é ignorado.
- **A ocorrência não é editada nem excluída (RN12).** Só o status muda.
- **Só o autor exclui um comentário (RN17), e não com a ocorrência encerrada (RN19).** Entre funcionários, vale a conta de quem escreveu. O comentário some para todos, mas o registro continua no banco (RN21).
- **O contato de um morador nunca chega a outro (RN03).** Isso vale também para os dados enviados ao navegador.
- **Funcionários aparecem como "Equipe do condomínio" (RN14).** O nome da pessoa não é mostrado.
- **Moradores são desativados, nunca excluídos (RN08).** O histórico continua visível.

## Limites conhecidos

- **O acesso do morador não verifica o email.** Quem souber o email de um morador ativo entra como ele. É um risco aceito no PRD, que recomenda reavaliar isso antes de usar dados reais.
- **Não há notificações.** É preciso entrar no sistema para ver novidades.
- **Não há moderação.** O comentário de outra pessoa só pode ser removido direto no banco, assim como só ali se recupera um comentário excluído.
- **Não há gestão de funcionários nem recuperação de senha no sistema.**
- **O histórico de status não é guardado.** Só fica a data da última mudança.
- **O nome e o logo do condomínio são provisórios.** Veja o [README](../README.md#nome-e-logo-do-condomínio).

## Glossário

| Termo | Significado |
| --- | --- |
| Ocorrência | Problema ou solicitação registrada no sistema |
| Equipe | Funcionários do condomínio, como administração, zeladoria e portaria |
| Área | Uma das duas partes do sistema: a do morador (`/ocorrencias`) ou o dashboard (`/dashboard`) |
| Código | Número público da ocorrência, exibido como `#OC-<número>` |
| Morador ativo | Morador que pode entrar; ao ser desativado, perde o acesso |
