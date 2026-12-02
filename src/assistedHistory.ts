import { assistedLoad } from "./core";
import type { Entry, Session } from "./types";

/** Prepare a data-only migration, keeping the original assist and weight used. */
export function assistedHistoryChanges(entries: Entry[]) {
  const measures = entries.filter((entry) =>
    entry.kind === "body" && !entry.deleted && typeof entry.data.weight === "number" &&
    entry.data.weight > 0 && entry.data.weight <= 500 && Number.isFinite(Date.parse(entry.data.date)));
  return entries.flatMap((entry) => {
    if (entry.kind !== "session" || entry.deleted || entry.conflict || entry.data.status === "draft") return [];
    const session = entry.data as Session;
    if (!session.exercises.some((exercise) => exercise.loadMode === "assistance")) return [];
    const target = Date.parse(session.date);
    const closest = Number.isFinite(target) ? [...measures].sort((a, b) =>
      Math.abs(Date.parse(a.data.date) - target) - Math.abs(Date.parse(b.data.date) - target) ||
      a.data.date.localeCompare(b.data.date) || b.updatedAt.localeCompare(a.updatedAt),
    )[0] : undefined;
    const bodyweight = closest?.data.weight as number | undefined;
    const exercises = session.exercises.map((exercise) => {
      if (exercise.loadMode !== "assistance") return exercise;
      return {
        ...exercise, loadMode: "total" as const,
        sets: exercise.sets.map((set) => {
          if (set.enteredAs && set.enteredAs !== "assist") return set;
          if (set.enteredAs === "assist" && set.load !== null && set.bodyweight != null) return set;
          const assist = set.enteredAs === "assist" ? set.assist : set.load ?? undefined;
          return { ...set, enteredAs: "assist" as const, assist, bodyweight, load: assistedLoad(bodyweight, assist) };
        }),
      };
    });
    return [{ entry, session: { ...session, exercises }, hasBodyweight: bodyweight !== undefined }];
  });
}
