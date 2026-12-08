import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dateLabel, exerciseProgress, portableMachine } from "./core";
import type { Entry } from "./types";
import { gymName } from "./gyms";

const color = (gym: string) =>
  ({ "WE Fitness": "#476c4c", Jett: "#925e32", "M Fitness": "#4864a3" })[gym] ?? "#715192";

export default function ExerciseChart({ entries, machines }: { entries: Entry[]; machines: Entry[] }) {
  const [mode, setMode] = useState<"percent" | "weight" | "max" | "volume">("percent");
  const actual = mode !== "percent";
  const [filter, setFilter] = useState("");
  const portable = !!machines[0] && portableMachine(machines[0].id, machines[0].data);
  const selected = portable ? machines.slice(0, 1) : machines.filter((m) => !actual || !filter || m.id === filter);
  const byId = new Map(machines.map((m) => [m.id, m]));
  const label = (m: Entry) => portable ? "ทุกสถานที่" : [gymName(entries, m.data.gym), m.data.label].filter(Boolean).join(" · ");
  const points = exerciseProgress(entries, selected.map((m) => m.id));
  const series = new Map(points.map(({ machineId, gym }) => [JSON.stringify([machineId, gym]), { machineId, gym }]));
  const venueLabel = (gym: string, machineId: string) =>
    [gymName(entries, gym), portable ? "" : byId.get(machineId)?.data.label].filter(Boolean).join(" · ");
  return (
    <section className="panel">
      <h2>ความก้าวหน้ารายท่า</h2>
      <div className="chips">
        {([["percent", "% ความก้าวหน้า"], ["weight", "น้ำหนักจริง"], ["max", "1RM โดยประมาณ"], ["volume", "ปริมาณ"]] as const).map(([key, text]) => (
          <button key={key} className={mode === key ? "selected" : ""} aria-pressed={mode === key} onClick={() => setMode(key)}>{text}</button>
        ))}
        {actual && !portable && (
          <select aria-label="กรองเครื่องในกราฟ" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">ทุกเครื่อง</option>
            {machines.map((m) => <option key={m.id} value={m.id}>{label(m)}</option>)}
          </select>
        )}
      </div>
      {points.length ? (
        <div className="chart">
          <ResponsiveContainer>
            <LineChart data={points}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickFormatter={dateLabel} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} unit={actual ? "" : "%"} />
              <Tooltip content={({ active, payload }) => {
                const point = payload?.[0]?.payload as (typeof points)[number] | undefined;
                const machine = point && byId.get(point.machineId);
                if (!active || !point || !machine) return null;
                const set = mode === "weight" || mode === "volume" ? point.heaviest : point.best;
                return <div className="chart-tip">
                  {dateLabel(point.date)} · {venueLabel(point.gym, point.machineId)}<br />
                  {set.kg} กก. × {set.reps} ครั้ง
                  {mode === "percent" && <> · {point.percent.toFixed(1)}%</>}
                  {mode === "max" && <> · 1RM ประมาณ {point.best.estimate.toFixed(1)} กก.</>}
                  {mode === "volume" && <> · ปริมาณ {point.volume.toLocaleString("th-TH")} กก.</>}
                </div>;
              }} />
              {actual ? Array.from(series, ([key, { machineId, gym }]) => (
                <Line key={key} name={venueLabel(gym, machineId)}
                  dataKey={(p: (typeof points)[number]) => p.machineId !== machineId || p.gym !== gym ? null :
                    mode === "max" ? Number(p.best.estimate.toFixed(1)) : mode === "volume" ? p.volume || null : p.heaviest.kg}
                  stroke={color(gym)} connectNulls />
              )) : (
                <Line dataKey="percent" stroke="#476c4c" dot={({ cx, cy, payload }) => (
                  <circle cx={cx} cy={cy} r={4} fill={color(payload.gym)} />
                )} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : <p className="muted">ยังไม่มีเซตที่ยืนยันและใช้คำนวณได้</p>}
      {!actual && !portable && <p className="muted">เทียบความแข็งแรงข้ามยิมเป็น % · ดูน้ำหนักจริงกดสลับด้านบน</p>}
    </section>
  );
}
