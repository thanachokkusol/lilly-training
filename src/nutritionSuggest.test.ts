import { describe, expect, it } from "vitest";
import { mealTypeAt, remainingOf, suggestMeals } from "./nutritionSuggest";

describe("what is left to eat", () => {
  it("subtracts what was eaten from the goal", () => {
    expect(remainingOf({ kcal: 2150, protein_g: 136, carb_g: 267, fat_g: 60 }, { kcal: 1400, protein_g: 70, carb_g: 180, fat_g: 45 }))
      .toEqual({ kcal: 750, protein_g: 66, carb_g: 87, fat_g: 15 });
  });

  it("suggests portions that close the protein gap without going over the energy left", () => {
    const left = { kcal: 750, protein_g: 66, carb_g: 87, fat_g: 15 };
    const ideas = suggestMeals(left);
    expect(ideas).toHaveLength(3);
    for (const idea of ideas) expect(idea.totals.kcal).toBeLessThanOrEqual(left.kcal + 30);
    const [first, second] = ideas;
    expect(first.totals.protein_g).toBeGreaterThan(45);
    expect(second.totals.protein_g).toBeGreaterThan(40);
    expect(first.items.length).toBe(2); // carbs are still short, so a carb comes with the protein
    expect(new Set(ideas.map((idea) => idea.items[0].name)).size).toBe(3);
  });

  it("only suggests energy when protein is already met, and nothing once the goal is reached", () => {
    const ideas = suggestMeals({ kcal: 400, protein_g: 3, carb_g: 60, fat_g: 10 });
    expect(ideas.length).toBeGreaterThan(0);
    expect(ideas.every((idea) => idea.title === "เมนูจานเดียว" && idea.totals.kcal <= 430)).toBe(true);
    expect(suggestMeals({ kcal: 50, protein_g: 20, carb_g: 0, fat_g: 0 })).toEqual([]);
    expect(suggestMeals({ kcal: -300, protein_g: 20, carb_g: 0, fat_g: 0 })).toEqual([]);
  });

  it("picks the meal by the time of day in Thailand", () => {
    expect(mealTypeAt(new Date("2026-12-10T01:00:00Z"))).toBe("breakfast"); // 08:00
    expect(mealTypeAt(new Date("2026-12-10T05:00:00Z"))).toBe("lunch"); // 12:00
    expect(mealTypeAt(new Date("2026-12-10T08:30:00Z"))).toBe("snack"); // 15:30
    expect(mealTypeAt(new Date("2026-12-10T12:00:00Z"))).toBe("dinner"); // 19:00
  });
});
