import {
  activityLevels,
  goalModes,
  type DailyGoal,
  type GoalMode,
  type GoalSettings,
} from "./nutritionGoals";
import {
  mealTypes,
  roundEstimate,
  type FoodItem,
  type Meal,
  type Nutrients,
} from "./nutritionData";
import { remainingOf, suggestMeals } from "./nutritionSuggest";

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

function LeftToEat({
  goal,
  totals,
  onPick,
}: {
  goal: SummaryTarget;
  totals: Nutrients;
  onPick?: (items: FoodItem[]) => void;
}) {
  const left = remainingOf(goal, totals);
  const kcal = left.kcal ?? 0;
  const ideas = onPick ? suggestMeals(left) : [];
  const done = kcal < 80;
  return (
    <section className="left-to-eat" aria-label="เหลือกินได้วันนี้">
      <div className="left-to-eat-head">
        <h4>{kcal < 0 ? "วันนี้เกินเป้าแล้ว" : done ? "วันนี้ครบเป้าแล้ว" : "เหลือกินได้อีก"}</h4>
        <strong className={kcal < 0 ? "over" : undefined}>{kcal < 0 ? `+${number(-kcal)}` : number(kcal)} kcal</strong>
      </div>
      <div className="left-to-eat-macros">
        {macros.map((macro) => {
          const rest = left[macro.key];
          return rest !== null && (
            <span key={macro.key} className={rest < 0 ? "over" : undefined}>
              <i style={{ background: macro.color }} aria-hidden="true" />
              {macro.label} {rest < 0 ? `เกิน ${roundEstimate(-rest)}` : roundEstimate(rest)} g
            </span>
          );
        })}
      </div>
      {ideas.length > 0 && (
        <ul className="meal-ideas" aria-label="เมนูแนะนำ">
          {ideas.map((idea, index) => (
            <li key={index}>
              <div>
                <small>{idea.title}</small>
                <strong>{idea.items.map((item) => `${item.name} ${item.amount} ${item.unit}`).join(" + ")}</strong>
                <span>
                  {number(idea.totals.kcal)} kcal · โปรตีน {roundEstimate(idea.totals.protein_g)} g ·
                  คาร์บ {roundEstimate(idea.totals.carb_g)} g · ไขมัน {roundEstimate(idea.totals.fat_g)} g
                </span>
              </div>
              <button type="button" onClick={() => onPick?.(idea.items)}>บันทึกมื้อนี้</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export type SummaryTarget = Partial<Record<keyof Nutrients, number | null>>;

function GoalExplanation({
  goal,
  onSettings,
}: {
  goal: DailyGoal;
  onSettings?: (settings: GoalSettings) => void;
}) {
  const { basis, settings } = goal;
  const change = (patch: Partial<GoalSettings>) => onSettings?.({ ...settings, ...patch });
  return (
    <details className="goal-explain">
      <summary>เป้าวันนี้คิดจากอะไร</summary>
      <ol>
        <li>
          <span>พลังงานขณะพัก ({basis.bmrSource} · {basis.date})</span>
          <strong>{number(basis.bmr)}</strong>
        </li>
        <li>
          <span>รวมกิจกรรมประจำวัน ×{settings.activity}</span>
          <strong>{number(goal.everyday)}</strong>
        </li>
        <li>
          <span>เป้าหมาย: {goalModes[goal.mode].label} ({goalModes[goal.mode].detail})</span>
          <strong>{number(goal.goalBase)}</strong>
        </li>
        {goal.exercise.map((item, index) => (
          <li key={index} className="goal-exercise">
            <span>{item.label} {item.minutes} นาที · {item.basis}</span>
            <span>+{number(item.kcal)}</span>
          </li>
        ))}
        {goal.exercise.length > 0 ? (
          <li>
            <span>นับพลังงานจากการออกกำลังกาย {Math.round(settings.eatBack * 100)}%</span>
            <strong>+{number(goal.exerciseAdded)}</strong>
          </li>
        ) : (
          <li>
            <span>วันพัก ไม่มีการฝึกหรือคาร์ดิโอที่บันทึก</span>
            <strong>+0</strong>
          </li>
        )}
        <li className="goal-total">
          <span>เป้าวันนี้</span>
          <strong>{number(goal.kcal)} kcal</strong>
        </li>
      </ol>
      <p>
        โปรตีน {goal.proteinPerKg} ก./กก. × น้ำหนัก {basis.weight} กก. = {goal.protein_g} g ·
        ไขมันราว 25% ของพลังงาน = {goal.fat_g} g · คาร์บเป็นส่วนที่เหลือ = {goal.carb_g} g
        วันที่ฝึกหนักขึ้น พลังงานที่เพิ่มจะไปอยู่ที่คาร์บเป็นหลัก
      </p>
      {onSettings && (
        <div className="goal-settings">
          <label>
            เป้าหมาย
            <select value={goal.mode} onChange={(event) => change({ mode: event.target.value as GoalMode })}>
              {(Object.keys(goalModes) as GoalMode[]).map((mode) => (
                <option key={mode} value={mode}>
                  {goalModes[mode].label}{mode === basis.suggestedMode ? " (ตามใบ InBody)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            กิจกรรมระหว่างวัน (ไม่รวมการออกกำลังกาย)
            <select value={settings.activity} onChange={(event) => change({ activity: Number(event.target.value) })}>
              {activityLevels.map(([value, label]) => (
                <option key={value} value={value}>{label} (×{value})</option>
              ))}
            </select>
          </label>
          <label>
            นับพลังงานจากการออกกำลังกาย
            <select value={settings.eatBack} onChange={(event) => change({ eatBack: Number(event.target.value) })}>
              <option value={0.5}>50% (ระมัดระวัง)</option>
              <option value={0.75}>75% (แนะนำ)</option>
              <option value={1}>100%</option>
            </select>
          </label>
          <button type="button" onClick={() => change({ auto: false })}>ใช้เป้าที่ตั้งเองแทน</button>
        </div>
      )}
    </details>
  );
}

export function DailySummary({
  totals,
  meals,
  target,
  goal,
  onSettings,
  onUseAuto,
  onPick,
}: {
  totals: Nutrients;
  meals: Meal[];
  target?: SummaryTarget;
  goal?: DailyGoal | null;
  onSettings?: (settings: GoalSettings) => void;
  onUseAuto?: () => void;
  onPick?: (items: FoodItem[]) => void;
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
        <small>
          {goal ? (goal.exercise.length ? `วันฝึก · เป้าเพิ่ม ${number(goal.exerciseAdded)} kcal` : "วันพัก") : "ค่าประมาณ"}
        </small>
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
                    <div style={{ transform: `translateX(${Math.min(eaten / goal, 1) * 100 - 100}%)`, background: macro.color }} />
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
      {target?.kcal ? <LeftToEat goal={target} totals={totals} onPick={onPick} /> : null}
      {goal && <GoalExplanation goal={goal} onSettings={onSettings} />}
      {!goal && onUseAuto && (
        <button type="button" className="goal-auto" onClick={onUseAuto}>
          ใช้เป้าอัตโนมัติตาม InBody และการออกกำลังกาย
        </button>
      )}
      {!target?.kcal && !goal && (
        <p className="daily-summary-hint">
          ยังไม่มีเป้ารายวัน บันทึกผล InBody หรือน้ำหนักกับเปอร์เซ็นต์ไขมันในหน้า Progress แล้วแอพจะคำนวณเป้าให้
          หรือตั้งเองในส่วน "เป้าและไอเดียมื้อถัดไป" ด้านล่าง
        </p>
      )}
    </section>
  );
}
