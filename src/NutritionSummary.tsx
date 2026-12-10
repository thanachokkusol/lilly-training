import type { NutritionTarget } from "./nutritionCloud";
import {
  mealTypes,
  roundEstimate,
  type Meal,
  type Nutrients,
} from "./nutritionData";

const macros = [
  { key: "protein_g", label: "โปรตีน", kcalPerGram: 4, color: "#378add", track: "#e6f1fb" },
  { key: "carb_g", label: "คาร์บ", kcalPerGram: 4, color: "#ba7517", track: "#faeeda" },
  { key: "fat_g", label: "ไขมัน", kcalPerGram: 9, color: "#d4537e", track: "#fbeaf0" },
] as const;

const number = (value: number) => Math.round(value).toLocaleString("th-TH");

// Share of energy from each macro, in whole percent that add up to 100.
export function energySplit(totals: Nutrients) {
  const energy = macros.map((macro) => totals[macro.key] * macro.kcalPerGram);
  const sum = energy.reduce((a, b) => a + b, 0);
  if (sum <= 0) return null;
  const shares = energy.map((value) => Math.round((value / sum) * 100));
  shares[shares.indexOf(Math.max(...shares))] += 100 - shares.reduce((a, b) => a + b, 0);
  return shares;
}

function CalorieRing({ eaten, goal }: { eaten: number; goal: number | null }) {
  const radius = 62;
  const length = 2 * Math.PI * radius;
  const over = goal !== null && eaten > goal;
  // Within the goal the ring fills green; past it the ring is full and the excess wraps in orange.
  const filled = goal ? Math.min(eaten / goal, 1) : eaten > 0 ? 1 : 0;
  const excess = goal && over ? Math.min((eaten - goal) / goal, 1) : 0;
  const label = goal === null
    ? "kcal วันนี้"
    : `จากเป้า ${number(goal)} kcal`;
  return (
    <svg className="calorie-ring" viewBox="0 0 150 150" role="img"
      aria-label={goal === null ? `กินแล้ว ${number(eaten)} kcal` : `กินแล้ว ${number(eaten)} จากเป้า ${number(goal)} kcal`}>
      <circle cx="75" cy="75" r={radius} fill="none" stroke="#e1f5ee" strokeWidth="14" />
      <circle cx="75" cy="75" r={radius} fill="none" stroke="#1d9e75" strokeWidth="14"
        strokeLinecap={filled < 1 ? "round" : "butt"}
        strokeDasharray={`${filled * length} ${length}`} transform="rotate(-90 75 75)" />
      {excess > 0 && (
        <circle cx="75" cy="75" r={radius} fill="none" stroke="#d85a30" strokeWidth="14" strokeLinecap="round"
          strokeDasharray={`${excess * length} ${length}`} transform="rotate(-90 75 75)" />
      )}
      <text x="75" y="70" textAnchor="middle" className="ring-value">{number(eaten)}</text>
      <text x="75" y="90" textAnchor="middle" className="ring-label">{label}</text>
      {goal !== null && (
        <text x="75" y="108" textAnchor="middle" className={over ? "ring-over" : "ring-left"}>
          {over ? `เกิน ${number(eaten - goal)}` : `เหลือ ${number(goal - eaten)}`}
        </text>
      )}
    </svg>
  );
}

function EnergyDonut({ shares }: { shares: number[] }) {
  const radius = 36;
  const length = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <svg className="energy-donut" viewBox="0 0 96 96" role="img"
      aria-label={`พลังงานมาจาก ${macros.map((macro, index) => `${macro.label} ${shares[index]}%`).join(" ")}`}>
      {macros.map((macro, index) => {
        const size = (shares[index] / 100) * length;
        const arc = (
          <circle key={macro.key} cx="48" cy="48" r={radius} fill="none" stroke={macro.color} strokeWidth="16"
            strokeDasharray={`${size} ${length}`} strokeDashoffset={-offset} transform="rotate(-90 48 48)" />
        );
        offset += size;
        return arc;
      })}
    </svg>
  );
}

export function DailySummary({
  totals,
  meals,
  target,
}: {
  totals: Nutrients;
  meals: Meal[];
  target?: NutritionTarget;
}) {
  const shares = energySplit(totals);
  const byMeal = (Object.keys(mealTypes) as Meal["meal_type"][])
    .map((type) => ({
      type,
      kcal: meals
        .filter((meal) => meal.meal_type === type)
        .reduce((sum, meal) => sum + meal.items.reduce((a, item) => a + item.kcal, 0), 0),
    }))
    .filter((row) => row.kcal > 0);
  return (
    <section className="daily-summary" aria-label="สรุปอาหารของวัน">
      <div className="daily-summary-head">
        <h4>สรุปของวัน</h4>
        <small>ค่าประมาณ</small>
      </div>
      <div className="daily-summary-main">
        <CalorieRing eaten={totals.kcal} goal={target?.kcal ?? null} />
        <div className="macro-bars">
          {macros.map((macro) => {
            const goal = target?.[macro.key] ?? null;
            const eaten = totals[macro.key];
            return (
              <div key={macro.key} className="macro-bar">
                <div>
                  <span>{macro.label}</span>
                  <span>{roundEstimate(eaten)}{goal !== null ? ` / ${roundEstimate(goal)}` : ""} g</span>
                </div>
                {goal !== null && (
                  <div className="macro-track" style={{ background: macro.track }}>
                    <div style={{ width: `${Math.min(eaten / goal, 1) * 100}%`, background: macro.color }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {shares && (
        <div className="energy-split">
          <EnergyDonut shares={shares} />
          <div>
            <span>พลังงานมาจาก</span>
            {macros.map((macro, index) => (
              <span key={macro.key}>
                <i style={{ background: macro.color }} aria-hidden="true" />
                {macro.label} {shares[index]}%
              </span>
            ))}
          </div>
        </div>
      )}
      {byMeal.length > 0 && (
        <div className="meal-kcal">
          {byMeal.map((row) => (
            <div key={row.type}>
              <span>{mealTypes[row.type]}</span>
              <strong>{number(row.kcal)}</strong>
            </div>
          ))}
        </div>
      )}
      {!target?.kcal && (
        <p className="daily-summary-hint">ตั้งเป้ารายวันในส่วน "เป้าและไอเดียมื้อถัดไป" ด้านล่าง เพื่อดูว่ากินครบหรือเกินเป้าเท่าไหร่</p>
      )}
    </section>
  );
}
