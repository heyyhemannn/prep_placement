begin;
create extension if not exists pg_cron;
create extension if not exists http with schema extensions;
create schema if not exists placement_private;
revoke all on schema placement_private from public, anon, authenticated;
create table if not exists public.tech_editions (
 source text primary key, updated_at timestamptz not null, stories jsonb not null
);
alter table public.tech_editions enable row level security;
revoke all on public.tech_editions from public, anon, authenticated;
grant select on public.tech_editions to anon, authenticated;
drop policy if exists read_news on public.tech_editions;
create policy read_news on public.tech_editions for select using (true);
do $$begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='tech_editions') then
    alter publication supabase_realtime add table public.tech_editions;
  end if;
end$$;
create or replace function placement_private.refresh_news() returns void
language plpgsql set search_path=pg_catalog,extensions as $news$
declare f record; response record; data jsonb;
begin
  if not pg_try_advisory_xact_lock(32849112) then return; end if;
  for f in select * from (values
    ('BBC Technology','https://feeds.bbci.co.uk/news/technology/rss.xml'),
    ('Ars Technica','https://feeds.arstechnica.com/arstechnica/index'),
    ('WIRED','https://www.wired.com/feed/rss'),
    ('Google AI','https://blog.google/technology/ai/rss/'),
    ('TechCrunch','https://techcrunch.com/feed/'),
    ('OpenAI','https://openai.com/news/rss.xml'),
    ('Microsoft','https://blogs.microsoft.com/feed/'),
    ('AWS ML','https://aws.amazon.com/blogs/machine-learning/feed/'),
    ('NVIDIA','https://blogs.nvidia.com/feed/')
  ) as sources(label,endpoint) loop
    begin
      select * into response from extensions.http_get(f.endpoint);
      if response.status <> 200 then raise warning '% returned %', f.label,response.status; continue; end if;
      select jsonb_agg(to_jsonb(rowdata) order by rowdata.published::timestamptz desc) into data from (
        select left(headline,260) as title, url, left(regexp_replace(summary,'<[^>]+>','','g'),540) as summary, published,
          coalesce(image, (regexp_match(coalesce(summary,'') || coalesce(body,''), '<img[^>]+src="(https://[^"]+)"'))[1]) as image
        from xmltable('/rss/channel/item[position() <= 60]' passing xmlparse(document response.content)
          columns headline text path 'title', url text path 'link', summary text path 'description',
          published text path 'pubDate', image text path '(*[local-name()="thumbnail" or local-name()="content" or (local-name()="enclosure" and starts-with(@type,"image"))]/@url)[1]',
          body text path '*[local-name()="encoded"]') as feed
        where url like 'https://%' and headline is not null and published is not null
          and headline !~* '(christmas|holiday|shopping|gift guide|coupon|best deals|review:|review[s]? of|percent off|% off|celebrity|santa|best movies)'
          and url !~* '/(reviews?|shopping|deals|gear)/'
        order by published::timestamptz desc limit 24
      ) rowdata;
      if data is not null then
        insert into public.tech_editions values(f.label,clock_timestamp(),data)
        on conflict(source) do update set updated_at=excluded.updated_at,stories=excluded.stories;
      end if;
    exception when others then raise warning 'Feed % unavailable: %', f.label,sqlerrm;
    end;
  end loop;
end $news$;
revoke all on function placement_private.refresh_news() from public, anon, authenticated;
select cron.schedule('placement-morning','*/10 * * * *','select placement_private.refresh_news()');

-- Refresh on demand: the app's Refresh button records a request (instant, safe for anonymous callers);
-- a short-interval job fetches the sources when a request is waiting. Realtime then pushes the new stories.
create table if not exists placement_private.news_requests (id int primary key default 1 check (id = 1), requested_at timestamptz, done_at timestamptz);
insert into placement_private.news_requests (id) values (1) on conflict (id) do nothing;
create or replace function public.request_news_refresh() returns timestamptz
language plpgsql security definer set search_path=pg_catalog,public as $req$
declare newest timestamptz;
begin
  select max(updated_at) into newest from public.tech_editions;
  -- At most one fetch a minute, however many people press Refresh.
  if newest is null or newest < now() - interval '1 minute' then
    update placement_private.news_requests set requested_at = now() where id = 1 and (requested_at is null or requested_at < now() - interval '1 minute');
  end if;
  return newest;
end $req$;
revoke all on function public.request_news_refresh() from public;
grant execute on function public.request_news_refresh() to anon, authenticated;
create or replace function placement_private.refresh_if_requested() returns void
language plpgsql set search_path=pg_catalog,public as $run$
begin
  if exists (select 1 from placement_private.news_requests where id = 1 and requested_at > coalesce(done_at, '-infinity')) then
    update placement_private.news_requests set done_at = now() where id = 1;
    perform placement_private.refresh_news();
  end if;
end $run$;
revoke all on function placement_private.refresh_if_requested() from public, anon, authenticated;
do $cron$begin
  -- pg_cron 1.5+ accepts second intervals; older versions fall back to every minute.
  if (select string_to_array(extversion, '.')::int[] >= array[1,5] from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('placement-news-on-demand', '20 seconds', 'select placement_private.refresh_if_requested()');
  else
    perform cron.schedule('placement-news-on-demand', '* * * * *', 'select placement_private.refresh_if_requested()');
  end if;
end$cron$;
select cron.unschedule(jobid) from cron.job where jobname='placement-afternoon' and command='select placement_private.refresh_news()';
commit;
select placement_private.refresh_news();
select source,jsonb_array_length(stories) as items,stories->0->>'image' is not null as photos from public.tech_editions;
