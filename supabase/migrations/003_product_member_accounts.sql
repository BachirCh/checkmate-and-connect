-- Organizers manage links from the dashboard. No browser role can change them.
create schema if not exists product_accounts;
revoke all on schema product_accounts from public, anon, authenticated;

create table product_accounts.member_links (
  user_id uuid primary key references auth.users(id) on delete cascade,
  sanity_member_id text not null unique check (length(trim(sanity_member_id)) > 0)
);

alter table product_accounts.member_links enable row level security;
revoke all on table product_accounts.member_links from public, anon, authenticated;

-- The caller can only look up their own link; there are no caller-supplied IDs.
create function public.my_product_member_id()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select sanity_member_id
  from product_accounts.member_links
  where user_id = auth.uid();
$$;

revoke all on function public.my_product_member_id() from public, anon;
grant execute on function public.my_product_member_id() to authenticated;

-- Also support projects where the existing Auth hook sets a custom SQL role.
do $$
declare
  i record;
begin
  for i in select rolname from pg_catalog.pg_roles where rolname in ('user', 'admin')
  loop
    execute format('grant execute on function public.my_product_member_id() to %I', i.rolname);
  end loop;
end;
$$;
