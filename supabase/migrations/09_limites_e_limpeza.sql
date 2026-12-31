-- 09. Limites por chave com prazos diferentes e limpeza agendada de fotos. Depende de 02, 05 e 06.

-- Cada registro passa a ter o próprio prazo. Antes, uma chamada com janela curta apagava
-- também os registros das outras chaves, o que impedia usar prazos diferentes.
alter table public.access_attempts add column expires_at timestamptz;
update public.access_attempts set expires_at = created_at + interval '10 minutes';
alter table public.access_attempts alter column expires_at set not null;

drop index public.access_attempts_created_idx;
create index access_attempts_expires_idx on public.access_attempts (expires_at);

grant update (expires_at) on public.access_attempts to service_role;

-- Registra a tentativa e devolve seu id, ou nulo se a chave está bloqueada.
-- Ao atingir o limite, a chave fica bloqueada por p_window inteiro, contado da última aceita.
-- As recusadas não prolongam o bloqueio. O servidor apaga a tentativa que não deve contar.
create or replace function public.register_access_attempt(
  p_key_hash text, p_limit integer, p_window interval
) returns bigint
language plpgsql set search_path = '' as $$
declare
  v_id bigint;
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key_hash, 0));

  -- Pula o que outra chamada já está apagando, para uma não esperar pela outra.
  delete from public.access_attempts where id in (
    select a.id from public.access_attempts a
    where a.expires_at <= now()
    for update skip locked
  );

  select count(*) into v_count
  from public.access_attempts
  where key_hash = p_key_hash and expires_at > now();
  if v_count >= p_limit then
    return null;
  end if;

  insert into public.access_attempts (key_hash, expires_at)
  values (p_key_hash, now() + p_window)
  returning id into v_id;

  if v_count + 1 >= p_limit then
    update public.access_attempts set expires_at = now() + p_window
    where key_hash = p_key_hash and expires_at > now();
  end if;
  return v_id;
end;
$$;

-- Fotos enviadas há mais de 24 horas e nunca usadas, das mais antigas para as mais novas.
-- Só lista: apagar por SQL deixaria o arquivo no Storage. Quem apaga é o servidor, pela API.
create function public.list_expired_pending_photos(p_limit integer)
returns table (path text)
language sql stable set search_path = '' as $$
  select o.name
  from storage.objects o
  where o.bucket_id = 'ocorrencias'
    and o.name like 'pendentes/%'
    and o.created_at < now() - interval '24 hours'
  order by o.created_at
  limit least(greatest(p_limit, 1), 1000);
$$;

revoke execute on function public.list_expired_pending_photos(integer)
  from public, anon, authenticated;
grant execute on function public.list_expired_pending_photos(integer) to service_role;

-- De hora em hora, o banco pede a limpeza ao servidor. O endereço e o segredo ficam no Vault,
-- fora do Git (veja o README). Sem os dois, a tarefa roda e não faz nada.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'limpar-fotos-pendentes',
  '17 * * * *',
  $$
  select net.http_post(
    url := rtrim(site.decrypted_secret, '/') || '/api/tarefas/fotos-pendentes',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || secret.decrypted_secret
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  )
  from vault.decrypted_secrets site
  cross join vault.decrypted_secrets secret
  where site.name = 'app_url' and secret.name = 'cron_secret'
  $$
);
