import { catalogItem, foodCatalog, type CatalogFood, type FoodServing } from "./foodCatalog";
import { foodLineTotal, nutrientKeys, roundEstimate, type FoodItem, type Meal, type Nutrients } from "./nutritionData";

// Ideas for what to eat with what is left of the day's goal, built from the food catalog.
// Protein comes first because it is the hardest target to reach; carbs fill the remaining energy.

export type Suggestion = { title: string; items: FoodItem[]; totals: Nutrients };

/** What is left of each goal; a nutrient without a goal has no remainder. */
export type Remaining = Record<keyof Nutrients, number | null>;
export function remainingOf(goal: Partial<Remaining>, eaten: Nutrients): Remaining {
  const left = {} as Remaining;
  for (const key of nutrientKeys) {
    const target = goal[key];
    left[key] = target == null ? null : roundEstimate(target - eaten[key]);
  }
  return left;
}

const byName = (name: string) => foodCatalog.find((food) => food.name === name);

// Lean protein sources, with the counted portion to use when the food has one, and its upper limit.
const proteins: [string, string?, number?][] = [
  ["อกไก่ (สุก ไม่มีหนัง)"],
  ["ปลานิล (สุก)"],
  ["กุ้ง (สุก)"],
  ["หมูสันใน (สุก)"],
  ["ปลาทูน่ากระป๋อง (ในน้ำ)", "กระป๋อง", 2],
  ["เต้าหู้แข็ง", "ก้อน", 2],
  ["ไข่ไก่ต้ม", "ฟอง", 4],
  ["กรีกโยเกิร์ต (ไขมันต่ำ)", "ถ้วย", 2],
  ["เวย์โปรตีน (ผง)", "สกู๊ป", 2],
];
const carbs: [string, string][] = [
  ["ข้าวสวย (ข้าวขาว)", "ทัพพี"],
  ["ข้าวกล้อง (สุก)", "ทัพพี"],
];

function sum(items: FoodItem[]): Nutrients {
  const total = {} as Nutrients;
  for (const key of nutrientKeys)
    total[key] = roundEstimate(items.reduce((value, item) => value + foodLineTotal(item)[key], 0));
  return total;
}

// A food item for a number of counted servings, or for a weight in grams.
function portion(food: CatalogFood, count: number, serving?: FoodServing): FoodItem {
  return { ...catalogItem(food, serving), amount: count };
}

function proteinPortion(food: CatalogFood, unit: string | undefined, max: number, protein: number, kcal: number) {
  const serving = unit ? food.servings.find((option) => option.unit === unit) : undefined;
  if (serving) {
    const each = catalogItem(food, serving);
    const count = Math.min(max, Math.max(1, Math.round(protein / each.protein_g)), Math.floor(kcal / each.kcal));
    return count >= 1 ? portion(food, count, serving) : null;
  }
  const perGram = food.per100g;
  const grams = Math.min(200, protein / (perGram.protein_g / 100), kcal / (perGram.kcal / 100));
  const rounded = Math.floor(grams / 10) * 10;
  return rounded >= 50 ? portion(food, rounded) : null;
}

function carbPortion(name: string, unit: string, kcal: number) {
  const food = byName(name);
  const serving = food?.servings.find((option) => option.unit === unit);
  if (!food || !serving) return null;
  const each = catalogItem(food, serving);
  const count = Math.min(3, Math.floor(kcal / each.kcal));
  return count >= 1 ? portion(food, count, serving) : null;
}

export function suggestMeals(remaining: Remaining, limit = 3): Suggestion[] {
  const left = {
    kcal: remaining.kcal ?? 0, protein_g: remaining.protein_g ?? 0,
    carb_g: remaining.carb_g ?? 0, fat_g: remaining.fat_g ?? Infinity,
  };
  if (left.kcal < 80) return [];
  const suggestions: Suggestion[] = [];
  const add = (title: string, items: FoodItem[]) => suggestions.push({ title, items, totals: sum(items) });

  if (left.protein_g >= 10) {
    // Leave some energy for carbs when carbs are still short.
    const proteinBudget = left.carb_g >= 20 ? left.kcal * 0.6 : left.kcal;
    const combos = proteins.flatMap(([name, unit, max = 1], index) => {
      const food = byName(name);
      const main = food && proteinPortion(food, unit, max, left.protein_g, proteinBudget);
      if (!main) return [];
      const rest = left.kcal - foodLineTotal(main).kcal;
      const carb = left.carb_g >= 20 && rest >= 70 ? carbPortion(...carbs[index % carbs.length], rest) : null;
      const items = carb ? [main, carb] : [main];
      const total = sum(items);
      // Closest to the protein still needed, then least fat over what is left.
      const score = Math.abs(left.protein_g - total.protein_g) + Math.max(0, total.fat_g - Math.max(left.fat_g, 0)) * 2;
      return [{ items, score }];
    });
    for (const combo of combos.sort((a, b) => a.score - b.score).slice(0, 2))
      add(combo.items.length > 1 ? "โปรตีน + คาร์บ" : "เน้นโปรตีน", combo.items);
  }

  // One Thai dish that fits what is left, the most protein first when protein is still short.
  const dishes = foodCatalog
    .filter((food) => food.kind === "dish" && food.servings.length)
    .map((food) => portion(food, 1, food.servings[0]))
    .filter((item) => item.kcal <= left.kcal + 30 && item.kcal >= Math.min(left.kcal * 0.4, 250));
  dishes.sort((a, b) => left.protein_g >= 10
    ? b.protein_g / b.kcal - a.protein_g / a.kcal
    : Math.abs(left.kcal - a.kcal) - Math.abs(left.kcal - b.kcal));
  for (const dish of dishes.slice(0, Math.max(1, limit - suggestions.length))) add("เมนูจานเดียว", [dish]);

  return suggestions.slice(0, limit);
}

// The meal the next entry most likely belongs to, by the time of day.
export function mealTypeAt(date = new Date()): Meal["meal_type"] {
  const hour = (date.getUTCHours() + 7) % 24 + date.getUTCMinutes() / 60;
  return hour < 10.5 ? "breakfast" : hour < 14.5 ? "lunch" : hour < 17 ? "snack" : "dinner";
}
