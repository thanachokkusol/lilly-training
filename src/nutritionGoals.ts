import { formatPace } from "./core";
import type { Entry } from "./types";
import type { Nutrients } from "./nutritionData";

// Daily nutrition targets worked out from the latest body scan and the day's logged exercise.
// Every number is an estimate for guidance, in the spirit of adaptive apps such as MacroFactor:
//   resting energy (BMR, from InBody or Katch-McArdle on lean mass)
//   × everyday activity (exercise excluded, it is added per day)
//   × the goal's surplus or deficit
//   + a share of the day's exercise energy (net of resting energy, so nothing is counted twice).
// Protein follows body weight, fat is a share of energy, and carbs take the rest, so training days
// mostly add carbs, the fuel the extra work needs.

export const nutritionGoalId = "settings-nutrition-goal";

export const goalModes = {
  cut: { label: "ลดไขมัน", detail: "ลดพลังงาน 20%", adjust: -0.2, proteinPerKg: 2.2 },
  recomp: { label: "ลดไขมัน รักษาและเพิ่มกล้าม", detail: "ลดพลังงาน 10%", adjust: -0.1, proteinPerKg: 2.0 },
  maintain: { label: "รักษาน้ำหนัก", detail: "ไม่ลดไม่เพิ่ม", adjust: 0, proteinPerKg: 1.8 },
  gain: { label: "เพิ่มกล้าม", detail: "เพิ่มพลังงาน 10%", adjust: 0.1, proteinPerKg: 1.8 },
} as const;
export type GoalMode = keyof typeof goalModes;

export const activityLevels = [
  [1.2, "นั่งทำงานเกือบทั้งวัน"],
  [1.3, "เดินบ้างระหว่างวัน"],
  [1.4, "ยืนหรือเดินเป็นส่วนใหญ่"],
  [1.5, "งานใช้แรง"],
] as const;

export type GoalSettings = { auto: boolean; mode?: GoalMode; activity: number; eatBack: number };
export const defaultGoalSettings: GoalSettings = { auto: true, activity: 1.3, eatBack: 0.75 };

export function goalSettings(entries: Entry[]): GoalSettings {
  const data = entries.find((entry) => entry.id === nutritionGoalId && !entry.deleted)?.data;
  return { ...defaultGoalSettings, ...(data ?? {}) };
}

export function validGoalSettings(data: any) {
  return data && typeof data.auto === "boolean" &&
    (data.mode === undefined || Object.hasOwn(goalModes, data.mode)) &&
    activityLevels.some(([value]) => value === data.activity) &&
    [0.5, 0.75, 1].includes(data.eatBack);
}

const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null);

export type BodyBasis = {
  date: string;
  weight: number;
  bmr: number;
  bmrSource: string;
  suggestedMode: GoalMode;
};

// The latest body record on or before the day that can give a resting energy estimate.
export function bodyBasis(entries: Entry[], day: string): BodyBasis | null {
  const bodies = entries
    .filter((entry) => entry.kind === "body" && !entry.deleted && entry.data.date <= day && num(entry.data.weight))
    .sort((a, b) => b.data.date.localeCompare(a.data.date));
  for (const { data } of bodies) {
    const inBody = data.inBody ?? {};
    const weight = data.weight as number;
    const fatFree = num(inBody.fatFreeMass) ?? (num(data.fat) !== null ? weight * (1 - data.fat / 100) : null);
    const bmr = num(inBody.bmr) ?? (fatFree !== null ? 370 + 21.6 * fatFree : null);
    if (bmr === null) continue;
    const fatControl = num(inBody.fatControl) ?? 0;
    const muscleControl = num(inBody.muscleControl) ?? 0;
    return {
      date: data.date,
      weight,
      bmr: Math.round(bmr),
      bmrSource: num(inBody.bmr) !== null ? "BMR จาก InBody" : "BMR จากมวลไร้ไขมัน (Katch-McArdle)",
      suggestedMode: fatControl < 0 && muscleControl > 0 ? "recomp" : fatControl < 0 ? "cut" : muscleControl > 0 ? "gain" : "maintain",
    };
  }
  return null;
}

// Compendium of Physical Activities, rounded. Walking and running with speed use the ACSM equations instead.
const activityMets: [RegExp, number][] = [
  [/มวย|box|kick/i, 7.8], [/วิ่ง|run/i, 8.3], [/ปั่น|จักรยาน|bike|cycl|spin/i, 6.8],
  [/ว่าย|swim/i, 6], [/hiit|เซอร์กิต|circuit/i, 8], [/โยคะ|ยืด|yoga|stretch/i, 2.5],
  [/เดิน|walk/i, 3.5], [/บันได|stair|elliptical|อีลิป/i, 7],
];

export type ExerciseEnergy = { label: string; minutes: number; kcal: number; basis: string };

const restPerMinute = (weight: number) => weight / 60; // about 1 kcal per kg per hour at rest

function cardioEnergy(data: any, weight: number): ExerciseEnergy | null {
  const minutes = data.seconds / 60;
  if (!(minutes > 0)) return null;
  const rest = restPerMinute(weight) * minutes;
  if (num(data.kcal)) {
    return { label: data.activity, minutes, kcal: Math.max(0, data.kcal - rest), basis: "ตามหน้าจอเครื่อง หักพลังงานขณะพัก" };
  }
  const kmh = num(data.speed) ?? (num(data.distance) ? data.distance / (minutes / 60) : null);
  const grade = (num(data.incline) ?? 0) / 100;
  if (kmh && /เดิน|วิ่ง|walk|run|ลู่/i.test(data.activity)) {
    const metersPerMinute = (kmh * 1000) / 60;
    const vo2 = kmh <= 6.5
      ? 0.1 * metersPerMinute + 1.8 * metersPerMinute * grade + 3.5
      : 0.2 * metersPerMinute + 0.9 * metersPerMinute * grade + 3.5;
    const gross = (vo2 * weight / 1000) * 5 * minutes;
    return { label: data.activity, minutes, kcal: Math.max(0, gross - rest), basis: `pace ${formatPace(kmh)} นาที/กม.` };
  }
  const met = activityMets.find(([pattern]) => pattern.test(data.activity))?.[1] ?? 5;
  return { label: data.activity, minutes, kcal: (met - 1) * weight * (minutes / 60), basis: `${met} MET` };
}

function strengthEnergy(data: any, weight: number): ExerciseEnergy | null {
  const sets = (data.exercises ?? []).reduce((sum: number, exercise: any) =>
    sum + (exercise?.sets ?? []).filter((set: any) => set?.done).length, 0);
  if (!sets) return null;
  const logged = data.startedAt && data.endedAt
    ? (Date.parse(data.endedAt) - Date.parse(data.startedAt)) / 60_000 : 0;
  // Sessions are often logged after the fact, so the clock can be minutes; about 2.5 minutes a set with rest.
  const minutes = logged > 0 && logged < 240 ? Math.max(logged, sets * 2.5) : sets * 2.5;
  return { label: `เวท ${sets} เซต`, minutes, kcal: 4 * weight * (minutes / 60), basis: "5 MET" };
}

export function exerciseOn(entries: Entry[], day: string, weight: number): ExerciseEnergy[] {
  return entries.flatMap((entry) => {
    if (entry.deleted || entry.data?.date !== day) return [];
    const energy = entry.kind === "cardio" && entry.data.status === "confirmed" ? cardioEnergy(entry.data, weight)
      : entry.kind === "session" && entry.data.status !== "draft" ? strengthEnergy(entry.data, weight)
      : null;
    return energy ? [{ ...energy, kcal: Math.round(energy.kcal), minutes: Math.round(energy.minutes) }] : [];
  });
}

export type DailyGoal = Nutrients & {
  basis: BodyBasis;
  mode: GoalMode;
  settings: GoalSettings;
  everyday: number;
  goalBase: number;
  exercise: ExerciseEnergy[];
  exerciseAdded: number;
  proteinPerKg: number;
};

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

export function dailyGoal(entries: Entry[], day: string, settings = goalSettings(entries)): DailyGoal | null {
  const basis = bodyBasis(entries, day);
  if (!basis) return null;
  const mode = settings.mode ?? basis.suggestedMode;
  const plan = goalModes[mode];
  const everyday = basis.bmr * settings.activity;
  const goalBase = everyday * (1 + plan.adjust);
  const exercise = exerciseOn(entries, day, basis.weight);
  const exerciseAdded = exercise.reduce((sum, item) => sum + item.kcal, 0) * settings.eatBack;
  // Never plan below resting energy.
  const kcal = roundTo(Math.max(goalBase + exerciseAdded, basis.bmr), 10);
  const protein_g = Math.round(plan.proteinPerKg * basis.weight);
  const fat_g = Math.round(Math.max((kcal * 0.25) / 9, 0.6 * basis.weight));
  const carb_g = Math.max(0, Math.round((kcal - protein_g * 4 - fat_g * 9) / 4));
  return {
    kcal, protein_g, carb_g, fat_g, basis, mode, settings,
    everyday: Math.round(everyday), goalBase: Math.round(goalBase),
    exercise, exerciseAdded: Math.round(exerciseAdded), proteinPerKg: plan.proteinPerKg,
  };
}
