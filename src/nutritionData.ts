export const nutrients = {
  kcal: "พลังงาน (kcal)",
  protein_g: "โปรตีน (g)",
  carb_g: "คาร์บ (g)",
  fat_g: "ไขมัน (g)",
} as const;
export type Nutrients = Record<keyof typeof nutrients, number>;
export const nutrientKeys = Object.keys(nutrients) as (keyof Nutrients)[];
export const mealTypes = {
  breakfast: "มื้อเช้า",
  lunch: "มื้อกลางวัน",
  dinner: "มื้อเย็น",
  snack: "ของว่าง",
  drink: "เครื่องดื่ม",
} as const;
export type FoodItem = Nutrients & {
  name: string;
  amount: number;
  unit: string;
};
export type Meal = {
  id: string;
  user_id: string;
  eaten_at: string;
  meal_type: keyof typeof mealTypes;
  photos: string[];
  items: FoodItem[];
  source: "ai" | "manual";
  confirmed: boolean;
  note: string;
};

export const emptyNutrients = (): Nutrients => ({
  kcal: 0,
  protein_g: 0,
  carb_g: 0,
  fat_g: 0,
});
export const emptyItem = (): FoodItem => ({
  kcal: NaN,
  protein_g: NaN,
  carb_g: NaN,
  fat_g: NaN,
  name: "",
  amount: 1,
  unit: "จาน",
});
export const roundEstimate = (value: number) => Math.round(value * 10) / 10;

// Stored nutrient values are line totals, including records from older app versions.
export function foodLineTotal(item: FoodItem): FoodItem {
  return {
    ...item,
    kcal: item.kcal * item.amount,
    protein_g: item.protein_g * item.amount,
    carb_g: item.carb_g * item.amount,
    fat_g: item.fat_g * item.amount,
  };
}

/** A stored line back to per-unit values, the way the meal form shows them. */
export function foodPerUnit(item: FoodItem): FoodItem {
  const each = { ...item };
  for (const key of nutrientKeys) each[key] = Math.round((item[key] / item.amount) * 1e5) / 1e5;
  return each;
}

export function parseNutritionItems(value: unknown): FoodItem[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20)
    return null;
  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.name !== "string" ||
      !item.name.trim() ||
      item.name.length > 120 ||
      typeof item.unit !== "string" ||
      !item.unit.trim() ||
      item.unit.length > 40 ||
      !Number.isFinite(item.amount) ||
      item.amount <= 0 ||
      item.amount > 100000 ||
      nutrientKeys.some(
        (key) =>
          !Number.isFinite(item[key]) || item[key] < 0 || item[key] > 100000,
      )
    )
      return null;
  }
  return value;
}

export function nutritionTotals(meals: Meal[]): Nutrients {
  const total = emptyNutrients();
  for (const meal of meals) {
    if (!meal.confirmed) continue;
    for (const item of meal.items)
      for (const key of nutrientKeys) total[key] += item[key];
  }
  for (const key of nutrientKeys) total[key] = roundEstimate(total[key]);
  return total;
}

export function localMealTime(value = new Date()) {
  return new Date(value.getTime() + 7 * 60 * 60_000).toISOString().slice(0, 16);
}

export const dayOfMeal = (meal: Meal) =>
  localMealTime(new Date(meal.eaten_at)).slice(0, 10);

export function shiftDay(day: string, amount: number) {
  const date = new Date(day + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function formatNutritionReport(day: string, meals: Meal[]) {
  const confirmed = meals.filter((meal) => meal.confirmed);
  const total = nutritionTotals(confirmed);
  const estimates = (numbers: Nutrients) =>
    nutrientKeys
      .map((key) => `${nutrients[key]} ${roundEstimate(numbers[key])}`)
      .join(" · ");
  return [
    `บันทึกอาหาร ${day} (ค่าประมาณ)`,
    ...confirmed.map(
      (meal) =>
        `${mealTypes[meal.meal_type]} ${localMealTime(new Date(meal.eaten_at)).slice(11)}\n` +
        meal.items
          .map(
            (item) =>
              `${item.name} ${item.amount} ${item.unit} · ${estimates(item)}`,
          )
          .join("\n") +
        (meal.note ? "\n" + meal.note : ""),
    ),
    `รวม ${estimates(total)}`,
  ].join("\n\n");
}
