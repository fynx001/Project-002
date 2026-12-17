-- Web push: each browser or Home Screen app that turns notifications on
-- stores its push subscription here. A new card marks the recipient's item
-- push_pending when they have one; the site's scheduled worker claims those
-- and sends an empty push, which the service worker shows as a notice.
create table post.pushes(
 endpoint text primary key check(length(endpoint)<=1000 and endpoint ~ '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)/'),
 owner uuid not null references post.boxes on delete cascade,
 p256dh text not null check(length(p256dh)<=200),
 auth text not null check(length(auth)<=100),
 lang text not null default 'zh' check(lang in ('zh','en','ja')),
 created timestamptz not null default now()
);
create index on post.pushes(owner);
alter table post.pushes enable row level security;

alter table post.items add column push_pending boolean not null default false;
create index items_push_pending on post.items(owner) where push_pending;
-- A delivered card waits for a push only if its owner has a subscription;
-- opening it first clears the wait.
create function post.mark_push() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then
  new.push_pending := exists(select from post.pushes where owner=new.owner);
 elsif new.opened then
  new.push_pending := false;
 end if;
 return new;
end $$;
create trigger mark_push before insert or update on post.items
 for each row execute function post.mark_push();

-- Save or remove this device's subscription; at most 10 per mailbox.
create function post.push(op text, p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid();
begin
 if me is null then raise exception '請重新登入'; end if;
 if pg_column_size(p)>4000 then raise exception '資料過長'; end if;
 insert into post.boxes(owner) values(me) on conflict do nothing;
 if op='push' then
  insert into post.pushes(endpoint,owner,p256dh,auth,lang)
  values(p->>'endpoint',me,p->'keys'->>'p256dh',p->'keys'->>'auth',coalesce(p->>'lang','zh'))
  on conflict(endpoint) do update set owner=excluded.owner,p256dh=excluded.p256dh,
   auth=excluded.auth,lang=excluded.lang,created=now();
  delete from post.pushes where owner=me and endpoint not in(
   select endpoint from post.pushes where owner=me order by created desc limit 10);
 else
  delete from post.pushes where owner=me and endpoint=p->>'endpoint';
 end if;
 return '{}'::jsonb;
end $$;
revoke all on function post.push from public;
grant execute on function post.push to authenticated;
-- The one public entry point now also takes the two push operations.
create or replace function public.mail(op text,p jsonb) returns jsonb language sql security invoker set search_path=''
as $$select case when op in ('push','unpush') then post.push(op,p) else post.dispatch(op,p) end$$;

-- For the scheduled worker only: take every waiting card's subscriptions,
-- clearing the wait, and drop subscriptions the push service has retired.
create function post.claim_pushes() returns table(endpoint text, lang text)
language sql security definer set search_path='' as $$
 with due as (
  update post.items set push_pending=false where push_pending returning owner
 )
 select p.endpoint,p.lang from post.pushes p where p.owner in(select owner from due)
$$;
create function post.drop_push(gone text) returns void
language sql security definer set search_path='' as $$
 delete from post.pushes where endpoint=gone
$$;
create function public.claim_pushes() returns table(endpoint text, lang text)
language sql security invoker set search_path='' as $$select * from post.claim_pushes()$$;
create function public.drop_push(gone text) returns void
language sql security invoker set search_path='' as $$select post.drop_push(gone)$$;
revoke all on function post.claim_pushes(),post.drop_push(text),public.claim_pushes(),public.drop_push(text) from public,anon,authenticated;
grant execute on function post.claim_pushes(),post.drop_push(text),public.claim_pushes(),public.drop_push(text) to service_role;
