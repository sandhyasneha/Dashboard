-- Run once in the Supabase SQL editor (safe to re-run). Run it BEFORE deploying the code.
-- Always-on reminders:
--   * Registered / started-not-paid: day 1, day 3, then every 7 days 4 times, then every 30 days until they act or unsubscribe.
--   * Paid customers: a pre-file email in May, then a renewal reminder every 14 days (June to August) and every 30 days after,
--     until they file the new tax year or unsubscribe. First season: May 2027 (tax year 2027-28).
--   * A copy of every automatic email to the owner, plus a daily list of who got what.

-- 1. A step can repeat (repeat_count: null/1 = once, n = n times, 0 = until they act), and each person remembers how many
--    times they have had the current step.
alter table campaign_steps add column if not exists repeat_count int;
alter table enrollments add column if not exists step_sends int not null default 0;

-- 2. Paid customers due to renew: paid in the tax year before p_target, not yet paid in p_target, not unsubscribed/bounced.
create or replace function renewal_candidates(p_target int)
returns table(email text, phone text) language sql stable as $$
  with prev as (select lower(email) em from ttp_filings where paid_at is not null and tax_year = p_target - 1 and email like '%@%' group by 1),
       now_paid as (select distinct lower(email) em from ttp_filings where paid_at is not null and tax_year = p_target and email is not null)
  select p.em, max(u.phone) from prev p left join ttp_users u on lower(u.email) = p.em
  where p.em not in (select em from now_paid)
    and not exists (select 1 from suppressions s where s.email = p.em)
    and not exists (select 1 from leads l where l.email = p.em and l.status in ('unsubscribed', 'bounced', 'complained'))
  group by p.em
$$;

create or replace function enroll_renewal(p_campaign_id uuid, p_target int)
returns int language plpgsql as $$
declare v int;
begin
  insert into leads (email, phone, carrier_type, source_file, is_customer, status)
  select c.email, c.phone, 'Paid customer', 'renewals', true, 'customer' from renewal_candidates(p_target) c
  on conflict (email) do nothing;
  with ins as (
    insert into enrollments (campaign_id, lead_id, next_send_at)
    select p_campaign_id, l.id, now() from renewal_candidates(p_target) c join leads l on l.email = c.email
    on conflict (campaign_id, lead_id) do nothing
    returning lead_id
  )
  select count(*) into v from ins;
  return v;
end $$;

revoke all on function renewal_candidates(int) from public, anon, authenticated;
revoke all on function enroll_renewal(uuid, int) from public, anon, authenticated;
grant execute on function renewal_candidates(int) to service_role;
grant execute on function enroll_renewal(uuid, int) to service_role;

-- 3. Reminders are always on: switched on, copies to the owner, renewals from the 2027-28 season.
update settings set reminders = coalesce(reminders, '{}'::jsonb)
  || jsonb_build_object('enabled', true)
  || case when coalesce(reminders->>'copy_to', '') = '' then jsonb_build_object('copy_to', 'chan2006@gmail.com') else '{}'::jsonb end
  || case when reminders ? 'renewal_enabled' then '{}'::jsonb else jsonb_build_object('renewal_enabled', true, 'renewal_start_tax_year', 2027) end
where id = 1;

-- 4. The reminder campaigns run (a draft or a paused one is started; one paused by the bounce brake is left alone),
--    and people who already had the old two emails carry on with the new weekly and monthly reminders.
update campaigns set status = 'running'
where kind = 'reminder' and status in ('draft', 'paused') and paused_reason is null;
update enrollments e set status = 'active', next_send_at = now()
from campaigns c
where e.campaign_id = c.id and c.kind = 'reminder' and e.status = 'completed';

-- Check: the settings, the reminder campaigns, and who would be due to renew in May 2027.
select reminders->>'enabled' as reminders_on, reminders->>'copy_to' as copy_to, reminders->>'renewal_start_tax_year' as renewals_from from settings where id = 1;
select name, status from campaigns where kind = 'reminder' order by created_at;
select count(*) as paid_customers_to_renew_in_2027 from renewal_candidates(2027);
