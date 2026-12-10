import { isMuscle, muscleLevels } from "./muscles";
import { nutritionGoalId, validGoalSettings } from "./nutritionGoals";
import type { Entry } from "./types";
import { reportUrl, sizingFields, sizingId, sizingTextFields } from "./bodyDetails";
const kinds = [
  "machine",
  "session",
  "cardio",
  "body",
  "photo",
  "archive",
  "settings",
  "routine",
];
export function validDate(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T12:00:00Z");
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === s;
}
const num = (v: unknown, max = 1e6) =>
  v === null ||
  (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max);
const validRest = (rest: any) => rest === undefined || (Number.isInteger(rest) && rest >= 0 && rest <= 900);
const validTarget = (t: any) =>
  !!t && typeof t === "object" && Number.isInteger(t.sets) && t.sets >= 1 && t.sets <= 20 &&
  Number.isInteger(t.reps) && t.reps >= 1 && t.reps <= 1000 &&
  (t.note === undefined || (typeof t.note === "string" && t.note.length <= 500)) && validRest(t.rest);
const validMuscles = (list: any, strict = false) => Array.isArray(list) && list.length <= 20 &&
  list.every((muscle) => strict ? isMuscle(muscle) : typeof muscle === "string" && muscle.length <= 30);
const recordModes = ["time", "added", "distance", "distance_time"];
const validMuscleOverride = (override: unknown) => {
  if (!override || typeof override !== "object") return false;
  const { levels, editedBy, editedAt } = override as { levels: unknown; editedBy: unknown; editedAt: unknown };
  return !!levels && typeof levels === "object" && !Array.isArray(levels) &&
    Object.entries(levels).every(([key, value]) => isMuscle(key) && muscleLevels.includes(value)) &&
    typeof editedBy === "string" && editedBy.length > 0 && editedBy.length <= 120 &&
    typeof editedAt === "string" && Number.isFinite(Date.parse(editedAt));
};
export function validateEntry(e: Pick<Entry, "id" | "kind" | "data">) {
  if (
    typeof e.id !== "string" ||
    !e.id ||
    e.id.length > 200 ||
    /[\\/]/.test(e.id) ||
    !kinds.includes(e.kind) ||
    !e.data ||
    typeof e.data !== "object" ||
    Array.isArray(e.data)
  )
    throw Error("รายการข้อมูลไม่ถูกต้อง");
  const d = e.data;
  for (const key of [
    "name",
    "thai",
    "gym",
    "group",
    "setup",
    "cues",
    "note",
    "source",
    "sourceId",
    "title",
    "summary",
    "text",
    "photoId",
    "referencePhotoId",
    "label",
    "mime",
    "assignedBy",
  ])
    if (d[key] != null && typeof d[key] !== "string")
      throw Error("รูปแบบข้อความหรือรหัสอ้างอิงไม่ถูกต้อง");
  if (JSON.stringify(d).length > 5_000_000) throw Error("รายการใหญ่เกินกำหนด");
  if (e.kind === "cardio") {
    if (
      !validDate(d.date) ||
      !validDate(d.week) ||
      !Number.isInteger(d.seconds) ||
      d.seconds <= 0 ||
      d.seconds > 86400 ||
      !["confirmed", "review"].includes(d.status) ||
      typeof d.activity !== "string" ||
      typeof d.walkGoal !== "boolean" ||
      ![d.distance, d.speed, d.incline, d.kcal].every((n) => num(n))
    )
      throw Error("รายการคาร์ดิโอไม่ถูกต้อง");
  }
  if (e.kind === "machine") {
    if (
      !d.name ||
      typeof d.name !== "string" ||
      typeof d.gym !== "string" ||
      typeof d.setup !== "string" ||
      !["total", "per-side", "assistance", "bodyweight"].includes(d.loadMode) ||
      (d.muscles !== undefined && (!d.muscles || !validMuscles(d.muscles.primary) || !validMuscles(d.muscles.secondary))) ||
      (d.trains !== undefined && (!d.trains || !validMuscles(d.trains.primary, true) || !validMuscles(d.trains.secondary, true))) ||
      (d.muscleOverride !== undefined && !validMuscleOverride(d.muscleOverride)) ||
      (d.portable !== undefined && typeof d.portable !== "boolean") ||
      (d.anatomyPhoto !== undefined && (!d.anatomyPhoto ||
        typeof d.anatomyPhoto.catalogId !== "string" ||
        !["primary", "hidden"].includes(d.anatomyPhoto.mode))) ||
      (d.category !== undefined && !isMuscle(d.category)) ||
      (d.catalogId !== undefined && (typeof d.catalogId !== "string" || d.catalogId.length > 60)) ||
      (d.record !== undefined && !recordModes.includes(d.record))
    )
      throw Error("รายละเอียดเครื่องไม่ถูกต้อง");
  }
  if (e.kind === "body") {
    if (
      !validDate(d.date) ||
      ![d.weight, d.waist, d.fat, d.smm].every((n) => num(n)) ||
      (d.reportUrl != null && (typeof d.reportUrl !== "string" || !reportUrl(d.reportUrl))) ||
      (d.fat !== null && d.fat > 100)
    )
      throw Error("ผลวัดไม่ถูกต้อง");
  }
  if (e.kind === "session") {
    if (
      (d.date !== "" && !validDate(d.date)) ||
      typeof d.title !== "string" ||
      !["draft", "completed", "historical"].includes(d.status) ||
      !Array.isArray(d.exercises) ||
      [d.startedAt, d.endedAt].some((at: unknown) => at !== undefined && (typeof at !== "string" || at.length > 40 || Number.isNaN(Date.parse(at))))
    )
      throw Error("ครั้งฝึกไม่ถูกต้อง");
    const ids = new Set();
    for (const x of d.exercises) {
      if (x?.target !== undefined && !validTarget(x.target)) throw Error("เป้าเซตไม่ถูกต้อง");
      if (x && (!validRest(x.restSeconds) || (x.superset !== undefined && (!Number.isInteger(x.superset) || x.superset < 1 || x.superset > 100))))
        throw Error("เวลาพักหรือซูเปอร์เซตไม่ถูกต้อง");
      if (x?.record !== undefined && !recordModes.includes(x.record)) throw Error("วิธีบันทึกผลไม่ถูกต้อง");
      const text = (v: unknown, max = 5000) =>
        v == null || (typeof v === "string" && v.length <= max);
      if (
        !x ||
        typeof x !== "object" ||
        typeof x.machineId !== "string" ||
        ids.has(x.machineId) ||
        !text(x.setup) ||
        !text(x.note) ||
        !Array.isArray(x.sets) ||
        x.sets.length > 100 ||
        x.sets.some(
          (s: any) =>
            !s ||
            typeof s !== "object" ||
            !num(s.load) ||
            !num(s.reps, 10000) ||
            (s.holdSeconds != null && (!Number.isInteger(s.holdSeconds) || s.holdSeconds < 1 || s.holdSeconds > 14400 ||
              x.loadMode !== "bodyweight" || s.load !== null)) ||
            (s.reps !== null && !Number.isInteger(s.reps)) ||
            !text(s.loadText, 200) ||
            (s.warmup != null && typeof s.warmup !== "boolean") ||
            (s.meters !== undefined && !(typeof s.meters === "number" && s.meters > 0 && s.meters <= 100000)) ||
            (s.timed !== undefined && typeof s.timed !== "boolean") ||
            (s.type !== undefined && !["warmup", "drop", "failure"].includes(s.type)) ||
            (s.enteredAs !== undefined && !["total", "perSide", "assist"].includes(s.enteredAs)) ||
            (s.assist !== undefined && !(typeof s.assist === "number" && s.assist >= 0 && s.assist <= 1000)) ||
            (s.bodyweight !== undefined && !(typeof s.bodyweight === "number" && s.bodyweight > 0 && s.bodyweight <= 500)) ||
            (s.rpe !== undefined && !(typeof s.rpe === "number" && s.rpe >= 1 && s.rpe <= 10)) ||
            typeof s.done !== "boolean",
        )
      )
        throw Error("ข้อมูลเซตไม่ถูกต้อง");
      ids.add(x.machineId);
    }
  }
  if (e.kind === "settings" && /^settings-form-draft-(cardio|body)-/.test(e.id)) {
    if (typeof d.version !== "string" || !Number.isFinite(d.at) ||
      !d.fields || typeof d.fields !== "object" || Array.isArray(d.fields) ||
      Object.keys(d.fields).length > 24 ||
      Object.values(d.fields).some((v) => typeof v !== "string" || v.length > 5000))
      throw Error("ข้อมูลแบบร่างไม่ถูกต้อง");
  } else if (e.kind === "settings" && e.id === sizingId) {
    if (!validDate(d.date) || typeof d.note !== "string" || d.note.length > 1000 ||
      !d.values || typeof d.values !== "object" || Array.isArray(d.values) ||
      Object.entries(d.values).some(([key, value]) => !sizingFields.some(([field]) => field === key) ||
        typeof value !== "string" || !value.trim() ||
        (sizingTextFields.includes(key) ? value.length > 100 : !/^\d+(\.\d+)?$/.test(value) || Number(value) < 0.1 || Number(value) > 400))) {
      throw Error("สัดส่วนหรือไซส์ไม่ถูกต้อง");
    }
  } else if (e.kind === "settings" && e.id === "settings-gym-catalog") {
    if (!Array.isArray(d.gyms) || d.gyms.some((g: any) =>
      !g || typeof g.id !== "string" || !g.id.trim() || typeof g.name !== "string" ||
      !g.name.trim() || g.name.length > 80 || typeof g.shortCode !== "string" ||
      g.shortCode.length > 8 || typeof g.archived !== "boolean" ||
      (g.removed !== undefined && typeof g.removed !== "boolean")
    ) || new Set(d.gyms.map((g: any) => g.id)).size !== d.gyms.length ||
      new Set(d.gyms.map((g: any) => g.name.trim().toLowerCase())).size !== d.gyms.length)
      throw Error("ข้อมูลยิมไม่ถูกต้องหรือชื่อยิมซ้ำ");
  } else if (e.kind === "settings" && e.id === nutritionGoalId) {
    if (!validGoalSettings(d)) throw Error("การตั้งเป้าโภชนาการไม่ถูกต้อง");
  } else if (e.kind === "settings") {
    if (
      !Number.isInteger(d.cardioGoal) ||
      d.cardioGoal < 1 ||
      d.cardioGoal > 10080 ||
      !Number.isInteger(d.walkGoal) ||
      d.walkGoal < 1 ||
      d.walkGoal > 10080
    )
      throw Error("เป้าหมายต้องเป็นนาทีจำนวนเต็มมากกว่าศูนย์");
  }
  if (
    e.kind === "routine" &&
    (typeof d.title !== "string" ||
      !d.title.trim() ||
      !Array.isArray(d.machineIds) ||
      d.machineIds.some((id: unknown) => typeof id !== "string") ||
      new Set(d.machineIds).size !== d.machineIds.length ||
      !Array.isArray(d.days) ||
      (d.folder !== undefined && (typeof d.folder !== "string" || d.folder.length > 60)) ||
      (d.targets !== undefined && (!d.targets || typeof d.targets !== "object" || Array.isArray(d.targets) ||
        Object.values(d.targets).some((target) => !validTarget(target)))))
  )
    throw Error("โปรแกรมฝึกไม่ถูกต้อง");
}
