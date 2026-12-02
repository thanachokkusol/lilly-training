import { catalogLinks } from "./catalogLinks";
import { catalogMuscles } from "./catalogMuscles";
import type { Machine } from "./types";

export const muscleLabels = {
  chest: "อก",
  shoulders: "ไหล่",
  rear_delts: "ไหล่หลัง",
  triceps: "หลังแขน",
  biceps: "หน้าแขน",
  forearms: "ปลายแขน",
  lats: "ปีก",
  upper_back: "หลังกลาง",
  lower_back: "หลังล่าง",
  traps: "บ่า (ทราพีเซียสบน)",
  neck: "คอ",
  abdominals: "หน้าท้อง",
  glutes: "ก้น",
  quadriceps: "หน้าขา",
  hamstrings: "หลังขา",
  calves: "น่อง",
  abductors: "กางสะโพก",
  adductors: "ขาหนีบ",
  full_body: "ทั้งตัว",
  other: "อื่นๆ",
} as const;
export type Muscle = keyof typeof muscleLabels;
export const muscleIds = Object.keys(muscleLabels) as Muscle[];
export const isMuscle = (value: unknown): value is Muscle => typeof value === "string" && Object.hasOwn(muscleLabels, value);

export const muscleLevels = ["primary", "major", "minor", "stabilizer"] as const;
export type MuscleLevel = typeof muscleLevels[number];
export type MuscleParticipation = Partial<Record<Muscle, MuscleLevel>>;
export const muscleLevelLabels: Record<MuscleLevel, string> = {
  primary: "หลัก", major: "ช่วยมาก", minor: "ช่วยน้อย", stabilizer: "ทรงตัว",
};
export const muscleWeights: Record<MuscleLevel, number> = {
  primary: 1, major: 0.5, minor: 0.25, stabilizer: 0,
};
export const participationEntries = (levels: MuscleParticipation) => Object.entries(levels) as [Muscle, MuscleLevel][];
export const participationWeights = (levels: MuscleParticipation): Partial<Record<Muscle, number>> =>
  Object.fromEntries(participationEntries(levels).map(([muscle, level]) => [muscle, muscleWeights[level]]));
export const muscleCountingLegend = "หลัก 1 เซต · ช่วยมาก 0.5 · ช่วยน้อย 0.25 · ทรงตัว 0";

/** What training a muscle helps with, in plain words. */
export const muscleBenefits: Partial<Record<Muscle, string>> = {
  chest: "แรงดันไปข้างหน้า เช่น วิดพื้น ผลักประตู",
  shoulders: "แรงยกแขนและความมั่นคงของหัวไหล่",
  rear_delts: "ช่วยดึงต้นแขนไปด้านหลังและกางแขนในแนวราบ",
  triceps: "แรงเหยียดศอก ใช้ในท่าดันทุกท่า",
  biceps: "แรงงอศอก ใช้ในท่าดึงและยกของ",
  forearms: "แรงจับและข้อมือ",
  lats: "แรงดึงลง หลังกว้างเป็นรูปตัววี",
  upper_back: "แรงดึงเข้าหาตัว ช่วยให้ไหล่ไม่ห่อ",
  lower_back: "ประคองลำตัวเวลาก้มและยก",
  traps: "ประคองบ่าและสะบัก",
  neck: "ประคองศีรษะและคอ",
  abdominals: "แกนกลาง ประคองลำตัวและเอว",
  glutes: "แรงเหยียดสะโพก ลุก เดินขึ้นบันได และทรงตัว",
  quadriceps: "แรงเหยียดเข่า ลุกนั่งและขึ้นบันได",
  hamstrings: "แรงงอเข่าและพับสะโพก ช่วยสมดุลกับหน้าขา",
  calves: "แรงถีบปลายเท้า เดินและวิ่ง",
  abductors: "กางขาและทรงตัวขาเดียว",
  adductors: "หนีบขาและทรงตัวด้านข้าง",
  full_body: "ใช้หลายส่วนพร้อมกัน ได้แรงและความอึด",
};

export type MuscleSplit = { primary: Muscle[]; secondary: Muscle[] };
const none: MuscleSplit = { primary: [], secondary: [] };
const split = (primary: string, secondary = ""): MuscleSplit => ({
  primary: primary.split(" ").filter(Boolean) as Muscle[],
  secondary: secondary.split(" ").filter(Boolean) as Muscle[],
});
// First match wins, so the specific names come before the general ones.
const rules: [RegExp, MuscleSplit][] = [
  [/stretch|child'?s pose/, none],
  [/leg extension.*leg curl|leg curl.*leg extension/, split("quadriceps hamstrings")],
  [/pec fly.*rear delt|rear delt.*pec fly/, split("chest shoulders", "upper_back")],
  [/glute kickback|hip thrust|glute bridge|butt lift/, split("glutes", "hamstrings")],
  [/hip abduction|abductor|clamshell/, split("abductors", "glutes")],
  [/hip adduction|adductor/, split("adductors")],
  [/calf|calves/, split("calves")],
  [/leg curl|hamstring curl/, split("hamstrings", "calves")],
  [/leg extension/, split("quadriceps")],
  [/stiff.?leg|romanian|\brdl\b/, split("hamstrings", "glutes lower_back")],
  [/deadlift/, split("glutes", "hamstrings lower_back upper_back quadriceps")],
  [/swing|high pull|clean|snatch/, split("full_body", "glutes hamstrings shoulders")],
  [/good morning/, split("hamstrings", "lower_back glutes")],
  [/squat|leg press|lunge|step.?up/, split("quadriceps", "glutes hamstrings adductors")],
  [/back extension|hyperextension/, split("lower_back", "glutes hamstrings")],
  [/crunch|sit.?up|abdominal|plank|dead bug|(hanging|lying|knee) .*raise|leg raise|russian twist|side bend|oblique/, split("abdominals")],
  [/face pull|rear delt|reverse (pec|fly|machine)/, split("shoulders", "upper_back traps")],
  [/upright row/, split("shoulders", "traps biceps")],
  [/shrug/, split("traps", "forearms")],
  [/lateral raise|front raise/, split("shoulders")],
  [/shoulder press|overhead press|military|arnold/, split("shoulders", "triceps traps")],
  [/incline/, split("chest", "shoulders triceps")],
  [/pec|butterfly|chest fly|cable fly|\bflye?s?\b/, split("chest", "shoulders")],
  [/chest press|bench press|floor press|push.?up/, split("chest", "triceps shoulders")],
  [/pulldown|pull.?up|chin.?up|pull.?over/, split("lats", "biceps upper_back forearms")],
  [/\bdips?\b/, split("triceps", "chest shoulders")],
  [/\brows?\b/, split("upper_back", "lats biceps")],
  [/triceps?|push.?down|kickback|skull/, split("triceps")],
  [/wrist/, split("forearms")],
  [/reverse curl|hammer/, split("biceps", "forearms")],
  [/curl/, split("biceps", "forearms")],
];
const byGroup: Record<string, MuscleSplit> = {
  อก: split("chest"),
  หลัง: split("upper_back"),
  แกนกลาง: split("abdominals"),
  ไหล่: split("shoulders"),
};
// Names used before the universal list.
const legacy: Record<string, Muscle> = { deltoids: "shoulders", forearm: "forearms", trapezius: "traps", "upper-back": "upper_back",
  "lower-back": "lower_back", abs: "abdominals", obliques: "abdominals", gluteal: "glutes", hamstring: "hamstrings" };
const clean = (list: string[]) => [...new Set(list.map((muscle) => legacy[muscle] ?? muscle).filter(isMuscle))];
type Named = Pick<Machine, "name" | "group"> & Partial<Pick<Machine, "muscles" | "trains" | "catalogId" | "category" | "muscleOverride">>;
const normalized = (name: string) => name.normalize("NFKC").trim().toLowerCase();
/** The universal exercise of a machine: its own choice, otherwise the known name. An empty choice means none. */
export const catalogIdOf = (machine: Named | undefined) =>
  !machine ? undefined : machine.catalogId !== undefined ? machine.catalogId || undefined : catalogLinks[normalized(machine.name)]?.id;
const fromSplit = ({ primary, secondary }: MuscleSplit): MuscleParticipation => Object.fromEntries([
  ...secondary.map((muscle) => [muscle, "major"]),
  ...primary.map((muscle) => [muscle, "primary"]),
]);
const sameList = (a: Muscle[], b: Muscle[]) => a.length === b.length && a.every((muscle) => b.includes(muscle));
const sameSplit = (a: MuscleSplit, b: MuscleSplit) => sameList(a.primary, b.primary) && sameList(a.secondary, b.secondary);
const weighted = (primary: string, major = "", minor = "", stabilizer = ""): MuscleParticipation =>
  Object.fromEntries(muscleLevels.flatMap((level, index) =>
    clean([primary, major, minor, stabilizer][index].split(" ")).map((muscle) => [muscle, level])));

const weightedRules: [RegExp, MuscleParticipation][] = [
  [/leg extension.*leg curl|leg curl.*leg extension/, weighted("quadriceps hamstrings", "", "calves")],
  [/pec fly.*rear delt|rear delt.*pec fly/, weighted("chest rear_delts", "upper_back", "shoulders")],
  [/rear[ -]delt|face pull|reverse (pec|fly|machine)/, weighted("rear_delts", "upper_back", "traps")],
  [/iso.?lateral high row|\bmts (?:high )?row\b/, weighted("lats", "upper_back rear_delts", "biceps traps")],
  [/scapular pull/, weighted("upper_back", "lats", "", "forearms")],
  [/straight.arm.*pulldown|pull.?over/, weighted("lats", "", "rear_delts triceps", "abdominals")],
  [/pull.?down|pull.?ups?\b|chin.?ups?\b|vertical traction/, weighted("lats", "upper_back biceps", "rear_delts", "forearms")],
  [/muscle.?ups?\b/, weighted("lats triceps", "upper_back biceps chest", "rear_delts", "forearms abdominals")],
  [/\bdead hang\b/, weighted("forearms", "", "", "lats upper_back shoulders")],
  [/upright rows?/, weighted("shoulders traps", "", "biceps upper_back", "forearms")],
  [/squat rows?/, weighted("quadriceps upper_back", "glutes lats", "biceps rear_delts", "abdominals lower_back forearms")],
  [/\b(?:bent.over|pendlay|landmine|meadows|gorilla)\b.*\brows?\b/, weighted("upper_back lats", "rear_delts biceps", "traps", "lower_back forearms abdominals")],
  [/renegade rows?/, weighted("upper_back lats", "rear_delts biceps", "", "abdominals lower_back shoulders forearms")],
  [/\brows?\b/, weighted("upper_back lats", "rear_delts biceps", "traps", "forearms")],
  [/\bleg press\b/, weighted("quadriceps", "glutes", "hamstrings adductors")],
  [/squat|lunge|step.?up/, weighted("quadriceps", "glutes", "hamstrings adductors", "abdominals lower_back")],
  [/stiff.?leg|romanian|\brdl\b|good morning/, weighted("hamstrings", "glutes", "", "lower_back abdominals forearms")],
  [/deadlift/, weighted("glutes hamstrings", "quadriceps", "adductors", "lower_back traps upper_back forearms abdominals")],
  [/rack pull/, weighted("glutes", "hamstrings traps", "quadriceps", "lower_back lats forearms abdominals")],
  [/back extension|hyperextension|\bsuperman\b/, weighted("lower_back", "glutes", "hamstrings")],
  [/shrug/, weighted("traps", "", "", "forearms")],
  [/chest press|bench press|floor press|push.?up/, weighted("chest", "triceps shoulders", "", "upper_back")],
  [/shoulder press|overhead press|military|arnold/, weighted("shoulders", "triceps", "traps", "abdominals")],
  [/leg curl|hamstring curl/, weighted("hamstrings", "", "calves")],
];

/** Current levels are applied whenever a workout is viewed, including historical workouts. */
export function muscleParticipation(machine: Named | undefined): MuscleParticipation {
  if (!machine) return {};
  if (machine.muscleOverride) return machine.muscleOverride.levels;
  if (machine.group === "Stretch" || machine.category === stretchCategory) return {};
  const name = normalized(machine.name);
  const catalogId = catalogIdOf(machine);
  const catalogItem = catalogId ? catalogMuscles[catalogId] : undefined;
  const catalogSplit = catalogItem && { primary: [catalogItem[1]], secondary: catalogItem[2] };
  const oldDefault = rules.find(([pattern]) => pattern.test(name))?.[1] ?? byGroup[machine.group] ?? none;
  const saved = machine.trains ?? machine.muscles;
  if (saved?.primary.length || saved?.secondary.length) {
    const own = { primary: clean(saved.primary), secondary: clean(saved.secondary) };
    if (saved === machine.muscles || (!sameSplit(own, oldDefault) && !(catalogSplit && sameSplit(own, catalogSplit)))) return fromSplit(own);
  }
  const exercise = /(?:leg extension.*leg curl|leg curl.*leg extension|pec fly.*rear delt|rear delt.*pec fly)/.test(name)
    ? name : catalogItem ? normalized(catalogItem[0]) : name;
  return weightedRules.find(([pattern]) => pattern.test(exercise))?.[1] ?? fromSplit(catalogSplit ?? oldDefault);
}

export function musclesFor(machine: Named | undefined): MuscleSplit {
  const entries = participationEntries(muscleParticipation(machine));
  return {
    primary: entries.filter(([, level]) => level === "primary").map(([muscle]) => muscle),
    secondary: entries.filter(([, level]) => level !== "primary").map(([muscle]) => muscle),
  };
}
export const muscleText = (muscles: Muscle[]) => muscles.map((muscle) => muscleLabels[muscle]).join(" · ");

export const stretchCategory = "stretch";
export type Category = Muscle | typeof stretchCategory;
export const categoryLabel = (category: string) =>
  category === stretchCategory ? "ยืดเหยียด" : isMuscle(category) ? muscleLabels[category] : "อื่นๆ";
/** One category per machine, the main muscle of the universal list. */
export function categoryOf(machine: Named): Category {
  if (machine.group === "Stretch") return stretchCategory;
  if (isMuscle(machine.category)) return machine.category;
  return musclesFor(machine).primary[0] ?? "other";
}
/** The old Thai group is still saved beside the category, so older copies of the app keep working. */
export const legacyGroup = (category: string) => ({
  chest: "อก", lats: "หลัง", upper_back: "หลัง", lower_back: "หลัง", traps: "หลัง", shoulders: "ไหล่", rear_delts: "ไหล่", abdominals: "แกนกลาง",
  triceps: "แขน", biceps: "แขน", forearms: "แขน", glutes: "ขา", quadriceps: "ขา", hamstrings: "ขา", calves: "ขา", abductors: "ขา", adductors: "ขา",
} as Record<string, string>)[category] ?? "อื่น ๆ";
export const legMuscles: string[] = ["glutes", "quadriceps", "hamstrings", "calves", "abductors", "adductors"];
