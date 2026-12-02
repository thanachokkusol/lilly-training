import { afterAll, beforeAll, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
const owner = "00000000-0000-4000-8000-000000000011";
const coach = "00000000-0000-4000-8000-000000000012";
const friend = "00000000-0000-4000-8000-000000000013";
const meal = "00000000-0000-4000-8000-000000000014";
const photo = `${owner}/${meal}/0.jpg`;
const identity = (id: string) =>
  db.exec(`reset role; set app.uid = '${id}'; set role authenticated;`);

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('app.uid', true), '')::uuid
    $$;
    grant usage on schema auth to authenticated;
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id text primary key, bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated;
    grant select, insert, update on storage.objects to authenticated;
    create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;
    insert into auth.users values ('${owner}'), ('${coach}'), ('${friend}');
  `);
  await db.exec(readFileSync("supabase/schema.sql", "utf8"));
  await db.exec(
    readFileSync("supabase/migrations/20261202_nutrition.sql", "utf8"),
  );
  await db.exec(`
    insert into public.training_owners values ('${owner}');
    insert into public.profiles(id, role) values ('${coach}', 'trainer'), ('${friend}', 'friend');
    insert into public.coach_links(trainer_id, client_id) values ('${coach}', '${owner}');
  `);
}, 60000);
afterAll(() => db.close());

it("requires explicit sharing and active coach linkage for meals, photos and feedback", async () => {
  await identity(owner);
  await db.exec(`insert into public.meals values (
    '${meal}', '${owner}', now(), 'lunch', array['${photo}'],
    '[{"name":"ข้าว","amount":1,"unit":"จาน","kcal":150,"protein_g":3,"carb_g":35,"fat_g":1}]',
    'manual', true, ''
  ); insert into storage.objects values ('food', 'meal-photos', '${photo}');`);
  await identity(coach);
  expect((await db.query("select * from public.meals")).rows).toHaveLength(0);
  expect((await db.query("select * from storage.objects")).rows).toHaveLength(
    0,
  );
  await expect(
    db.exec(
      `insert into public.daily_nutrition_feedback values ('${owner}', current_date, '${coach}', 'hello')`,
    ),
  ).rejects.toThrow();
  await identity(owner);
  await db.exec(
    `insert into public.nutrition_sharing values ('${owner}', true)`,
  );
  await identity(coach);
  expect((await db.query("select * from public.meals")).rows).toHaveLength(1);
  expect((await db.query("select * from storage.objects")).rows).toHaveLength(
    1,
  );
  expect(
    (await db.query("update public.meals set note='changed' returning id"))
      .rows,
  ).toHaveLength(0);
  await db.exec(
    `insert into public.daily_nutrition_feedback values ('${owner}', current_date, '${coach}', 'hello')`,
  );
  await identity(friend);
  expect((await db.query("select * from public.meals")).rows).toHaveLength(0);
  expect((await db.query("select * from storage.objects")).rows).toHaveLength(
    0,
  );
  expect(
    (await db.query("select * from public.daily_nutrition_feedback")).rows,
  ).toHaveLength(0);
  await identity(owner);
  expect(
    (await db.query("select * from public.daily_nutrition_feedback")).rows,
  ).toHaveLength(1);
  await db.exec(
    `reset role; update public.coach_links set status='revoked' where trainer_id='${coach}'`,
  );
  await identity(coach);
  expect((await db.query("select * from public.meals")).rows).toHaveLength(0);
  expect((await db.query("select * from storage.objects")).rows).toHaveLength(
    0,
  );
});

it("limits analysis reservations to owners and applies an atomic daily cap", async () => {
  await identity(coach);
  expect(
    (await db.query("select public.reserve_nutrition_analysis() as allowed"))
      .rows,
  ).toEqual([{ allowed: false }]);
  await identity(owner);
  for (let count = 0; count < 15; count++)
    expect(
      (await db.query("select public.reserve_nutrition_analysis() as allowed"))
        .rows,
    ).toEqual([{ allowed: true }]);
  expect(
    (await db.query("select public.reserve_nutrition_analysis() as allowed"))
      .rows,
  ).toEqual([{ allowed: false }]);
});
