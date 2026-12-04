-- supabase/tool_alerts.sql
-- ─────────────────────────────────────────────────────────────────────────────
-- Email alerts a visitor asks for on a free tool, with no account:
--
--   opt-day       the OPT unemployment calculator: one reminder on the day
--                 the visitor's count reaches 30 days left (day 60 of 90).
--   employer-jobs the employer lookup: new postings at one employer, at most
--                 once a week, read from the same job feed the app uses.
--   ats-report    the free ATS checker: the report, sent once, straight away.
--
-- Written and sent by the landing site (lib/alerts/*, app/api/alerts/*,
-- app/api/cron/alerts). Run once in the Supabase SQL editor of the same
-- project as web_analytics.sql. Safe to re-run.
--
-- Every address that signs up is also added to newsletter_subscribers (the
-- app's list, source "landing:<tool>"), unless it is already there: an
-- address that unsubscribed earlier stays unsubscribed.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.tool_alerts (
  id               uuid primary key default gen_random_uuid(),
  email            text not null,                 -- lower-cased, trimmed
  kind             text not null check (kind in ('opt-day', 'employer-jobs', 'ats-report')),
  -- opt-day:       { "limit": 90, "threshold": 60, "lastDay": "2027-03-01" }
  -- employer-jobs: { "key": "google", "name": "Google" }
  data             jsonb not null default '{}'::jsonb,
  send_on          date,                          -- opt-day only: the day to send
  last_sent_at     timestamptz,
  sends            integer not null default 0,
  unsubscribed_at  timestamptz,
  ip_hash          text,                          -- salted sha256, for rate limits only
  created_at       timestamptz not null default now()
);

create index if not exists tool_alerts_due_idx
  on public.tool_alerts (kind, send_on) where unsubscribed_at is null;

create index if not exists tool_alerts_email_idx
  on public.tool_alerts (email);

create index if not exists tool_alerts_ip_idx
  on public.tool_alerts (ip_hash, created_at desc);

-- Only the site's service role reads and writes this table.
alter table public.tool_alerts enable row level security;
