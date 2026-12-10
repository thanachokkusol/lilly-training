import { describe, expect, it } from "vitest";
import { bodyBasis, dailyGoal, exerciseOn, goalSettings, nutritionGoalId, validGoalSettings } from "./nutritionGoals";
import { validateEntry } from "./validation";
import type { Entry } from "./types";

const entry = (id: string, kind: Entry["kind"], data: any): Entry =>
  ({ id, kind, data, updatedAt: "", version: 1, dirty: false });

const inBody = entry("b2", "body", {
  date: "2026-12-01", weight: 68.2, fat: 22.8, smm: 29.4, waist: 81.6, note: "",
  inBody: { bmr: 1508, fatFreeMass: 52.7, fatControl: -5.5, muscleControl: 3.9 },
});
const older = entry("b1", "body", { date: "2026-10-27", weight: 68.6, fat: 24.8, smm: 28.8, waist: 81.5, note: "" });
const treadmill = entry("c1", "cardio", {
  date: "2026-12-08", activity: "เดินลู่วิ่ง", seconds: 3332, distance: 4.12, speed: 4.5, incline: 4, kcal: 302,
  status: "confirmed", walkGoal: false, note: "", week: "",
});
const walk = entry("c2", "cardio", {
  date: "2026-12-08", activity: "เดิน", seconds: 1299, distance: 1.89, speed: null, incline: null, kcal: null,
  status: "confirmed", walkGoal: false, note: "", week: "",
});
const boxing = entry("c3", "cardio", {
  date: "2026-12-02", activity: "ต่อยมวย", seconds: 3600, distance: null, speed: null, incline: null, kcal: null,
  status: "confirmed", walkGoal: false, note: "", week: "",
});
const sets = (n: number) => Array.from({ length: n }, () => ({ done: true }));
const strength = entry("s1", "session", {
  date: "2026-12-08", status: "completed", title: "", note: "",
  startedAt: "2026-12-08T07:10:49Z", endedAt: "2026-12-08T07:14:01Z",
  exercises: [{ sets: sets(10) }, { sets: [...sets(8), { done: false }] }],
});
const entries = [older, inBody, treadmill, walk, boxing, strength];

describe("daily nutrition goals", () => {
  it("uses the latest InBody on or before the day and reads the goal from the report", () => {
    expect(bodyBasis(entries, "2026-12-05")).toMatchObject({ date: "2026-12-01", bmr: 1508, suggestedMode: "recomp" });
    // Before the InBody only the older record exists: Katch-McArdle on 68.6 kg at 24.8% fat.
    expect(bodyBasis(entries, "2026-11-01")).toMatchObject({ date: "2026-10-27", bmr: Math.round(370 + 21.6 * 68.6 * 0.752) });
    expect(bodyBasis(entries, "2026-10-01")).toBeNull();
  });

  it("gives a rest day the base goal with protein by weight and carbs as the remainder", () => {
    const goal = dailyGoal(entries, "2026-12-05")!;
    // 1508 × 1.3 = 1960, less 10% for recomposition = 1764, rounded to 10.
    expect(goal).toMatchObject({ kcal: 1760, protein_g: 136, fat_g: 49, carb_g: 194, exercise: [] });
    expect(goal.protein_g * 4 + goal.carb_g * 4 + goal.fat_g * 9).toBeCloseTo(goal.kcal, -1);
  });

  it("estimates exercise energy net of rest, from the machine, the walking equation, METs and sets", () => {
    const day = exerciseOn(entries, "2026-12-08", 68.2);
    expect(day.map((item) => item.kcal)).toEqual([239, 66, 205]);
    expect(day[2]).toMatchObject({ label: "เวท 18 เซต", minutes: 45 });
    expect(exerciseOn(entries, "2026-12-02", 68.2)[0]).toMatchObject({ minutes: 60, kcal: 464 });
  });

  it("adds 75% of exercise energy on training days, mostly as carbs", () => {
    const rest = dailyGoal(entries, "2026-12-05")!;
    const training = dailyGoal(entries, "2026-12-08")!;
    expect(training.exerciseAdded).toBe(Math.round((239 + 66 + 205) * 0.75));
    expect(training.kcal).toBe(2150); // 1764 + 382.5
    expect(training.protein_g).toBe(rest.protein_g);
    expect(training.carb_g - rest.carb_g).toBeGreaterThan(training.fat_g - rest.fat_g);
  });

  it("follows the saved settings and validates them", () => {
    const saved = entry(nutritionGoalId, "settings", { auto: true, mode: "cut", activity: 1.2, eatBack: 0.5 });
    const goal = dailyGoal([...entries, saved], "2026-12-05")!;
    // 1508 × 1.2 less 20% = 1448 would be under resting energy, so the goal stops at the BMR.
    expect(goal.kcal).toBe(1510);
    expect(goal.protein_g).toBe(150);
    expect(goalSettings([])).toEqual({ auto: true, activity: 1.3, eatBack: 0.75 });
    expect(validGoalSettings({ auto: false, activity: 1.3, eatBack: 0.75 })).toBe(true);
    expect(validGoalSettings({ auto: true, mode: "bulk", activity: 1.3, eatBack: 0.75 })).toBe(false);
    expect(() => validateEntry({ id: nutritionGoalId, kind: "settings", data: { auto: true, activity: 9, eatBack: 1 } })).toThrow();
    expect(() => validateEntry(saved)).not.toThrow();
  });
});
