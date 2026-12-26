create schema if not exists game_private;
revoke all on schema game_private from public, anon;
grant usage on schema game_private to authenticated;

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (family_id,user_id)
);
create index family_members_user_idx on public.family_members(user_id,family_id);
create table game_private.family_invites (
  family_id uuid primary key references public.families(id) on delete cascade,
  code uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table public.family_items (
  family_id uuid not null references public.families(id) on delete cascade,
  kind text not null check (kind in ('profiles','categories','words','settings','history')),
  item_key text not null check (char_length(item_key) between 1 and 160),
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=24000),
  updated_at timestamptz not null default now(),
  primary key (family_id,kind,item_key)
);
alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.family_items enable row level security;
alter table game_private.family_invites enable row level security;
revoke all on public.families,public.family_members,public.family_items from public,anon,authenticated;
revoke all on game_private.family_invites from public,anon,authenticated;
grant select on public.families,public.family_members to authenticated;
grant select,insert,update,delete on public.family_items to authenticated;
create policy family_members_read on public.family_members for select to authenticated using (user_id=(select auth.uid()));
create policy family_read on public.families for select to authenticated using (exists(select 1 from public.family_members m where m.family_id=id and m.user_id=(select auth.uid())));
create policy family_items_read on public.family_items for select to authenticated using (exists(select 1 from public.family_members m where m.family_id=family_items.family_id and m.user_id=(select auth.uid())));
create policy family_items_insert on public.family_items for insert to authenticated with check (exists(select 1 from public.family_members m where m.family_id=family_items.family_id and m.user_id=(select auth.uid())));
create policy family_items_update on public.family_items for update to authenticated using (exists(select 1 from public.family_members m where m.family_id=family_items.family_id and m.user_id=(select auth.uid()))) with check (exists(select 1 from public.family_members m where m.family_id=family_items.family_id and m.user_id=(select auth.uid())));
create policy family_items_delete on public.family_items for delete to authenticated using (exists(select 1 from public.family_members m where m.family_id=family_items.family_id and m.user_id=(select auth.uid())));
create function game_private.create_family_impl(family_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); id uuid;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if (select count(*) from public.family_members where user_id=uid)>=20 then raise exception 'Family limit reached'; end if;
 insert into public.families(name,owner_id) values(btrim(family_name),uid) returning families.id into id;
 insert into public.family_members(family_id,user_id) values(id,uid);
 insert into game_private.family_invites(family_id) values(id);
 return id;
end; $$;
create function game_private.join_family_impl(invite_code uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); target uuid;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 select family_id into target from game_private.family_invites where code=invite_code;
 if target is null then raise exception 'Invalid invitation'; end if;
 if (select count(*) from public.family_members where user_id=uid)>=20 and not exists(select 1 from public.family_members where family_id=target and user_id=uid) then raise exception 'Family limit reached'; end if;
 insert into public.family_members(family_id,user_id) values(target,uid) on conflict do nothing;
 return target;
end; $$;
create function game_private.get_invite_impl(target_family uuid, rotate_code boolean default false) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result uuid;
begin
 if uid is null or not exists(select 1 from public.families where id=target_family and owner_id=uid) then raise exception 'Owner only'; end if;
 if rotate_code then update game_private.family_invites set code=gen_random_uuid(),created_at=now() where family_id=target_family; end if;
 select code into result from game_private.family_invites where family_id=target_family;
 return result;
end; $$;
revoke execute on all functions in schema game_private from public,anon;
grant execute on function game_private.create_family_impl(text),game_private.join_family_impl(uuid),game_private.get_invite_impl(uuid,boolean) to authenticated;
create function public.create_family(family_name text) returns uuid language sql security invoker set search_path='' as $$select game_private.create_family_impl(family_name)$$;
create function public.join_family(invite_code uuid) returns uuid language sql security invoker set search_path='' as $$select game_private.join_family_impl(invite_code)$$;
create function public.get_family_invite(target_family uuid,rotate_code boolean default false) returns uuid language sql security invoker set search_path='' as $$select game_private.get_invite_impl(target_family,rotate_code)$$;
revoke execute on function public.create_family(text),public.join_family(uuid),public.get_family_invite(uuid,boolean) from public,anon;
grant execute on function public.create_family(text),public.join_family(uuid),public.get_family_invite(uuid,boolean) to authenticated;
