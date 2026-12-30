-- 07. Trocar o email do morador encerra as sessões abertas. Depende de 02.
-- O email é a credencial: quem entrou com o antigo precisa entrar de novo com o novo.

create function public.end_sessions_on_email_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  delete from public.resident_sessions where resident_id = new.id;
  return null;
end;
$$;

create trigger residents_end_sessions_on_email_change
  after update of email on public.residents
  for each row when (old.email is distinct from new.email)
  execute function public.end_sessions_on_email_change();

revoke execute on function public.end_sessions_on_email_change()
  from public, anon, authenticated;
