// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { DailySummary, energySplit } from "./NutritionSummary";
import type { Meal } from "./nutritionData";
import type { NutritionTarget } from "./nutritionCloud";

afterEach(cleanup);

const meal = (meal_type: Meal["meal_type"], kcal: number, protein_g: number, carb_g: number, fat_g: number): Meal => ({
  id: meal_type, user_id: "u", eaten_at: "2026-12-04T05:00:00Z", meal_type, photos: [], source: "manual",
  confirmed: true, note: "", items: [{ name: "x", amount: 1, unit: "จาน", kcal, protein_g, carb_g, fat_g }],
});
const meals = [meal("breakfast", 450, 15, 65, 14), meal("lunch", 2200, 90, 250, 90), meal("dinner", 400, 28, 42, 12)];
const totals = { kcal: 3050, protein_g: 133, carb_g: 357, fat_g: 116 };
const target: NutritionTarget = {
  user_id: "u", valid_from: "2026-12-01", set_by: "u", kcal: 2000, protein_g: 120, carb_g: 220, fat_g: null,
};

describe("daily nutrition summary", () => {
  it("splits energy by macro into whole percents that total 100", () => {
    expect(energySplit(totals)).toEqual([18, 47, 35]);
    expect(energySplit({ kcal: 0, protein_g: 0, carb_g: 0, fat_g: 0 })).toBeNull();
    const shares = energySplit({ kcal: 100, protein_g: 1, carb_g: 1, fat_g: 1 })!;
    expect(shares.reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("shows calories against the goal, macro goals, energy split and calories by meal", () => {
    render(<DailySummary totals={totals} meals={meals} target={target} />);
    expect(screen.getByRole("img", { name: "กินแล้ว 3,050 จากเป้า 2,000 kcal" })).toBeTruthy();
    expect(screen.getByText("เกิน 1,050")).toBeTruthy();
    expect(screen.getByText("133 / 120 g")).toBeTruthy();
    expect(screen.getByText("116 g")).toBeTruthy(); // fat has no goal, so no bar
    expect(screen.getByRole("img", { name: "พลังงานมาจาก โปรตีน 18% คาร์บ 47% ไขมัน 35%" })).toBeTruthy();
    expect(screen.getByText("2,200")).toBeTruthy();
    expect(screen.queryByText(/ตั้งเป้ารายวัน/)).toBeNull();
  });

  it("shows what is left under the goal, and invites setting one when there is none", () => {
    render(<DailySummary totals={{ ...totals, kcal: 1500 }} meals={meals} target={target} />);
    expect(screen.getByText("เหลือ 500")).toBeTruthy();
    cleanup();
    render(<DailySummary totals={totals} meals={meals} />);
    expect(screen.getByRole("img", { name: "กินแล้ว 3,050 kcal" })).toBeTruthy();
    expect(screen.getByText(/ตั้งเป้ารายวัน/)).toBeTruthy();
  });
});
