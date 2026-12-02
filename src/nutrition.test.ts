import { describe, expect, it } from "vitest";
import "fake-indexeddb/auto";
import {
  loadNutritionMeals,
  nutritionPhoto,
  putNutritionMeal,
} from "./nutritionCloud";
import {
  dayOfMeal,
  foodLineTotal,
  nutritionTotals,
  parseNutritionItems,
  formatNutritionReport,
  type Meal,
} from "./nutritionData";

const meal: Meal = {
  id: "1",
  user_id: "owner",
  eaten_at: "2026-12-01T01:00:00Z",
  meal_type: "breakfast",
  photos: [],
  source: "manual",
  confirmed: true,
  note: "",
  items: [
    {
      name: "ข้าว",
      amount: 1,
      unit: "จาน",
      kcal: 170,
      protein_g: 3,
      carb_g: 38,
      fat_g: 1,
    },
  ],
};

describe("nutrition estimates", () => {
  it("multiplies per-unit input once and preserves totals on older multi-portion entries", () => {
    const input = { ...meal.items[0], amount: 1.5, fat_g: 0 };
    const stored = foodLineTotal(input);
    expect(stored).toMatchObject({ amount: 1.5, kcal: 255, protein_g: 4.5, carb_g: 57, fat_g: 0 });
    expect(nutritionTotals([{ ...meal, items: [stored] }]).kcal).toBe(255);
    expect(nutritionTotals([{ ...meal, items: [input] }]).kcal).toBe(170);
  });

  it("puts meals after midnight Bangkok time into the new day", () => {
    expect(dayOfMeal({ ...meal, eaten_at: "2026-12-05T16:59:00Z" })).toBe("2026-12-05");
    expect(dayOfMeal({ ...meal, eaten_at: "2026-12-05T17:00:00Z" })).toBe("2026-12-06");
  });
  it("excludes unconfirmed meals and preserves zero values", () => {
    expect(nutritionTotals([meal, { ...meal, confirmed: false }])).toEqual({
      kcal: 170,
      protein_g: 3,
      carb_g: 38,
      fat_g: 1,
    });
    expect(nutritionTotals([]).kcal).toBe(0);
  });

  it("rejects invalid estimates before saving or accepting AI suggestions", () => {
    expect(parseNutritionItems(meal.items)).toEqual(meal.items);
    expect(parseNutritionItems([{ ...meal.items[0], kcal: -1 }])).toBeNull();
    expect(parseNutritionItems([{ ...meal.items[0], name: " " }])).toBeNull();
  });

  it("labels estimates and excludes private object URLs from reports", () => {
    const report = formatNutritionReport("2026-12-01", [
      { ...meal, photos: ["private/photo.jpg"] },
    ]);
    expect(report).toContain("ค่าประมาณ");
    expect(report).toContain("170");
    expect(report).not.toContain("private/photo.jpg");
  });

  it("keeps confirmed meals and photos offline inside the owner's journal", async () => {
    const queued = { ...meal, photos: ["owner/1/0.jpg"] };
    const day = dayOfMeal(queued);
    const picture = new Blob(["test meal"], { type: "image/jpeg" });
    await putNutritionMeal(queued, [picture]);
    const { records } = await loadNutritionMeals("owner", undefined, day, day);
    expect(records).toHaveLength(1);
    expect(records[0].meal).toEqual(queued);
    expect(records[0].pending).toBe(true);
    expect((await nutritionPhoto("owner", records[0], 0)).size).toBe(
      picture.size,
    );
    expect(
      (await loadNutritionMeals("another-account", undefined, day, day))
        .records,
    ).toEqual([]);
    expect(
      (await loadNutritionMeals("coach", "owner", day, day)).records,
    ).toEqual([]);
  });
});
