-- Where Pincer V2 keeps what people's flights taught A and B (Supabase, Postgres). It only ever adds pincer_ things.
-- Nobody gets into the two tables from outside. The page can call pincer_now() to read what's known, and only the server function
-- (server.ts) may call the other two. No names, no addresses: "who" is a random number a browser made up, so that one person who flies a
-- lot doesn't count like a crowd.

create table public.pincer_flights (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who uuid not null,
  secs real not null check (secs between 1 and 900), -- how long it lasted
  caught boolean not null,                           -- false: stopped before anybody got them
  seen real,                                         -- how well they saw it coming before learning from it (log of times better than chance)
  sense real,                                        -- the same with nothing but common sense
  version smallint not null,                         -- of the hunt, because it keeps changing
  notes text check (length(notes) <= 60000)          -- what A wrote down, see Notes in people.js. Dropped once there are 2000 newer ones
);
create index pincer_flights_who on public.pincer_flights (who, at desc);
create index pincer_flights_at on public.pincer_flights (at desc);

create table public.pincer_book (
  id smallint primary key default 1 check (id = 1),
  n integer not null,        -- how many flights it's from
  book jsonb not null,       -- see NOBODY in people.js
  at timestamptz not null default now()
);

alter table public.pincer_flights enable row level security;
alter table public.pincer_book enable row level security;
revoke all on public.pincer_flights, public.pincer_book from anon, authenticated;

-- What's known so far: the book, how long the last 2000 flights lasted (tenths of a second, below zero if nobody caught them), and how well
-- new people were seen coming, in up to 12 stretches of flights: [first flight, last flight, seen, common sense]
create function public.pincer_now() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'n', (select count(*) from public.pincer_flights),
    'people', (select count(distinct who) from public.pincer_flights),
    'book', (select book from public.pincer_book where id = 1),
    'times', coalesce((select jsonb_agg(case when caught then 1 else -1 end * round(secs * 10)::int order by id) from (select id, secs, caught from public.pincer_flights order by id desc limit 2000) t), '[]'::jsonb),
    'curve', coalesce((select jsonb_agg(jsonb_build_array(a, b, s, c) order by a) from (
      select min(i) a, max(i) b, round(avg(seen)::numeric, 3) s, round(avg(sense)::numeric, 3) c from (
        select seen, sense, row_number() over (order by id) i, count(*) over () k from public.pincer_flights where seen is not null) t
      group by (i - 1) * 12 / greatest(k, 12)) g), '[]'::jsonb))
$$;

-- For the server only: the book, and how many of its flights are from this browser
create function public.pincer_take(p_who uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('n', coalesce((select n from public.pincer_book where id = 1), 0), 'book', (select book from public.pincer_book where id = 1),
    'mine', (select count(*) from public.pincer_flights where who = p_who))
$$;

-- For the server only: put a flight and what was learned from it away, both or neither. If somebody else's flight got in first it says so,
-- and the server learns from it once more on top of theirs. p_dry: try everything and undo it again
create function public.pincer_save(p_n integer, p_book jsonb, p_who uuid, p_secs real, p_caught boolean, p_seen real, p_sense real, p_version smallint, p_notes text, p_dry boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if (select count(*) from public.pincer_flights where who = p_who and at > now() - interval '1 hour') >= 60 then return '{"no": "that is a lot of flights for an hour"}'; end if;
  if (select count(*) from public.pincer_flights where at > now() - interval '1 day') >= 4000 then return '{"no": "no more flights today"}'; end if;
  begin
    if p_n = 0 then insert into public.pincer_book (id, n, book) values (1, 1, p_book) on conflict (id) do nothing;
    else update public.pincer_book set n = n + 1, book = p_book, at = now() where id = 1 and n = p_n; end if;
    if not found then return '{"again": true}'; end if;
    insert into public.pincer_flights (who, secs, caught, seen, sense, version, notes) values (p_who, p_secs, p_caught, p_seen, p_sense, p_version, p_notes);
    update public.pincer_flights set notes = null where notes is not null and id <= (select id from public.pincer_flights order by id desc offset 2000 limit 1);
    r := public.pincer_now();
    if p_dry then raise exception 'dry'; end if;
  exception when raise_exception then return r || '{"dry": true}';
  end;
  return r;
end $$;

revoke all on function public.pincer_now(), public.pincer_take(uuid), public.pincer_save(integer, jsonb, uuid, real, boolean, real, real, smallint, text, boolean) from public, anon, authenticated;
grant execute on function public.pincer_now() to anon, authenticated;
grant execute on function public.pincer_take(uuid), public.pincer_save(integer, jsonb, uuid, real, boolean, real, real, smallint, text, boolean) to service_role;
