-- Claim at most one digest per mailbox per hour. Failed sends remain pending.
create index items_pending on post.items(owner) where pending;
grant usage on schema post to service_role;
grant select(owner,notify,last_notice), update(last_notice) on post.boxes to service_role;
grant select(owner,card,pending), update(pending) on post.items to service_role;

create function post.claim_notices() returns table(address text, ids uuid[], box_id uuid)
language sql security definer set search_path='' as $$
 with due as (
  select b.owner,u.email from post.boxes b join auth.users u on u.id=b.owner
  where b.notify and u.email_confirmed_at is not null and u.email is not null
   and (b.last_notice is null or b.last_notice<now()-interval '1 hour')
   and exists(select from post.items i where i.owner=b.owner and i.pending)
  order by b.last_notice nulls first limit 10 for update of b skip locked
 ), claimed as (
  update post.boxes b set last_notice=now() from due where b.owner=due.owner returning b.owner,due.email
 )
 select c.email::text,array_agg(i.card order by i.card),c.owner from claimed c
 join post.items i on i.owner=c.owner where i.pending group by c.email,c.owner
$$;
create function public.claim_notices() returns table(address text,ids uuid[],box_id uuid)
language sql security invoker set search_path='' as $$select * from post.claim_notices()$$;
create function public.finish_notice(box_id uuid,ids uuid[]) returns void
language sql security invoker set search_path='' as $$
 update post.items set pending=false where owner=box_id and card=any(ids)
$$;
revoke all on function post.claim_notices(),public.claim_notices(),public.finish_notice(uuid,uuid[]) from public,anon,authenticated;
grant execute on function post.claim_notices(),public.claim_notices(),public.finish_notice(uuid,uuid[]) to service_role;
