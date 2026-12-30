import { useState } from "react";
import { Check, X } from "lucide-react";
import { assistedLoad, loadLabel, totalLoad } from "./core";
import { tapFeedback } from "./feedback";
import type { ExerciseLog, SetLog } from "./types";

// Old records kept a warm-up flag on every set by mistake; only the W chosen here marks a warm-up.
const typeOf = (set: SetLog) => set.type ?? "normal";
const types = [
  ["normal", "ปกติ", "เซตทำงานตามแผน"],
  ["warmup", "W วอร์ม", "เซตเบาก่อนเซตจริง · ไม่นับสถิติ"],
  ["drop", "D ดรอป", "ลดน้ำหนักทันทีหลังเล่นจนหมดแรง แล้วเล่นต่อโดยไม่พัก"],
  ["failure", "F จนหมดแรง", "ทำจนยกต่อไม่ไหว"],
] as const;
const badges: Record<string, string> = { warmup: "W", drop: "D", failure: "F" };
export type LoadInput = "total" | "perSide" | "assist";
const inputs = [["total", "น้ำหนักรวม"], ["perSide", "น้ำหนักข้างละ"], ["assist", "น้ำหนักช่วย"]] as const;

/** One row per set: number, load, reps, confirm and delete. Last time's matching set shows as the faint placeholder. `prefix` keeps labels unique when several tables are on screen.
 * The lifter picks how the weight is typed (total, per side, or the help of an assisted machine); every set is stored and shown as its total real weight. */
export default function SetTable({ x, previous, prefix = "", unit, onUnit, bodyweight, showRpe, textLoad, patch, remove, toggle }: {
  x: ExerciseLog;
  previous?: ExerciseLog;
  prefix?: string;
  /** How weights are typed when the table opens. */
  unit: LoadInput;
  onUnit?: (unit: LoadInput) => void;
  bodyweight?: { value: number; date: string };
  showRpe: boolean;
  textLoad?: boolean;
  patch: (index: number, set: Partial<SetLog>) => void;
  remove: (index: number) => void;
  toggle: (index: number) => void;
}) {
  const [menu, setMenu] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const weighed = x.loadMode === "total" || x.loadMode === "per-side";
  const configurable = weighed && !x.record && !textLoad;
  const [chosen, setChosen] = useState<LoadInput>(unit);
  const inputMode: LoadInput = configurable ? chosen : unit === "assist" ? "total" : unit;
  const assisting = configurable && inputMode === "assist";
  const divisor = weighed && inputMode === "perSide" ? 2 : 1;
  const unitText = assisting ? "กก. ช่วย" : weighed ? (divisor === 2 ? "กก./ข้าง" : "กก.") : loadLabel(x.loadMode);
  const choose = (next: LoadInput) => {
    setChosen(next);
    onUnit?.(next);
    // Sets not yet confirmed keep their real weight; only the way it is typed changes.
    x.sets.forEach((set, index) => {
      if (set.done || (set.load === null && set.assist == null)) return;
      if (next === "assist")
        patch(index, bodyweight && set.load !== null
          ? { enteredAs: "assist", load: totalLoad(set, x.loadMode), bodyweight: bodyweight.value,
              assist: Math.max(0, Math.round((bodyweight.value - totalLoad(set, x.loadMode)!) * 10) / 10) }
          : { enteredAs: "assist", load: null, assist: undefined, bodyweight: bodyweight?.value });
      else patch(index, { enteredAs: next, assist: undefined, bodyweight: undefined,
        load: set.enteredAs === "assist" ? set.load : totalLoad(set, x.loadMode) });
    });
  };
  const before = (previous?.sets ?? []).filter((set) => set.done && typeOf(set) !== "warmup");
  let workingNumber = 0;
  const byTime = x.record === "time" || x.record === "distance_time";
  const firstHead = textLoad ? "น้ำหนัก (ข้อความ)" : x.record === "time" ? "" : x.record === "distance_time" ? "เมตร" : x.record === "added" ? "กก. เพิ่ม" : unitText;
  const secondHead = byTime ? "วินาที" : x.record === "distance" ? "เมตร" : "ครั้ง";
  const hint = (value: number | null | undefined) => value == null ? "–" : String(value);
  const previousLoad = (set?: SetLog) => {
    if (!set) return undefined;
    if (x.loadMode === "bodyweight") return x.record === "added" ? set.load : undefined;
    // Older records kept the help itself as the load.
    if (assisting) return set.enteredAs === "assist" ? set.assist : previous!.loadMode === "assistance" ? set.load : undefined;
    return set.load === null ? undefined : totalLoad(set, previous!.loadMode)! / divisor;
  };
  return (
    <div className={`set-table${showRpe ? " with-rpe" : ""}`} onFocus={(e) => {
      // Typing replaces the suggested number instead of adding digits to it.
      if (e.target instanceof HTMLInputElement && e.target.type === "number") e.target.select();
    }}>
      {configurable && (
        <div className="load-input" role="group" aria-label={`${prefix}วิธีกรอกน้ำหนัก`}>
          {inputs.map(([key, text]) => (
            <button type="button" key={key} aria-pressed={inputMode === key} onClick={() => inputMode !== key && choose(key)}>{text}</button>
          ))}
        </div>
      )}
      {assisting && (
        <p className="muted load-note">
          {bodyweight
            ? `กรอกแรงช่วยของเครื่อง ระบบลบออกจากน้ำหนักตัว ${bodyweight.value} กก. ให้เป็นน้ำหนักจริง`
            : "ยังไม่มีน้ำหนักตัวในหน้าร่างกาย บันทึกน้ำหนักตัวก่อนจึงจะคำนวณน้ำหนักจริงได้"}
        </p>
      )}
      <div className="set-head">
        <span>เซต</span>
        <span>{firstHead}</span>
        <span>{secondHead}</span>
        {showRpe && <span>RPE</span>}
        <span>เสร็จ</span>
        <span><span className="sr-only">ลบ</span></span>
      </div>
      {x.sets.map((a, j) => {
        const label = `${prefix}เซต ${j + 1}`;
        const type = typeOf(a);
        const last = type === "warmup" ? undefined : before[workingNumber++];
        return (
          <div key={a.id}>
            <div className={`set-row ${a.done ? "done" : ""}`}>
              <button type="button" className={`set-no ${type}`} aria-expanded={menu === a.id}
                aria-label={`${label} ชนิด ${types.find(([key]) => key === type)![1]}`}
                onClick={() => setMenu(menu === a.id ? null : a.id)}>
                {x.reportedOnly ? "ผล" : badges[type] ?? workingNumber}
              </button>
              {textLoad ? (
                <input aria-label={`${label} น้ำหนักแบบข้อความ`} value={a.loadText ?? ""} placeholder="เช่น 13.5 กก. + 10 ที่หมุน"
                  onChange={(e) => patch(j, { loadText: e.target.value })} />
              ) : x.record === "time" ? <span /> : x.record === "distance_time" ? (
                <input aria-label={`${label} ระยะ (เมตร)`} type="number" inputMode="decimal" min="0" step="1" placeholder="–" value={a.meters ?? ""}
                  onChange={(e) => patch(j, { meters: Number(e.target.value) > 0 ? Number(e.target.value) : undefined })} />
              ) : (
                <input aria-label={`${label} น้ำหนัก`} type="number" inputMode="decimal" min="0" step="0.1"
                  placeholder={x.record === "added" ? `+${previousLoad(last) ?? 0}` : x.loadMode === "bodyweight" ? "ตัว" : hint(previousLoad(last))}
                  value={assisting ? (a.enteredAs === "assist" ? a.assist ?? "" : "") : a.load === null ? "" : totalLoad(a, x.loadMode)! / divisor}
                  disabled={x.loadMode === "bodyweight" && x.record !== "added"}
                  onChange={(e) => {
                    if (assisting) {
                      const help = e.target.value === "" ? undefined : Number(e.target.value);
                      return patch(j, { enteredAs: "assist", assist: help, bodyweight: bodyweight?.value, load: assistedLoad(bodyweight?.value, help) });
                    }
                    patch(j, {
                      load: e.target.value === "" ? null : Number(e.target.value) * divisor,
                      enteredAs: weighed ? (inputMode === "assist" ? "total" : inputMode) : undefined,
                      assist: undefined, bodyweight: undefined,
                    });
                  }} />
              )}
              {byTime ? (
                <input aria-label={`${label} เวลา (วินาที)`} type="number" inputMode="numeric" min="1" step="1" placeholder={hint(last?.holdSeconds)} value={a.holdSeconds ?? ""}
                  onChange={(e) => {
                    const seconds = Math.round(Number(e.target.value));
                    patch(j, seconds > 0 ? { holdSeconds: seconds, timed: true, reps: 1 } : { holdSeconds: undefined, timed: undefined, reps: null });
                  }} />
              ) : x.record === "distance" ? (
                <input aria-label={`${label} ระยะ (เมตร)`} type="number" inputMode="decimal" min="0" step="1" placeholder="–" value={a.meters ?? ""}
                  onChange={(e) => patch(j, Number(e.target.value) > 0 ? { meters: Number(e.target.value), reps: 1 } : { meters: undefined, reps: null })} />
              ) : (
                <input aria-label={`${label} จำนวนครั้ง`} type="number" inputMode="numeric" min="1" step="1" placeholder={hint(last?.reps)}
                  value={a.reps ?? ""}
                  onChange={(e) => patch(j, { reps: e.target.value === "" ? null : Number(e.target.value) })} />
              )}
              {showRpe && (
                <select aria-label={`${label} RPE`} value={a.rpe ?? ""}
                  onChange={(e) => patch(j, { rpe: e.target.value ? Number(e.target.value) : undefined })}>
                  <option value="">–</option>
                  {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((value) => <option key={value}>{value}</option>)}
                </select>
              )}
              <button type="button" className={`set-check ${a.done ? "checked" : ""}`} aria-label={`ยืนยัน${label}`}
                aria-pressed={a.done} onClick={() => { tapFeedback(); toggle(j); }}>
                <Check size={18} />
              </button>
              <button type="button" className={`set-remove${confirmRemove === a.id ? " confirm" : ""}`}
                aria-label={confirmRemove === a.id ? `ยืนยันลบ${label}` : `ลบ${label}`}
                onClick={() => {
                  if (a.done && confirmRemove !== a.id) return setConfirmRemove(a.id);
                  setConfirmRemove(null);
                  setMenu(null);
                  remove(j);
                }}
                onBlur={() => setConfirmRemove((id) => id === a.id ? null : id)}>
                {confirmRemove === a.id ? "ลบ?" : <X size={16} />}
              </button>
            </div>
            {a.enteredAs === "assist" && a.load !== null && (
              <small className="set-real">ยกจริง{a.done ? "" : " ≈"} {a.load} กก. (ตัว {a.bodyweight} − ช่วย {a.assist})</small>
            )}
            {menu === a.id && (
              <div className="set-menu" role="group" aria-label={`ตัวเลือก ${label}`}>
                {types.map(([key, text, description]) => (
                  <button type="button" key={key} aria-pressed={type === key} onClick={() => {
                    patch(j, { warmup: false, type: key === "normal" ? undefined : key });
                    setMenu(null);
                  }} aria-label={text}>{text}<small>{description}</small></button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
