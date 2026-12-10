// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { dailyGoal } from "./nutritionGoals";
import type { Entry } from "./types";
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
    expect(screen.queryByText(/ยังไม่มีเป้ารายวัน/)).toBeNull();
  });

  it("shows what is left under the goal, and invites setting one when there is none", () => {
    render(<DailySummary totals={{ ...totals, kcal: 1500 }} meals={meals} target={target} />);
    expect(screen.getByText("เหลือ 500")).toBeTruthy();
    cleanup();
    render(<DailySummary totals={totals} meals={meals} />);
    expect(screen.getByRole("img", { name: "กินแล้ว 3,050 kcal" })).toBeTruthy();
    expect(screen.getByText(/ยังไม่มีเป้ารายวัน/)).toBeTruthy();
  });

  it("explains an automatic goal step by step and saves changed settings", () => {
    const body: Entry = { id: "b", kind: "body", updatedAt: "", version: 1, dirty: false, data: {
      date: "2026-12-01", weight: 68.2, fat: 22.8, note: "", inBody: { bmr: 1508, fatControl: -5.5, muscleControl: 3.9 } } };
    const boxing: Entry = { id: "c", kind: "cardio", updatedAt: "", version: 1, dirty: false, data: {
      date: "2026-12-02", activity: "ต่อยมวย", seconds: 3600, distance: null, speed: null, incline: null, kcal: null,
      status: "confirmed", walkGoal: false, note: "", week: "" } };
    const goal = dailyGoal([body, boxing], "2026-12-02")!;
    const saved: unknown[] = [];
    render(<DailySummary totals={totals} meals={meals} target={goal} goal={goal} onSettings={(next) => saved.push(next)} />);
    expect(screen.getByText(`วันฝึก · เป้าเพิ่ม ${goal.exerciseAdded} kcal`)).toBeTruthy();
    expect(screen.getByText("พลังงานขณะพัก (BMR จาก InBody · 2026-12-01)")).toBeTruthy();
    expect(screen.getByText(/ต่อยมวย 60 นาที/)).toBeTruthy();
    expect(screen.getByText(`${goal.kcal.toLocaleString("th-TH")} kcal`)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("เป้าหมาย"), { target: { value: "cut" } });
    expect(saved).toEqual([{ auto: true, activity: 1.3, eatBack: 0.75, mode: "cut" }]);
    fireEvent.click(screen.getByRole("button", { name: "ใช้เป้าที่ตั้งเองแทน" }));
    expect(saved[1]).toMatchObject({ auto: false });
  });

  it("shows what is left to eat with meal ideas that can be logged in one tap", () => {
    const picked: unknown[] = [];
    const goal = { kcal: 2150, protein_g: 136, carb_g: 267, fat_g: 60 };
    render(<DailySummary totals={{ kcal: 1400, protein_g: 70, carb_g: 180, fat_g: 45 }} meals={meals} target={goal}
      onPick={(items) => picked.push(items)} />);
    const card = screen.getByRole("region", { name: "เหลือกินได้วันนี้" });
    expect(card.textContent).toContain("เหลือกินได้อีก");
    expect(card.textContent).toContain("750 kcal");
    expect(card.textContent).toContain("โปรตีน 66 g");
    const buttons = screen.getAllByRole("button", { name: "บันทึกมื้อนี้" });
    expect(buttons).toHaveLength(3);
    fireEvent.click(buttons[0]);
    expect(picked[0]).toEqual(expect.arrayContaining([expect.objectContaining({ unit: expect.any(String) })]));
    cleanup();
    render(<DailySummary totals={totals} meals={meals} target={goal} />);
    expect(screen.getByRole("region", { name: "เหลือกินได้วันนี้" }).textContent).toContain("วันนี้เกินเป้าแล้ว+900 kcal");
    expect(screen.queryByRole("button", { name: "บันทึกมื้อนี้" })).toBeNull();
  });
});
