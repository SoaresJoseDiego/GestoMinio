-- 04. Comentários. Depende de 02 e 03.

create table public.comments (
  id bigint generated always as identity primary key,
  occurrence_id bigint not null references public.occurrences (id) on delete restrict,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  author_type text not null check (author_type in ('resident', 'staff')),
  resident_id bigint references public.residents (id) on delete restrict,
  staff_id uuid references auth.users (id) on delete set null,
  submission_id uuid not null unique,
  created_at timestamptz not null default now(),
  constraint comments_author_check check (
    (author_type = 'resident' and resident_id is not null and staff_id is null)
    or (author_type = 'staff' and resident_id is null)
  )
);

create index comments_occurrence_created_idx on public.comments (occurrence_id, created_at, id);
create index comments_resident_id_idx on public.comments (resident_id);
create index comments_staff_id_idx on public.comments (staff_id);

create trigger comments_require_staff_author before insert on public.comments
  for each row execute function public.require_staff_author();

-- Permissões: só o servidor (service_role) acessa.
alter table public.comments enable row level security;
revoke all on public.comments
  from public, anon, authenticated, service_role;
grant select, insert on public.comments to service_role;
