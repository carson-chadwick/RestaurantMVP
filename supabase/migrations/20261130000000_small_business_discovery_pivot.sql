-- This migration intentionally resets all application and Auth data for the
-- approved small-business discovery pivot. Every account must sign up again.

drop trigger if exists create_application_account_after_signup on auth.users;

do $$
declare
  item record;
begin
  for item in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
  loop
    execute format('drop function if exists %s cascade', item.signature);
  end loop;
end;
$$;

drop table if exists public.customer_ratings cascade;
drop table if exists public.restaurant_ratings cascade;
drop table if exists public.paid_visits cascade;
drop table if exists public.restaurant_employees cascade;
drop table if exists public.restaurants cascade;
drop table if exists public.staff_profiles cascade;
drop table if exists public.customer_profiles cascade;
drop table if exists public.account_roles cascade;
drop type if exists public.account_role cascade;

delete from auth.users;

create type public.account_role as enum ('customer', 'restaurant_owner');

create table public.account_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.account_role not null,
  created_at timestamptz not null default now()
);

create table public.customer_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_profiles_first_name_valid
    check (char_length(first_name) between 1 and 50 and first_name = btrim(first_name)),
  constraint customer_profiles_last_name_valid
    check (char_length(last_name) between 1 and 50 and last_name = btrim(last_name))
);

create table public.owner_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint owner_profiles_first_name_valid
    check (char_length(first_name) between 1 and 50 and first_name = btrim(first_name)),
  constraint owner_profiles_last_name_valid
    check (char_length(last_name) between 1 and 50 and last_name = btrim(last_name))
);

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null,
  address text,
  phone text,
  description text,
  weekly_hours jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint restaurants_name_valid
    check (char_length(name) between 2 and 100 and name = btrim(name)),
  constraint restaurants_address_valid
    check (address is null or (char_length(address) between 1 and 300 and address = btrim(address))),
  constraint restaurants_phone_valid
    check (phone is null or (char_length(phone) between 7 and 25 and phone = btrim(phone))),
  constraint restaurants_description_valid
    check (description is null or (char_length(description) between 1 and 500 and description = btrim(description)))
);

create table public.restaurant_reviews (
  id uuid primary key default gen_random_uuid(),
  customer_user_id uuid not null references auth.users (id) on delete cascade,
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  review_text text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_user_id, restaurant_id),
  constraint restaurant_reviews_text_valid
    check (review_text is null or (char_length(review_text) between 1 and 1000 and review_text = btrim(review_text)))
);

create index restaurant_reviews_restaurant_idx
on public.restaurant_reviews (restaurant_id, submitted_at desc);

alter table public.account_roles enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.owner_profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.restaurant_reviews enable row level security;

create policy "Users read their own role" on public.account_roles
for select to authenticated using ((select auth.uid()) = user_id);
create policy "Customers manage their own profile" on public.customer_profiles
for all to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "Owners manage their own profile" on public.owner_profiles
for all to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "Owners manage their restaurant" on public.restaurants
for all to authenticated using ((select auth.uid()) = owner_user_id)
with check ((select auth.uid()) = owner_user_id);

revoke all on all tables in schema public from anon, authenticated;
grant select on public.account_roles to authenticated;
grant select, update (first_name, last_name) on public.customer_profiles to authenticated;
grant select, update (first_name, last_name) on public.owner_profiles to authenticated;
grant select, update (name, address, phone, description, weekly_hours) on public.restaurants to authenticated;

create function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create function public.is_valid_weekly_hours(value jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select jsonb_typeof(value) = 'object'
    and value ?& array['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    and (select count(*) from jsonb_object_keys(value)) = 7
    and not exists (
      select 1 from jsonb_each(value) as day_hours(day_name, hours)
      where day_name not in ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
        or jsonb_typeof(hours) <> 'object'
        or not (
          hours = '{"closed": true}'::jsonb
          or (
            (select count(*) from jsonb_object_keys(hours)) = 2
            and hours ?& array['open', 'close']
            and (hours ->> 'open') ~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$'
            and (hours ->> 'close') ~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$'
            and (hours ->> 'close') > (hours ->> 'open')
          )
        )
    );
$$;

alter table public.restaurants add constraint restaurants_weekly_hours_valid
check (weekly_hours is null or public.is_valid_weekly_hours(weekly_hours));

create trigger set_customer_profiles_updated_at before update on public.customer_profiles
for each row execute function public.set_updated_at();
create trigger set_owner_profiles_updated_at before update on public.owner_profiles
for each row execute function public.set_updated_at();
create trigger set_restaurants_updated_at before update on public.restaurants
for each row execute function public.set_updated_at();
create trigger set_restaurant_reviews_updated_at before update on public.restaurant_reviews
for each row execute function public.set_updated_at();

create function public.create_application_account()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  account_type text := new.raw_user_meta_data ->> 'account_type';
  first_name text := btrim(new.raw_user_meta_data ->> 'first_name');
  last_name text := btrim(new.raw_user_meta_data ->> 'last_name');
  restaurant_name text := btrim(new.raw_user_meta_data ->> 'restaurant_name');
begin
  if account_type not in ('customer', 'restaurant_owner') then return new; end if;
  if first_name is null or char_length(first_name) not between 1 and 50
    or last_name is null or char_length(last_name) not between 1 and 50 then
    raise exception 'Valid first and last names are required.';
  end if;

  insert into public.account_roles (user_id, role)
  values (new.id, account_type::public.account_role);

  if account_type = 'customer' then
    insert into public.customer_profiles (user_id, first_name, last_name)
    values (new.id, first_name, last_name);
  else
    if restaurant_name is null or char_length(restaurant_name) not between 2 and 100 then
      raise exception 'A valid restaurant name is required.';
    end if;
    insert into public.owner_profiles (user_id, first_name, last_name)
    values (new.id, first_name, last_name);
    insert into public.restaurants (owner_user_id, name)
    values (new.id, restaurant_name);
  end if;
  return new;
end;
$$;

create trigger create_application_account_after_signup
after insert on auth.users for each row execute function public.create_application_account();

create function public.list_public_restaurants(
  search_text text default null, result_limit integer default 12, result_offset integer default 0
)
returns table (
  id uuid, name text, address text, phone text, description text, weekly_hours jsonb,
  average_rating numeric, rating_count bigint, total_count bigint
)
language sql stable security definer set search_path = '' as $$
  with aggregates as (
    select restaurant_id, round(avg(stars)::numeric, 1) average_rating, count(*)::bigint rating_count
    from public.restaurant_reviews group by restaurant_id
  )
  select r.id, r.name, r.address, r.phone, r.description, r.weekly_hours,
    a.average_rating, coalesce(a.rating_count, 0), count(*) over ()
  from public.restaurants r left join aggregates a on a.restaurant_id = r.id
  where strpos(lower(r.name), lower(left(btrim(coalesce(search_text, '')), 100))) > 0
  order by lower(r.name), r.id
  limit greatest(1, least(coalesce(result_limit, 12), 50))
  offset greatest(coalesce(result_offset, 0), 0);
$$;

create function public.get_public_restaurant(target_restaurant_id uuid)
returns table (
  id uuid, name text, address text, phone text, description text, weekly_hours jsonb,
  average_rating numeric, rating_count bigint
)
language sql stable security definer set search_path = '' as $$
  select r.id, r.name, r.address, r.phone, r.description, r.weekly_hours,
    round(avg(rr.stars)::numeric, 1), count(rr.id)::bigint
  from public.restaurants r
  left join public.restaurant_reviews rr on rr.restaurant_id = r.id
  where r.id = target_restaurant_id group by r.id;
$$;

create function public.list_public_restaurant_reviews(
  target_restaurant_id uuid, result_limit integer default 10, result_offset integer default 0
)
returns table (stars smallint, review_text text, submitted_at timestamptz, updated_at timestamptz, total_count bigint)
language sql stable security definer set search_path = '' as $$
  select rr.stars, rr.review_text, rr.submitted_at, rr.updated_at, count(*) over ()
  from public.restaurant_reviews rr where rr.restaurant_id = target_restaurant_id
  order by rr.submitted_at desc, rr.id
  limit greatest(1, least(coalesce(result_limit, 10), 50))
  offset greatest(coalesce(result_offset, 0), 0);
$$;

create function public.get_customer_restaurant_review(target_restaurant_id uuid)
returns table (review_id uuid, stars smallint, review_text text, submitted_at timestamptz, updated_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.account_roles where user_id = (select auth.uid()) and role = 'customer') then
    raise exception 'not_authorized';
  end if;
  return query select rr.id, rr.stars, rr.review_text, rr.submitted_at, rr.updated_at
  from public.restaurant_reviews rr
  where rr.restaurant_id = target_restaurant_id and rr.customer_user_id = (select auth.uid());
end;
$$;

create function public.list_customer_reviews()
returns table (review_id uuid, restaurant_id uuid, restaurant_name text, stars smallint, review_text text, submitted_at timestamptz, updated_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.account_roles where user_id = (select auth.uid()) and role = 'customer') then
    raise exception 'not_authorized';
  end if;
  return query select rr.id, rr.restaurant_id, r.name, rr.stars, rr.review_text, rr.submitted_at, rr.updated_at
  from public.restaurant_reviews rr join public.restaurants r on r.id = rr.restaurant_id
  where rr.customer_user_id = (select auth.uid()) order by rr.updated_at desc, rr.id;
end;
$$;

create function public.get_customer_contribution_count()
returns bigint language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.account_roles where user_id = (select auth.uid()) and role = 'customer') then
    raise exception 'not_authorized';
  end if;
  return (select count(*)::bigint from public.restaurant_reviews where customer_user_id = (select auth.uid()));
end;
$$;

create function public.submit_restaurant_review(target_restaurant_id uuid, rating_stars integer, rating_review_text text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare normalized_text text := nullif(btrim(coalesce(rating_review_text, '')), '');
begin
  if rating_stars not between 1 and 5 then raise exception 'invalid_rating'; end if;
  if normalized_text is not null and char_length(normalized_text) > 1000 then raise exception 'review_too_long'; end if;
  if not exists (select 1 from public.account_roles where user_id = (select auth.uid()) and role = 'customer') then
    raise exception 'not_authorized';
  end if;
  insert into public.restaurant_reviews (customer_user_id, restaurant_id, stars, review_text)
  values ((select auth.uid()), target_restaurant_id, rating_stars::smallint, normalized_text);
  return target_restaurant_id;
exception when unique_violation then raise exception 'review_already_submitted';
end;
$$;

create function public.update_restaurant_review(target_review_id uuid, rating_stars integer, rating_review_text text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare target_id uuid; normalized_text text := nullif(btrim(coalesce(rating_review_text, '')), '');
begin
  if rating_stars not between 1 and 5 then raise exception 'invalid_rating'; end if;
  if normalized_text is not null and char_length(normalized_text) > 1000 then raise exception 'review_too_long'; end if;
  update public.restaurant_reviews set stars = rating_stars::smallint, review_text = normalized_text
  where id = target_review_id and customer_user_id = (select auth.uid()) returning restaurant_id into target_id;
  if target_id is null then raise exception 'not_authorized'; end if;
  return target_id;
end;
$$;

create function public.delete_restaurant_review(target_review_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare target_id uuid;
begin
  delete from public.restaurant_reviews where id = target_review_id and customer_user_id = (select auth.uid())
  returning restaurant_id into target_id;
  if target_id is null then raise exception 'not_authorized'; end if;
  return target_id;
end;
$$;

revoke all on all functions in schema public from public;
grant execute on function public.list_public_restaurants(text, integer, integer) to anon, authenticated;
grant execute on function public.get_public_restaurant(uuid) to anon, authenticated;
grant execute on function public.list_public_restaurant_reviews(uuid, integer, integer) to anon, authenticated;
grant execute on function public.get_customer_restaurant_review(uuid) to authenticated;
grant execute on function public.list_customer_reviews() to authenticated;
grant execute on function public.get_customer_contribution_count() to authenticated;
grant execute on function public.submit_restaurant_review(uuid, integer, text) to authenticated;
grant execute on function public.update_restaurant_review(uuid, integer, text) to authenticated;
grant execute on function public.delete_restaurant_review(uuid) to authenticated;
