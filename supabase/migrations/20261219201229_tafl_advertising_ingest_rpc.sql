grant usage on schema tafl_advertising to service_role;
grant insert, update, select on tafl_advertising.daily_metrics, tafl_advertising.site_status to service_role;

create function public.tafl_advertising_ingest(p_rows jsonb, p_status jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 500 then
    raise exception 'Invalid metrics batch';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(p_rows) as r(report_date date, platform text, ad_unit text, currency text, earnings numeric, impressions bigint, clicks bigint)
    where report_date is null or report_date < current_date - 90 or report_date > current_date
      or platform is null or platform not in ('adsense','admob')
      or ad_unit is null or length(ad_unit)>128
      or currency is distinct from 'USD' or earnings is null or abs(earnings)>100000000
      or impressions is null or impressions < 0 or clicks is null or clicks < 0
  ) then raise exception 'Invalid metrics row'; end if;
  insert into tafl_advertising.daily_metrics(report_date,platform,ad_unit,currency,earnings,impressions,clicks)
    select report_date,platform,ad_unit,currency,earnings,impressions,clicks
    from jsonb_to_recordset(p_rows) as r(report_date date, platform text, ad_unit text, currency text, earnings numeric, impressions bigint, clicks bigint)
    on conflict (report_date,platform,ad_unit) do update set
      currency=excluded.currency,earnings=excluded.earnings,impressions=excluded.impressions,clicks=excluded.clicks,updated_at=now();
  if p_status is not null and p_status <> 'null'::jsonb then
    if jsonb_typeof(p_status) <> 'object' or (p_status->>'observed_date')::date is null
      or (p_status->>'observed_date')::date not between current_date-2 and current_date+1
      or coalesce(p_status->>'state','') not in ('STATE_UNSPECIFIED','REQUIRES_REVIEW','GETTING_READY','READY','NEEDS_ATTENTION')
    then raise exception 'Invalid status'; end if;
    insert into tafl_advertising.site_status(observed_date,state)
      values ((p_status->>'observed_date')::date,p_status->>'state')
      on conflict (observed_date) do update set state=excluded.state,updated_at=now();
  end if;
end;
$$;
revoke all on function public.tafl_advertising_ingest(jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.tafl_advertising_ingest(jsonb,jsonb) to service_role;
