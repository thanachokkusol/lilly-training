import { useEffect, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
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
  imageDataUrl,
  nutritionCollage,
  nutritionPhotoTime,
  prepareMealPhoto,
} from "./nutritionImages";
import { copyText } from "./clipboard";
import type { Body } from "./types";
import "./nutrition.css";

export { nutritionReport } from "./nutritionCloud";
type Props = { userId?: string | null; clientId?: string | null };
type JournalProps = { userId: string; clientId?: string };
const today = () => localMealTime().slice(0, 10);
const bodyOptions = {
  weight: "น้ำหนัก (kg)",
  fat: "ไขมันในร่างกาย (%)",
  smm: "มวลกล้ามเนื้อโครงร่าง (kg)",
};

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

function MealEditor({
  userId,
  day,
  onSave,
}: {
  userId: string;
  day: string;
  onSave: (day: string) => void;
}) {
  const [items, setItems] = useState<FoodItem[]>([emptyItem()]);
  const [time, setTime] = useState(day + "T" + localMealTime().slice(11));
  const [type, setType] = useState<Meal["meal_type"]>("breakfast");
  const [photos, setPhotos] = useState<Blob[]>([]);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState<Meal["source"]>("manual");
  const [beforeAnalysis, setBeforeAnalysis] = useState<{
    items: FoodItem[];
    source: Meal["source"];
  }>();
  const [busy, setBusy] = useState(false);
  const onPhoto = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setStatus("");
    try {
      const chosen = [...files].slice(0, 4 - photos.length);
      const encoded = await Promise.all(chosen.map(prepareMealPhoto));
      if (!photos.length && chosen[0])
        setTime(await nutritionPhotoTime(chosen[0]));
      setPhotos([...photos, ...encoded]);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "เปิดรูปไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };
  const analyze = async () => {
    setBusy(true);
    setStatus("");
    try {
      const client = await nutritionClient(userId);
      if (!client) throw Error("การวิเคราะห์รูปต้องใช้บัญชีออนไลน์");
      const { data, error } = await client.functions.invoke(
        "nutrition-estimate",
        {
          body: { images: await Promise.all(photos.map(imageDataUrl)) },
        },
      );
      if (error) {
        const detail = await error.context?.json?.().catch(() => null);
        if (detail?.error === "daily_limit")
          throw Error("ใช้โควตาวิเคราะห์รูปครบแล้ววันนี้");
        if (
          detail?.error === "analysis_disabled" ||
          error.context?.status === 404
        )
          throw Error("ยังไม่เปิดบริการวิเคราะห์รูป กรุณากรอกอาหารเอง");
        throw Error("วิเคราะห์รูปไม่สำเร็จ กรุณากรอกอาหารเอง");
      }
      const result = parseNutritionItems(data?.items);
      if (!result) throw Error("รูปนี้ยังไม่มีรายการที่อ่านได้ กรุณากรอกเอง");
      setBeforeAnalysis({ items, source });
      setItems(result);
      setSource("ai");
      setStatus("ตรวจรายการและแก้ค่าประมาณก่อนกดยืนยัน");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "วิเคราะห์รูปไม่สำเร็จ");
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
      onSubmit={async (event) => {
        event.preventDefault();
        const values = parseNutritionItems(items);
        const eaten = new Date(time);
        if (!values || !Number.isFinite(eaten.getTime())) {
          setStatus("ตรวจวันที่ เวลา ชื่ออาหาร หน่วย และค่าประมาณก่อนยืนยัน");
          return;
        }
        setBusy(true);
        try {
          const id = crypto.randomUUID();
          await putNutritionMeal(
            {
              id,
              user_id: userId,
              eaten_at: eaten.toISOString(),
              meal_type: type,
              photos: photos.map((_, index) => `${userId}/${id}/${index}.jpg`),
              items: values,
              source,
              confirmed: true,
              note: note.trim(),
            },
            photos,
          );
          onSave(time.slice(0, 10));
        } catch {
          setStatus("บันทึกบนเครื่องไม่สำเร็จ ลองอีกครั้ง");
          setBusy(false);
        }
      }}
    >
      <fieldset disabled={busy}>
        <legend>บันทึกมื้ออาหาร</legend>
        <div className="nutrition-row">
          <label>
            ถ่ายรูป
            <input
              type="file"
              accept="image/*"
              capture="environment"
              disabled={photos.length >= 4}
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
              disabled={photos.length >= 4}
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
              {userId !== "local" && (
                <button type="button" onClick={() => void analyze()}>
                  ส่งรูปให้ AI ประมาณค่า
                </button>
              )}
            </div>
          </>
        )}
        {beforeAnalysis && (
          <button
            type="button"
            onClick={() => {
              setItems(beforeAnalysis.items);
              setSource(beforeAnalysis.source);
              setBeforeAnalysis(undefined);
              setStatus("กู้คืนรายการก่อนวิเคราะห์แล้ว");
            }}
          >
            ใช้รายการก่อนวิเคราะห์
          </button>
        )}
        <div className="nutrition-row">
          <label>
            วันที่และเวลา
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
                setType(event.target.value as Meal["meal_type"])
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
            <legend>รายการที่ {index + 1} · ค่าประมาณ</legend>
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
                  {nutrients[key]}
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
          <button type="submit">ยืนยันและบันทึกมื้อ</button>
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
}: JournalProps & {
  day: string;
  totals?: ReturnType<typeof nutritionTotals>;
}) {
  const target = clientId ?? userId;
  const [feedback, setFeedback] = useState<NutritionFeedback[]>([]);
  const [targets, setTargets] = useState<NutritionTarget[]>([]);
  const [draft, setDraft] = useState("");
  const [shared, setShared] = useState(false);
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
    } catch {
      setStatus("บันทึกออนไลน์ไม่สำเร็จ");
    }
  }
  const active =
    targets.find(
      (row) =>
        row.valid_from === targets[0]?.valid_from && row.set_by === target,
    ) ?? targets[0];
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
                onChange={(event) => {
                  const enabled = event.target.checked;
                  void write((client) =>
                    client
                      .from("nutrition_sharing")
                      .upsert({ user_id: userId, enabled }),
                  );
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

function TodayJournal({ userId, clientId }: JournalProps) {
  const [day, setDay] = useState(today);
  const [editing, setEditing] = useState(false);
  const [revision, setRevision] = useState(0);
  const [message, setMessage] = useState("");
  const data = useNutritionMeals(userId, clientId, day, day, revision);
  const records = data?.records.filter((record) => record.meal.confirmed) ?? [];
  const meals = records.map((record) => record.meal);
  const totals = nutritionTotals(meals);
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
    <section className="card nutrition-card" aria-label="อาหารวันนี้">
      <div className="nutrition-row">
        <h3>อาหารวันนี้</h3>
        <label>
          วันที่
          <input
            type="date"
            value={day}
            onChange={(event) => {
              if (event.target.value) {
                setDay(event.target.value);
                setMessage("");
                setEditing(false);
              }
            }}
          />
        </label>
        {!clientId && (
          <button type="button" onClick={() => setEditing(!editing)}>
            {editing ? "ปิดแบบบันทึก" : "ถ่ายรูปหรือบันทึกมื้อ"}
          </button>
        )}
      </div>
      {editing && (
        <MealEditor
          key={day}
          userId={userId}
          day={day}
          onSave={(newDay) => {
            setDay(newDay);
            setEditing(false);
            setRevision((value) => value + 1);
            setMessage("บันทึกมื้อบนเครื่องแล้ว");
          }}
        />
      )}
      {data?.cloudFailed && <p>ยังเชื่อมข้อมูลออนไลน์ไม่ได้</p>}
      {records.some((record) => record.pending) && (
        <p>มีมื้อที่บันทึกบนเครื่องและกำลังรอซิงก์</p>
      )}
      {records.length > 0 && (
        <>
          <h4>ยอดรวมของวัน (ค่าประมาณ)</h4>
          <div className="nutrition-row">
            {nutrientKeys.map((key) => (
              <span key={key}>
                {nutrients[key]} <strong>{totals[key]}</strong>
              </span>
            ))}
          </div>
          <ol className="nutrition-timeline">
            {records.map((record) => {
              const { meal } = record;
              return (
                <li key={meal.id}>
                  <strong>
                    {mealTypes[meal.meal_type]} ·{" "}
                    {localMealTime(new Date(meal.eaten_at)).slice(11)}
                  </strong>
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
            <button type="button" onClick={() => void copyReport(false)}>
              คัดลอกรายงานโภชนาการ
            </button>
            {meals.some((meal) => meal.photos.length > 0) && (
              <button type="button" onClick={() => void copyReport(true)}>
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
      {userId !== "local" && (
        <NutritionSettings
          key={day}
          userId={userId}
          clientId={clientId}
          day={day}
          totals={meals.length ? totals : undefined}
        />
      )}
    </section>
  );
}

export function NutritionToday({ userId, clientId }: Props) {
  return userId ? (
    <TodayJournal
      key={`${userId}:${clientId}`}
      userId={userId}
      clientId={clientId ?? undefined}
    />
  ) : null;
}

function ProgressJournal({
  userId,
  clientId,
  measurements = [],
}: JournalProps & { measurements?: Body[] }) {
  const [end, setEnd] = useState(today);
  const start = shiftDay(end, -6);
  const [metric, setMetric] = useState<"kcal" | "protein_g">("kcal");
  const [bodyMetric, setBodyMetric] = useState<keyof typeof bodyOptions | "">(
    "",
  );
  const data = useNutritionMeals(userId, clientId, start, end);
  const chart = Array.from({ length: 7 }, (_, index) => {
    const day = shiftDay(start, index);
    const meals =
      data?.records
        .map((record) => record.meal)
        .filter((meal) => meal.confirmed && dayOfMeal(meal) === day) ?? [];
    const reading = bodyMetric
      ? measurements
          .filter(
            (measurement) =>
              measurement.date === day && measurement[bodyMetric] !== null,
          )
          .sort((a, b) =>
            (b.measuredAt ?? "").localeCompare(a.measuredAt ?? ""),
          )[0]?.[bodyMetric]
      : null;
    return {
      day: day.slice(5),
      estimate: meals.length ? nutritionTotals(meals)[metric] : null,
      reading: reading ?? null,
    };
  });
  const hasReadings = chart.some((point) => point.reading !== null);
  return (
    <section className="card nutrition-card">
      <h3>โภชนาการรายสัปดาห์ (ค่าประมาณ)</h3>
      <div className="nutrition-row">
        <label>
          วันสุดท้าย
          <input
            type="date"
            value={end}
            onChange={(event) => {
              if (event.target.value) setEnd(event.target.value);
            }}
          />
        </label>
        <label>
          ข้อมูล
          <select
            value={metric}
            onChange={(event) => setMetric(event.target.value as typeof metric)}
          >
            <option value="kcal">{nutrients.kcal}</option>
            <option value="protein_g">{nutrients.protein_g}</option>
          </select>
        </label>
        {measurements.length > 0 && (
          <label>
            แสดงผลวัดร่วมกับกราฟ
            <select
              value={bodyMetric}
              onChange={(event) =>
                setBodyMetric(event.target.value as typeof bodyMetric)
              }
            >
              <option value="">ซ่อนผลวัด</option>
              {Object.entries(bodyOptions).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {chart.some((point) => point.estimate !== null) ? (
        <ResponsiveContainer width="100%" height={215}>
          <ComposedChart data={chart} accessibilityLayer>
            <CartesianGrid strokeDasharray="4 4" />
            <XAxis dataKey="day" />
            <YAxis yAxisId="food" />
            {hasReadings && (
              <YAxis
                yAxisId="body"
                orientation="right"
                domain={["auto", "auto"]}
              />
            )}
            <Tooltip />
            <Bar
              yAxisId="food"
              dataKey="estimate"
              name={nutrients[metric] + " โดยประมาณ"}
              fill="var(--accent, #2c9078)"
            />
            {hasReadings && bodyMetric && (
              <Line
                yAxisId="body"
                dataKey="reading"
                name={bodyOptions[bodyMetric]}
                stroke="#e08a3c"
                dot={{ r: 5 }}
                connectNulls={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      ) : (
        data && (
          <p>
            {data.cloudFailed ? "ยังเชื่อมข้อมูลออนไลน์ไม่ได้" : "ยังไม่มีมื้อที่ยืนยันในสัปดาห์นี้"}
          </p>
        )
      )}
    </section>
  );
}

export function NutritionProgress({
  userId,
  clientId,
  measurements,
}: Props & { measurements?: Body[] }) {
  return userId ? (
    <ProgressJournal
      key={`${userId}:${clientId}`}
      userId={userId}
      clientId={clientId ?? undefined}
      measurements={measurements}
    />
  ) : null;
}
