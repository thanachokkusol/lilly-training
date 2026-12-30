import { openDB } from "idb";
import { cloud, config } from "./cloud";
import {
  dayOfMeal,
  formatNutritionReport,
  localMealTime,
  shiftDay,
  type Meal,
  type Nutrients,
} from "./nutritionData";

export const photoBucket = "meal-photos";
export type NutritionFeedback = {
  user_id: string;
  day: string;
  author: string;
  body: string;
};
export type NutritionTarget = {
  user_id: string;
  valid_from: string;
  set_by: string;
} & Record<keyof Nutrients, number | null>;
export type MealRecord = { meal: Meal; blobs?: (Blob | undefined)[]; pending: boolean };

let database: ReturnType<typeof openDB> | undefined;
const db = () =>
  (database ??= openDB("lilly-nutrition", 1, {
    upgrade(db) {
      db.createObjectStore("journals");
    },
  }));
const journalKey = (userId: string) =>
  (config()?.url ?? "local") + ":" + userId;

async function readRecords(
  userId: string,
): Promise<Record<string, MealRecord>> {
  return (await (await db()).get("journals", journalKey(userId))) ?? {};
}

async function mergeRecords(
  userId: string,
  records: MealRecord[],
  synced = false,
) {
  const tx = (await db()).transaction("journals", "readwrite");
  const key = journalKey(userId);
  const current: Record<string, MealRecord> = (await tx.store.get(key)) ?? {};
  for (const record of records) {
    const prior = current[record.meal.id];
    if (!record.pending && prior?.pending && !synced) continue;
    // Changed again while the upload was running: the newer copy still has to go up.
    if (synced && prior && JSON.stringify(prior.meal) !== JSON.stringify(record.meal)) continue;
    const matchingPaths =
      prior?.meal.photos.join() === record.meal.photos.join();
    current[record.meal.id] = {
      ...record,
      blobs: record.blobs ?? (matchingPaths ? prior?.blobs : undefined),
    };
  }
  await tx.store.put(current, key);
  await tx.done;
}

export async function nutritionClient(userId: string) {
  const client = await cloud();
  if (!client || userId === "local" || !navigator.onLine) return null;
  const {
    data: { session },
  } = await client.auth.getSession();
  return session?.user.id === userId ? client : null;
}

const pendingFlushes = new Map<string, Promise<void>>();
async function flushMeals(userId: string) {
  const client = await nutritionClient(userId);
  if (!client) return;
  const key = journalKey(userId);
  let flush = pendingFlushes.get(key);
  if (!flush) {
    flush = (async () => {
      for (const record of Object.values(await readRecords(userId))) {
        if (!record.pending) continue;
        for (const [index, path] of record.meal.photos.entries()) {
          const blob = record.blobs?.[index];
          if (!blob) continue;
          const { error } = await client.storage
            .from(photoBucket)
            .upload(path, blob, {
              upsert: true,
              contentType: "image/jpeg",
            });
          if (error) throw error;
        }
        const { error } = await client.from("meals").upsert(record.meal);
        if (error) throw error;
        await mergeRecords(userId, [{ ...record, pending: false }], true);
      }
    })().finally(() => pendingFlushes.delete(key));
    pendingFlushes.set(key, flush);
  }
  await flush;
}

export async function loadNutritionMeals(
  userId: string,
  clientId: string | undefined,
  firstDay: string,
  lastDay: string,
) {
  const target = clientId ?? userId;
  const client = await nutritionClient(userId);
  const isOwn = target === userId;
  let cloudFailed = false;
  if (client) {
    if (isOwn) {
      await flushMeals(userId).catch(() => {
        cloudFailed = true;
      });
    }
    try {
      const records: MealRecord[] = [];
      const start = new Date(firstDay + "T00:00+07:00").toISOString();
      const end = new Date(shiftDay(lastDay, 1) + "T00:00+07:00").toISOString();
      const pageSize = 250;
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await client
          .from("meals")
          .select("*")
          .eq("user_id", target)
          .gte("eaten_at", start)
          .lt("eaten_at", end)
          .order("eaten_at")
          .order("id")
          .range(offset, offset + pageSize - 1);
        if (error) throw error;
        for (const meal of data as Meal[])
          records.push({ meal, pending: false });
        if (data.length < pageSize) break;
      }
      if (!isOwn) return { records, cloudFailed };
      await mergeRecords(userId, records);
    } catch {
      cloudFailed = true;
    }
  }
  if (!isOwn) return { records: [], cloudFailed: !client || cloudFailed };
  const records = Object.values(await readRecords(userId))
    .filter(
      ({ meal }) => dayOfMeal(meal) >= firstDay && dayOfMeal(meal) <= lastDay,
    )
    .sort((a, b) => a.meal.eaten_at.localeCompare(b.meal.eaten_at));
  return { records, cloudFailed };
}

export async function putNutritionMeal(meal: Meal, blobs?: (Blob | undefined)[]) {
  await mergeRecords(meal.user_id, [
    { meal, blobs, pending: meal.user_id !== "local" },
  ]);
}

export async function nutritionReport(
  userId: string,
  day = localMealTime().slice(0, 10),
) {
  const loaded = await loadNutritionMeals(userId, undefined, day, day);
  const records = loaded.records.filter((record) => record.meal.confirmed);
  return records.length
    ? formatNutritionReport(
        day,
        records.map((record) => record.meal),
      )
    : "";
}

export async function nutritionPhoto(
  userId: string,
  record: MealRecord,
  index: number,
) {
  const local = record.blobs?.[index];
  if (local) return local;
  const client = await nutritionClient(userId);
  if (!client) throw Error("รูปนี้ยังไม่ได้เก็บไว้ในเครื่อง");
  const result = await client.storage
    .from(photoBucket)
    .download(record.meal.photos[index]);
  if (result.error) throw result.error;
  return result.data;
}
