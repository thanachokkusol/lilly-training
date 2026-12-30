// @vitest-environment jsdom
import "./test-fresh-idb";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App, { Modal } from "./App";
import { NutritionPage } from "./Nutrition";
import { loadNutritionMeals, putNutritionMeal } from "./nutritionCloud";
import { localMealTime, type Meal } from "./nutritionData";
import { formatSets, today, weekOf } from "./core";
import { allEntries, save } from "./db";
import { remainingOf, suggestMeals } from "./nutritionSuggest";

vi.stubGlobal("scrollTo", () => {});
vi.stubEnv("VITE_SUPABASE_URL", "");
vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
beforeEach(() => { location.hash = ""; localStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

const day = () => localMealTime().slice(0, 10);
const meal = (user_id: string, change: Partial<Meal> = {}): Meal => ({
  id: crypto.randomUUID(), user_id, eaten_at: new Date(`${day()}T08:00+07:00`).toISOString(), meal_type: "breakfast",
  photos: [], source: "manual", confirmed: true, note: "เดิม",
  items: [{ name: "อกไก่", amount: 150, unit: "กรัม", kcal: 247.5, protein_g: 46.5, carb_g: 0, fat_g: 5.4 }], ...change,
});
const stored = async (user: string) => (await loadNutritionMeals(user, undefined, day(), day())).records.map((record) => record.meal);

it("edits a saved meal in place", async () => {
  await putNutritionMeal(meal("edit-user"), []);
  render(<NutritionPage userId="edit-user" />);
  fireEvent.click(await screen.findByRole("button", { name: "แก้ไขมื้อเช้า" }));
  const amount = await screen.findByLabelText("ปริมาณ") as HTMLInputElement;
  expect(amount.value).toBe("150");
  fireEvent.change(amount, { target: { value: "100" } });
  fireEvent.click(screen.getByRole("button", { name: "บันทึกการแก้ไข" }));
  await waitFor(async () => {
    const meals = await stored("edit-user");
    expect(meals).toHaveLength(1);
    expect(meals[0]).toMatchObject({ note: "เดิม", items: [{ amount: 100, kcal: 165, protein_g: 31, fat_g: 3.6 }] });
  });
});

it("removes a meal and can bring it back", async () => {
  await putNutritionMeal(meal("remove-user"), []);
  const notify = vi.fn();
  render(<NutritionPage userId="remove-user" notify={notify} />);
  fireEvent.click(await screen.findByRole("button", { name: "ลบมื้อเช้า" }));
  await waitFor(() => expect(screen.queryByRole("button", { name: "ลบมื้อเช้า" })).toBeNull());
  expect((await stored("remove-user"))[0].confirmed).toBe(false);
  await notify.mock.calls[0][1]();
  expect(await screen.findByRole("button", { name: "ลบมื้อเช้า" })).toBeTruthy();
});

it("keeps typed food when the meal or the day changes", async () => {
  render(<NutritionPage userId="switch-user" />);
  fireEvent.click(screen.getByRole("button", { name: /^มื้อเช้า/ }));
  fireEvent.change(await screen.findByLabelText("ชื่ออาหาร"), { target: { value: "ข้าวต้ม" } });
  fireEvent.click(screen.getByRole("button", { name: /^มื้อกลางวัน/ }));
  expect((screen.getByLabelText("ชื่ออาหาร") as HTMLInputElement).value).toBe("ข้าวต้ม");
  expect((screen.getByLabelText("ประเภทมื้อ") as HTMLSelectElement).value).toBe("lunch");
  fireEvent.click(screen.getByRole("button", { name: /^มื้อกลางวัน/ }));
  fireEvent.change(screen.getByLabelText("วันที่"), { target: { value: "2026-01-05" } });
  expect((screen.getByLabelText("ชื่ออาหาร") as HTMLInputElement).value).toBe("ข้าวต้ม");
  expect((screen.getByLabelText(/วันที่และเวลา/) as HTMLInputElement).value).toMatch(/^2026-01-05T/);
  fireEvent.click(screen.getByRole("button", { name: "ยกเลิก" }));
  expect(screen.queryByLabelText("ชื่ออาหาร")).toBeNull();
});

it("moves to the new day when the app was left open overnight", async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-30T15:00:00Z") });
  render(<NutritionPage userId="night-user" />);
  expect((screen.getByLabelText("วันที่") as HTMLInputElement).value).toBe("2026-12-30");
  vi.setSystemTime(new Date("2026-12-31T01:00:00Z"));
  fireEvent.focus(window);
  await waitFor(() => expect((screen.getByLabelText("วันที่") as HTMLInputElement).value).toBe("2026-12-31"));
});

it("leaves nutrients without a goal out of what is left", () => {
  const left = remainingOf({ kcal: 2000, protein_g: null }, { kcal: 1500, protein_g: 96, carb_g: 150, fat_g: 40 });
  expect(left).toEqual({ kcal: 500, protein_g: null, carb_g: null, fat_g: null });
  expect(suggestMeals(left).every((idea) => idea.totals.kcal <= 530)).toBe(true);
});

it("closes a dialog only for a press that starts outside, and uses its newest close action", () => {
  const first = vi.fn(), second = vi.fn();
  const view = render(<Modal title="ทดสอบ" close={first}><input aria-label="ช่อง" /></Modal>);
  const backdrop = document.querySelector(".backdrop")!;
  fireEvent.mouseDown(screen.getByLabelText("ช่อง"));
  fireEvent.click(backdrop);
  expect(first).not.toHaveBeenCalled();
  view.rerender(<Modal title="ทดสอบ" close={second}><input aria-label="ช่อง" /></Modal>);
  fireEvent.keyDown(document, { key: "Escape" });
  expect([first.mock.calls.length, second.mock.calls.length]).toEqual([0, 1]);
  fireEvent.mouseDown(backdrop);
  fireEvent.click(backdrop);
  expect(second).toHaveBeenCalledTimes(2);
});

it("unlocks page scrolling when a dialog and the one inside it close together", () => {
  const Stack = ({ depth }: { depth: number }) => depth ? (
    <Modal title="นอก" close={() => {}}>{depth > 1 && <Modal title="ใน" close={() => {}}>x</Modal>}</Modal>
  ) : null;
  const view = render(<Stack depth={1} />);
  view.rerender(<Stack depth={2} />);
  expect(document.body.style.overflow).toBe("hidden");
  view.rerender(<Stack depth={1} />);
  expect(document.body.style.overflow).toBe("hidden");
  view.rerender(<Stack depth={2} />);
  view.rerender(<Stack depth={0} />);
  expect(document.body.style.overflow).toBe("");
});

it("counts equal sets once", () => {
  const set = (reps: number, load = 30) => ({ id: String(Math.random()), reps, load, enteredAs: "total" as const, warmup: false, done: true });
  expect(formatSets([set(12), set(12), set(12)], "total")).toBe("30 กก. × 12 ครั้ง · 3 เซต");
  expect(formatSets([set(12), set(10), set(10)], "total")).toBe("30 กก. × 12 ครั้ง / 30 กก. × 10 ครั้ง · 2 เซต");
});

it("offers undo after a history record is deleted", async () => {
  await save("cardio", { date: today(), week: weekOf(today()), activity: "ต่อยมวย", seconds: 600, distance: null, speed: null,
    incline: null, kcal: null, status: "confirmed", walkGoal: false, note: "" }, "undo-log");
  location.hash = "#history";
  render(<App />);
  const row = (await screen.findByText("ต่อยมวย")).closest<HTMLElement>(".history-row")!;
  fireEvent.click(within(row).getByRole("button", { name: "ย้ายเข้าถังขยะ" }));
  fireEvent.click(await screen.findByRole("button", { name: "เลิกทำ" }));
  await waitFor(async () => expect((await allEntries()).find((entry) => entry.id === "undo-log")!.deleted).toBe(false));
  expect(await screen.findByText("ต่อยมวย")).toBeTruthy();
}, 20000);

it("starts one workout when the button is tapped twice", async () => {
  await save("machine", { name: "Chest Press", thai: "", gym: "WE Fitness", group: "อก", setup: "", cues: "", loadMode: "total" }, "tap-machine");
  location.hash = "#today";
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: /เลือกเครื่องเอง/ }));
  const dialog = within(await screen.findByRole("dialog"));
  fireEvent.click(dialog.getByRole("checkbox", { name: /Chest Press/ }));
  const start = dialog.getByRole("button", { name: /เริ่มบันทึก 1 ท่า/ });
  fireEvent.click(start);
  fireEvent.click(start);
  await screen.findByRole("button", { name: "จบการฝึก" });
  expect((await allEntries()).filter((entry) => entry.kind === "session")).toHaveLength(1);
}, 20000);

it("keeps rewritten instructions at every gym", async () => {
  const machine = { name: "Chest Press", thai: "", group: "อก", setup: "", loadMode: "total" };
  await save("machine", { ...machine, gym: "WE Fitness", cues: "แบบของฉัน", howToOverride: true }, "how-we");
  await save("machine", { ...machine, gym: "M Fitness", cues: "" }, "how-m");
  location.hash = "#machines";
  render(<App />);
  fireEvent.change(await screen.findByLabelText("ฟิตเนส"), { target: { value: "M Fitness" } });
  fireEvent.click(await screen.findByRole("button", { name: /Chest Press/ }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByText("แบบของฉัน")).toBeTruthy();
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(dialog.getByText("แบบของฉัน").textContent).toBe("แบบของฉัน");
}, 20000);
