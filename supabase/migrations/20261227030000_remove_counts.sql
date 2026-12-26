CREATE OR REPLACE FUNCTION public.writewise_reserve_generation(p_browser uuid, p_request uuid)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare

  month_start timestamptz := date_trunc('month', now() at time zone 'Asia/Shanghai') at time zone 'Asia/Shanghai';
begin
  perform pg_catalog.pg_advisory_xact_lock(78594322);
  if exists (select 1 from public.writewise_ai_requests where browser_id = p_browser and request_id = p_request) then
    return 'duplicate';
  end if;
  if (select count(*) from public.writewise_ai_requests where created_at >= clock_timestamp() - interval '60 seconds') >= 12 then
    return 'site_cooldown';
  end if;
  if (select count(*) from public.writewise_ai_requests where browser_id = p_browser and created_at >= clock_timestamp() - interval '10 seconds') >= 2 then
    return 'browser_cooldown';
  end if;

  if coalesce((select sum(coalesce(settled_nano_usd, reserved_nano_usd)) from public.writewise_ai_requests where created_at >= month_start), 0) + 10000000 >
     coalesce((select monthly_nano_usd from public.writewise_ai_budget where singleton), 0) then
    return 'monthly_budget';
  end if;
  insert into public.writewise_ai_requests (browser_id, request_id, feature) values (p_browser, p_request, 'generation');
  return 'reserved';
end;
$function$
;
CREATE OR REPLACE FUNCTION public.writewise_reserve_grading(p_browser uuid, p_request uuid)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare

  month_start timestamptz := date_trunc('month', now() at time zone 'Asia/Shanghai') at time zone 'Asia/Shanghai';
begin
  perform pg_catalog.pg_advisory_xact_lock(78594322);
  if exists (select 1 from public.writewise_ai_requests where browser_id = p_browser and request_id = p_request) then
    return 'duplicate';
  end if;
  if (select count(*) from public.writewise_ai_requests where created_at >= clock_timestamp() - interval '60 seconds') >= 12 then
    return 'site_cooldown';
  end if;
  if (select count(*) from public.writewise_ai_requests where browser_id = p_browser and created_at >= clock_timestamp() - interval '10 seconds') >= 2 then
    return 'browser_cooldown';
  end if;

  if coalesce((select sum(coalesce(settled_nano_usd, reserved_nano_usd)) from public.writewise_ai_requests where created_at >= month_start), 0) + 10000000 >
     coalesce((select monthly_nano_usd from public.writewise_ai_budget where singleton), 0) then
    return 'monthly_budget';
  end if;
  insert into public.writewise_ai_requests (browser_id, request_id) values (p_browser, p_request);
  return 'reserved';
end;
$function$
;
