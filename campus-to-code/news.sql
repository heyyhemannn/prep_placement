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
        select left(headline,260) as title, url, left(regexp_replace(summary,'<[^>]+>','','g'),540) as summary, published, image
        from xmltable('/rss/channel/item[position() <= 60]' passing xmlparse(document response.content)
          columns headline text path 'title', url text path 'link', summary text path 'description',
          published text path 'pubDate', image text path '(*[local-name()="thumbnail" or local-name()="content"]/@url)[1]') as feed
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
select cron.schedule('placement-morning','*/15 * * * *','select placement_private.refresh_news()');
select cron.unschedule(jobid) from cron.job where jobname='placement-afternoon' and command='select placement_private.refresh_news()';
commit;
select placement_private.refresh_news();
select source,jsonb_array_length(stories) as items,stories->0->>'image' is not null as photos from public.tech_editions;
