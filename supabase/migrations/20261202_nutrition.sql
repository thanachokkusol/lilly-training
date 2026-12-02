begin;

create table public.nutrition_sharing (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false
);
alter table public.nutrition_sharing enable row level security;
revoke all on public.nutrition_sharing from anon, authenticated;
grant select, insert, update on public.nutrition_sharing to authenticated;
create policy nutrition_sharing_owner on public.nutrition_sharing for all to authenticated
  using (user_id = auth.uid() and public.journal_role() = 'owner')
  with check (user_id = auth.uid() and public.journal_role() = 'owner');

create function public.can_coach_nutrition(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.journal_role() = 'trainer' and target <> auth.uid() and public.can_view_user(target)
    and exists(select 1 from public.nutrition_sharing where user_id = target and enabled);
$$;
revoke all on function public.can_coach_nutrition(uuid) from public, anon;
grant execute on function public.can_coach_nutrition(uuid) to authenticated;

create function public.valid_nutrition_items(items jsonb) returns boolean
language plpgsql immutable set search_path = '' as $$
declare item jsonb; nutrient text;
begin
  if jsonb_typeof(items) is distinct from 'array' then return false; end if;
  if jsonb_array_length(items) not between 1 and 20 then return false; end if;
  for item in select value from jsonb_array_elements(items) loop
    if jsonb_typeof(item->'name') is distinct from 'string' or
       length(trim(item->>'name')) not between 1 and 120 or
       jsonb_typeof(item->'unit') is distinct from 'string' or
       length(trim(item->>'unit')) not between 1 and 40 then return false; end if;
    foreach nutrient in array array['amount','kcal','protein_g','carb_g','fat_g'] loop
      if jsonb_typeof(item->nutrient) is distinct from 'number' then return false; end if;
      if (item->>nutrient)::numeric not between 0 and 100000 or
         (nutrient = 'amount' and (item->>nutrient)::numeric = 0) then return false; end if;
    end loop;
  end loop;
  return true;
end; $$;

create table public.meals (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  eaten_at timestamptz not null,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack','drink')),
  photos text[] not null default '{}',
  items jsonb not null check (public.valid_nutrition_items(items)),
  source text not null check (source in ('ai','manual')),
  confirmed boolean not null default false,
  note text not null default '' check (length(note) <= 1000),
  check (cardinality(photos) <= 4 AND array_position(photos, null) is null AND
    photos <@ array[user_id::text||'/'||id::text||'/0.jpg', user_id::text||'/'||id::text||'/1.jpg',
                    user_id::text||'/'||id::text||'/2.jpg', user_id::text||'/'||id::text||'/3.jpg'])
);
create index meals_user_eaten_at on public.meals(user_id, eaten_at);
create index meals_photos on public.meals using gin (photos);
alter table public.meals enable row level security;
revoke all on public.meals from anon, authenticated;
grant select, insert, update on public.meals to authenticated;
create policy meal_owner on public.meals for all to authenticated
  using (user_id = auth.uid() and public.journal_role() = 'owner')
  with check (user_id = auth.uid() and public.journal_role() = 'owner');
create policy meal_coach_read on public.meals for select to authenticated
  using (confirmed and public.can_coach_nutrition(user_id));

create table public.daily_nutrition_feedback (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  author uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 1000),
  primary key (user_id, day, author)
);
alter table public.daily_nutrition_feedback enable row level security;
revoke all on public.daily_nutrition_feedback from anon, authenticated;
grant select, insert, update on public.daily_nutrition_feedback to authenticated;
create policy nutrition_feedback_read on public.daily_nutrition_feedback for select to authenticated
  using ((user_id = auth.uid() and public.journal_role() = 'owner') or public.can_coach_nutrition(user_id));
create policy nutrition_feedback_coach on public.daily_nutrition_feedback for all to authenticated
  using (author = auth.uid() and public.can_coach_nutrition(user_id))
  with check (author = auth.uid() and public.can_coach_nutrition(user_id));

create table public.nutrition_targets (
  user_id uuid not null references auth.users(id) on delete cascade,
  valid_from date not null,
  set_by uuid not null references auth.users(id) on delete cascade,
  kcal numeric check (kcal > 0 and kcal <= 100000),
  protein_g numeric check (protein_g > 0 and protein_g <= 100000),
  carb_g numeric check (carb_g > 0 and carb_g <= 100000),
  fat_g numeric check (fat_g > 0 and fat_g <= 100000),
  primary key (user_id, valid_from, set_by),
  check (num_nonnulls(kcal, protein_g, carb_g, fat_g) > 0)
);
alter table public.nutrition_targets enable row level security;
revoke all on public.nutrition_targets from anon, authenticated;
grant select, insert, update on public.nutrition_targets to authenticated;
create policy nutrition_target_read on public.nutrition_targets for select to authenticated
  using ((user_id = auth.uid() and public.journal_role() = 'owner') or public.can_coach_nutrition(user_id));
create policy nutrition_target_write on public.nutrition_targets for all to authenticated
  using (set_by = auth.uid() and ((user_id = auth.uid() and public.journal_role() = 'owner') or public.can_coach_nutrition(user_id)))
  with check (set_by = auth.uid() and ((user_id = auth.uid() and public.journal_role() = 'owner') or public.can_coach_nutrition(user_id)));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('meal-photos', 'meal-photos', false, 2097152, array['image/jpeg']);
create policy meal_photo_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.journal_role() = 'owner');
create policy meal_photo_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.journal_role() = 'owner');
create policy meal_photo_owner_update on storage.objects for update to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.journal_role() = 'owner')
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.journal_role() = 'owner');
create policy meal_photo_coach_read on storage.objects for select to authenticated
  using (bucket_id = 'meal-photos' and exists (
    select 1 from public.meals
    where photos @> array[storage.objects.name] and confirmed and public.can_coach_nutrition(user_id)
  ));

create table public.nutrition_ai_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  day date not null,
  requests integer not null
);
alter table public.nutrition_ai_usage enable row level security;
revoke all on public.nutrition_ai_usage from anon, authenticated;
create function public.reserve_nutrition_analysis() returns boolean
language plpgsql security definer set search_path = '' as $$
declare utc_day date := (now() at time zone 'UTC')::date;
begin
  if public.journal_role() is distinct from 'owner' then return false; end if;
  insert into public.nutrition_ai_usage(user_id, day, requests) values(auth.uid(), utc_day, 1)
  on conflict (user_id) do update set
    day = excluded.day,
    requests = case when nutrition_ai_usage.day = excluded.day then nutrition_ai_usage.requests + 1 else 1 end
  where nutrition_ai_usage.day <> excluded.day or nutrition_ai_usage.requests < 15;
  return found;
end; $$;
revoke all on function public.reserve_nutrition_analysis() from public, anon;
grant execute on function public.reserve_nutrition_analysis() to authenticated;
commit;
