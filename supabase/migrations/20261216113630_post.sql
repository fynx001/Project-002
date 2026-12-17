create schema post;
revoke all on schema post from public;
create table post.boxes(
 owner uuid primary key references auth.users on delete cascade,
 slug uuid unique default gen_random_uuid() not null,
 name text not null default '' check(length(name)<=30),
 note text not null default '' check(length(note)<=100),
 design jsonb not null default '{}',
 published boolean not null default false,
 notify boolean not null default false,
 last_notice timestamptz
);
create table post.cards(
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references post.boxes on delete cascade,
 parent uuid references post.cards on delete set null,
 signed text not null check(length(signed) between 1 and 30),
 addressed text not null default '' check(length(addressed)<=30),
 body text not null check(length(body) between 1 and 800),
 title text not null check(length(title)<=36),
 design jsonb not null,
 sent timestamptz not null default now(),
 -- Only the sender can retrieve the capability for sharing again.
 link_seed text,
 revoked boolean not null default false
);
-- Reconstruct a link only for its sender. Index the digest, never the URL token.
create function post.capability(seed text) returns text immutable strict language sql set search_path=''
as $$select encode(sha256(convert_to(seed,'UTF8')),'hex')$$;
create function post.digest(token text) returns bytea immutable strict language sql set search_path=''
as $$select sha256(convert_to(token,'UTF8'))$$;
create unique index link_digest on post.cards(post.digest(post.capability(link_seed)));
create index on post.cards(sender,sent desc);
create index on post.cards(parent);
create table post.items(
 owner uuid references post.boxes on delete cascade,
 card uuid references post.cards on delete cascade,
 opened boolean not null default false,
 pending boolean not null default false,
 primary key(owner,card)
);
create index on post.items(card);
create table post.blocks(
 owner uuid references post.boxes on delete cascade,
 blocked uuid references post.boxes on delete cascade,
 primary key(owner,blocked)
);
create index on post.blocks(blocked);
create table post.reports(
 owner uuid references post.boxes on delete cascade,
 card uuid references post.cards on delete cascade,
 primary key(owner,card)
);
create index on post.reports(card);
alter table post.boxes enable row level security;
alter table post.cards enable row level security;
alter table post.items enable row level security;
alter table post.blocks enable row level security;
alter table post.reports enable row level security;

-- Private transactional boundary. No client table privileges.
create function post.dispatch(op text, p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me uuid := auth.uid();
 b post.boxes;
 c post.cards;
 target uuid;
 dest text;
 par uuid;
 d jsonb := p->'design';
begin
 if me is null then raise exception '請重新登入'; end if;
 if pg_column_size(p)>16000 then raise exception '資料過長'; end if;
 insert into post.boxes(owner) values(me) on conflict do nothing;
 if op='home' then
  select * into b from post.boxes where owner=me;
  return jsonb_build_object('box',to_jsonb(b)-'owner'-'last_notice',
   'sent',coalesce((select jsonb_agg((to_jsonb(k)-'sender'-'link_seed')||jsonb_build_object('token',post.capability(k.link_seed)) order by sent desc) from post.cards k where sender=me),'[]'),
   'inbox',coalesce((select jsonb_agg((to_jsonb(k)-'sender'-'link_seed'-'revoked')||jsonb_build_object('opened',i.opened) order by sent desc)
    from post.items i join post.cards k on k.id=i.card where i.owner=me),'[]'));
 elsif op='public' then
  select * into strict b from post.boxes where slug=(p->>'slug')::uuid and published;
  return to_jsonb(b)-'owner'-'notify'-'last_notice';
 elsif op='notify' then
  if not exists(select from auth.users where id=me and email_confirmed_at is not null and email is not null) then raise exception '請先驗證 Email'; end if;
  update post.boxes set notify=(p->>'enabled')::boolean where owner=me;
  if not (p->>'enabled')::boolean then update post.items set pending=false where owner=me; end if;
 elsif op in ('save','send') then
  if jsonb_typeof(d) is distinct from 'object' or exists(
   select from jsonb_each(d) where key not in ('shape','paint','scene','charm','cover','paper','ink','font','seal','stamp','mark','envelope')
    or value::text !~ '^[0-9]$') then raise exception '樣式錯誤'; end if;
  if op='save' then
   update post.boxes set name=nullif(trim(p->>'name'),''),note=p->>'note',design=d,published=(p->>'published')::boolean where owner=me;
  else
   perform 1 from post.boxes where owner=me for update;
   if (select count(*) from post.cards where sender=me and sent>now()-interval '1 minute')>=8 then raise exception '寄得太快，請稍後再試'; end if;
   if p->>'parent' is not null then
    select k.sender,k.signed,k.id into strict target,dest,par from post.items i join post.cards k on k.id=i.card
    where i.owner=me and i.card=(p->>'parent')::uuid;
   elsif p->>'slug' is not null then
    select owner,name into strict target,dest from post.boxes where published and slug=(p->>'slug')::uuid;
   else
    dest:=coalesce(trim(p->>'addressed'),'');
   end if;
   if exists(select from post.blocks where owner=target and blocked=me) then raise exception '無法投遞'; end if;
   insert into post.cards(sender,parent,signed,addressed,body,title,design,link_seed)
    values(me,par,nullif(trim(p->>'signed'),''),left(dest,30),case when length(p->>'body')-length(replace(p->>'body',chr(10),''))<=100 then nullif(trim(p->>'body'),'') end,coalesce(p->>'title',''),d,
     case when target is null then replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','') end)
    returning * into c;
   if target is not null then
    insert into post.items(owner,card,pending) select target,c.id,notify from post.boxes where owner=target;
   end if;
   return jsonb_build_object('token',post.capability(c.link_seed));
  end if;
 elsif op in ('peek','open') then
  select * into strict c from post.cards where post.digest(post.capability(link_seed))=post.digest(p->>'token') and not revoked for share;
  if op='peek' then
   return jsonb_build_object('signed',c.signed,'addressed',c.addressed,'design',c.design,'sent',c.sent);
  end if;
  if c.sender<>me then
   insert into post.items(owner,card,opened) values(me,c.id,true) on conflict(owner,card) do update set opened=true;
  end if;
  return (to_jsonb(c)-'sender'-'link_seed'-'revoked')||jsonb_build_object('mine',c.sender=me);
 elsif op='revoke' then
  update post.cards set revoked=true,link_seed=null where sender=me and id=(p->>'id')::uuid;
 elsif op='read' then
  update post.items set opened=true,pending=false where owner=me and card=(p->>'id')::uuid;
 elsif op in ('block','report') then
  select k.* into strict c from post.cards k join post.items i on k.id=i.card where i.owner=me and i.card=(p->>'id')::uuid;
  if op='block' then insert into post.blocks values(me,c.sender) on conflict do nothing;
  else insert into post.reports values(me,c.id) on conflict do nothing; end if;
 else raise exception '未知操作';
 end if;
 return '{}'::jsonb;
exception when no_data_found then raise exception '連結已失效或無權存取';
end $$;
revoke all on function post.dispatch from public;
grant usage on schema post to authenticated;
grant execute on function post.dispatch to authenticated;
create function public.mail(op text,p jsonb) returns jsonb language sql security invoker set search_path=''
as $$select post.dispatch(op,p)$$;
revoke all on function public.mail from public,anon;
grant execute on function public.mail to authenticated;
