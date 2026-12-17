-- Signing in brings a guest's letters along. Before a guest leaves for
-- Google (in this browser, or by way of another browser), it takes a
-- one-time carry token; once signed in, the account redeems it and the
-- guest's mailbox is folded into the account's: cards sent, cards kept,
-- push subscriptions, blocks and reports. The guest mailbox is then removed.
create table post.carries(
 digest bytea primary key,
 owner uuid not null references post.boxes on delete cascade,
 expires timestamptz not null default now()+interval '15 minutes'
);
alter table post.carries enable row level security;

create function post.carry(op text, p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me uuid := auth.uid();
 src uuid;
 token text;
 s post.boxes;
 t post.boxes;
begin
 if me is null then raise exception '請重新登入'; end if;
 insert into post.boxes(owner) values(me) on conflict do nothing;
 if op='carry' then
  delete from post.carries where owner=me or expires<now();
  token := replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  insert into post.carries(digest,owner) values(post.digest(token),me);
  return jsonb_build_object('token',token);
 end if;
 -- merge: only a signed-in account takes in a mailbox, and only a guest's.
 delete from post.carries where digest=post.digest(p->>'token') and expires>now()
  returning owner into src;
 if src is null or src=me then return '{}'::jsonb; end if;
 if not exists(select from auth.users where id=me and email is not null) then
  raise exception '請先登入';
 end if;
 if exists(select from auth.users where id=src and email is not null) then
  return '{}'::jsonb;
 end if;
 select * into s from post.boxes where owner=src for update;
 select * into t from post.boxes where owner=me for update;
 -- An account keeps its own name and shared link; a new one takes the guest's.
 if coalesce(t.name,'')='' and coalesce(s.name,'')<>'' then
  update post.boxes set name=s.name where owner=me;
 end if;
 if not t.published and s.published then
  update post.boxes set slug=gen_random_uuid() where owner=src;
  update post.boxes set slug=s.slug,published=true where owner=me;
 end if;
 update post.cards set sender=me where sender=src;
 -- Kept cards come along as they were; none of them is news to push about.
 insert into post.items(owner,card,opened)
  select me,i.card,i.opened from post.items i join post.cards k on k.id=i.card
  where i.owner=src and k.sender<>me
  on conflict(owner,card) do update set opened=post.items.opened or excluded.opened;
 update post.items set push_pending=false
  where owner=me and card in(select card from post.items where owner=src);
 update post.pushes set owner=me where owner=src;
 insert into post.blocks select me,blocked from post.blocks where owner=src and blocked<>me
  on conflict do nothing;
 insert into post.blocks select owner,me from post.blocks where blocked=src and owner<>me
  on conflict do nothing;
 insert into post.reports select me,card from post.reports where owner=src
  on conflict do nothing;
 delete from post.boxes where owner=src;
 return jsonb_build_object('merged',true);
end $$;
revoke all on function post.carry from public;
grant execute on function post.carry to authenticated;
create or replace function public.mail(op text,p jsonb) returns jsonb language sql security invoker set search_path=''
as $$select case when op in ('push','unpush') then post.push(op,p)
 when op in ('carry','merge') then post.carry(op,p)
 else post.dispatch(op,p) end$$;
