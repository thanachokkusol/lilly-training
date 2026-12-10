// @vitest-environment jsdom
import "./test-fresh-idb";
import { describe, expect, it } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { catalogItem, foodCatalog, searchFoods } from "./foodCatalog";
import { foodLineTotal, nutrientKeys, parseNutritionItems } from "./nutritionData";
import { loadNutritionMeals } from "./nutritionCloud";
import { NutritionPage } from "./Nutrition";

describe("built-in food catalog", () => {
  it("holds only usable, self-consistent estimates", () => {
    const names = new Set<string>();
    for (const food of foodCatalog) {
      expect(names.has(food.name), food.name).toBe(false);
      names.add(food.name);
      for (const key of nutrientKeys) expect(Number.isFinite(food.per100g[key]) && food.per100g[key] >= 0, food.name).toBe(true);
      for (const serving of food.servings) expect(serving.unit && serving.grams > 0, food.name).toBeTruthy();
      expect(food.kind === "ingredient" || food.servings.length > 0, food.name).toBe(true);
      // Energy should roughly match the macros (alcohol and near-zero drinks have no such balance).
      const { kcal, protein_g, carb_g, fat_g } = food.per100g;
      const fromMacros = 4 * protein_g + 4 * carb_g + 9 * fat_g;
      if (kcal >= 40 && !/เบียร์|ไวน์/.test(food.name))
        expect(Math.abs(fromMacros - kcal) / kcal, food.name).toBeLessThan(0.3);
    }
    expect(foodCatalog.length).toBeGreaterThan(250);
  });

  it("finds Thai and English names and ranks names that start with the query first", () => {
    expect(searchFoods("อกไก่")[0].name).toBe("อกไก่ (สุก ไม่มีหนัง)");
    expect(searchFoods("ไข่ต้ม").map((food) => food.name)).toContain("ไข่ไก่ต้ม");
    expect(searchFoods("pad thai")[0].name).toBe("ผัดไทยกุ้ง");
    expect(searchFoods("ข้าว กะเพรา").every((food) => food.name.includes("กะเพรา"))).toBe(true);
    expect(searchFoods("   ")).toEqual([]);
  });

  it("turns a pick into a meal line by grams or by serving", () => {
    const chicken = foodCatalog.find((food) => food.name === "อกไก่ (สุก ไม่มีหนัง)")!;
    const byWeight = catalogItem(chicken);
    expect(byWeight).toMatchObject({ amount: 100, unit: "กรัม", kcal: 1.65, protein_g: 0.31 });
    expect(foodLineTotal({ ...byWeight, amount: 150 })).toMatchObject({ kcal: 247.5, protein_g: 46.5 });
    const egg = foodCatalog.find((food) => food.name === "ไข่ไก่ต้ม")!;
    expect(catalogItem(egg, egg.servings[0])).toMatchObject({ amount: 1, unit: "ฟอง", kcal: 77.5 });
    const dish = foodCatalog.find((food) => food.name === "ข้าวกะเพราหมูสับ")!;
    expect(catalogItem(dish, dish.servings[0])).toMatchObject({ unit: "จาน", kcal: 580, protein_g: 25, carb_g: 72, fat_g: 20 });
    expect(parseNutritionItems([foodLineTotal(catalogItem(dish, dish.servings[0]))])).not.toBeNull();
  });

  it("fills a meal from the catalog and saves the weighed amount", async () => {
    render(<NutritionPage userId="catalog-user" />);
    fireEvent.click(await screen.findByRole("button", { name: /มื้อกลางวัน/ }));
    fireEvent.change(screen.getByLabelText("ค้นหาจากคลังอาหาร"), { target: { value: "อกไก่ สุก" } });
    const result = within(screen.getByRole("list", { name: "อาหารที่พบ" })).getAllByRole("listitem")[0];
    fireEvent.click(within(result).getByRole("button", { name: "ใส่เป็นกรัม" }));
    expect(screen.getByLabelText("ชื่ออาหาร")).toHaveProperty("value", "อกไก่ (สุก ไม่มีหนัง)");
    fireEvent.change(screen.getByLabelText("ปริมาณ"), { target: { value: "150" } });
    expect(screen.getByText(/รวม 150 กรัม/).textContent).toContain("พลังงาน (kcal) 247.5");
    fireEvent.click(screen.getByRole("button", { name: "ยืนยันและบันทึกมื้อ" }));
    await waitFor(async () => {
      const { records } = await loadNutritionMeals("catalog-user", undefined, "2000-01-01", "2100-01-01");
      expect(records[0]?.meal.items[0]).toMatchObject({ name: "อกไก่ (สุก ไม่มีหนัง)", amount: 150, unit: "กรัม", kcal: 247.5 });
    });
  });
});
