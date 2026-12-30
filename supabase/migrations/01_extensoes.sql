-- 01. Extensões e acesso ao schema.
-- O acesso aos dados é feito só pelo servidor, com a chave secreta (service_role).
-- anon e authenticated não recebem privilégio nem política em nenhuma tabela.

create extension if not exists unaccent with schema extensions;

grant usage on schema public to service_role;
