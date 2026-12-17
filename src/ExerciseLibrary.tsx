import { useEffect, useState } from "react";
import { ChevronRight, Dumbbell, Plus } from "lucide-react";
import { Modal, ReadEdit, useData } from "./App";
import { ExerciseMuscleMap } from "./WorkoutSummary";
import { allEntries, save } from "./db";
import { catalogHowToText, catalogMachineId, equipmentLabels, isPortableEquipment, loadCatalog, machineFromCatalog, machinesOf, noGym, recordLabels, searchCatalog, type CatalogItem } from "./catalog";
import { gymName, gymsFor } from "./gyms";
import { categoryLabel } from "./muscles";
import type { Entry } from "./types";
import { anatomyGuides } from "./anatomyGuides";

/** undefined while loading, null when it could not be read. */
export function useCatalog(needed = true) {
  const [items, setItems] = useState<CatalogItem[] | null | undefined>(undefined);
  useEffect(() => {
    if (!needed) return;
    let live = true;
    loadCatalog().then((all) => { if (live) setItems(all); }).catch(() => { if (live) setItems(null); });
    return () => { live = false; };
  }, [needed]);
  return items;
}
/** The machine of ours for a universal exercise at a gym; made the first time it is needed, never twice. */
export async function ensureCatalogMachine(item: CatalogItem, gym: string): Promise<Entry> {
  const portable = isPortableEquipment(item.equipment);
  if (portable) gym = noGym;
  const existing = machinesOf(await allEntries(), item.id).find((e) => e.data.gym === gym || portable);
  return existing ?? save("machine", machineFromCatalog(item, gym), catalogMachineId(item.id, gym));
}
const subtitle = (item: CatalogItem) => `${categoryLabel(item.primary)} · ${equipmentLabels[item.equipment]}`;
export const catalogImageUrl = (file: string) => `${import.meta.env.BASE_URL}catalog/${file}`;
export const anatomyGuideFor = (id?: string) => id ? anatomyGuides[id] : undefined;
export const anatomyImageUrl = (file: string) => `${import.meta.env.BASE_URL}anatomy-guides/${file}`;
export const catalogPreviewUrl = (item: CatalogItem) => {
  const anatomy = anatomyGuideFor(item.id);
  return anatomy ? anatomyImageUrl(anatomy.file) : item.images?.[0] ? catalogImageUrl(item.images[0]) : undefined;
};

export function ImageCredit() {
  return (
    <small className="image-credit">
      ภาพ: Everkinetic, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>{" "}
      ผ่าน <a href="https://wger.de" target="_blank" rel="noreferrer">wger.de</a> (ย่อขนาดและแปลงไฟล์ สัญญาเดียวกัน)
    </small>
  );
}
export function AnatomyGuide({ catalogId }: { catalogId?: string }) {
  const guide = anatomyGuideFor(catalogId);
  if (!guide) return null;
  return (
    <figure className="anatomy-guide">
      <img loading="lazy" decoding="async" src={anatomyImageUrl(guide.file)}
        alt={guide.description} />
      {guide.caption && <figcaption>{guide.caption}</figcaption>}
    </figure>
  );
}
function Steps({ item, images }: { item: CatalogItem; images: boolean }) {
  return (
    <>
      {images && item.images && !anatomyGuides[item.id] && (
        <figure className="catalog-images">
          {item.images.map((file) => <img key={file} loading="lazy" src={catalogImageUrl(file)} alt={`${item.th} ภาพประกอบ`} />)}
          <figcaption><ImageCredit /></figcaption>
        </figure>
      )}
      <ol className="catalog-steps">{item.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
      {item.caution && <p className="catalog-caution"><strong>ข้อควรระวัง:</strong> {item.caution}</p>}
      {item.note && <p><strong>หมายเหตุ:</strong> {item.note}</p>}
    </>
  );
}
/** The universal steps without their own box, for screens that merge them with the machine's notes. */
export function CatalogSteps({ catalogId, images }: { catalogId: string; images: boolean }) {
  const items = useCatalog();
  const item = items?.find(({ id }) => id === catalogId);
  return item ? <Steps item={item} images={images} /> : null;
}
/** The universal how-to under a machine's own notes. Pictures only when the machine has none of its own. */
export function HowTo({ catalogId, images, open }: { catalogId: string; images: boolean; open: boolean }) {
  const items = useCatalog();
  const item = items?.find(({ id }) => id === catalogId);
  if (!item) return null;
  return (
    <details className="how-to" open={open}>
      <summary>วิธีทำละเอียด · {item.th}</summary>
      <Steps item={item} images={images} />
    </details>
  );
}

export function CatalogDetail({ item, close, openMachine }: { item: CatalogItem; close: () => void; openMachine: (id: string) => void }) {
  const { entries, run, refresh } = useData();
  const [gym, setGym] = useState(noGym);
  const mine = machinesOf(entries, item.id);
  const here = mine.find((e) => e.data.gym === gym);
  const gyms = gymsFor(entries).filter((g) => !g.archived);
  return (
    <Modal title={item.th} close={close}>
      <div className="detail-body">
        <AnatomyGuide catalogId={item.id} />
        <div className="focus-title">
          <small>{subtitle(item)} · {recordLabels[item.record]}</small>
          <h3>{item.th}</h3>
          <p className="muted">{item.en}</p>
        </div>
        <ExerciseMuscleMap machine={{ name: item.en, group: "", catalogId: item.id }} />
        {item.detail && <p><strong>อุปกรณ์</strong> · {item.detail}</p>}
        <div>
          <ReadEdit label="วิธีเล่น" value={catalogHowToText(item)} empty="ยังไม่มีบันทึก" multiline
            save={async (cues) => {
              const machine = await ensureCatalogMachine(item, gym);
              await save("machine", { ...machine.data, cues, howToOverride: true }, machine.id);
              await refresh();
              openMachine(machine.id);
            }} />
        </div>
        {mine.length > 0 && (
          <div>
            <h4>เครื่องของเรา</h4>
            {mine.map((e) => (
              <button key={e.id} className="select-row" onClick={() => openMachine(e.id)}>
                <span>{e.data.name}<small>{[gymName(entries, e.data.gym), e.data.label].filter(Boolean).join(" · ")}</small></span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        )}
        <div className="sticky-actions catalog-add edit-only">
          <select aria-label="เพิ่มเข้ายิม" value={gym} onChange={(e) => setGym(e.target.value)}>
            {gyms.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <button className="primary" onClick={() => here ? openMachine(here.id) : run(async () => {
            const machine = await ensureCatalogMachine(item, gym);
            await refresh();
            openMachine(machine.id);
          }, gym === noGym ? "เพิ่มท่าแล้ว" : `เพิ่มเข้า ${gymName(entries, gym)} แล้ว`)}>
            {here ? "เปิดเครื่องนี้" : <><Plus size={17} /> เพิ่มท่านี้</>}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function CatalogRow({ item, entries, onClick, add }: { item: CatalogItem; entries: Entry[]; onClick: () => void; add?: boolean }) {
  const places = [...new Set(machinesOf(entries, item.id).map((e) => gymName(entries, e.data.gym)))];
  const preview = catalogPreviewUrl(item);
  return (
    <button type="button" className="catalog-row" onClick={onClick}>
      {preview ? <img loading="lazy" src={preview} alt="" /> : <span className="catalog-icon"><Dumbbell size={20} aria-hidden="true" /></span>}
      <span>
        <strong>{item.th}</strong>
        <small>{item.en}</small>
        <small>{subtitle(item)}{places.length > 0 && ` · มีที่ ${places.join(", ")}`}</small>
      </span>
      {add ? <Plus size={17} /> : <ChevronRight size={17} />}
    </button>
  );
}
/** Search results from the library inside a picker; choosing one adds it to the gym of that workout. */
export function CatalogSearch({ query, gym, choose }: { query: string; gym: string; choose: (machine: Entry) => void }) {
  const { entries, run, refresh } = useData();
  const items = useCatalog(query.trim().length > 1);
  if (!items || query.trim().length < 2) return null;
  const found = searchCatalog(items, query).filter((item) =>
    !machinesOf(entries, item.id).some((e) => e.data.gym === gym || isPortableEquipment(item.equipment))).slice(0, 12);
  if (!found.length) return null;
  return (
    <div className="catalog-list" role="group" aria-label="จากคลังท่าสากล">
      <p className="muted">จากคลังท่าสากล</p>
      {found.map((item) => <CatalogRow key={item.id} item={item} entries={entries} add onClick={() => run(async () => {
        const machine = await ensureCatalogMachine(item, gym);
        await refresh();
        choose(machine);
      })} />)}
      {found.some((item) => item.images && !anatomyGuideFor(item.id)) && <ImageCredit />}
    </div>
  );
}
