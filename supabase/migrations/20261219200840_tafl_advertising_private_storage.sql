create schema tafl_advertising;
revoke all on schema tafl_advertising from public, anon, authenticated, service_role;
create table tafl_advertising.daily_metrics (
 report_date date not null,
 platform text not null check (platform in ('adsense','admob')),
 ad_unit text not null default '',
 currency text not null check (currency = 'USD'),
 earnings numeric not null,
 impressions bigint not null check (impressions >= 0),
 clicks bigint not null check (clicks >= 0),
 updated_at timestamptz not null default now(),
 primary key (report_date, platform, ad_unit)
);
create table tafl_advertising.site_status (
 observed_date date primary key,
 state text not null,
 updated_at timestamptz not null default now()
);
alter table tafl_advertising.daily_metrics enable row level security;
alter table tafl_advertising.site_status enable row level security;
revoke all on all tables in schema tafl_advertising from public, anon, authenticated, service_role;

