// @vitest-environment jsdom
import "./test-fresh-idb";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SetTable, { type LoadInput } from "./SetTable";
import { formatSet } from "./core";
import { sessionSets, sessionVolume, setRecords } from "./workoutStats";
import type { ExerciseLog, SetLog } from "./types";

afterEach(cleanup);
const blank = (extra: Partial<SetLog> = {}): SetLog => ({ id: "a", load: null, reps: null, warmup: false, done: false, ...extra });
let latest: ExerciseLog;
function Harness({ unit = "total", bodyweight, start }: { unit?: LoadInput; bodyweight?: { value: number; date: string }; start: ExerciseLog }) {
  const [x, setX] = useState(start);
  latest = x;
  return <SetTable x={x} unit={unit} bodyweight={bodyweight} showRpe={false}
    patch={(j, p) => setX((v) => ({ ...v, sets: v.sets.map((set, k) => k === j ? { ...set, ...p } : set) }))}
    remove={() => {}} toggle={() => {}} />;
}
const exercise = (sets: SetLog[]): ExerciseLog => ({ machineId: "m", loadMode: "total", setup: "", note: "", sets });

describe("typing the weight", () => {
  it("offers total, per side and assisted, and stores every choice as the real total", () => {
    render(<Harness start={exercise([blank()])} bodyweight={{ value: 70, date: "2026-11-28" }} />);
    const weight = screen.getByLabelText("เซต 1 น้ำหนัก");
    fireEvent.click(screen.getByRole("button", { name: "น้ำหนักข้างละ" }));
    fireEvent.change(weight, { target: { value: "15" } });
    expect(latest.sets[0]).toMatchObject({ load: 30, enteredAs: "perSide" });
    fireEvent.click(screen.getByRole("button", { name: "น้ำหนักช่วย" }));
    expect(latest.sets[0]).toMatchObject({ load: 30, enteredAs: "assist", assist: 40, bodyweight: 70 });
    fireEvent.change(weight, { target: { value: "25" } });
    expect(latest.sets[0]).toMatchObject({ load: 45, assist: 25, bodyweight: 70 });
    expect(screen.getByText("ยกจริง ≈ 45 กก. (ตัว 70 − ช่วย 25)")).toBeTruthy();
    expect(formatSet({ ...latest.sets[0], reps: 8 }, "total")).toBe("แรงช่วย 25 กก. (ยกจริง 45 กก.) × 8 ครั้ง");
    fireEvent.click(screen.getByRole("button", { name: "น้ำหนักรวม" }));
    expect(latest.sets[0]).toMatchObject({ load: 45, enteredAs: "total", assist: undefined });
  });
  it("does not invent a real weight without a bodyweight", () => {
    render(<Harness unit="assist" start={exercise([blank()])} />);
    expect(screen.getByText(/ยังไม่มีน้ำหนักตัว/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("เซต 1 น้ำหนัก"), { target: { value: "20" } });
    expect(latest.sets[0]).toMatchObject({ load: null, assist: 20, enteredAs: "assist" });
  });
});

describe("warm-up sets", () => {
  it("can be marked W and stay out of working sets, volume and records", () => {
    render(<Harness start={exercise([blank()])} />);
    fireEvent.click(screen.getByRole("button", { name: /เซต 1 ชนิด/ }));
    fireEvent.click(screen.getByRole("button", { name: "W วอร์ม" }));
    expect(latest.sets[0].type).toBe("warmup");
    expect(screen.getByRole("button", { name: /เซต 1 ชนิด/ }).textContent).toBe("W");
    const warm = { ...blank({ load: 20, reps: 10, done: true }), type: "warmup" as const };
    const work = blank({ id: "b", load: 40, reps: 8, done: true });
    const session = { date: "2026-11-29", title: "", status: "completed" as const, note: "",
      exercises: [{ ...exercise([warm, work]) }] };
    expect([sessionSets(session), sessionVolume(session)]).toEqual([1, 320]);
    expect(setRecords([{ set: work, mode: "total" }], { ...warm, load: 60 }, "total")).toEqual([]);
    expect(formatSet(warm, "total")).toBe("20 กก. × 10 ครั้ง (วอร์ม)");
  });
});

describe("drafts started before the weight choice", () => {
  it("turn an assisted machine into real total weight typed as help", async () => {
    const { openDraft } = await import("./App");
    const body = { id: "b", kind: "body", version: 1, dirty: false, updatedAt: "", data: { date: "2026-11-28", weight: 70, waist: null, fat: null, smm: null, note: "" } } as any;
    const draft = { date: "2026-11-29", title: "", status: "draft" as const, note: "",
      exercises: [{ ...exercise([blank({ load: 25, reps: 8 }), blank({ id: "c" })]), loadMode: "assistance" as const }] };
    const opened = openDraft(draft, [body]);
    expect(opened.exercises[0].loadMode).toBe("total");
    expect(opened.exercises[0].sets[0]).toMatchObject({ load: 45, assist: 25, bodyweight: 70, enteredAs: "assist" });
    expect(opened.exercises[0].sets[1]).toMatchObject({ load: null, enteredAs: "assist" });
    expect(openDraft({ ...draft, status: "completed" }, [body]).exercises[0].loadMode).toBe("assistance");
  });
});
