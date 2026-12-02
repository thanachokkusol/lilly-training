import { useEffect, useId, useState } from "react";
import { muscleLabels, type Muscle } from "./muscles";

/** Parts of the drawing and the muscles they stand for. */
const parts: Record<string, Muscle[]> = {
  chest: ["chest"], deltoids: ["shoulders"], triceps: ["triceps"], biceps: ["biceps"], forearm: ["forearms"], trapezius: ["traps"],
  "upper-back": ["upper_back"], "lower-back": ["lower_back"], lats: ["lats"], rear_delts: ["rear_delts"],
  neck: ["neck"], abs: ["abdominals"], obliques: ["abdominals"],
  gluteal: ["glutes", "abductors"], quadriceps: ["quadriceps"], hamstring: ["hamstrings"], calves: ["calves"], adductors: ["adductors"],
};

// The outline is drawn only where it is shown, so it stays out of the first download.
type Paths = typeof import("./bodyPaths").bodyPaths;
let loaded: Paths | undefined;
const shades = ["#c9dc9b", "#9fc27c", "#6b9d5f", "#3d7549", "#1f5237"];
/** Front and back view; the more sets a muscle has, the darker it is drawn. */
export default function BodyMap({ sets, weighted = false }: { sets: Partial<Record<Muscle, number>>; weighted?: boolean }) {
  const [paths, setPaths] = useState(loaded);
  const id = useId();
  useEffect(() => {
    if (paths) return;
    let live = true;
    void import("./bodyPaths").then((file) => {
      loaded = file.bodyPaths;
      if (live) setPaths(loaded);
    }).catch(() => { /* The list of muscles below still says the same. */ });
    return () => { live = false; };
  }, []);
  const max = weighted ? 1 : Math.max(0, ...Object.values(sets));
  const fill = (slug: string) => {
    const muscles = parts[slug] ?? [];
    const value = Math.max(0, ...muscles.map((muscle) => sets[muscle] ?? 0), slug in parts ? sets.full_body ?? 0 : 0);
    if (!value && muscles.some((muscle) => sets[muscle] === 0)) return "#e9edca";
    if (!value || !max) return slug === "hair" ? "#5c665c" : slug in parts ? "#dde1d5" : "#e8eae2";
    return shades[Math.min(shades.length - 1, Math.ceil((value / max) * shades.length) - 1)];
  };
  const label = Object.entries(sets)
    .sort(([, a], [, b]) => b - a).map(([muscle]) => muscleLabels[muscle as Muscle]).join(" ");
  const draw = (slug: string, d: string, key: string, clipPath?: string) =>
    <path key={key} d={d} fill={fill(slug)} stroke="#fff" strokeWidth={3} clipPath={clipPath} data-muscle-region={slug} />;
  return (
    <div className="body-map" role="img" aria-label={label ? `กล้ามเนื้อที่ใช้: ${label}` : "ยังไม่มีข้อมูลกล้ามเนื้อ"}>
      {(["front", "back"] as const).map((side) => (
        <svg key={side} viewBox={side === "front" ? "0 0 724 1448" : "724 0 724 1448"} aria-hidden="true">
          {side === "back" && <defs>
            <clipPath id={`${id}-upper-traps`}><rect x="724" width="724" height="345" /></clipPath>
            <clipPath id={`${id}-mid-back`}><rect x="724" y="345" width="724" height="1103" /></clipPath>
          </defs>}
          {paths?.[side].flatMap(([slug, paths]) => paths.map((d, i) => {
            if (side === "back" && slug === "trapezius") return [
              draw("trapezius", d, `traps-${i}`, `url(#${id}-upper-traps)`),
              draw("upper-back", d, `mid-back-${i}`, `url(#${id}-mid-back)`),
            ];
            // The broad side panels and the narrow bands below the shoulder represent the lats and teres major.
            const region = side === "back" && slug === "upper-back" && [1, 2, 4, 5].includes(i) ? "lats"
              : side === "back" && slug === "deltoids" ? "rear_delts" : slug;
            return draw(region, d, `${slug}-${i}`);
          }))}
        </svg>
      ))}
    </div>
  );
}

export function MuscleBars({ sets }: { sets: Partial<Record<Muscle, number>> }) {
  const rows = (Object.entries(sets) as [Muscle, number][]).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(([, value]) => value));
  return (
    <ul className="muscle-bars">
      {rows.map(([muscle, value]) => (
        <li key={muscle}>
          <span>{muscleLabels[muscle]}</span>
          <div><i style={{ width: `${(value / max) * 100}%` }} /></div>
          <strong>{value > 0 ? value.toLocaleString("th-TH", { maximumFractionDigits: 2 }) : "ทรงตัว"}</strong>
        </li>
      ))}
    </ul>
  );
}
