-- These RPCs are only callable with the server credential. The app supplies
-- the actor ID from a verified Supabase session, never from form input.
begin;

create function product_accounts.require_admin(p_actor_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.user_roles where user_id = p_actor_id and role = 'admin'
  ) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
end;
$$;

revoke all on function product_accounts.require_admin(uuid) from public;

create function public.admin_search_member_link_users(p_actor_id uuid, p_email text)
returns table (user_id uuid, email text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform product_accounts.require_admin(p_actor_id);
  if p_email is null or char_length(trim(p_email)) not between 3 and 254 then
    return;
  end if;

  return query
    select u.id, u.email::text
    from auth.users u
    where strpos(lower(u.email), lower(trim(p_email))) > 0
    order by (lower(u.email) = lower(trim(p_email))) desc, u.email, u.id
    limit 20;
end;
$$;

create function public.admin_list_member_links(p_actor_id uuid, p_offset integer)
returns table (user_id uuid, email text, sanity_member_id text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform product_accounts.require_admin(p_actor_id);

  return query
    select u.id, u.email::text, l.sanity_member_id
    from product_accounts.member_links l
    join auth.users u on u.id = l.user_id
    order by l.user_id
    limit 26 offset greatest(p_offset, 0);
end;
$$;

create function public.admin_create_member_link(p_actor_id uuid, p_user_id uuid, p_member_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform product_accounts.require_admin(p_actor_id);

  insert into product_accounts.member_links (user_id, sanity_member_id)
  values (p_user_id, p_member_id);
end;
$$;

create function public.admin_remove_member_link(p_actor_id uuid, p_user_id uuid, p_member_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform product_accounts.require_admin(p_actor_id);

  delete from product_accounts.member_links
  where user_id = p_user_id and sanity_member_id = p_member_id;
  return found;
end;
$$;

revoke all on function public.admin_search_member_link_users(uuid, text),
  public.admin_list_member_links(uuid, integer),
  public.admin_create_member_link(uuid, uuid, text),
  public.admin_remove_member_link(uuid, uuid, text)
  from public, anon, authenticated;

grant execute on function public.admin_search_member_link_users(uuid, text),
  public.admin_list_member_links(uuid, integer),
  public.admin_create_member_link(uuid, uuid, text),
  public.admin_remove_member_link(uuid, uuid, text)
  to service_role;

commit;
