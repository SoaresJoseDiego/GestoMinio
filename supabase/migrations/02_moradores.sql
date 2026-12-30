-- 02. Moradores, sessões de morador e tentativas de acesso.

create table public.residents (
  id bigint generated always as identity primary key,
  full_name text not null check (char_length(btrim(full_name)) between 3 and 120),
  -- RN06: guardado sempre em minúsculas e sem espaços, o que torna o unique suficiente.
  email text not null unique
    check (email = lower(btrim(email)) and email like '%_@_%'),
  tower text not null check (char_length(btrim(tower)) between 1 and 20),
  apartment text not null check (char_length(btrim(apartment)) between 1 and 20),
  phone text not null check (phone ~ '^[0-9]{10,11}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.resident_sessions (
  id bigint generated always as identity primary key,
  resident_id bigint not null references public.residents (id) on delete cascade,
  -- SHA-256 do token do cookie; o token em si nunca é gravado.
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index resident_sessions_resident_id_idx on public.resident_sessions (resident_id);

create table public.access_attempts (
  id bigint generated always as identity primary key,
  key_hash text not null,
  created_at timestamptz not null default now()
);

create index access_attempts_key_created_idx on public.access_attempts (key_hash, created_at);
create index access_attempts_created_idx on public.access_attempts (created_at);

-- Permissões: só o servidor (service_role) acessa.
alter table public.residents enable row level security;
alter table public.resident_sessions enable row level security;
alter table public.access_attempts enable row level security;
revoke all on public.residents, public.resident_sessions, public.access_attempts
  from public, anon, authenticated, service_role;
grant select, insert on public.residents to service_role;
grant update (full_name, email, tower, apartment, phone, is_active) on public.residents to service_role;
grant select, insert, delete on public.resident_sessions, public.access_attempts to service_role;
