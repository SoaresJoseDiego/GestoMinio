-- 03. Ocorrências e regras de status. Depende de 02.

create table public.occurrences (
  id bigint generated always as identity primary key,
  -- RN15: exibido como #OC-<number>.
  number bigint generated always as identity (start with 1001) unique,
  title text not null check (char_length(btrim(title)) between 5 and 100),
  description text not null check (char_length(btrim(description)) between 10 and 2000),
  category text not null check (
    category in ('manutencao', 'limpeza', 'seguranca', 'barulho', 'area_comum', 'outros')
  ),
  location text not null check (char_length(btrim(location)) between 3 and 120),
  photo_path text,
  status text not null default 'aberta' check (
    status in ('aberta', 'em_andamento', 'resolvida', 'cancelada')
  ),
  -- Detecta mudança feita por outra pessoa desde que a tela foi carregada.
  status_version integer not null default 1,
  status_changed_at timestamptz,
  author_type text not null check (author_type in ('resident', 'staff')),
  resident_id bigint references public.residents (id) on delete restrict,
  -- Vira nulo se a conta for apagada no painel; a autoria "equipe" permanece.
  staff_id uuid references auth.users (id) on delete set null,
  submission_id uuid not null unique,
  created_at timestamptz not null default now(),
  constraint occurrences_author_check check (
    (author_type = 'resident' and resident_id is not null and staff_id is null)
    or (author_type = 'staff' and resident_id is null)
  )
);

create index occurrences_created_idx on public.occurrences (created_at desc, id desc);
create index occurrences_status_created_idx on public.occurrences (status, created_at desc, id desc);
create index occurrences_category_created_idx on public.occurrences (category, created_at desc, id desc);
create index occurrences_resident_id_idx on public.occurrences (resident_id);
create index occurrences_staff_id_idx on public.occurrences (staff_id);

-- staff_id só pode ficar nulo depois, quando a conta é apagada; nunca na criação.
create function public.require_staff_author() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.author_type = 'staff' and new.staff_id is null then
    raise exception 'autor obrigatório' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger occurrences_require_staff_author before insert on public.occurrences
  for each row execute function public.require_staff_author();

-- RN09: toda ocorrência começa como Aberta.
create function public.start_occurrence_open() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.status := 'aberta';
  new.status_version := 1;
  new.status_changed_at := null;
  return new;
end;
$$;

create trigger occurrences_start_open before insert on public.occurrences
  for each row execute function public.start_occurrence_open();

create function public.track_status_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = old.status then
    raise exception 'o novo status deve ser diferente do atual'
      using errcode = 'check_violation';
  end if;
  new.status_version := old.status_version + 1;
  new.status_changed_at := now();
  return new;
end;
$$;

create trigger occurrences_track_status before update of status on public.occurrences
  for each row execute function public.track_status_change();

-- Permissões: só o servidor (service_role) acessa.
alter table public.occurrences enable row level security;
revoke all on public.occurrences
  from public, anon, authenticated, service_role;
grant select, insert on public.occurrences to service_role;
-- RN12: depois de criada, só o status da ocorrência muda.
grant update (status) on public.occurrences to service_role;

revoke execute on function
  public.require_staff_author(), public.start_occurrence_open(), public.track_status_change()
  from public, anon, authenticated;
