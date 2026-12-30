-- 05. Funções usadas pelo servidor. Depende de 01, 02 e 03.

-- Totais do dashboard (Spec 10). O mês é o do horário de Brasília (S10).
create function public.occurrence_totals(p_now timestamptz default now())
returns table (total bigint, in_progress bigint, resolved_this_month bigint)
language sql stable set search_path = '' as $$
  select
    count(*),
    count(*) filter (where o.status in ('aberta', 'em_andamento')),
    count(*) filter (
      where o.status = 'resolvida'
        and o.status_changed_at >= m.month_start at time zone 'America/Sao_Paulo'
        and o.status_changed_at < (m.month_start + interval '1 month') at time zone 'America/Sao_Paulo'
    )
  from public.occurrences o
  cross join (
    select date_trunc('month', p_now at time zone 'America/Sao_Paulo') as month_start
  ) m;
$$;

-- Busca por nome, email ou apartamento, sem diferenciar acentos (Spec 03).
create function public.search_residents(p_term text, p_limit integer, p_offset integer)
returns table (
  id bigint, full_name text, email text, tower text, apartment text,
  phone text, is_active boolean, created_at timestamptz, total_count bigint
)
language sql stable set search_path = '' as $$
  with needle as (
    select lower(extensions.unaccent(btrim(coalesce(p_term, '')))) as term
  )
  select r.id, r.full_name, r.email, r.tower, r.apartment,
         r.phone, r.is_active, r.created_at, count(*) over ()
  from public.residents r, needle n
  where n.term = ''
     or strpos(lower(extensions.unaccent(r.full_name)), n.term) > 0
     or strpos(r.email, n.term) > 0
     or strpos(lower(extensions.unaccent(r.apartment)), n.term) > 0
     or strpos(lower(extensions.unaccent(r.tower || '/' || r.apartment)), n.term) > 0
  order by lower(extensions.unaccent(r.full_name)), r.full_name, r.id
  limit least(greatest(p_limit, 1), 100)
  offset greatest(p_offset, 0);
$$;

-- Desativar encerra as sessões; reativar não devolve acessos antigos.
create function public.set_resident_active(p_id bigint, p_active boolean)
returns boolean
language plpgsql set search_path = '' as $$
begin
  update public.residents set is_active = p_active where id = p_id;
  if not found then
    return false;
  end if;
  if not p_active then
    delete from public.resident_sessions where resident_id = p_id;
  end if;
  return true;
end;
$$;

-- Registra a tentativa e devolve seu id, ou nulo se o limite foi atingido.
-- Em caso de acesso bem-sucedido, o servidor apaga a tentativa registrada.
create function public.register_access_attempt(
  p_key_hash text, p_limit integer, p_window interval
) returns bigint
language plpgsql set search_path = '' as $$
declare
  v_id bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key_hash, 0));
  delete from public.access_attempts where created_at < now() - p_window;
  if (select count(*) from public.access_attempts where key_hash = p_key_hash) >= p_limit then
    return null;
  end if;
  insert into public.access_attempts (key_hash) values (p_key_hash) returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function
  public.occurrence_totals(timestamptz), public.search_residents(text, integer, integer),
  public.set_resident_active(bigint, boolean),
  public.register_access_attempt(text, integer, interval)
  from public, anon, authenticated;

grant execute on function
  public.occurrence_totals(timestamptz), public.search_residents(text, integer, integer),
  public.set_resident_active(bigint, boolean),
  public.register_access_attempt(text, integer, interval)
  to service_role;
