-- 08. Exclusão do próprio comentário. Depende de 03 e 04.

-- RN21: o registro excluído continua guardado. Nulo enquanto estiver publicado.
alter table public.comments add column deleted_at timestamptz;

-- O servidor continua sem poder apagar comentários ou alterar texto, autor e data.
grant update (deleted_at) on public.comments to service_role;

-- Exclui o comentário do autor informado, que vem sempre da sessão (RN17). Devolve:
--   'deleted'   excluído agora ou antes, caso em que a data original é mantida;
--   'not_found' não existe, é de outra ocorrência ou de outra pessoa;
--   'closed'    a ocorrência está encerrada (RN19).
create function public.delete_comment(
  p_comment_id bigint,
  p_occurrence_number bigint,
  p_resident_id bigint default null,
  p_staff_id uuid default null
) returns text
language plpgsql set search_path = '' as $$
declare
  v_occurrence_id bigint;
  v_status text;
  v_deleted_at timestamptz;
begin
  -- A trava faz a exclusão e a mudança de status esperarem uma pela outra.
  select o.id, o.status into v_occurrence_id, v_status
  from public.occurrences o
  where o.number = p_occurrence_number
  for share;
  if not found then
    return 'not_found';
  end if;

  select c.deleted_at into v_deleted_at
  from public.comments c
  where c.id = p_comment_id
    and c.occurrence_id = v_occurrence_id
    and (c.resident_id = p_resident_id or c.staff_id = p_staff_id);
  if not found then
    return 'not_found';
  end if;

  if v_deleted_at is not null then
    return 'deleted';
  end if;
  if v_status not in ('aberta', 'em_andamento') then
    return 'closed';
  end if;

  update public.comments set deleted_at = now()
  where id = p_comment_id and deleted_at is null;
  return 'deleted';
end;
$$;

revoke execute on function public.delete_comment(bigint, bigint, bigint, uuid)
  from public, anon, authenticated;
grant execute on function public.delete_comment(bigint, bigint, bigint, uuid) to service_role;
