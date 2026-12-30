import { useEffect, useRef, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  loadNutritionMeals,
  nutritionClient,
  nutritionPhoto,
  putNutritionMeal,
  type MealRecord,
  type NutritionFeedback,
  type NutritionTarget,
} from "./nutritionCloud";
import {
  dayOfMeal,
  emptyItem,
  foodLineTotal,
  foodPerUnit,
  formatNutritionReport,
  localMealTime,
  mealTypes,
  nutrientKeys,
  nutrients,
  nutritionTotals,
  parseNutritionItems,
  roundEstimate,
  shiftDay,
  type FoodItem,
  type Meal,
} from "./nutritionData";
import {
  nutritionCollage,
  prepareMealPhoto,
} from "./nutritionImages";
import { catalogItem, searchFoods, servingLabel } from "./foodCatalog";
import { DailySummary } from "./NutritionSummary";
import { dailyGoal, goalSettings, type GoalSettings } from "./nutritionGoals";
import { mealTypeAt } from "./nutritionSuggest";
import type { Entry } from "./types";
import { copyText } from "./clipboard";
import { ArrowLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { addDays, dateLabel, weekOf } from "./core";
import "./nutrition.css";

export { nutritionReport } from "./nutritionCloud";
type JournalProps = { userId: string; clientId?: string };
type PageProps = JournalProps & {
  entries?: Entry[];
  saveGoal?: (settings: GoalSettings) => Promise<void>;
  /** The app's message bar, with an undo button when `undo` is given. */
  notify?: (text: string, undo?: () => Promise<unknown>) => void;
};
type Editor = { key: number; type: Meal["meal_type"]; record?: MealRecord; added?: { items: FoodItem[]; at: number } };
const today = () => localMealTime().slice(0, 10);

function SelectedPhoto({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);
  return url ? <img src={url} alt="รูปอาหารที่เลือก" /> : null;
}

function MealPhoto({
  userId,
  record,
  index,
}: {
  userId: string;
  record: MealRecord;
  index: number;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true;
    let current = "";
    setUrl("");
    void nutritionPhoto(userId, record, index)
      .then((blob) => {
        if (!live) return;
        current = URL.createObjectURL(blob);
        setUrl(current);
      })
      .catch(() => {});
    return () => {
      live = false;
      if (current) URL.revokeObjectURL(current);
    };
  }, [userId, record, index]);
  return url ? (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt="รูปอาหาร" loading="lazy" />
    </a>
  ) : (
    <small>รูปยังไม่พร้อม</small>
  );
}

function useNutritionMeals(
  userId: string,
  clientId: string | undefined,
  first: string,
  last: string,
  revision = 0,
) {
  const [data, setData] = useState<{
    key: string;
    records: MealRecord[];
    cloudFailed: boolean;
  }>();
  const key = [userId, clientId, first, last].join(":");
  useEffect(() => {
    let live = true;
    const refresh = () => {
      void loadNutritionMeals(userId, clientId, first, last)
        .then((result) => {
          if (live) setData({ key, ...result });
        })
        .catch(() => {
          if (live) setData({ key, records: [], cloudFailed: true });
        });
    };
    const offline = () => {
      if (clientId) setData(undefined);
    };
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", offline);
    return () => {
      live = false;
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", offline);
    };
  }, [key, userId, clientId, first, last, revision]);
  return data?.key === key ? data : undefined;
}

function FoodPicker({ onPick }: { onPick: (item: FoodItem) => void }) {
  const [query, setQuery] = useState("");
  const found = searchFoods(query);
  const pick = (item: FoodItem) => {
    onPick(item);
    setQuery("");
  };
  return (
    <div className="food-picker">
      <label>
        ค้นหาจากคลังอาหาร
        <input
          type="search"
          value={query}
          placeholder="เช่น อกไก่ ข้าวผัด ไข่ต้ม"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {query.trim() !== "" && (
        found.length ? (
          <ul aria-label="อาหารที่พบ">
            {found.map((food) => (
              <li key={food.name}>
                <span>
                  <strong>{food.name}</strong>
                  <small>100 ก. ≈ {roundEstimate(food.per100g.kcal)} kcal · โปรตีน {roundEstimate(food.per100g.protein_g)} g</small>
                </span>
                <span className="food-picker-units">
                  {food.servings.map((serving) => (
                    <button key={serving.unit} type="button" onClick={() => pick(catalogItem(food, serving))}>
                      {servingLabel(food, serving)}
                    </button>
                  ))}
                  <button type="button" onClick={() => pick(catalogItem(food))}>ใส่เป็นกรัม</button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>ไม่พบในคลัง พิมพ์ชื่อและตัวเลขเองด้านล่างได้</p>
        )
      )}
    </div>
  );
}

function MealEditor({
  userId,
  day,
  type,
  record,
  added,
  onType,
  onDirty,
  onCancel,
  onSave,
}: {
  userId: string;
  day: string;
  type: Meal["meal_type"];
  /** The saved meal being changed; a new meal when left out. */
  record?: MealRecord;
  /** Foods picked from the ideas; picking again adds to what is already here. */
  added?: { items: FoodItem[]; at: number };
  onType: (type: Meal["meal_type"]) => void;
  onDirty: () => void;
  onCancel: () => void;
  onSave: (day: string) => void;
}) {
  const saved = record?.meal;
  const [items, setItems] = useState<FoodItem[]>(() =>
    saved ? saved.items.map(foodPerUnit) : added?.items.length ? added.items : [emptyItem()]);
  const [time, setTime] = useState(() => saved
    ? localMealTime(new Date(saved.eaten_at)) : day + "T" + localMealTime().slice(11));
  const kept = saved?.photos ?? [];
  const [photos, setPhotos] = useState<Blob[]>([]);
  const [note, setNote] = useState(saved?.note ?? "");
  // Looking at another day moves a meal still being typed there instead of throwing it away.
  const shownDay = useRef(day);
  useEffect(() => {
    if (shownDay.current === day) return;
    shownDay.current = day;
    if (!saved) setTime((value) => day + "T" + value.slice(11));
  }, [day, saved]);
  const lastAdded = useRef(added?.at);
  useEffect(() => {
    if (!added || lastAdded.current === added.at) return;
    lastAdded.current = added.at;
    setItems((current) => [...current.filter((item) => item.name.trim()), ...added.items].slice(0, 20));
  }, [added]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const onPhoto = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setStatus("");
    try {
      const chosen = [...files].slice(0, 4 - kept.length - photos.length);
      const encoded = await Promise.all(chosen.map(prepareMealPhoto));
      setPhotos([...photos, ...encoded]);
      onDirty();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "เปิดรูปไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };
  function updateItem<Key extends keyof FoodItem>(
    index: number,
    key: Key,
    value: FoodItem[Key],
  ) {
    setItems((current) =>
      current.map((item, position) =>
        position === index ? { ...item, [key]: value } : item,
      ),
    );
  }
  return (
    <form
      className="nutrition-editor"
      onChange={onDirty}
      onSubmit={async (event) => {
        event.preventDefault();
        const values = parseNutritionItems(items.map((item) => {
          const line = foodLineTotal(item);
          for (const key of nutrientKeys) line[key] = Math.round(line[key] * 100) / 100;
          return line;
        }));
        const eaten = new Date(time + "+07:00");
        if (!values || !Number.isFinite(eaten.getTime())) {
          setStatus("ตรวจวันที่ เวลา ชื่ออาหาร หน่วย และค่าประมาณก่อนยืนยัน");
          return;
        }
        setBusy(true);
        try {
          const id = saved?.id ?? crypto.randomUUID();
          await putNutritionMeal(
            {
              id,
              user_id: userId,
              eaten_at: eaten.toISOString(),
              meal_type: type,
              photos: [...kept, ...photos.map((_, index) => `${userId}/${id}/${kept.length + index}.jpg`)],
              items: values,
              source: saved?.source ?? "manual",
              confirmed: true,
              note: note.trim(),
            },
            // Without a new photo the stored ones stay untouched.
            photos.length || !saved ? [...kept.map((_, index) => record?.blobs?.[index]), ...photos] : undefined,
          );
          onSave(time.slice(0, 10));
        } catch {
          setStatus("บันทึกบนเครื่องไม่สำเร็จ ลองอีกครั้ง");
          setBusy(false);
        }
      }}
    >
      <fieldset disabled={busy}>
        <legend>{saved ? "แก้ไขมื้ออาหาร" : "บันทึกมื้ออาหาร"}</legend>
        <div className="nutrition-row">
          <label>
            วันที่และเวลา (เวลาไทย)
            <input
              type="datetime-local"
              value={time}
              required
              onChange={(event) => setTime(event.target.value)}
            />
          </label>
          <label>
            ประเภทมื้อ
            <select
              value={type}
              onChange={(event) =>
                onType(event.target.value as Meal["meal_type"])
              }
            >
              {Object.entries(mealTypes).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>
        {items.map((item, index) => (
          <fieldset key={index}>
            <legend>รายการที่ {index + 1}</legend>
            <FoodPicker
              onPick={(food) => {
                onDirty();
                setItems((current) =>
                  current.map((item, position) => (position === index ? food : item)),
                );
              }}
            />
            <div className="nutrition-row">
              <label>
                ชื่ออาหาร
                <input
                  value={item.name}
                  maxLength={120}
                  required
                  onChange={(event) =>
                    updateItem(index, "name", event.target.value)
                  }
                />
              </label>
              <label>
                ปริมาณ
                <input
                  type="number"
                  min="0.01"
                  max="100000"
                  step="any"
                  required
                  value={Number.isFinite(item.amount) ? item.amount : ""}
                  onChange={(event) =>
                    updateItem(index, "amount", event.target.valueAsNumber)
                  }
                />
              </label>
              <label>
                หน่วย
                <input
                  value={item.unit}
                  maxLength={40}
                  required
                  onChange={(event) =>
                    updateItem(index, "unit", event.target.value)
                  }
                />
              </label>
              {nutrientKeys.map((key) => (
                <label key={key}>
                  {nutrients[key]} / 1 {item.unit.trim() || "หน่วย"}
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    step="any"
                    required
                    value={Number.isFinite(item[key]) ? item[key] : ""}
                    onChange={(event) =>
                      updateItem(index, key, event.target.valueAsNumber)
                    }
                  />
                </label>
              ))}
            </div>
            {Number.isFinite(item.amount) && item.amount > 0 &&
              nutrientKeys.every((key) => Number.isFinite(item[key])) && (
                <p className="nutrition-line-total">
                  รวม {item.amount} {item.unit} · {nutrientKeys.map((key) =>
                    `${nutrients[key]} ${roundEstimate(foodLineTotal(item)[key])}`
                  ).join(" · ")}
                </p>
              )}
            {items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setItems(items.filter((_, position) => position !== index))
                }
              >
                เอารายการออก
              </button>
            )}
          </fieldset>
        ))}
        <details className="nutrition-attachments"><summary>แนบรูปอาหาร{kept.length > 0 && ` · มีแล้ว ${kept.length} รูป`}</summary>
        <div className="nutrition-row">
          <label>
            ถ่ายรูป
            <input
              type="file"
              accept="image/*"
              capture="environment"
              disabled={kept.length + photos.length >= 4}
              onChange={(event) => {
                void onPhoto(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
          <label>
            เลือกรูป
            <input
              type="file"
              multiple
              accept="image/*"
              disabled={kept.length + photos.length >= 4}
              onChange={(event) => {
                void onPhoto(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        {photos.length > 0 && (
          <>
            <div className="nutrition-photos">
              {photos.map((blob, index) => (
                <SelectedPhoto key={index} blob={blob} />
              ))}
            </div>
            <div className="nutrition-row">
              <span>รูปแนบ {photos.length} รูป</span>
              <button type="button" onClick={() => setPhotos([])}>
                เอารูปที่เลือกออก
              </button>
            </div>
          </>
        )}
        </details>
        <div className="nutrition-row">
          <button
            type="button"
            disabled={items.length >= 20}
            onClick={() => setItems([...items, emptyItem()])}
          >
            เพิ่มรายการอาหาร
          </button>
          <label>
            หมายเหตุ
            <input
              value={note}
              maxLength={1000}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
        </div>
        <div className="nutrition-actions">
          <button type="button" className="secondary" onClick={onCancel}>ยกเลิก</button>
          <button type="submit" className="primary">{saved ? "บันทึกการแก้ไข" : "ยืนยันและบันทึกมื้อ"}</button>
        </div>
      </fieldset>
      <p role="status">{busy ? "กำลังดำเนินการ…" : status}</p>
    </form>
  );
}

function NutritionSettings({
  userId,
  clientId,
  day,
  totals,
  onTarget,
}: JournalProps & {
  day: string;
  totals?: ReturnType<typeof nutritionTotals>;
  onTarget?: (target: NutritionTarget | undefined) => void;
}) {
  const target = clientId ?? userId;
  const [feedback, setFeedback] = useState<NutritionFeedback[]>([]);
  const [targets, setTargets] = useState<NutritionTarget[]>([]);
  const [draft, setDraft] = useState("");
  const [shared, setShared] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState("");
  const [revision, refresh] = useState(0);
  useEffect(() => {
    let live = true;
    const load = async () => {
      const client = await nutritionClient(userId);
      if (!client) return;
      const [comments, limits, sharing] = await Promise.all([
        client
          .from("daily_nutrition_feedback")
          .select("*")
          .eq("user_id", target)
          .in("day", [day, shiftDay(day, -1)])
          .order("day"),
        client
          .from("nutrition_targets")
          .select("*")
          .eq("user_id", target)
          .lte("valid_from", day)
          .order("valid_from", { ascending: false })
          .limit(20),
        clientId
          ? client.rpc("can_coach_nutrition", { target })
          : client
              .from("nutrition_sharing")
              .select("enabled")
              .eq("user_id", target)
              .maybeSingle(),
      ]);
      if (!live) return;
      if (comments.error || limits.error || sharing.error) {
        setAvailable(false);
        setStatus("ยังโหลดการตั้งค่าโภชนาการไม่ได้");
        return;
      }
      const rows = comments.data as NutritionFeedback[];
      setAvailable(!clientId || sharing.data === true);
      setFeedback(rows);
      setTargets(limits.data as NutritionTarget[]);
      setShared(sharing.data?.enabled ?? false);
      setDraft(
        rows.find((row) => row.day === day && row.author === userId)?.body ??
          "",
      );
    };
    const reconnect = () => {
      void load().catch(() => {});
    };
    const offline = () => setAvailable(false);
    reconnect();
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", offline);
    return () => {
      live = false;
      window.removeEventListener("online", reconnect);
      window.removeEventListener("offline", offline);
    };
  }, [userId, clientId, target, day, revision]);
  async function write(
    save: (
      client: NonNullable<Awaited<ReturnType<typeof nutritionClient>>>,
    ) => PromiseLike<{ error: unknown }>,
  ) {
    try {
      const client = await nutritionClient(userId);
      if (!client || (await save(client)).error) throw Error();
      setStatus("บันทึกแล้ว");
      refresh((value) => value + 1);
      return true;
    } catch {
      setStatus("บันทึกออนไลน์ไม่สำเร็จ");
      return false;
    }
  }
  const active =
    targets.find(
      (row) =>
        row.valid_from === targets[0]?.valid_from && row.set_by === target,
    ) ?? targets[0];
  useEffect(() => onTarget?.(active), [active, onTarget]);
  return (
    <>
      <h4>คำแนะนำจากผู้ดูแล</h4>
      {feedback.length ? (
        feedback.map((row) => (
          <p key={row.day + row.author}>
            <strong>
              {row.day === day ? "คำแนะนำวันนี้" : "คำแนะนำจากวันก่อน"}{" "}
            </strong>
            {row.body}
          </p>
        ))
      ) : (
        <p>ยังไม่มีคำแนะนำสำหรับวันนี้หรือวันก่อน</p>
      )}
      {clientId && available && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void write((client) =>
              client
                .from("daily_nutrition_feedback")
                .upsert({
                  user_id: target,
                  day,
                  author: userId,
                  body: draft.trim(),
                }),
            );
          }}
        >
          <label>
            คำแนะนำ
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={1000}
              required
            />
          </label>
          <button type="submit">บันทึกคำแนะนำ</button>
        </form>
      )}
      {clientId && !available && (
        <p>เจ้าของสามารถอนุญาตให้โค้ชที่เชื่อมบัญชีแล้วดูข้อมูลอาหารได้</p>
      )}
      {available && (
        <>
          <h4>เป้าโภชนาการที่ตั้งเอง (ค่าประมาณ)</h4>
          {active ? (
            <p>
              ตั้งแต่ {active.valid_from} ·{" "}
              {nutrientKeys
                .flatMap((key) =>
                  active[key] === null
                    ? []
                    : [
                        `${nutrients[key]} ${totals ? `${totals[key]} / ` : ""}${roundEstimate(active[key])}`,
                      ],
                )
                .join(" · ")}
            </p>
          ) : (
            <p>ยังไม่ได้ตั้งเป้ารายวัน</p>
          )}
          {!clientId && totals && active && (
            <p>{nutritionFoodIdeas(totals, active)}</p>
          )}
          <details>
            <summary>ตั้งเป้าตั้งแต่วันที่เลือก</summary>
            <form
              className="nutrition-row"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const values = Object.fromEntries(
                  nutrientKeys.map((key) => [
                    key,
                    form.get(key) ? Number(form.get(key)) : null,
                  ]),
                );
                if (Object.values(values).every((value) => value === null)) {
                  setStatus("กรอกเป้าอย่างน้อยหนึ่งช่อง");
                  return;
                }
                void write((client) =>
                  client
                    .from("nutrition_targets")
                    .upsert({
                      user_id: target,
                      valid_from: day,
                      set_by: userId,
                      ...values,
                    }),
                );
              }}
            >
              {nutrientKeys.map((key) => (
                <label key={key}>
                  {nutrients[key]}
                  <input
                    name={key}
                    type="number"
                    min="0.01"
                    max="100000"
                    step="any"
                  />
                </label>
              ))}
              <button type="submit">บันทึกเป้า</button>
            </form>
          </details>
          {!clientId && (
            <label className="nutrition-sharing">
              <input
                type="checkbox"
                checked={shared}
                disabled={sharing}
                onChange={async (event) => {
                  const enabled = event.target.checked;
                  setShared(enabled);
                  setSharing(true);
                  const done = await write((client) =>
                    client
                      .from("nutrition_sharing")
                      .upsert({ user_id: userId, enabled }),
                  );
                  if (!done) setShared(!enabled);
                  setSharing(false);
                }}
              />{" "}
              แชร์ข้อมูลและรูปอาหารกับโค้ชที่เชื่อมบัญชีอยู่
            </label>
          )}
        </>
      )}
      <p role="status">{status}</p>
    </>
  );
}

function nutritionFoodIdeas(
  totals: ReturnType<typeof nutritionTotals>,
  target: NutritionTarget,
) {
  const gap = (key: (typeof nutrientKeys)[number]) =>
    target[key] == null ? 0 : Number(target[key]) - totals[key];
  if (target.kcal != null && gap("kcal") <= 0)
    return "พลังงานตามบันทึกถึงเป้ารายวันแล้ว ใช้ยอดจริงประกอบการเลือกมื้อถัดไป";
  const ideas = [
    gap("protein_g") > 0 && "โปรตีน · ไข่ ปลา หรือเต้าหู้",
    gap("carb_g") > 0 && "คาร์บ · ข้าว มัน หรือผลไม้",
    gap("fat_g") > 0 && "ไขมัน · ถั่วหรืออะโวคาโด",
  ].filter(Boolean);
  return ideas.length
    ? `ไอเดียเติมมื้อถัดไปตามเป้าที่ตั้ง · ${ideas.join(" / ")}`
    : gap("kcal") > 0
      ? "ถ้ายังมีมื้อที่ไม่ได้บันทึก ให้เติมรายการก่อนดูว่าพลังงานเหลือจากเป้าเท่าไร"
      : "ยอดที่บันทึกถึงเป้าที่ตั้งแล้ว";
}

export function NutritionPage({ userId, clientId, entries = [], saveGoal, notify }: PageProps) {
  const [day, setDay] = useState(today);
  const [editor, setEditor] = useState<Editor | null>(null);
  const dirty = useRef(false);
  const [revision, setRevision] = useState(0);
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState<NutritionTarget>();
  const data = useNutritionMeals(userId, clientId, day, day, revision);
  const records = data?.records.filter((record) => record.meal.confirmed) ?? [];
  const meals = records.map((record) => record.meal);
  const totals = nutritionTotals(meals);
  const settings = goalSettings(entries);
  const goal = settings.auto ? dailyGoal(entries, day, settings) : null;
  const say = notify ?? setMessage;
  // Left open overnight, the page moves on to the new day unless a meal is being typed.
  const knownToday = useRef(today());
  useEffect(() => {
    const wake = () => {
      const now = today(), before = knownToday.current;
      if (document.hidden || now === before || dirty.current) return;
      knownToday.current = now;
      setDay((shown) => shown === before ? now : shown);
    };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pageshow", wake);
    window.addEventListener("focus", wake);
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pageshow", wake);
      window.removeEventListener("focus", wake);
    };
  }, []);
  const showEditor = () => requestAnimationFrame(() => document.querySelector(".nutrition-editor")
    ?.scrollIntoView?.({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
  const closeEditor = () => {
    dirty.current = false;
    setEditor(null);
  };
  const openEditor = (next: Omit<Editor, "key">) => {
    if (editor && dirty.current) {
      say("ยังมีมื้อที่กรอกค้างอยู่ บันทึกหรือกดยกเลิกก่อน");
      showEditor();
      return;
    }
    dirty.current = false;
    setMessage("");
    setEditor({ ...next, key: Date.now() });
    showEditor();
  };
  const chooseType = (type: Meal["meal_type"]) => {
    if (!editor) openEditor({ type });
    else if (editor.type !== type) setEditor({ ...editor, type });
    else if (dirty.current) showEditor();
    else closeEditor();
  };
  // The database keeps every meal; an unconfirmed one no longer counts or shows, so it can come back.
  const setConfirmed = async (record: MealRecord, confirmed: boolean) => {
    await putNutritionMeal({ ...record.meal, confirmed });
    setRevision((value) => value + 1);
  };
  const removeMeal = async (record: MealRecord) => {
    if (editor?.record?.meal.id === record.meal.id) closeEditor();
    try {
      await setConfirmed(record, false);
      say(`เอา${mealTypes[record.meal.meal_type]}ออกแล้ว`, () => setConfirmed(record, true));
    } catch {
      say("เอามื้อออกไม่สำเร็จ ลองอีกครั้ง");
    }
  };
  async function copyReport(withPhotos: boolean) {
    const text = formatNutritionReport(day, meals);
    try {
      if (withPhotos) {
        const image = Promise.all(
          records.flatMap((record) =>
            record.meal.photos.map((_, index) =>
              nutritionPhoto(userId, record, index),
            ),
          ),
        ).then(nutritionCollage);
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/plain": new Blob([text], { type: "text/plain" }),
            "image/png": image,
          }),
        ]);
      } else {
        if (!(await copyText(text))) throw Error("clipboard");
      }
      setMessage(
        withPhotos
          ? "คัดลอกรายงานและรูปแล้ว แอปปลายทางอาจรับเฉพาะข้อความหรือรูป"
          : "คัดลอกรายงานแล้ว",
      );
    } catch {
      setMessage("คัดลอกไม่สำเร็จ ลองคัดลอกข้อความหรือเปิดรูปแต่ละรูป");
    }
  }
  return (
    <div className="nutrition-page">
      <header className="page-head"><h1>Nutrition</h1></header>
      <section className="card nutrition-card" aria-label="บันทึกมื้ออาหาร">
      <div className="nutrition-row">
        <h3>มื้ออาหาร</h3>
        <label>
          วันที่
          <input
            type="date"
            value={day}
            onChange={(event) => {
              if (event.target.value) {
                setDay(event.target.value);
                setTarget(undefined);
                setMessage("");
                if (!dirty.current) setEditor(null);
              }
            }}
          />
        </label>
      </div>
      {!clientId && (
        <div className="nutrition-meals" aria-label="เลือกมื้อที่จะบันทึก">
          {(Object.keys(mealTypes) as Meal["meal_type"][]).map((type) => {
            const count = meals.filter((meal) => meal.meal_type === type).length;
            return <button type="button" key={type} aria-pressed={editor?.type === type}
              onClick={() => chooseType(type)}>
              <strong>{mealTypes[type]}</strong>
              <span>{count ? `${count} บันทึก · เพิ่ม` : "+ บันทึก"}</span>
            </button>;
          })}
        </div>
      )}
      {editor && (
        <MealEditor
          key={editor.key}
          userId={userId}
          day={day}
          type={editor.type}
          record={editor.record}
          added={editor.added}
          onType={(type) => setEditor((current) => current && { ...current, type })}
          onDirty={() => { dirty.current = true; }}
          onCancel={closeEditor}
          onSave={(newDay) => {
            const edited = !!editor.record;
            setDay(newDay);
            closeEditor();
            setRevision((value) => value + 1);
            say(edited ? "แก้ไขมื้อแล้ว" : `บันทึก${mealTypes[editor.type]}แล้ว`);
          }}
        />
      )}
      {data?.cloudFailed && <p>ยังเชื่อมข้อมูลออนไลน์ไม่ได้</p>}
      {records.some((record) => record.pending) && (
        <p>มีมื้อที่บันทึกบนเครื่องและกำลังรอซิงก์</p>
      )}
      {data && (records.length > 0 || goal) && (
        <DailySummary
          totals={totals}
          meals={meals}
          target={goal ?? target}
          goal={goal}
          onSettings={saveGoal ? (next) => void saveGoal(next) : undefined}
          onUseAuto={saveGoal && !settings.auto ? () => void saveGoal({ ...settings, auto: true }) : undefined}
          onPick={!clientId && day === today() ? (items) => {
            const added = { items, at: Date.now() };
            if (editor && !editor.record) {
              setEditor({ ...editor, added });
              showEditor();
            } else openEditor({ type: mealTypeAt(), added });
            dirty.current = true;
          } : undefined}
        />
      )}
      {records.length > 0 && (
        <>
          <ol className="nutrition-timeline">
            {records.map((record) => {
              const { meal } = record;
              return (
                <li key={meal.id}>
                  <div className="nutrition-meal-head">
                    <strong>
                      {mealTypes[meal.meal_type]} ·{" "}
                      {localMealTime(new Date(meal.eaten_at)).slice(11)}
                    </strong>
                    {!clientId && (
                      <span>
                        <button type="button" className="icon" aria-label={`แก้ไข${mealTypes[meal.meal_type]}`}
                          onClick={() => openEditor({ type: meal.meal_type, record })}><Pencil size={16} /></button>
                        <button type="button" className="icon" aria-label={`ลบ${mealTypes[meal.meal_type]}`}
                          onClick={() => void removeMeal(record)}><Trash2 size={16} /></button>
                      </span>
                    )}
                  </div>
                  <ul>
                    {meal.items.map((item, index) => (
                      <li key={index}>
                        {item.name} · {item.amount} {item.unit} ·{" "}
                        {roundEstimate(item.kcal)} kcal (ค่าประมาณ)
                      </li>
                    ))}
                  </ul>
                  {meal.note && <p>{meal.note}</p>}
                  <div className="nutrition-photos">
                    {meal.photos.map((path, index) => (
                      <MealPhoto
                        key={path}
                        userId={userId}
                        record={record}
                        index={index}
                      />
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="nutrition-row">
            <button type="button" className="secondary" onClick={() => void copyReport(false)}>
              คัดลอกรายงานโภชนาการ
            </button>
            {meals.some((meal) => meal.photos.length > 0) && (
              <button type="button" className="secondary" onClick={() => void copyReport(true)}>
                คัดลอกรายงานพร้อมรูป
              </button>
            )}
          </div>
        </>
      )}
      {data && !records.length && !data.cloudFailed && (
        <p>ยังไม่มีมื้อที่ยืนยันในวันที่เลือก</p>
      )}
      <p role="status">{message}</p>
      </section>
      <ProgressJournal userId={userId} clientId={clientId} revision={revision} />
      {userId !== "local" && (
        <section className="card nutrition-card" aria-label="เป้าและไอเดียมื้อถัดไป">
        <h3>เป้าและไอเดียมื้อถัดไป</h3>
        <NutritionSettings
          key={day}
          userId={userId}
          clientId={clientId}
          day={day}
          totals={meals.length ? totals : undefined}
          onTarget={setTarget}
        />
        </section>
      )}
    </div>
  );
}

function ProgressJournal({
  userId,
  clientId,
  revision,
}: JournalProps & { revision: number }) {
  const [start, setStart] = useState(() => weekOf(today()));
  const end = addDays(start, 6);
  const [metric, setMetric] = useState<(typeof nutrientKeys)[number]>("kcal");
  const data = useNutritionMeals(userId, clientId, start, end, revision);
  const confirmed = data?.records.map(({ meal }) => meal).filter((meal) => meal.confirmed) ?? [];
  const chart = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(start, index);
    const meals = confirmed.filter((meal) => dayOfMeal(meal) === day);
    return {
      day: day.slice(8) + "/" + day.slice(5, 7),
      estimate: meals.length ? nutritionTotals(meals)[metric] : null,
    };
  });
  const totals = nutritionTotals(confirmed);
  return (
    <section className="card nutrition-card">
      <h3>โภชนาการรายสัปดาห์</h3>
      <p>รอบวันอาทิตย์–เสาร์ · เวลาไทย</p>
      <div className="week-select">
        <button type="button" className="icon" aria-label="สัปดาห์ก่อน" onClick={() => setStart(addDays(start, -7))}>
          <ArrowLeft size={18} />
        </button>
        <span>{dateLabel(start)} – {dateLabel(end)}</span>
        <button type="button" className="icon" aria-label="สัปดาห์ถัดไป" onClick={() => setStart(addDays(start, 7))}>
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="nutrition-metrics" aria-label="สารอาหารในกราฟ">
        {nutrientKeys.map((key) => (
          <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}>
            {nutrients[key]}
          </button>
        ))}
      </div>
      {confirmed.length ? (
        <>
          <p>รวมสัปดาห์นี้ {totals[metric]} {metric === "kcal" ? "kcal" : "g"} · {confirmed.length} มื้อที่บันทึก</p>
          <ResponsiveContainer width="100%" height={215}>
            <ComposedChart data={chart} accessibilityLayer>
              <CartesianGrid strokeDasharray="4 4" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="estimate" name={nutrients[metric] + " โดยประมาณ"} fill="var(--accent, #2c9078)" />
            </ComposedChart>
          </ResponsiveContainer>
        </>
      ) : (
        <p>{!data ? "กำลังโหลด…" : data.cloudFailed ? "ยังเชื่อมข้อมูลออนไลน์ไม่ได้" : "ยังไม่มีมื้อที่บันทึกในรอบนี้"}</p>
      )}
    </section>
  );
}
