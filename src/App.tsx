import {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
  lazy,
  Suspense,
} from "react";
import {
  Activity,
  ArrowUpRight,
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  Dumbbell,
  Flame,
  History,
  ImagePlus,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Target,
  Timer,
  Trash2,
  TrendingUp,
  X,
  Camera,
  Download,
  Copy,
  Pencil,
  Footprints,
  Scale,
  RefreshCw,
  MoreHorizontal,
  Utensils,
} from "lucide-react";

import type {
  Entry,
  Machine,
  Session,
  ExerciseLog,
  SetLog,
  ExerciseTarget,
  Cardio,
  Body,
} from "./types";
import {
  sandbox,
  allEntries,
  getEntry,
  save,
  trash,
  restoreEntry,
  addPhoto,
  photoBlob,
  exportBackup,
  exportCSV,
  importBackup,
  inspectBackup,
  download,
  moveReviewedSession,
  applyAssistedHistory,
  moveMachinePhoto,
  addMissingHomeTraining,
  alignOctoberWalkWeeks,
  removeEmptyNovemberPulldown,
  addBundledMachinePhotos,
  removeGym,
  adoptLocalAccount,
  clearLocalAccount,
} from "./db";
import {
  today,
  weekOf,
  addDays,
  dateLabel,
  duration,
  timeInput,
  parseTime,
  parsePace,
  formatPace,
  cardioPace,
  loadLabel,
  formatSet,
  formatSets,
  latestExercise,
  cardioTotals,
  coachMessage,
  ocrCandidates,
  minuteDuration,
  octoberWalkWeek,
  machineHistory,
  bestSet,
  hasLoad,
  latestBodyweight,
  assistedLoad,
  weightLines,
  workoutSeconds,
  exerciseKey,
  portableMachine,
  machinePhotoIds,
  totalLoad,
  activityEmoji,
} from "./core";
import {
  cloud,
  config,
  configure,
  sync,
  resolveConflict,
  loginEmail,
  myProfile,
  myClients,
  fetchUserRecords,
  remotePhoto,
  machineEditor,
  currentProfile,
  type Profile,
  type Client,
} from "./cloud";
import { isReadOnly, setReadOnly } from "./db";
import { usePastedImage } from "./usePastedImage";
import {
  TrainerAccounts,
  ChangePassword,
  EditDisplayName,
  MyClients,
  MyCoaches,
  SignupSettings,
  SignupForm,
} from "./Accounts";
import PasswordInput from "./PasswordInput";
/** Common equipment and programs; everything else belongs to one person. */
const isSharedEntry = (e: Entry) =>
  e.kind === "machine" ||
  e.kind === "routine" ||
  e.id === "settings-gym-catalog" ||
  (e.kind === "photo" && !!e.data?.machineId);
const Progress = lazy(() => import("./Progress"));
import ExerciseChart from "./ExerciseChart";
import { byGymOrder, gymCatalogId, gymInUse, gymName, gymsFor, type Gym } from "./gyms";
import { planSessionMove, type MachineMove } from "./migration";
import { recoverFormDraft } from "./formDraft";
import { exerciseDemoLink, exerciseGuide, exerciseGuideFrames, homeCoachRoutine, homeLegsRoutine, homeGym, homeMoves, isObsoleteHomeRoutine } from "./homeTraining";
import { inBodyNumbers, inBodySegments, reportUrl, segmentFields } from "./bodyDetails";
import { assistedHistoryChanges } from "./assistedHistory";
import { NutritionPage, nutritionReport } from "./Nutrition";
import { nutritionGoalId } from "./nutritionGoals";
import { cardioMix } from "./cardioMix";
import Stretch, { type StretchResult } from "./Stretch";
import { planText } from "./stretchPlan";
import { chestStretchRoutine, isStretch, needsChestStretchUpgrade, stretchMoves } from "./stretchTraining";
import StrengthTile from "./StrengthTile";
import SetTable, { type LoadInput } from "./SetTable";
import { cueKeys, playCue, restCue, restStage, type RestCue } from "./restSound";
import { copyText } from "./clipboard";
import { tapFeedback } from "./feedback";
import WorkoutSummary, { ExerciseMuscleMap, MachineInsights, WorkoutMuscles, WorkoutNumbers } from "./WorkoutSummary";
import { CatalogDetail, CatalogSearch, ImageCredit, anatomyGuideFor, anatomyImageUrl, catalogPreviewUrl, useCatalog } from "./ExerciseLibrary";
import { benchClimberGuide, bosuBurpeeGuide, bosuClimberGuide, kettlebellRdlGuide, medicineBallCrunchGuide, tricepsVBarGuide, weightedTubePressGuide } from "./anatomyGuides";
import { catalogHowToText, equipmentLabels, matchesExercise, mergedHowTo, noGym, searchCatalog, type CatalogItem } from "./catalog";
import { catalogLinks } from "./catalogLinks";
import { identifiedJettMachine, isPendingMachine, jettIdentification, withoutDuplicateJettCards } from "./pendingMachines";
import { catalogIdOf, categoryLabel, categoryOf, legacyGroup, legMuscles, muscleIds, muscleLabels, musclesFor,
  muscleText, muscleLevels, muscleLevelLabels, muscleParticipation, type MuscleLevel, type MuscleParticipation, stretchCategory } from "./muscles";
import { kg, recordLabels, sessionSets, sessionVolume, setRecords, setsBefore, previousExercise } from "./workoutStats";
type Context = {
  entries: Entry[];
  refresh: () => Promise<void>;
  run: (fn: () => Promise<unknown>, msg?: string, undo?: () => Promise<unknown>) => Promise<void>;
  notify: (m: string, undo?: () => Promise<unknown>) => void;
  copy: (text: string, done: string) => Promise<void>;
  readOnly: boolean;
  memberName?: string;
};
export const Data = createContext<Context>(null!);
export const useData = () => useContext(Data);
const number = (v: FormDataEntryValue | null) =>
  v === null || v === "" ? null : Number(v);
const uid = () => crypto.randomUUID();
const longDate = (d: string) =>
  new Intl.DateTimeFormat("th-TH-u-ca-gregory", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(d + "T12:00:00Z"));
const shortDate = (d: string) =>
  new Intl.DateTimeFormat("th-TH-u-ca-gregory", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(d + "T12:00:00Z"));
const targetText = (target: ExerciseTarget) => `${target.sets} เซต × ${target.reps} ครั้ง`;
function exerciseFor(
  machine: Entry, entries: Entry[] = [], date = today(), sessionId?: string, target?: ExerciseTarget,
): ExerciseLog {
  const m = machine.data as Machine;
  if (isStretch(machine.id)) return { machineId: machine.id, setup: m.setup, loadMode: "bodyweight", note: "", sets: [] };
  const loadMode = m.loadMode === "assistance" ? "total" : m.loadMode;
  const last = latestExercise(entries, machine.id, date, sessionId)?.exercise;
  const comparable = last && (last.loadMode === loadMode ||
    (["total", "per-side"].includes(last.loadMode) && ["total", "per-side"].includes(loadMode)));
  const bodyweight = latestBodyweight(entries, date)?.value;
  // Help typed last time is weighed against today's bodyweight.
  const assisted = (set?: SetLog) => set?.enteredAs === "assist"
    ? { assist: set.assist, bodyweight, load: assistedLoad(bodyweight, set.assist) } : {};
  const previous = comparable ? last.sets.filter((set) => set.done) : [];
  const suggestedSets = last?.reportedOnly ? previous.slice(0, 1) : previous;
  if (target) return {
    machineId: machine.id,
    setup: m.setup,
    loadMode,
    note: "",
    record: m.record,
    target,
    // The planned repetitions are only a starting value; a set counts after it is confirmed.
    sets: Array.from({ length: target.sets }, (_, index) => {
      const before = suggestedSets[Math.min(index, suggestedSets.length - 1)];
      return {
        ...(m.record && before), id: uid(), reps: m.record && m.record !== "added" ? before?.reps ?? null : target.reps, warmup: false, done: false,
        load: before ? totalLoad(before, last!.loadMode) : null,
        ...(before && { enteredAs: before.enteredAs ?? (last!.loadMode === "per-side" ? "perSide" : "total") }),
        ...assisted(before),
      };
    }),
  };
  return {
    machineId: machine.id,
    setup: m.setup,
    loadMode,
    note: "",
    record: m.record,
    sets: suggestedSets.length
      ? suggestedSets.map((set) => ({
          ...set, id: uid(), done: false,
          load: totalLoad(set, last!.loadMode),
          enteredAs: set.enteredAs ?? (last!.loadMode === "per-side" ? "perSide" : "total"),
          ...assisted(set),
        }))
      : [{ id: uid(), load: null, reps: null, warmup: false, done: false }],
  };
}
function newSession(
  title: string,
  machineIds: string[],
  entries: Entry[],
  date = today(),
  gym?: string,
  targets: Record<string, ExerciseTarget> = {},
): Session {
  return {
    date,
    gym,
    title,
    status: "draft",
    note: "",
    ...(date === today() && { startedAt: new Date().toISOString() }),
    exercises: machineIds.flatMap((id) => {
      const m = entries.find((e) => e.id === id && e.kind === "machine");
      return m ? [exerciseFor(m, entries, date, undefined, targets[id])] : [];
    }),
  };
}
export function Photo({
  id,
  alt,
  className = "",
  lazy = false,
}: {
  id?: string;
  alt: string;
  className?: string;
  lazy?: boolean;
}) {
  const [src, setSrc] = useState("");
  const { entries, readOnly } = useData();
  const revision = entries.find(
    (e) => e.id === id && e.kind === "photo",
  );
  const path = revision?.data?._photoPath;
  const version = revision?.version;
  const updatedAt = revision?.updatedAt;
  useEffect(() => {
    let alive = true,
      url = "",
      localReady = false;
    setSrc("");
    const show = (blob: Blob) => {
      if (!alive) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      setSrc(url);
    };
    const load = async (allowRemote: boolean) => {
      if (!id || revision?.deleted) return;
      const local = await photoBlob(id);
      if (local) { localReady = true; show(local); return; }
      const remote = allowRemote && path ? await remotePhoto(path) : undefined;
      if (remote && !localReady) show(remote);
    };
    const onStored = (event: Event) => {
      if ((event as CustomEvent<string>).detail === id) void load(false);
    };
    const onOnline = () => { if (!localReady) void load(true); };
    window.addEventListener("lilly-photo-stored", onStored);
    window.addEventListener("online", onOnline);
    void load(true);
    return () => {
      alive = false;
      window.removeEventListener("lilly-photo-stored", onStored);
      window.removeEventListener("online", onOnline);
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, path, version, updatedAt, revision?.deleted]);
  return src ? (
    <img className={className} src={src} alt={alt} loading={lazy ? "lazy" : undefined} />
  ) : (
    <div className={`photo-empty ${className}`}>
      <Dumbbell size={36} />
      <span>{readOnly ? "ยังไม่มีรูป" : "เพิ่มรูปเครื่องของคุณ"}</span>
    </div>
  );
}
// Dialogs can close together (a form and the card under it), so the page unlocks only after the last one.
let openDialogs = 0;
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pressedOutside = useRef(false);
  // One dialog can change what closing means while it stays open, e.g. a workout turning into its summary.
  const latestClose = useRef(close);
  latestClose.current = close;
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      if (dialogs[dialogs.length - 1] !== ref.current) return;
      if (e.key === "Escape") latestClose.current();
      if (e.key === "Tab") {
        const els = ref.current?.querySelectorAll<HTMLElement>(
          'button,input,select,textarea,a,[tabindex="0"]',
        );
        if (!els?.length) return;
        const first = els[0],
          last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    openDialogs++;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      if (!--openDialogs) document.body.style.overflow = "";
      old?.focus();
    };
  }, []);
  return (
    // Selecting text and letting go outside the dialog must not close it.
    <div className="backdrop" onMouseDown={(e) => { pressedOutside.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (pressedOutside.current && e.target === e.currentTarget) close(); }}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={ref}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon" onClick={close} aria-label="ปิด">
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Header({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
export function Empty({
  text,
  action,
}: {
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <Activity />
      <p>{text}</p>
      {action}
    </div>
  );
}
function Ring({ value, size = 110 }: { value: number; size?: number }) {
  const p = Math.min(100, value);
  return (
    <div
      className="ring"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(var(--lime) ${p}%,#ffffff20 0)`,
      }}
    >
      <div>
        <strong>
          {value.toFixed(1)}
          <small>%</small>
        </strong>
        <span>ของเป้าหมาย</span>
      </div>
    </div>
  );
}
function viewStorageKey(name: string) {
  const cloudUrl = config()?.url;
  return `lilly-view:${sandbox ? "sandbox" : cloudUrl ?? "local"}:${name}`;
}

function readView(name: string): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(viewStorageKey(name)) ?? "null");
    return saved && Date.now() - saved.at < 12 * 60 * 60 * 1000 ? saved.value : null;
  }
  catch { return null; }
}

function writeView(name: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(viewStorageKey(name));
    else localStorage.setItem(viewStorageKey(name), JSON.stringify({ value, at: Date.now() }));
  } catch { /* Views can still open when storage is unavailable. */ }
}

export function useRememberedView(name: string, fallback: string | null = null) {
  const [value, setValue] = useState(() => readView(name) ?? fallback);
  return [value, (next: string | null) => {
    writeView(name, next);
    setValue(next);
  }] as const;
}

function useNavigate() {
  const [page, setPage] = useState(() => {
    if (location.hash) return location.hash.slice(1);
    try {
      const saved = JSON.parse(localStorage.getItem("lilly-last-page") ?? "null");
      if (saved && typeof saved.page === "string" &&
          /^(today|machines|cardio(?:#report)?|nutrition|progress|history|settings)$/.test(saved.page) &&
          Date.now() - saved.at < 12 * 60 * 60 * 1000) return saved.page;
    } catch { /* An unavailable route cache should never prevent startup. */ }
    return "today";
  });
  useEffect(() => {
    try {
      localStorage.setItem("lilly-last-page", JSON.stringify({ page, at: Date.now() }));
    } catch { /* Navigation still works without storage. */ }
  }, [page]);
  useEffect(() => {
    const listener = () => setPage(location.hash.slice(1) || "today");
    window.addEventListener("hashchange", listener);
    window.addEventListener("popstate", listener);
    history.scrollRestoration = "manual";
    return () => {
      window.removeEventListener("hashchange", listener);
      window.removeEventListener("popstate", listener);
    };
  }, []);
  return [
    page,
    (p: string) => {
      history.pushState(null, "", `#${p}`);
      setPage(p);
      window.scrollTo(0, 0);
    },
  ] as const;
}
export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]),
    [loaded, setLoaded] = useState(false),
    [toast, setToast] = useState<{ text: string; at: number; undo?: () => Promise<unknown> } | null>(null),
    [page, nav] = useNavigate(),
    [online, setOnline] = useState(navigator.onLine),
    [busy, setBusy] = useState(false),
    [initialSync, setInitialSync] = useState<string | null>(null),
    [login, setLogin] = useState(false),
    [manualCopy, setManualCopy] = useState<string | null>(null),
    [profile, setProfile] = useState<Profile | null>(null),
    [clients, setClients] = useState<Client[]>([]),
    [viewing, setViewing] = useState<Client | null>(null),
    [clientRecords, setClientRecords] = useState<Entry[]>([]),
    [authUser, setAuthUser] = useState<string | null>(
      config() ? null : "local",
    );
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const syncing = useRef(false);
  const latestUser = useRef(authUser);
  latestUser.current = authUser;
  const viewRequest = useRef(0);
  const refresh = async () => {
    setEntries(await allEntries());
    setLoaded(true);
  };
  const notify = (text: string, undo?: () => Promise<unknown>) => {
    setToast({ text, at: Date.now(), undo });
    clearTimeout(toastTimer.current);
    // Long messages and ones with an undo button stay long enough to read and reach.
    toastTimer.current = setTimeout(() => setToast(null), undo ? 7000 : Math.min(7000, Math.max(3000, text.length * 65)));
  };
  const run = async (fn: () => Promise<unknown>, msg?: string, undo?: () => Promise<unknown>) => {
    try {
      await fn();
      await refresh();
      if (msg) notify(msg, undo);
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e));
    }
  };
  const copy = async (text: string, done: string) => {
    if (await copyText(text)) notify(done);
    else setManualCopy(text);
  };
  const synchronize = async (silent = false) => {
    if (syncing.current) return;
    syncing.current = true;
    setBusy(true);
    const startedAs = latestUser.current;
    let retry = false;
    try {
      // Sign-in starts a sync before the account is verified, so mark the account that was actually synced.
      const r = await sync(async (userId) => {
        await refresh();
        setInitialSync(userId);
      });
      await refresh();
      if (!silent && (r.pushed || r.conflicts || r.missingPhotos))
        notify(
          `ซิงก์แล้ว · ส่ง ${r.pushed} รายการ${r.conflicts ? ` · รอเลือกฉบับ ${r.conflicts} รายการ` : ""}${r.missingPhotos ? ` · รูปรอดึง ${r.missingPhotos} รูป` : ""}`,
        );
    } catch (e) {
      if (!silent) notify(e instanceof Error ? e.message : String(e));
      retry = latestUser.current !== startedAs;
      if (!retry) setInitialSync(startedAs);
    } finally {
      syncing.current = false;
      setBusy(false);
      if (retry) void synchronize(true);
    }
  };
  useEffect(() => {
    void refresh();
    const on = () => setOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", on);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", on);
      clearTimeout(toastTimer.current);
    };
  }, []);
  const cloudUrl = config()?.url,
    cloudKey = config()?.key;
  useEffect(() => {
    if (!config()) {
      setAuthUser("local");
      return;
    }
    let live = true,
      generation = 0,
      unsubscribe = () => {};
    const verify = (session: any) => {
      const n = ++generation;
      if (!session) {
        const cachedId = localStorage.getItem("lilly-owner");
        setAuthUser(
          !navigator.onLine &&
            localStorage.getItem("lilly-locked") !== "true" &&
            localStorage.getItem("lilly-owner-project") === cloudUrl
            ? (cachedId ?? "")
            : "",
        );
        return;
      }
      // Token refreshes repeat for the same account; keep the open page while it is checked again.
      setAuthUser((user) => user === session.user.id ? user : null);
      setTimeout(async () => {
        if (!live || n !== generation) return;
        const cached =
          localStorage.getItem("lilly-owner") === session.user.id &&
          localStorage.getItem("lilly-owner-project") === cloudUrl &&
          localStorage.getItem("lilly-locked") !== "true";
        if (!navigator.onLine) {
          setAuthUser(cached ? session.user.id : "");
          return;
        }
        try {
          const c = (await cloud())!;
          const { data, error } = await c.rpc("is_training_owner");
          if (live && n === generation) {
            const member = !error && data === true;
            // Signing in as a different account replaces this browser's local copy (when nothing is unsynced).
            if (member && (await adoptLocalAccount(session.user.id))) {
              localStorage.removeItem("lilly-locked");
              await refresh();
            }
            if (live && n === generation) setAuthUser(member ? session.user.id : "");
          }
        } catch {
          if (live && n === generation)
            setAuthUser(cached ? session.user.id : "");
        }
      }, 0);
    };
    void cloud().then(async (c) => {
      if (!c || !live) return;
      const { data } = await c.auth.getSession();
      if (live) verify(data.session);
      const {
        data: { subscription },
      } = c.auth.onAuthStateChange((_event, session) => {
        if (live) verify(session);
      });
      unsubscribe = () => subscription.unsubscribe();
      if (!live) unsubscribe();
    });
    return () => {
      live = false;
      generation++;
      unsubscribe();
    };
  }, [cloudUrl, cloudKey, online]);
  useEffect(() => {
    if (!online || !config() || !authUser || authUser === "local") return;
    const t = setInterval(() => {
      void synchronize(true);
    }, 30000);
    void synchronize(true);
    return () => clearInterval(t);
  }, [online, cloudUrl, authUser]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);
  const pending = entries.filter((e) => e.dirty).length;
  const canSync = Boolean(cloudUrl && authUser && authUser !== "local");
  const cachedOwner = localStorage.getItem("lilly-owner");
  const locked = cloudUrl && (!authUser || localStorage.getItem("lilly-locked") === "true" ||
    (cachedOwner && cachedOwner !== authUser));
  const ready = loaded && (!canSync || !online || initialSync === authUser);
  const needsHomeTraining = [homeCoachRoutine, homeLegsRoutine, chestStretchRoutine, ...homeMoves, ...stretchMoves].some(({ id }) =>
    !entries.some((entry) => entry.id === id)) ||
    entries.some((entry) => entry.id === chestStretchRoutine.id && !entry.deleted && needsChestStretchUpgrade(entry.data));
  const obsoleteHomeRoutineId = entries.find(isObsoleteHomeRoutine)?.id;
  const octoberWalkIds = entries.filter(octoberWalkWeek).map((entry) => entry.id).join(",");
  useEffect(() => {
    if (ready && !locked && (needsHomeTraining || obsoleteHomeRoutineId))
      void run(() => addMissingHomeTraining(obsoleteHomeRoutineId));
  }, [ready, locked, needsHomeTraining, obsoleteHomeRoutineId]);
  useEffect(() => {
    if (ready && !locked && octoberWalkIds) void run(() => alignOctoberWalkWeeks(octoberWalkIds.split(",")));
  }, [ready, locked, octoberWalkIds]);
  useEffect(() => {
    if (ready && !locked && profile?.role === "owner") void run(removeEmptyNovemberPulldown);
  }, [ready, locked, profile?.role]);
  const hasPushable = entries.some((e) => e.dirty && !e.conflict);
  useEffect(() => {
    if (!canSync || !online || !hasPushable) return;
    const timer = setTimeout(() => void synchronize(true), 2000);
    return () => clearTimeout(timer);
  }, [canSync, online, entries, hasPushable]);
  useEffect(() => {
    if (!cloudUrl || !pending) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [cloudUrl, pending]);
  useEffect(() => {
    viewRequest.current++;
    setReadOnly("");
    setViewing(null);
    setClientRecords([]);
    setClients([]);
    if (!authUser || authUser === "local" || !online) {
      setProfile(null);
      return;
    }
    let live = true;
    void myProfile().then(async (p) => {
      if (!live) return;
      setProfile(p);
      const visible = p ? await myClients(p.role) : [];
      if (live) setClients(visible);
    }).catch(() => { if (live) setClients([]); });
    return () => {
      live = false;
    };
  }, [authUser, online]);
  const viewJournal = async (client: Client | null) => {
    const request = ++viewRequest.current;
    if (!client) {
      setReadOnly("");
      setViewing(null);
      setClientRecords([]);
      return;
    }
    try {
      const records = await fetchUserRecords(client.id);
      if (request !== viewRequest.current) return;
      setReadOnly(`กำลังดูข้อมูลของ ลูกเทรน ${client.name} · ดูอย่างเดียว กลับไปที่ "ของฉัน" เพื่อบันทึก`);
      setClientRecords(records);
      setViewing(client);
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e));
    }
  };
  const nutritionUser = sandbox ? "local" :
    profile?.role === "owner" || profile?.role === "trainer" ? authUser : null;
  const tabs = ([
    ["today", "Today", LayoutDashboard],
    ["machines", "Strength", Dumbbell],
    ["cardio", "Cardio", Footprints],
    ["nutrition", "Nutrition", Utensils],
    ["progress", "Progress", TrendingUp],
    ["history", "History", History],
    ["settings", "Settings", Settings],
  ] as const).filter(([key]) => key !== "nutrition" || nutritionUser);
  return (
    <Data.Provider
      value={{
        entries: viewing
          ? [...entries.filter(isSharedEntry), ...clientRecords]
          : entries,
        refresh,
        run,
        notify,
        copy,
        readOnly: !!viewing,
        memberName: profile?.displayName,
      }}
    >
      {locked ? (
        <main className="auth-gate">
          <section className="panel auth-gate-card">
            <h1>Lilly Training</h1>
            {authUser === null ? <p role="status">กำลังตรวจบัญชี…</p> :
              <Login inline close={() => {}} done={() => void synchronize()} />}
            {authUser && <p className="notice">ข้อมูลในเครื่องยังผูกกับบัญชีเดิม เข้าบัญชีเดิมเพื่อซิงก์ก่อนสลับบัญชี</p>}
          </section>
        </main>
      ) : <div className={`app${viewing ? " viewing" : ""}`}>
        <aside className="sidebar">
          <a className="brand" href="#today">
            <span className="brand-mark">
              L<span>•</span>
            </span>
            <div>
              Lilly<span>TRAINING JOURNAL</span>
            </div>
          </a>
          <nav>
            {tabs.map(([key, label, Icon]) => (
              <button
                key={key}
                className={page.split("#")[0] === key ? "active" : ""}
                aria-current={page.split("#")[0] === key ? "page" : undefined}
                onClick={() => nav(key)}
              >
                <Icon size={20} />
                {label}
                {page === key && <span className="nav-dot" />}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <button className="profile" onClick={() => nav("settings")}>
              <span className="avatar">L</span>
              <div>
                บัญชีและข้อมูล<small>ซิงก์ · สำรองข้อมูล</small>
              </div>
              <Settings size={17} />
            </button>
          </div>
        </aside>
        <main>
          <div className="topbar">
            <span className="top-brand">
              Lilly <small>TRAINING</small>
            </span>
            <span className="top-date">{dateLabel(today())}</span>
            {clients.length > 0 && (
              <select
                className="view-switch"
                aria-label="กำลังดูข้อมูลของ"
                value={viewing?.id ?? ""}
                onChange={(e) =>
                  void viewJournal(clients.find((c) => c.id === e.target.value) ?? null)
                }
              >
                <option value="">กำลังดู: ของฉัน</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    กำลังดู: ลูกเทรน {c.name}
                  </option>
                ))}
              </select>
            )}
            <button
              className={`sync-status${busy ? " syncing" : ""}`}
              onClick={() => (config() ? synchronize() : nav("settings"))}
            >
              {online ? <Cloud size={16} /> : <CloudOff size={16} />}
              <span>
                {busy
                  ? "กำลังซิงก์…"
                  : !config()
                    ? "เก็บในเครื่องนี้"
                    : pending
                      ? `รอซิงก์ ${pending}`
                      : "พร้อมซิงก์"}
              </span>
            </button>
          </div>
          <div className="content">
            {sandbox && (
              <div className="notice">พื้นที่ทดสอบ · ข้อมูลแยกจากสมุดจริง</div>
            )}
            {viewing && (
              <div className="notice view-banner">
                <strong>กำลังดูข้อมูลของ ลูกเทรน {viewing.name} · ดูอย่างเดียว</strong>
                <button className="secondary" onClick={() => void viewJournal(null)}>
                  กลับไปข้อมูลของฉัน
                </button>
              </div>
            )}
            {!ready ? (
              <Empty text="กำลังเปิดสมุดฝึก…" />
            ) : page === "today" ? (
              <Today nav={nav} />
            ) : page === "machines" ? (
              <Machines />
            ) : page.startsWith("cardio") ? (
              <CardioPage openReport={page === "cardio#report"} nutritionUser={viewing ? null : nutritionUser} />
            ) : page === "progress" ? (
              <Suspense fallback={<Empty text="กำลังเปิดกราฟ…" />}>
                <Progress />
              </Suspense>
            ) : page === "nutrition" ? (
              nutritionUser ? <NutritionPage key={`${nutritionUser}:${viewing?.id ?? ""}`} userId={nutritionUser} clientId={viewing?.id}
                entries={viewing ? [...entries.filter(isSharedEntry), ...clientRecords] : entries}
                saveGoal={viewing ? undefined : (settings) => run(() => save("settings", settings, nutritionGoalId),
                  settings.auto ? "บันทึกการตั้งเป้าแล้ว" : "เปลี่ยนเป็นเป้าที่ตั้งเองแล้ว")} notify={notify} />
                : <Empty text="บัญชีนี้ไม่มีสิทธิ์เปิดหน้า Nutrition" />
            ) : page === "history" ? (
              <HistoryPage />
            ) : (
              <SettingsPage
                synchronize={() => synchronize()}
                busy={busy}
                openLogin={() => setLogin(true)}
                profile={profile}
                viewJournal={(client) => void viewJournal(client)}
                clients={clients}
              />
            )}
          </div>
        </main>
        <nav className={`bottom-nav${nutritionUser ? " with-nutrition" : ""}`}>
          {tabs
            .filter((t) => t[0] !== "history")
            .map(([key, label, Icon]) => (
              <button
                key={key}
                aria-label={label}
                onClick={() => nav(key)}
                className={page.split("#")[0] === key ? "active" : ""}
                aria-current={page.split("#")[0] === key ? "page" : undefined}
              >
                <Icon size={20} />
                <span className="long">{label}</span>
                <span className="short">{label}</span>
              </button>
            ))}
        </nav>
      </div>}
        {toast && (
          <div role="status" className="toast" key={toast.at}>
            <span>{toast.text}</span>
            {toast.undo && <button className="toast-undo" onClick={() => {
              const undo = toast.undo!;
              setToast(null);
              void run(undo, "กู้คืนแล้ว");
            }}>เลิกทำ</button>}
            <button onClick={() => setToast(null)} aria-label="ปิดข้อความ">
              <X size={16} />
            </button>
          </div>
        )}
        {manualCopy !== null && (
          <Modal title="คัดลอกข้อความ" close={() => setManualCopy(null)}>
            <div className="form">
              <p>เบราว์เซอร์นี้ไม่ให้แอปคัดลอกเอง แตะค้างในกล่อง (คอมกด Ctrl+C) เพื่อคัดลอก</p>
              <textarea className="manual-copy" readOnly aria-label="ข้อความที่จะคัดลอก" rows={12} value={manualCopy}
                ref={(area) => { area?.focus(); area?.select(); }} onFocus={(e) => e.currentTarget.select()} />
            </div>
          </Modal>
        )}
        {!locked && login && (
          <Login
            close={() => setLogin(false)}
            done={() => {
              setLogin(false);
              void synchronize();
            }}
          />
        )}
    </Data.Provider>
  );
}
function sessionGyms(entries: Entry[], session: Session): string[] {
  if (session.gym) return [session.gym];
  return [...new Set(session.exercises.flatMap((exercise) => {
    const gym = entries.find((e) => e.kind === "machine" && e.id === exercise.machineId)?.data.gym;
    return typeof gym === "string" && gym ? [gym] : [];
  }))];
}

function latestWorkoutGym(entries: Entry[], date: string) {
  const available = new Set(gymsFor(entries).filter((gym) => !gym.archived && gym.id !== noGym).map((gym) => gym.id));
  const sessions = entries.filter((entry) => entry.kind === "session" && !entry.deleted &&
    entry.data.status !== "draft" && entry.data.date && entry.data.date <= date)
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || b.updatedAt.localeCompare(a.updatedAt));
  for (const entry of sessions) {
    const locations = sessionGyms(entries, entry.data);
    if (locations.length === 1 && available.has(locations[0])) return locations[0];
  }
  return noGym;
}

const cardioSummary = (cardio: Cardio) =>
  [minuteDuration(cardio.seconds), cardio.distance != null && `${cardio.distance} กม.`,
    cardioPace(cardio) && `pace ${cardioPace(cardio)}`]
    .filter(Boolean).join(" · ");

function Today({ nav }: { nav: (p: string) => void }) {
  const { entries, run, refresh, readOnly } = useData(),
    [start, setStart] = useState(false),
    [discardDraft, setDiscardDraft] = useState<string | null>(null),
    [cardioId, setCardioId] = useState<string | null>(null),
    [session, setSession] = useRememberedView("today-session"),
    [machineDetail, setMachineDetail] = useRememberedView("today-machine");
  const active = entries.filter((e) => !e.deleted),
    now = today(),
    week = weekOf(now),
    t = cardioTotals(active, week),
    settings = active.find((e) => e.id === "settings-main")?.data ?? {},
    goal = settings.cardioGoal ?? 150,
    sessions = active.filter(
      (e) =>
        e.kind === "session" &&
        e.data.date >= week &&
        e.data.date <= addDays(week, 6) &&
        e.data.status === "completed" &&
        ((e.data.exercises as ExerciseLog[]).length === 0 ||
          (e.data.exercises as ExerciseLog[]).some((exercise) => !isStretch(exercise.machineId))),
    ),
    draft = active
      .filter((e) => e.kind === "session" && e.data.status === "draft")
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0],
    routines = active.filter((e) => e.kind === "routine" && !isObsoleteHomeRoutine(e))
      .sort((a, b) => (a.data.folder ?? "").localeCompare(b.data.folder ?? "", "th")),
    machines = active.filter((e) => e.kind === "machine" && !e.data.archived && !isPendingMachine(e) && e.data.gym !== homeGym),
    last = active
      .filter(
        (e) => e.data.date && (e.kind === "cardio" || (e.kind === "session" && e.data.status !== "draft")),
      )
      .sort((a, b) => b.data.date.localeCompare(a.data.date) || b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 4);
  const [routine, setRoutine] = useState<{ data: {
    title: string; machineIds: string[]; note?: string; targets?: Record<string, ExerciseTarget>;
  } } | null>(null);
  const startRoutine = (r: NonNullable<typeof routine>) => {
    setRoutine(r);
    setStart(true);
  };
  const lastWorkout = active.filter((e) => e.kind === "session" && e.data.status === "completed")
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || b.updatedAt.localeCompare(a.updatedAt))[0];
  const repeatMachines = ((lastWorkout?.data.exercises ?? []) as ExerciseLog[])
    .map(({ machineId }) => active.find((entry) => entry.id === machineId && entry.kind === "machine" && !entry.data.archived && !isPendingMachine(entry)))
    .filter((entry): entry is Entry => Boolean(entry));
  const repeatGym = repeatMachines[0]?.data.gym;
  const repeatable = repeatMachines.length > 0 && repeatMachines.every((entry) => entry.data.gym === repeatGym) &&
    !gymsFor(entries).some((gym) => gym.id === repeatGym && gym.archived);
  return (
    <>
      <Header title="Today" subtitle={longDate(now)} />
      <div className="hero-grid">
        <section className="session-card">
          <div className="card-head">
            <h2>{draft ? draft.data.title : "การฝึกวันนี้"}</h2>
            {draft && (
              <span className="tag">
                {
                  draft.data.exercises.filter((x: ExerciseLog) =>
                    x.sets.some((s) => s.done),
                  ).length
                }
                /{draft.data.exercises.length} ท่า
              </span>
            )}
          </div>
          {draft ? (
            <>
              <ul className="today-list">
                {draft.data.exercises.map((x: ExerciseLog) => {
                  const m = entries.find((e) => e.id === x.machineId)?.data;
                  const done = x.sets.filter((s) => s.done).length;
                  return (
                    <li key={x.machineId} className={done ? "done" : ""}>
                      <span className="check-dot">
                        {done ? <Check size={13} /> : null}
                      </span>
                      <span>{m?.name ?? "เครื่อง"}</span>
                      <small>{done ? `${done} เซต` : "ยังไม่เริ่ม"}</small>
                    </li>
                  );
                })}
              </ul>
              <button
                className="secondary wide"
                onClick={() => setSession(draft.id)}
              >
                {readOnly ? "ดูรายการ" : "ทำต่อจากที่ค้างไว้"} <ChevronRight size={17} />
              </button>
              <button className="text-button edit-only" onClick={() => setDiscardDraft(draft.id)}>
                ทิ้งร่างการฝึก
              </button>
            </>
          ) : (
            <>
              <p className="muted">{readOnly ? "ไม่มีการฝึกที่ค้างอยู่" : "เลือกโปรแกรมเพื่อเริ่มบันทึก หรือเลือกเครื่องเอง"}</p>
              <div className="routine-buttons">
                {lastWorkout && repeatable && (
                  <button className="routine-button" onClick={() => startRoutine({
                    data: { title: lastWorkout.data.title, machineIds: repeatMachines.map(({ id }) => id) },
                  })}>
                    <span><strong>ทำซ้ำครั้งฝึกล่าสุด</strong>
                      <small>{dateLabel(lastWorkout.data.date)} · {gymName(entries, repeatGym)} · {repeatMachines.length} ท่า</small>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                )}
                {routines.map((r) => (
                  <button
                    key={r.id}
                    className="routine-button"
                    onClick={() => startRoutine(r)}
                  >
                    <span>
                      <strong>{r.data.title}</strong>
                      <small>
                        {r.data.folder && `${r.data.folder} · `}{r.data.machineIds.length} ท่า
                        {r.data.assignedBy ? ` · จากเทรนเนอร์ ${r.data.assignedBy}` : ""}
                      </small>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                ))}
                <button
                  className="routine-button ghost"
                  onClick={() => setStart(true)}
                >
                  <span>
                    <strong>เลือกเครื่องเอง</strong>
                    <small>กำหนดท่าและวันที่</small>
                  </span>
                  <ChevronRight size={17} />
                </button>
              </div>
            </>
          )}
        </section>
        <section className="hero">
          <div className="eyebrow light">
            คาร์ดิโอ · {dateLabel(week)} – {dateLabel(addDays(week, 6))}
          </div>
          <div className="hero-main">
            <div>
              <h2>
                {Math.floor(t.seconds / 60)}
                <span> / {goal} นาที</span>
              </h2>
              <p>
                {t.seconds >= goal * 60
                  ? `ครบเป้าแล้ว เกิน ${minuteDuration(t.seconds - goal * 60)}`
                  : `เหลือ ${minuteDuration(goal * 60 - t.seconds)}`}
              </p>
            </div>
            <Ring value={(t.seconds / (goal * 60)) * 100} />
          </div>
          <div className="hero-bottom">
            <button onClick={() => nav("cardio#report")}>
              <Copy size={16} /> รายงานโค้ช
            </button>
            <button onClick={() => nav("cardio")}>
              {readOnly ? "ดูคาร์ดิโอ" : "บันทึกคาร์ดิโอ"} <ArrowUpRight size={17} />
            </button>
          </div>
        </section>
      </div>
      <div className="stats-row">
        <Stat
          icon={<Dumbbell />}
          label="เวทสัปดาห์นี้"
          value={`${sessions.length}`}
          unit="ครั้ง"
        />
        <Stat
          icon={<Clock />}
          label="คาร์ดิโอสัปดาห์นี้"
          value={Math.floor(t.seconds / 60).toString()}
          unit="นาที"
        />
        <Stat
          icon={<Footprints />}
          label={t.unknownDistance ? "ระยะที่บันทึก" : "ระยะทาง"}
          value={t.distance.toFixed(2)}
          unit="กม."
        />
      </div>
      {!machines.length && (
        <Empty
          text="ยังไม่มีท่า เพิ่มท่าแรกได้ที่หน้า Strength"
          action={
            <button className="secondary" onClick={() => nav("machines")}>
              เปิด Strength
            </button>
          }
        />
      )}
      <div className="section-title">
        <h2>บันทึกล่าสุด</h2>
        <button className="text-button" onClick={() => nav("history")}>
          ประวัติ <ChevronRight size={17} />
        </button>
      </div>
      {last.map((e) => (
        <button
          className="history-row"
          key={e.id}
          onClick={() => e.kind === "cardio" ? setCardioId(e.id) : setSession(e.id)}
        >
          <span className="icon-disc">
            {e.kind === "cardio" ? activityEmoji(e.data.activity) : <Dumbbell size={20} />}
          </span>
          <div>
            <strong>{e.kind === "cardio" ? e.data.activity : e.data.title}</strong>
            <small>
              {dateLabel(e.data.date)} ·{" "}
              {e.kind === "cardio"
                ? [cardioSummary(e.data), e.data.status === "review" && "รอตรวจ"].filter(Boolean).join(" · ")
                : [e.data.exercises.length ? `${e.data.exercises.length} ท่า` : "บันทึกจากสมุดเดิม",
                    ...sessionGyms(entries, e.data).map((id) => gymName(entries, id))].join(" · ")}
            </small>
            {e.kind === "session" && <WorkoutNumbers entry={e} entries={entries} />}
          </div>
          <ChevronRight size={18} />
        </button>
      ))}
      {cardioId && entries.some((e) => e.id === cardioId && !e.deleted) && (
        <CardioForm entry={entries.find((e) => e.id === cardioId)} close={() => setCardioId(null)} />
      )}
      {start && (
        <StartSession
          initialRoutine={routine ?? undefined}
          initial={routine?.data.machineIds}
          initialTitle={routine?.data.title}
          initialNote={routine?.data.note}
          initialTargets={routine?.data.targets}
          close={() => { setStart(false); setRoutine(null); }}
          done={(id) => {
            setStart(false);
            setRoutine(null);
            setSession(id);
          }}
        />
      )}
      {session && active.some((e) => e.id === session && e.kind === "session") &&
        <SessionEditor id={session} close={() => setSession(null)} />}
      {discardDraft && (
        <Modal title="ทิ้งร่างการฝึก" close={() => setDiscardDraft(null)}>
          <div className="form">
            <p>ย้ายร่างนี้เข้าถังขยะ กู้คืนได้ในหน้าตั้งค่า</p>
            <button className="danger" onClick={() => {
              void run(async () => {
                const current = (await allEntries()).find((e) => e.id === discardDraft);
                if (!current || current.deleted || current.data.status !== "draft")
                  throw Error("ร่างนี้เปลี่ยนแล้ว กรุณาเปิดรายการล่าสุด");
                await trash(discardDraft);
                writeView(`focus:${discardDraft}`, null);
                setDiscardDraft(null);
              }, "ย้ายร่างเข้าถังขยะแล้ว");
            }}>ยืนยันย้ายร่างเข้าถังขยะ</button>
          </div>
        </Modal>
      )}
      {machineDetail && active.some((e) => e.id === machineDetail && e.kind === "machine") && (
        <MachineDetail
          key={machineDetail}
          selectMachine={setMachineDetail}
          id={machineDetail}
          close={() => setMachineDetail(null)}
        />
      )}
    </>
  );
}
export function Stat({
  icon,
  label,
  value,
  unit,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="stat">
      <span className="stat-icon">{icon}</span>
      <div>
        <small>{label}</small>
        <strong>
          {value}
          <span>{unit}</span>
        </strong>
      </div>
    </div>
  );
}
function workoutMessage(s: Session, entries: Entry[]) {
  const lines = weightLines(
    [
      ...entries.filter((e) => e.kind === "machine"),
      {
        id: "current",
        kind: "session",
        data: { ...s, status: "completed" },
        updatedAt: "",
        version: 0,
        dirty: false,
      },
    ],
    s.date,
  );
  const seconds = workoutSeconds(s);
  return `🏋️ อัปเดตเวท ${dateLabel(s.date)} (${lines.length} ท่า)\n${seconds === undefined ? "" : `เวลาฝึก ${timeInput(seconds)}\n`}${lines.join("\n")}${s.note.trim() ? `\n\n${s.note.trim()}` : ""}`;
}
/** The same exercise at another gym, reusing an existing machine there if one appeared meanwhile. */
async function createMachineAtGym(source: Entry, gym: string, file?: File) {
  const m = source.data as Machine;
  const existing = (await allEntries()).find((entry) =>
    entry.kind === "machine" && !entry.deleted && !entry.data.archived &&
    entry.data.gym === gym && exerciseKey(entry.data) === exerciseKey(m),
  );
  if (existing) return existing;
  const id = uid();
  const photoId = file ? await addPhoto(file, `${gym} · ${m.name}`) : undefined;
  if (photoId) await save("photo", { label: m.name, mime: "image/jpeg", machineId: id }, photoId);
  const machine: Machine = {
    exerciseId: m.exerciseId,
    name: m.name,
    thai: m.thai,
    aliases: m.aliases,
    group: m.group,
    category: m.category,
    catalogId: m.catalogId,
    trains: m.trains,
    record: m.record,
    gym,
    setup: "",
    cues: "",
    loadMode: m.record || m.loadMode === "bodyweight" || m.loadMode === "assistance" ? m.loadMode : "total",
    photoId,
  };
  return save("machine", machine, id);
}

/** A program's exercises at one gym: the machine there for each, and the ones that have none. */
function portableExercise(entry: Entry, catalog?: CatalogItem[] | null) {
  return portableMachine(entry.id, entry.data, catalog?.find((item) => item.id === catalogIdOf(entry.data))?.equipment);
}

function portableKey(entry: Entry) {
  return catalogIdOf(entry.data) ?? exerciseKey(entry.data);
}

function routineAtGym(entries: Entry[], machineIds: string[], gym: string) {
  const active = entries.filter((e) => e.kind === "machine" && !e.deleted && !e.data.archived && !isPendingMachine(e));
  const picked: { from: string; id: string }[] = [];
  const gaps: { from: string; source?: Entry; name: string; reason: "missing" | "retired" | "unknown" }[] = [];
  for (const from of machineIds) {
    const own = entries.find((e) => e.id === from && e.kind === "machine");
    if (!own) { gaps.push({ from, name: "ท่าที่ไม่พบในเครื่องนี้", reason: "unknown" }); continue; }
    const here = (own.data.gym === gym || portableExercise(own)) && active.includes(own) ? own :
      active.find((e) => e.data.gym === gym && exerciseKey(e.data) === exerciseKey(own.data));
    if (here) { if (!picked.some((p) => p.id === here.id)) picked.push({ from, id: here.id }); continue; }
    const retired = own.deleted || own.data.archived;
    gaps.push({ from, source: retired ? undefined : own, name: own.data.name, reason: retired ? "retired" : "missing" });
  }
  return { picked, gaps };
}

function MissingGymMachines({
  gym, entries, choose, query = "",
}: {
  gym: string;
  entries: Entry[];
  choose: (machine: Entry) => void;
  query?: string;
}) {
  const { run } = useData();
  const catalog = useCatalog();
  const creating = useRef(false);
  const available = entries.filter((entry) => entry.kind === "machine" && !entry.deleted && !entry.data.archived && !isPendingMachine(entry));
  const local = new Set(available.filter((entry) => entry.data.gym === gym).map((entry) => exerciseKey(entry.data)));
  const missing = exerciseCards(entries, available.filter((entry) =>
    !portableExercise(entry, catalog) &&
    !local.has(exerciseKey(entry.data)) &&
    [entry.data.name, entry.data.thai, ...(entry.data.aliases ?? [])].join(" ").toLowerCase().includes(query.toLowerCase()),
  ));
  const create = (source: Entry, file?: File) => {
    if (creating.current) return;
    creating.current = true;
    void run(async () => {
      try {
        choose(await createMachineAtGym(source, gym, file));
      } finally {
        creating.current = false;
      }
    });
  };
  return missing.length > 0 && (
    <details open={query ? true : undefined}>
      <summary>ท่าที่ยังไม่มีเครื่องที่ {gymName(entries, gym)}</summary>
      {missing.map((entry) => (
        <div className="notice" key={entry.id}>
          <p>ยังไม่มีเครื่อง {entry.data.name} ที่ {gymName(entries, gym)}</p>
          <div className="upload-row">
            <label className="secondary">
              ถ่ายรูปเพิ่มเครื่อง
              <input hidden type="file" accept="image/*" capture="environment" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) create(entry, file);
              }} />
            </label>
            <button type="button" className="text-button" onClick={() => create(entry)}>
              บันทึกไปก่อน เพิ่มรูปทีหลัง
            </button>
          </div>
        </div>
      ))}
    </details>
  );
}

function MachinePicker({
  excluded,
  gym,
  choose,
  close,
}: {
  excluded: string[];
  gym?: string;
  choose: (m: Entry) => void;
  close: () => void;
}) {
  const { entries } = useData(),
    [query, setQuery] = useState(""),
    [create, setCreate] = useState(false);
  const catalog = useCatalog();
  const portableSelected = new Set(entries.filter((entry) => entry.kind === "machine" &&
    excluded.includes(entry.id) && portableExercise(entry, catalog)).map(portableKey));
  const portableShown = new Set<string>();
  return (
    <Modal title="เพิ่มท่า" close={close}>
      <div className="form">
        <input
          aria-label="ค้นหาท่าที่จะเพิ่ม"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาเครื่อง / ท่า"
        />
        {entries
          .filter(
            (e) =>
              e.kind === "machine" &&
              !e.deleted &&
              !e.data.archived &&
              !isPendingMachine(e) &&
              (!gym || e.data.gym === gym || portableExercise(e, catalog)) &&
              !excluded.includes(e.id) &&
              `${e.data.name} ${e.data.thai}`
                .toLowerCase()
                .includes(query.toLowerCase()),
          )
          .filter((entry) => {
            if (!portableExercise(entry, catalog)) return true;
            const key = portableKey(entry);
            if (portableSelected.has(key) || portableShown.has(key)) return false;
            portableShown.add(key);
            return true;
          })
          .map((e) => (
            <button key={e.id} className="select-row" onClick={() => choose(e)}>
              <span>
                {e.data.name}
                <small>
                  {[portableExercise(e, catalog) ? "เล่นได้ทุกที่" : gymName(entries, e.data.gym), e.data.label, e.data.thai].filter(Boolean).join(" · ")}
                </small>
              </span>
              <Plus size={17} />
            </button>
          ))}
        {gym && <MissingGymMachines gym={gym} entries={entries} choose={choose} query={query} />}
        <CatalogSearch query={query} gym={gym || noGym} choose={choose} />
        {query.trim() && gym && <button className="secondary" onClick={() => setCreate(true)}>+ สร้างท่าใหม่ «{query.trim()}»</button>}
      </div>
      {create && <MachineForm initialName={query.trim()} fixedGym={gym} close={() => setCreate(false)} onSaved={(_, saved) => choose(saved)} />}
    </Modal>
  );
}
function RoutineSettings() {
  const { entries, run } = useData(),
    [edit, setEdit] = useState<Entry | null | undefined>(undefined),
    [selected, setSelected] = useState<string[]>([]),
    [targets, setTargets] = useState<Record<string, ExerciseTarget>>({});
  const folders = [...new Set(entries.filter((e) => e.kind === "routine" && !e.deleted && e.data.folder).map((e) => e.data.folder as string))];
  const changeTarget = (id: string, change: Partial<ExerciseTarget>) =>
    setTargets((all) => ({ ...all, [id]: { ...(all[id] ?? { sets: 3, reps: 10 }), ...change } }));
  const move = (index: number, by: number) => setSelected((all) => {
    const next = [...all];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    return next;
  });
  const routines = entries.filter((e) => e.kind === "routine" && !e.deleted && !isObsoleteHomeRoutine(e)),
    machines = entries.filter(
      (e) => e.kind === "machine" && !e.deleted && !e.data.archived && !isPendingMachine(e),
    );
  return (
    <section className="panel">
      <div className="section-title">
        <div>
          <h2>โปรแกรมฝึกของคุณ</h2>
          <p>บันทึกชุดท่าตามโค้ช แล้วเลือกใช้ซ้ำตอนเริ่มฝึก</p>
        </div>
        <button
          className="secondary"
          onClick={() => {
            setEdit(null);
            setSelected([]);
            setTargets({});
          }}
        >
          <Plus size={16} />
          เพิ่มโปรแกรม
        </button>
      </div>
      {routines.map((r) => (
        <div className="trash-row" key={r.id}>
          <div>
            <strong>{r.data.title}</strong>
            <p className="muted">
              {r.data.folder && `${r.data.folder} · `}{r.data.machineIds.length} ท่า ·{" "}
              {r.data.days?.join(" / ") || "ไม่กำหนดวัน"}
            </p>
          </div>
          <button
            className="text-button"
            onClick={() => {
              setEdit(r);
              setSelected(r.data.machineIds);
              setTargets(r.data.targets ?? {});
            }}
          >
            แก้ไข
          </button>
          <button
            className="icon"
            aria-label="ลบโปรแกรม"
            onClick={() => run(() => trash(r.id), "เก็บโปรแกรมเข้าถังขยะแล้ว")}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      {!routines.length && (
        <p className="muted">
          ยังไม่มีโปรแกรมที่บันทึก เพิ่ม Upper / Lower หรือตารางตามเทรนเนอร์ได้
        </p>
      )}
      {edit !== undefined && (
        <Modal title="โปรแกรมฝึก" close={() => setEdit(undefined)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void run(async () => {
                if (!selected.length) throw Error("เลือกอย่างน้อยหนึ่งท่า");
                await save(
                  "routine",
                  {
                    title: String(f.get("title")),
                    machineIds: selected,
                    days: f.getAll("days"),
                    note: String(f.get("note")),
                    folder: String(f.get("folder")).trim() || undefined,
                    targets: Object.fromEntries(Object.entries(targets).filter(([id]) => selected.includes(id))),
                    ...(currentProfile()?.role === "trainer"
                      ? { assignedBy: currentProfile()!.displayName }
                      : edit?.data.assignedBy
                        ? { assignedBy: edit.data.assignedBy }
                        : {}),
                  },
                  edit?.id,
                );
                setEdit(undefined);
              }, "บันทึกโปรแกรมแล้ว");
            }}
          >
            <Field label="ชื่อโปรแกรม">
              <input name="title" required defaultValue={edit?.data.title} />
            </Field>
            <p>วันฝึกที่วางไว้ (เลื่อนวันจริงได้)</p>
            <div className="upload-row">
              {["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."].map((day) => (
                <label key={day} className="check-label">
                  <input
                    type="checkbox"
                    name="days"
                    value={day}
                    defaultChecked={edit?.data.days?.includes(day)}
                  />
                  {day}
                </label>
              ))}
            </div>
            <Field label="โฟลเดอร์ (ถ้ามี)">
              <input name="folder" list="routine-folders" maxLength={60} defaultValue={edit?.data.folder} placeholder="เช่น ที่บ้าน / WE" />
            </Field>
            <datalist id="routine-folders">{folders.map((folder) => <option key={folder} value={folder} />)}</datalist>
            <Field label="โน้ตจากเทรนเนอร์">
              <textarea name="note" defaultValue={edit?.data.note} />
            </Field>
            {selected.length > 0 && <p>ลำดับและเป้าของแต่ละท่า</p>}
            {selected.map((id, index) => {
              const machine = entries.find((e) => e.id === id)?.data as Machine | undefined;
              const name = machine?.name ?? "ท่าที่เลือก";
              const target = targets[id];
              return (
                <div className="routine-target" key={id}>
                  <div className="routine-target-head">
                    <strong>{index + 1}. {name}</strong>
                    <button type="button" className="icon" aria-label={`เลื่อน ${name} ขึ้น`} disabled={!index} onClick={() => move(index, -1)}><ArrowLeft size={16} className="turn-up" /></button>
                    <button type="button" className="icon" aria-label={`เลื่อน ${name} ลง`} disabled={index === selected.length - 1} onClick={() => move(index, 1)}><ArrowLeft size={16} className="turn-down" /></button>
                    <button type="button" className="icon" aria-label={`เอา ${name} ออกจากโปรแกรม`} onClick={() => setSelected((all) => all.filter((item) => item !== id))}><X size={16} /></button>
                  </div>
                  {!isStretch(id) && (
                    <div className="routine-target-fields">
                      <label>เซต<input type="number" min="1" max="20" aria-label={`${name} จำนวนเซตเป้า`} value={target?.sets ?? ""} placeholder="–"
                        onChange={(e) => e.target.value === "" ? setTargets(({ [id]: _drop, ...rest }) => rest) :
                          changeTarget(id, { sets: Math.min(20, Math.max(1, Math.round(Number(e.target.value)))) })} /></label>
                      <label>ครั้ง<input type="number" min="1" max="1000" aria-label={`${name} จำนวนครั้งเป้า`} value={target?.reps ?? ""} placeholder="–"
                        onChange={(e) => e.target.value !== "" && changeTarget(id, { reps: Math.min(1000, Math.max(1, Math.round(Number(e.target.value)))) })} /></label>
                      <label>พัก<select aria-label={`${name} เวลาพัก`} value={target?.rest ?? ""} disabled={!target}
                        onChange={(e) => changeTarget(id, { rest: e.target.value === "" ? undefined : Number(e.target.value) })}>
                        <option value="">ค่าเริ่มต้น</option>
                        {restChoices.map((seconds) => <option key={seconds} value={seconds}>{restText(seconds)}</option>)}
                      </select></label>
                    </div>
                  )}
                </div>
              );
            })}
            <p>เลือกท่าตามลำดับ</p>
            {machines.map((m) => (
              <label key={m.id} className="select-row">
                <input
                  type="checkbox"
                  checked={selected.includes(m.id)}
                  onChange={() =>
                    setSelected((v) =>
                      v.includes(m.id)
                        ? v.filter((id) => id !== m.id)
                        : [...v, m.id],
                    )
                  }
                />
                <span>
                  {m.data.name}
                  <small>{gymName(entries, m.data.gym)}</small>
                </span>
                {selected.includes(m.id) && <b>{selected.indexOf(m.id) + 1}</b>}
              </label>
            ))}
            <button className="primary">บันทึกโปรแกรม</button>
          </form>
        </Modal>
      )}
    </section>
  );
}
function exerciseCards(entries: Entry[], machines: Entry[], combineCatalog = false) {
  const byExercise = new Map<string, { machine: Entry; date: string }>();
  for (const machine of machines) {
    const catalogId = combineCatalog ? catalogIdOf(machine.data) : undefined;
    const key = combineCatalog && jettIdentification(machine.id) ? `machine:${machine.id}` :
      catalogId ? `catalog:${catalogId}` : exerciseKey(machine.data);
    const last = latestExercise(entries, machine.id, today())?.entry;
    const date = last ? `${last.data.date}/${last.updatedAt}` : "";
    const current = byExercise.get(key);
    if (!current || date > current.date || (date === current.date && (
      (current.machine.data.archived && !machine.data.archived) ||
      (current.machine.id.startsWith("hevy-") && !machine.id.startsWith("hevy-"))
    ))) byExercise.set(key, { machine, date });
  }
  return [...byExercise.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || a.machine.data.name.localeCompare(b.machine.data.name))
    .map(({ machine }) => machine);
}

function machineVariants(entries: Entry[], machine: Machine, includeCatalog = false) {
  const catalogId = includeCatalog ? catalogIdOf(machine) : undefined;
  const variants = entries.filter((e) =>
    e.kind === "machine" && !e.deleted && !e.data.archived && !isPendingMachine(e) &&
    (exerciseKey(e.data) === exerciseKey(machine) || (catalogId && catalogIdOf(e.data) === catalogId)),
  );
  return includeCatalog ? withoutDuplicateJettCards(variants) : variants;
}

function machineAnatomy(m: Machine) {
  const name = m.name.trim().toLowerCase();
  const benchClimber = name === "elbow plank mountain climber (ม้านั่ง)";
  const kettlebellRdl = name === "kettlebell romanian deadlift (rdl)";
  const tricepsVBar = name === "triceps pushdown (v-bar)";
  const ballCrunch = name === "medicine ball crunch";
  const catalogId = benchClimber ? "bench-elbow-plank-mountain-climber"
    : kettlebellRdl ? "kettlebell-romanian-deadlift"
    : tricepsVBar ? "triceps-pushdown-v-bar"
    : ballCrunch ? "medicine-ball-crunch"
    : catalogIdOf(m);
  const usesBosu = name === "mountain climber" && /bosu|โบสุ/i.test(m.setup ?? "");
  const guide = name === "overhead press (ท่อน้ำหนัก)" ? weightedTubePressGuide
    : name === "bosu burpee" ? bosuBurpeeGuide
    : benchClimber ? benchClimberGuide
    : kettlebellRdl ? kettlebellRdlGuide
    : tricepsVBar ? tricepsVBarGuide
    : ballCrunch ? medicineBallCrunchGuide
    : usesBosu ? bosuClimberGuide : anatomyGuideFor(catalogId);
  const mode = m.anatomyPhoto?.catalogId === catalogId ? m.anatomyPhoto?.mode : undefined;
  return { catalogId, guide, mode, visible: mode === "hidden" ? undefined : guide };
}

function MachineCover({ entry, entries }: { entry: Entry; entries: Entry[] }) {
  const m = entry.data as Machine;
  const { main, photos } = machinePhotoIds(entries, entry.id, m);
  const { guide: anatomy, visible, mode } = machineAnatomy(m);
  const coverPhoto = mode === "primary" && visible ? undefined : anatomy && main?.startsWith("guide-photo-")
    ? photos.find((photo) => !photo.id.startsWith("guide-photo-"))?.id : main;
  if (anatomy) return !coverPhoto && visible ?
    <img loading="lazy" src={anatomyImageUrl(visible.file)} alt={visible.description} /> :
    <Photo id={coverPhoto} alt={m.name} lazy />;
  const guide = m.gym === homeGym || entry.id.startsWith("home-") ? exerciseGuide(m.name) : undefined;
  const frame = guide ? exerciseGuideFrames(guide)[0] : 0;
  const replaced = !!guide && !!coverPhoto?.startsWith(`guide-photo-${entry.id}-`) &&
    !exerciseGuideFrames(guide).some((candidate) => coverPhoto === `guide-photo-${entry.id}-${candidate}`);
  return guide && (replaced || (!coverPhoto && !entries.some((item) => item.id === `guide-photo-${entry.id}-${frame}`)))
    ? <img loading="lazy" src={`${import.meta.env.BASE_URL}exercise-guides/${guide}/${frame}.jpg`} alt={`ภาพประกอบ ${m.name}`} />
    : <Photo id={coverPhoto} alt={m.name} lazy />;
}

/** The machine's own photo, or both frames of the bundled guide for a home exercise. */
function MachinePhoto({ id }: { id: string }) {
  const { entries } = useData();
  const entry = entries.find((e) => e.id === id && e.kind === "machine");
  if (!entry) return <Photo alt="เครื่อง" />;
  const { main, photos } = machinePhotoIds(entries, id, entry.data);
  const { guide: anatomy, visible, mode } = machineAnatomy(entry.data);
  if (anatomy) {
    const realPhoto = main?.startsWith("guide-photo-") ? photos.find((photo) => !photo.id.startsWith("guide-photo-"))?.id : main;
    return <>
      {realPhoto && mode !== "primary" && <Photo id={realPhoto} alt={entry.data.name} />}
      {visible && <img loading="lazy" src={anatomyImageUrl(visible.file)} alt={visible.description} />}
      {realPhoto && mode === "primary" && <Photo id={realPhoto} alt={entry.data.name} />}
      {!realPhoto && !visible && <Photo alt={entry.data.name} />}
    </>;
  }
  const guide = (entry.data.gym === homeGym || id.startsWith("home-")) && (!main || main.startsWith("guide-photo-"))
    ? exerciseGuide(entry.data.name) : undefined;
  return guide ? <>{exerciseGuideFrames(guide).map((frame) => (
    <img key={frame} src={`${import.meta.env.BASE_URL}exercise-guides/${guide}/${frame}.jpg`} alt={`${entry.data.name} ภาพ ${frame + 1}`} />
  ))}</> : <Photo id={main} alt={entry.data.name} />;
}

/** Machines of one exercise, one per gym button: this one first, the rest in the usual gym order. */
function exerciseVariants(entries: Entry[], e: Entry) {
  const order = byGymOrder(entries);
  const others = machineVariants(entries, e.data, true).filter((v) => v.id !== e.id &&
    !(e.data.gym === "Jett" && v.data.gym === "Jett"));
  return [e, ...others].sort((a, b) => order(a.data.gym, b.data.gym));
}
/** Gym name, plus the machine's own label only when the gym has more than one machine for the exercise. */
function variantLabel(entries: Entry[], variant: Entry, all: Entry[]) {
  const sameGym = all.filter((v) => v.data.gym === variant.data.gym).length > 1;
  const label = variant.data.label?.trim();
  return gymName(entries, variant.data.gym) + (sameGym && label && label.toLowerCase() !== variant.data.name.toLowerCase() ? ` · ${label}` : "");
}

/**
 * Setup and how-to belong to the exercise, not to one gym's machine. Different texts from older
 * records are kept, each led by its gym tag, until someone saves one shared text.
 */
function sharedNote(entries: Entry[], machine: Entry, field: "setup" | "cues", catalog?: CatalogItem[] | null) {
  const parts = exerciseVariants(entries, machine)
    .map((v) => {
      let value = String(v.data[field] ?? "").trim();
      if (field === "cues" && v.data.howToMerged) {
        const item = catalog?.find((candidate) => candidate.id === catalogIdOf(v.data));
        const library = item ? catalogHowToText(item) : "";
        if (library && (value === library || value.endsWith(`\n${library}`)))
          value = value.slice(0, -library.length).trim();
      }
      return { gym: gymsFor(entries).find((g) => g.id === v.data.gym)?.shortCode || gymName(entries, v.data.gym), text: value };
    })
    .filter((p) => p.text);
  const texts = [...new Set(parts.map((p) => p.text))];
  if (texts.length <= 1) return texts[0] ?? "";
  return texts.map((text) => `[${parts.filter((p) => p.text === text).map((p) => p.gym).join(", ")}] ${text}`).join("\n");
}
async function saveSharedNote(entries: Entry[], machine: Entry, field: "setup" | "cues", text: string) {
  for (const v of exerciseVariants(entries, machine))
    if (String(v.data[field] ?? "") !== text || (field === "cues" && !v.data.howToOverride))
      await save("machine", { ...v.data, [field]: text, ...(field === "cues" && { howToMerged: false, howToOverride: true }) }, v.id);
}
function exerciseHowTo(entries: Entry[], machine: Entry, catalog?: CatalogItem[] | null) {
  const own = sharedNote(entries, machine, "cues", catalog);
  // The text is shared by every gym's machine, so one edited copy decides for all of them.
  if (exerciseVariants(entries, machine).some((variant) => variant.data.howToOverride)) return own;
  const item = catalog?.find((candidate) => candidate.id === catalogIdOf(machine.data));
  return mergedHowTo(own, item);
}

type GalleryItem = { key: string; photoId?: string; src?: string; label: string; machineId: string };
/**
 * Every picture of the exercise at every gym: this machine's own photos first, then the illustration,
 * then the other gyms. A picture shared by several machines (same photo or same bundled frame) shows once.
 */
function exerciseGallery(entries: Entry[], id: string): GalleryItem[] {
  const own = entries.find((e) => e.id === id && e.kind === "machine");
  if (!own) return [];
  const variants = exerciseVariants(entries, own);
  const { guide: anatomy, visible: visibleAnatomy } = machineAnatomy(own.data);
  const mine: GalleryItem[] = [], guides: GalleryItem[] = [], others: GalleryItem[] = [];
  for (const v of [own, ...variants.filter((x) => x.id !== id)]) {
    const guide = !anatomy && v.data.gym !== "Jett" ? exerciseGuide(v.data.name) : undefined;
    const { photos } = machinePhotoIds(entries, v.id, v.data);
    const guideFrames = guide ? exerciseGuideFrames(guide) : [];
    const availableFrames = new Set<number>();
    for (const p of photos) {
      const frame = p.id.startsWith("guide-photo-") ? p.id.slice(p.id.lastIndexOf("-") + 1) : null;
      if (frame !== null) {
        if (anatomy) continue;
        if (guide && !guideFrames.includes(Number(frame))) continue;
        availableFrames.add(Number(frame));
        guides.push({ key: `guide:${guide ?? v.id}:${frame}`, photoId: p.id, label: "ภาพประกอบ", machineId: v.id });
      } else (v.id === id ? mine : others).push({ key: p.id, photoId: p.id, label: variantLabel(entries, v, variants), machineId: v.id });
    }
    if (guide)
      for (const frame of guideFrames.filter((candidate) => !availableFrames.has(candidate) &&
        !entries.some((photo) => photo.id === `guide-photo-${v.id}-${candidate}` && photo.deleted)))
        guides.push({ key: `guide:${guide}:${frame}`, src: `${import.meta.env.BASE_URL}exercise-guides/${guide}/${frame}.jpg`,
          label: "ภาพประกอบ", machineId: v.id });
  }
  if (visibleAnatomy) guides.push({
    key: `anatomy:${visibleAnatomy.file}`, src: anatomyImageUrl(visibleAnatomy.file),
    label: visibleAnatomy.label ?? "ภาพสาธิตท่า", machineId: id,
  });
  const seen = new Set<string>();
  return [...mine, ...guides, ...others].filter((item) => !seen.has(item.key) && seen.add(item.key));
}

/** One picture at a time with its gym on it; swipe or the buttons for the next, tap to enlarge. */
function Gallery({ items, shown, show, alt, empty }: {
  items: GalleryItem[]; shown?: string; show: (key: string) => void; alt: string; empty?: React.ReactNode;
}) {
  const index = Math.max(0, items.findIndex((item) => item.key === shown));
  const item = items[index];
  const touch = useRef<number | null>(null);
  const [full, setFull] = useState(false);
  const step = (by: number) => { const next = items[index + by]; if (next) show(next.key); };
  const swipe = {
    onTouchStart: (event: React.TouchEvent) => { touch.current = event.touches[0]?.clientX ?? null; },
    onTouchEnd: (event: React.TouchEvent) => {
      const start = touch.current, end = event.changedTouches[0]?.clientX;
      touch.current = null;
      if (start !== null && end !== undefined && Math.abs(end - start) >= 40) step(end < start ? 1 : -1);
    },
  };
  const picture = (className = "") => item?.src
    ? <img className={className} src={item.src} alt={`${alt} · ${item.label}`} />
    : <Photo className={className} id={item?.photoId} alt={`${alt} · ${item?.label ?? ""}`} />;
  return (
    <>
      <div className="detail-photo gallery-photo" {...swipe}>
        {item ? (
          <button type="button" className="gallery-open" aria-label="ขยายรูป" onClick={() => setFull(true)}>{picture()}</button>
        ) : empty ?? <Photo alt={alt} />}
        {item && <span className="photo-tag">{item.label}</span>}
      </div>
      {items.length > 1 && (
        <div className="upload-row gallery-nav">
          <button type="button" disabled={index <= 0} onClick={() => step(-1)}>รูปก่อนหน้า</button>
          <span>{index + 1} / {items.length} · {item.label}</span>
          <button type="button" disabled={index >= items.length - 1} onClick={() => step(1)}>รูปถัดไป</button>
        </div>
      )}
      {full && item && (
        <Modal title={`${alt} · ${index + 1} / ${items.length}`} close={() => setFull(false)}>
          <div className="gallery-full" {...swipe}>
            {picture()}
            <span className="photo-tag">{item.label}</span>
          </div>
          {items.length > 1 && (
            <div className="upload-row gallery-nav">
              <button type="button" disabled={index <= 0} onClick={() => step(-1)}>รูปก่อนหน้า</button>
              <span>{index + 1} / {items.length}</span>
              <button type="button" disabled={index >= items.length - 1} onClick={() => step(1)}>รูปถัดไป</button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}

function MachineTile({ e, category = categoryOf(e.data), onClick }: { e: Entry; category?: string; onClick: () => void }) {
  const { entries } = useData(),
    m = e.data as Machine,
    last = latestExercise(entries, e.id, today());
  const thai = m.thai?.trim() || ({
    "seated cable row": "เคเบิลโรว์นั่ง (ดึงหลัง)",
    "incline press": "ดันอกแนวเฉียงขึ้น",
  } as Record<string, string>)[m.name.trim().toLowerCase()];
  return (
    <StrengthTile name={m.name} thai={thai} group={categoryLabel(category)} location={gymName(entries, m.gym)} onClick={onClick}
      photo={<MachineCover entry={e} entries={entries} />}>
        {m.gym !== "Jett" && <p className="muted">
          มีเครื่องที่: {[...new Set(machineVariants(entries, m, true).map((x) => x.data.gym))].sort(byGymOrder(entries))
            .map((gym) => gymName(entries, gym)).join(" · ")}
        </p>}
        <div className="last-load">
          {last ? (
            <>
              <span>ครั้งล่าสุด · {gymName(entries, last.entry.data.gym ?? m.gym)}</span>
              <strong>
                {formatSets(last.exercise!.sets.filter((s) => s.done), last.exercise!.loadMode)}
              </strong>
            </>
          ) : (
            <span>ยังไม่มีผลที่ยืนยัน</span>
          )}
          <ArrowUpRight size={17} />
        </div>
    </StrengthTile>
  );
}
function Machines() {
  const { entries, readOnly } = useData(),
    [query, setQuery] = useState(""),
    [savedGym, setSavedGym] = useState(() => {
      try { return localStorage.getItem(viewStorageKey("strength-gym")); } catch { return null; }
    }),
    [savedGroup, setGroup] = useRememberedView("strength-category", "ทั้งหมด"),
    [selected, setSelected] = useRememberedView("machine-detail"),
    [catalogSelection, setCatalogSelection] = useState<CatalogItem | null>(null),
    [equipment, setEquipment] = useState(""),
    [shown, setShown] = useState(40),
    [create, setCreate] = useState(false),
    [showArchived, setShowArchived] = useState(false);
  const gyms = gymsFor(entries).filter((item) => !item.archived || showArchived);
  const activeGyms = gyms.filter((item) => !item.archived);
  const gym = savedGym === "" || gyms.some((item) => item.id === savedGym)
    ? savedGym! : activeGyms.find((item) => item.id === "WE Fitness")?.id ?? activeGyms[0]?.id ?? noGym;
  function setGym(value: string) {
    try { localStorage.setItem(viewStorageKey("strength-gym"), value); } catch { /* Selection still works in memory. */ }
    setSavedGym(value);
    setShown(40);
  }
  const items = useCatalog();
  const byId = new Map(items?.map((item) => [item.id, item]));
  const available = withoutDuplicateJettCards(entries.filter((e) => e.kind === "machine" && !e.deleted && !isPendingMachine(e)));
  const assigned = new Set(available.filter((e) => !e.data.archived || showArchived).map((e) => catalogIdOf(e.data)));
  const categories = [...muscleIds, stretchCategory];
  const group = savedGroup ?? "ทั้งหมด";
  const machineCategory = (m: Machine) =>
    m.group === "Stretch" ? stretchCategory : m.category ?? byId.get(catalogIdOf(m) ?? "")?.primary ?? categoryOf(m);
  const visibleMachines = available.filter((e) => {
    const m = e.data as Machine;
    const item = byId.get(catalogIdOf(m) ?? "");
    const inferred = catalogLinks[m.name.normalize("NFKC").trim().toLowerCase()];
    const linkedEquipment = item?.equipment ?? (inferred?.id === catalogIdOf(m) ? inferred?.equipment : undefined);
    return (!m.archived || showArchived) && (!gym || m.gym === gym) &&
      (group === "ทั้งหมด" || machineCategory(m) === group) &&
      (!equipment || equipment === (linkedEquipment ?? "other")) &&
      matchesExercise(query, m.name, m.thai, ...(m.aliases ?? []), item?.en, item?.th, ...(item?.aliases ?? []));
  });
  const machines = exerciseCards(entries, visibleMachines, true);
  const catalogCards = !gym || gym === noGym
    ? searchCatalog(items ?? [], query, group === "ทั้งหมด" ? "" : group, equipment)
        .filter((item) => !assigned.has(item.id))
    : [];
  const visibleCatalog = catalogCards.slice(0, Math.max(0, shown - machines.length));
  const remaining = machines.length + catalogCards.length - shown;
  return (
    <>
      <Header title="Strength">
        {!readOnly && <button className="primary" onClick={() => setCreate(true)}>
          <Plus size={18} />
          เพิ่มเครื่อง / ท่า
        </button>}
      </Header>
      <div className="toolbar strength-filters">
        <label className="search">
          <Search size={18} />
          <input
            placeholder="ค้นหาท่า หรือชื่อเครื่อง"
            aria-label="ค้นหาเครื่อง"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShown(40); }}
          />
        </label>
        <select
          aria-label="ฟิตเนส"
          value={gym}
          onChange={(e) => setGym(e.target.value)}
        >
          <option value="">ทุกสถานที่</option>
          {gyms.map((item) => <option key={item.id} value={item.id}>{item.name}{item.id === "Jett" ? " · สถิติเก่า" : ""}</option>)}
        </select>
        <select aria-label="อุปกรณ์" value={equipment} onChange={(e) => { setEquipment(e.target.value); setShown(40); }}>
          <option value="">ทุกอุปกรณ์</option>
          {Object.entries(equipmentLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <div className="chips category-chips">
        {["ทั้งหมด", ...categories].map(
          (g) => (
            <button
              className={group === g ? "selected" : ""}
              key={g}
              aria-pressed={group === g}
              onClick={() => { setGroup(g); setShown(40); }}
            >
              {g === "ทั้งหมด" ? g : categoryLabel(g)}
            </button>
          ),
        )}
      </div>
      {group !== stretchCategory && (
      <label className="check-label archive-toggle">
        <input
          type="checkbox"
          checked={showArchived}
          onChange={(e) => { setShowArchived(e.target.checked); setShown(40); }}
        />
        แสดงเครื่องที่เก็บเข้าคลัง
      </label>
      )}
      <div className="machine-grid">
        {machines.slice(0, shown).map((e) => (
          <MachineTile key={e.id} e={e} category={machineCategory(e.data)} onClick={() => setSelected(e.id)} />
        ))}
        {visibleCatalog.map((item) => {
          const preview = catalogPreviewUrl(item);
          return (
          <StrengthTile key={item.id} name={item.th} thai={item.en} group={categoryLabel(item.primary)} location={noGym}
            photo={preview ? <img loading="lazy" src={preview} alt="" /> :
              <div className="photo-empty"><Dumbbell size={36} aria-hidden="true" /></div>}
            onClick={() => setCatalogSelection(item)}>
            <div className="last-load"><span>{equipmentLabels[item.equipment]}</span><ArrowUpRight size={17} /></div>
          </StrengthTile>
          );
        })}
      </div>
      {visibleCatalog.some((item) => item.images?.length && !anatomyGuideFor(item.id)) && <ImageCredit />}
      {remaining > 0 && <button className="secondary wide" onClick={() => setShown(shown + 40)}>แสดงเพิ่ม ({remaining})</button>}
      {!machines.length && !catalogCards.length && <Empty
        text={gym && gym !== noGym ? "ไม่พบท่าในสถานที่นี้" :
          items === undefined ? "กำลังเปิดรายการท่า…" : items === null ? "โหลดรายการท่าไม่สำเร็จ" : "ไม่พบท่าที่ตรงกับตัวกรอง"}
        action={gym && query.trim() ? <button className="secondary" onClick={() => setGym("")}>ค้นหาทุกสถานที่</button> : undefined} />}
      {catalogSelection && <CatalogDetail item={catalogSelection} close={() => setCatalogSelection(null)}
        openMachine={(id) => { setCatalogSelection(null); setSelected(id); }} />}
      {selected && available.some((e) => e.id === selected) && (
        <MachineDetail key={selected} id={selected} close={() => setSelected(null)} selectMachine={setSelected} />
      )}{" "}
      {create && <MachineForm defaultGym={gym} close={() => setCreate(false)} onSaved={(id, saved) => {
        if (gym && gym !== saved.data.gym) setGym(saved.data.gym);
        setSelected(id);
      }} />}
    </>
  );
}
function MachineDetail({ id, close, selectMachine }: {
  id: string;
  close: () => void;
  selectMachine: (id: string) => void;
}) {
  const { entries, run, refresh } = useData(),
    e = entries.find((e) => e.id === id),
    [edit, setEdit] = useState(false),
    [addVariant, setAddVariant] = useState(false),
    [previewId, setPreviewId] = useState<string | null>(null),
    [photoTarget, setPhotoTarget] = useState(""),
    [confirmPhotoTrash, setConfirmPhotoTrash] = useState(false),
    [beginBusy, setBeginBusy] = useState(false),
    [showAll, setShowAll] = useState(false),
    [session, setSession] = useState<string | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const howToCatalog = useCatalog();
  const [editor, setEditor] = useState<{ name: string; at: string } | null>(null);
  const cloudVersion = e?.version ?? 0;
  useEffect(() => {
    let live = true;
    setEditor(null);
    if (cloudVersion) void machineEditor(id).then((found) => { if (live) setEditor(found); });
    return () => { live = false; };
  }, [id, cloudVersion]);
  const guide = e && e.data.gym !== "Jett" && !machineAnatomy(e.data).guide ? exerciseGuide(e.data.name) : undefined;
  const hasBundledPhotos = !guide || exerciseGuideFrames(guide).every((frame) =>
    entries.some((item) => item.id === `guide-photo-${id}-${frame}`),
  );
  useEffect(() => {
    // Viewing a client's journal is read-only, so never add the bundled photos from there.
    if (e && guide && !hasBundledPhotos && !isReadOnly())
      void run(() => addBundledMachinePhotos(id, e.data.name, guide));
  }, [id, guide, hasBundledPhotos]);
  if (!e) return null;
  const m = e.data as Machine;
  const portable = portableExercise(e, howToCatalog);
  const history = machineHistory(entries, id),
    last = latestExercise(entries, id, today()),
    best = bestSet(entries, id),
    draft = entries
      .filter(
        (x) =>
          x.kind === "session" &&
          !x.deleted &&
          x.data.status === "draft" &&
          x.data.date === today(),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const { photos, main: preferredPhoto } = machinePhotoIds(entries, id, m);
  const anatomy = machineAnatomy(m);
  const mainPhoto = anatomy.guide && preferredPhoto?.startsWith("guide-photo-")
    ? photos.find((photo) => !photo.id.startsWith("guide-photo-"))?.id : preferredPhoto;
  const variants = exerciseVariants(entries, e);
  // All gyms' pictures in one row; the buttons below act on a picture of this machine only.
  const gallery = exerciseGallery(entries, id);
  const anatomyItem = gallery.find((item) => item.key.startsWith("anatomy:"));
  const primaryKey = (anatomy.mode === "primary" ? anatomyItem?.key : undefined) ??
    (mainPhoto ? gallery.find((item) => item.photoId === mainPhoto)?.key : anatomyItem?.key);
  const shownKey = gallery.find((g) => g.key === previewId)?.key ??
    primaryKey ?? gallery[0]?.key;
  const shownItem = gallery.find((g) => g.key === shownKey);
  const showingAnatomy = !!anatomyItem && shownItem?.key === anatomyItem.key;
  const shown = shownItem?.machineId === id ? shownItem.photoId : undefined;
  const photoIndex = photos.findIndex((p) => p.id === shown);
  const photoTargets = entries.filter((item) => item.kind === "machine" && !item.deleted && !item.data.archived && item.id !== id);
  async function setMainPhoto(photoId: string) {
    const old = entries.find(
      (p) =>
        p.kind === "photo" &&
        !p.deleted &&
        p.id === mainPhoto,
    );
    if (old && !old.data.machineId)
      await save("photo", { ...old.data, machineId: id }, old.id);
    await save("machine", { ...m, photoId, anatomyPhoto: anatomy.mode === "primary" ? undefined : m.anatomyPhoto }, id);
  }
  async function setAnatomyMode(mode?: "primary" | "hidden") {
    if (!anatomy.catalogId) return;
    await save("machine", { ...m, anatomyPhoto: mode ? { catalogId: anatomy.catalogId, mode } : undefined }, id);
  }
  async function upload(file?: File) {
    if (!file) return;
    await run(async () => {
      const p = await addPhoto(file, `${m.gym} ${m.name}`);
      await save(
        "photo",
        { label: m.name, machineId: id, mime: "image/jpeg" },
        p,
      );
      await setMainPhoto(p);
      setPreviewId(null);
    }, "เพิ่มรูปและตั้งเป็นรูปหลักแล้ว");
  }
  usePastedImage(body, upload);
  const begin = () =>
    run(async () => {
      if (beginBusy) return;
      setBeginBusy(true);
      try {
        if (draft) {
          const d = draft.data as Session;
          if (!d.exercises.some((x) => {
            if (x.machineId === id) return true;
            const existing = entries.find((item) => item.kind === "machine" && item.id === x.machineId);
            return existing && portableExercise(e, howToCatalog) && portableKey(existing) === portableKey(e);
          }))
            await save(
              "session",
              { ...d, exercises: [...d.exercises, exerciseFor(e, entries, d.date, draft.id)] },
              draft.id,
            );
          await refresh();
          setSession(draft.id);
        } else {
          const entry = await save(
            "session",
            newSession(isStretch(id) ? m.name : "ฝึกเวท", [id], entries, today(),
              m.gym === noGym || portable ? latestWorkoutGym(entries, today()) : m.gym),
          );
          await refresh();
          setSession(entry.id);
        }
      } finally {
        setBeginBusy(false);
      }
    });
  return (
    <Modal title={m.name} close={close}>
      {!portable && <div className="chips" aria-label="เลือกเครื่อง">
        {variants.map((variant) => (
          <button key={variant.id} className={variant.id === id ? "selected" : ""}
            aria-pressed={variant.id === id} onClick={() => selectMachine(variant.id)}>
            {variantLabel(entries, variant, variants)}
          </button>
        ))}
        <button className="edit-only" onClick={() => setAddVariant(true)}>เพิ่มเครื่องของท่านี้</button>
      </div>}
      <Gallery items={gallery} shown={shownKey} show={setPreviewId} alt={m.name} />
      <div className="detail-body" ref={body}>
        <div className="focus-title">
          <small>
            {portable ? "เล่นได้ทุกที่" : gymName(entries, m.gym)} · {categoryLabel(categoryOf(m))} · {loadLabel(m.loadMode)}
          </small>
          <h3>{m.name}</h3>
          {m.thai && <p className="muted">{m.thai}</p>}
          {editor && <small className="muted">แก้ล่าสุดโดย {editor.name} · {dateLabel(today(new Date(editor.at)))}</small>}
        </div>
        <div className="info-grid">
          <div className="previous">
            <span className="eyebrow">ครั้งก่อน</span>
            <h4>{last ? dateLabel(last.entry.data.date) : "ยังไม่มีผลที่ยืนยัน"}</h4>
            {last?.exercise?.sets
              .filter((s) => s.done)
              .map((s, i) => (
                <p key={i}>
                  {last.exercise!.reportedOnly ? "ผลที่รายงาน" : `เซต ${i + 1}`}:{" "}
                  <strong>{formatSet(s, last.exercise!.loadMode)}</strong>
                </p>
              ))}
            {last?.exercise?.setup && (
              <p className="muted">ตั้งเครื่อง: {last.exercise.setup}</p>
            )}
            {last?.exercise?.note && (
              <p className="muted">{last.exercise.note}</p>
            )}
          </div>
          <div className="previous best">
            <span className="eyebrow">สถิติสูงสุด</span>
            {best ? (
              <>
                <h4>{formatSet(best.set, best.mode)}</h4>
                <p className="muted">{dateLabel(best.date)}</p>
              </>
            ) : (
              <h4>ยังไม่มี</h4>
            )}
          </div>
        </div>
        {m.historicalResult && (
          <div className="notice">
            <strong>สถิติเก่า · ไม่ทราบวัน</strong>
            <p>{m.historicalResult}</p>
          </div>
        )}
        <MachineInsights id={id} machine={m} entries={entries} />
        {isStretch(id) ? (
          <div>
            <h4>กี่วินาที กี่ครั้ง</h4>
            <p className="preserve">{planText(id)}</p>
          </div>
        ) : (
          <ReadEdit label="การตั้งเครื่อง" value={sharedNote(entries, e, "setup")} empty="ยังไม่มีบันทึก" multiline
            save={(setup) => saveSharedNote(entries, e, "setup", setup)} />
        )}
        <div>
          <ReadEdit label="วิธีเล่น" value={exerciseHowTo(entries, e, howToCatalog)} empty="ยังไม่มีบันทึก" multiline
            save={(cues) => saveSharedNote(entries, e, "cues", cues)} />
          {exerciseDemoLink(m.name) && (
            <a className="text-button" href={exerciseDemoLink(m.name)} target="_blank" rel="noreferrer">ดูตัวอย่างท่า</a>
          )}
        </div>
        <div>
          <h4>รูปเครื่อง</h4>
          <p className="muted edit-only">วางรูปที่คัดลอกไว้เพื่อเพิ่มรูปได้</p>
          <div className="photo-strip">
            {gallery.map((g) => (
              <button
                key={g.key}
                className={g.key === primaryKey ? "main" : ""}
                aria-label={g.key === primaryKey ? "รูปหลัก" :
                  g.photoId && g.machineId === id ? "เปิดรูปเครื่อง" : `เปิดรูป ${g.label}`}
                aria-pressed={g.key === shownKey}
                onClick={() => setPreviewId(g.key)}
              >
                {g.src ? <img src={g.src} alt={g.label} /> : <Photo id={g.photoId} alt={g.label} />}
                <span>{g.key === primaryKey ? "รูปหลัก" : g.label}</span>
              </button>
            ))}
            <label className="photo-add">
              <Camera size={20} />
              ถ่ายรูป
              <input
                hidden
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(ev) => {
                  void upload(ev.target.files?.[0]);
                  ev.target.value = "";
                }}
              />
            </label>
            <label className="photo-add">
              <ImagePlus size={20} />
              เลือกรูป
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(ev) => {
                  void upload(ev.target.files?.[0]);
                  ev.target.value = "";
                }}
              />
            </label>
          </div>
          {shown && photoIndex >= 0 && (
            <div className="upload-row edit-only">
              {shownKey !== primaryKey && <button className="secondary" onClick={() =>
                run(() => setMainPhoto(shown), "ตั้งรูปหลักแล้ว")}>ใช้รูปที่เปิดเป็นรูปหลัก</button>}
              <button className="text-button" onClick={() => setConfirmPhotoTrash(true)}>ลบรูปที่เปิด</button>
              {photos[photoIndex].data.machineId === id && !shown.startsWith("photo-") && (
                <>
                  <select aria-label="เครื่องปลายทางของรูป" value={photoTarget} onChange={(event) => setPhotoTarget(event.target.value)}>
                    <option value="">เลือกเครื่องที่จะย้ายรูปไป</option>
                    {photoTargets.map((item) => <option key={item.id} value={item.id}>{gymName(entries, item.data.gym)} · {item.data.name}{item.data.label ? ` · ${item.data.label}` : ""}</option>)}
                  </select>
                  <button className="secondary" disabled={!photoTarget} onClick={() => run(async () => {
                    await moveMachinePhoto(shown, id, photoTarget);
                    setPreviewId(null);
                    setPhotoTarget("");
                  }, "ย้ายรูปเครื่องแล้ว")}>ย้ายรูปที่เปิด</button>
                </>
              )}
            </div>
          )}
          {showingAnatomy && (
            <div className="upload-row edit-only">
              {shownKey !== primaryKey && <button className="secondary" onClick={() =>
                run(() => setAnatomyMode("primary"), "ตั้งรูปหลักแล้ว")}>ใช้รูปที่เปิดเป็นรูปหลัก</button>}
              <button className="text-button" onClick={() => setConfirmPhotoTrash(true)}>ลบรูปที่เปิด</button>
            </div>
          )}
          {anatomy.mode === "hidden" && anatomy.guide && (
            <button className="secondary edit-only" onClick={() => run(() => setAnatomyMode(), "เพิ่มภาพสาธิตกลับแล้ว")}>เพิ่มภาพสาธิตกลับ</button>
          )}
        </div>
        <div>
          <h4>ประวัติเครื่องนี้ ({history.length})</h4>
          {history.length ? (
            <div className="machine-history">
              {(showAll ? history : history.slice(0, 5)).map((h) => (
                <div key={`${h.entry.id}/${h.exercise.machineId}`}>
                  <span>{dateLabel(h.entry.data.date)}{h.entry.data.gym && ` · ${gymName(entries, h.entry.data.gym)}`}</span>
                  <strong>
                    {h.exercise.sets
                      .filter((s) => s.done)
                      .map((s) => formatSet(s, h.exercise.loadMode))
                      .join(" / ")}
                  </strong>
                </div>
              ))}
              {history.length > 5 && (
                <button
                  className="text-button"
                  onClick={() => setShowAll(!showAll)}
                >
                  {showAll ? "แสดงน้อยลง" : `ดูทั้งหมด ${history.length} ครั้ง`}
                </button>
              )}
            </div>
          ) : (
            <p className="muted">ยังไม่มีผลที่บันทึก</p>
          )}
        </div>
          <ExerciseChart entries={entries} machines={entries.filter((item) =>
            item.kind === "machine" && !item.deleted && !isPendingMachine(item) && exerciseKey(item.data) === exerciseKey(m)
          )} />
        <div className="upload-row edit-only">
          <button className="secondary" onClick={() => setEdit(true)}>
            แก้ไขรายละเอียด
          </button>
          <button
            className="text-button"
            onClick={() =>
              run(
                () => save("machine", { ...m, archived: !m.archived }, id),
                m.archived ? "นำเครื่องกลับมาแล้ว" : "ซ่อนเครื่องแล้ว ประวัติยังอยู่",
              )
            }
          >
            {m.archived ? "นำกลับมาใช้งาน" : "ซ่อนเครื่องนี้"}
          </button>
        </div>
        <div className="sticky-actions">
          <button
            className="primary wide"
            disabled={beginBusy || !!m.archived || gymsFor(entries).some((gym) => gym.id === m.gym && gym.archived)}
            onClick={begin}
          >
            <Plus size={18} />
            {draft
              ? draft.data.exercises.some(
                  (x: ExerciseLog) => x.machineId === id,
                )
                ? "บันทึกเซตวันนี้"
                : "เพิ่มเข้าการฝึกวันนี้"
              : "เริ่มฝึกท่านี้"}
          </button>
        </div>
      </div>
      {edit && (
        <MachineForm entry={e} close={() => setEdit(false)} onDeleted={close} />
      )}
      {confirmPhotoTrash && (shown || showingAnatomy) && (
        <Modal title="ลบรูปเครื่อง" close={() => setConfirmPhotoTrash(false)}>
          <div className="form">
            <p>{showingAnatomy ? "เพิ่มภาพสาธิตกลับได้จากหน้ารูปเครื่อง" : "รูปจะถูกย้ายเข้าถังขยะและกู้คืนได้ในหน้าตั้งค่า"}</p>
            <button className="danger" onClick={() => run(async () => {
              if (showingAnatomy) await setAnatomyMode("hidden");
              else if (shown) await trash(shown);
              setConfirmPhotoTrash(false);
              setPreviewId(null);
            }, "ลบรูปจากแถบแล้ว")}>ยืนยันลบรูป</button>
          </div>
        </Modal>
      )}
      {addVariant && (
        <MachineForm
          variantOf={e}
          close={() => setAddVariant(false)}
          onSaved={(id) => selectMachine(id)}
        />
      )}
      {session && (
        <SessionEditor
          id={session}
          focusMachine={id}
          close={() => setSession(null)}
        />
      )}
    </Modal>
  );
}
function normalizedExerciseName(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
}

function similarExerciseName(a: string, b: string) {
  const x = normalizedExerciseName(a);
  const y = normalizedExerciseName(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (Math.min(x.length, y.length) < 4) return false;
  if (x.includes(y) || y.includes(x)) return true;
  if (Math.abs(x.length - y.length) > 1) return false;
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  const mismatch = [...short].findIndex((char, i) => char !== long[i]);
  return mismatch < 0 ||
    short.slice(mismatch + (short.length === long.length ? 1 : 0)) === long.slice(mismatch + 1);
}

function MachineForm({
  entry,
  variantOf,
  close,
  onDeleted,
  onSaved,
  initialName,
  fixedGym,
  defaultGym,
}: {
  entry?: Entry;
  variantOf?: Entry;
  close: () => void;
  onDeleted?: () => void;
  onSaved?: (id: string, entry: Entry) => void;
  initialName?: string;
  fixedGym?: string;
  defaultGym?: string;
}) {
  const { run, entries, memberName } = useData(),
    m = entry?.data as Machine | undefined;
  const gyms = gymsFor(entries).filter((gym) => !gym.archived || gym.id === m?.gym);
  const [name, setName] = useState(m?.name ?? variantOf?.data.name ?? initialName ?? "");
  const [match, setMatch] = useState<Entry | null>(variantOf ?? null);
  const [distinct, setDistinct] = useState(false);
  const [saving, once] = useOnce();
  const base = m ?? (variantOf?.data as Machine | undefined);
  const [levels, setLevels] = useState<MuscleParticipation | undefined>();
  const [resetLevels, setResetLevels] = useState(false);
  const auto = { name, group: base?.group ?? "", catalogId: base?.catalogId };
  const shownLevels = levels ?? muscleParticipation(resetLevels ? auto : { ...base, ...auto });
  const [category, setCategory] = useState(base ? categoryOf(base) as string : "");
  const automatic = categoryOf(auto);
  const catalog = useCatalog();
  const linked = catalogIdOf(base);
  const suggestions = entry ? [] : exerciseCards(entries, entries.filter((e) =>
    e.kind === "machine" && !e.deleted && !isPendingMachine(e) &&
    [e.data.name, e.data.thai, ...(e.data.aliases ?? [])].some((alias) => alias && similarExerciseName(name, alias)),
  )).slice(0, 5);
  return (
    <Modal title={entry ? "แก้ไขเครื่อง" : "เพิ่มเครื่องหรือท่า"} close={close}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (suggestions.length && !match && !distinct) return;
          const matched = match?.data as Machine | undefined;
          // Typing the name again keeps the same exercise; clearing the box means it has none.
          const chosenCatalog = (text: string) => {
            if (!catalog || (!base && !text.trim())) return base?.catalogId;
            const item = catalog.find(({ th, en }) => text.trim() === `${th} · ${en}`);
            const id = item?.id ?? "";
            return id === (catalogIdOf({ name, group: "" }) ?? "") ? undefined : id;
          };
          void once(() => run(async () => {
            const saved = await save(
              "machine",
              {
                ...m,
                name: matched?.name ?? name.trim(),
                thai: matched?.thai ?? f.get("thai"),
                exerciseId: matched ? exerciseKey(matched) : m ? exerciseKey(m) : distinct ? uid() : undefined,
                aliases: matched?.aliases ?? m?.aliases,
                label: String(f.get("label")).trim(),
                gym: fixedGym ?? f.get("gym"),
                group: matched?.group ?? (base?.group === "Stretch" ? "Stretch" : base && (category || automatic) === categoryOf(base) ? base.group : legacyGroup(category || automatic)),
                category: matched ? matched.category : category && category !== automatic && category !== stretchCategory ? category : undefined,
                catalogId: matched ? matched.catalogId : chosenCatalog(String(f.get("catalog") ?? "")),
                record: matched?.record ?? base?.record,
                setup: f.get("setup"),
                cues: f.get("cues"),
                loadMode: f.get("loadMode"),
                muscles: resetLevels ? undefined : base?.muscles,
                trains: resetLevels ? undefined : base?.trains,
                muscleOverride: levels
                  ? { levels, editedBy: memberName || "บัญชีนี้", editedAt: new Date().toISOString() }
                  : resetLevels ? undefined : base?.muscleOverride,
              },
              entry?.id,
            );
            close();
            onSaved?.(saved.id, saved);
          }, "บันทึกเครื่องแล้ว"));
        }}
      >
        <div className="form-grid">
          <Field label="ชื่อท่า / เครื่อง">
            <input required name="name" value={name} readOnly={!!variantOf} onChange={(e) => {
              setName(e.target.value);
              setMatch(null);
              setDistinct(false);
            }} autoComplete="off" />
          </Field>
          <Field label="ชื่อที่เรียกภาษาไทย">
            <input name="thai" defaultValue={m?.thai} />
          </Field>
          <Field label="ฟิตเนส">
            <select name="gym" required disabled={!!fixedGym} defaultValue={fixedGym ?? m?.gym ??
              gyms.find((gym) => gym.id === defaultGym)?.id ?? gyms[0]?.id}>
              {!gyms.length && <option value="">เพิ่มยิมในหน้าตั้งค่าก่อน</option>}
              {gyms.map((gym) => <option key={gym.id} value={gym.id}>{gym.name}</option>)}
            </select>
          </Field>
          <Field label="หมวด (กล้ามเนื้อหลัก)">
            <select value={category || automatic} disabled={base?.group === "Stretch"} onChange={(e) => setCategory(e.target.value)}>
              {[...muscleIds, ...(base?.group === "Stretch" ? [stretchCategory] : [])].map((id) => (
                <option key={id} value={id}>{categoryLabel(id)}</option>
              ))}
            </select>
          </Field>
        </div>
        {suggestions.length > 0 && (
          <div className="notice match-question">
            <p>ใช่ท่านี้ไหม</p>
            <div className="chips">
              {suggestions.map((suggestion) => (
                <button key={suggestion.id} type="button" aria-pressed={match?.id === suggestion.id}
                  onClick={() => { setMatch(suggestion); setDistinct(false); }}>
                  ใช้ท่า {suggestion.data.name}
                </button>
              ))}
              <button type="button" aria-pressed={distinct} onClick={() => { setMatch(null); setDistinct(true); }}>
                สร้างเป็นท่าใหม่
              </button>
            </div>
          </div>
        )}
        {catalog && base?.group !== "Stretch" && (
          <Field label="ท่าในคลังสากล (ใช้แสดงวิธีทำละเอียด)">
            <input name="catalog" list="catalog-names" autoComplete="off" placeholder="พิมพ์ค้นหา หรือเว้นว่าง"
              defaultValue={catalog.filter(({ id }) => id === linked).map(({ th, en }) => `${th} · ${en}`)[0] ?? ""} />
            <datalist id="catalog-names">{catalog.filter(({ archived }) => !archived).map(({ id, th, en }) => <option key={id} value={`${th} · ${en}`} />)}</datalist>
          </Field>
        )}
        <Field label="ป้ายแยกเครื่อง (ถ้ามี)">
          <input name="label" defaultValue={m?.label} placeholder="เช่น เครื่องสีส้ม" />
        </Field>
        <Field label="วิธีนับน้ำหนัก">
          <select name="loadMode" defaultValue={m?.loadMode ?? "total"}>
            <option value="total">น้ำหนักรวม / ตามหน้าปัด</option>
            <option value="per-side">น้ำหนักข้างละ</option>
            <option value="assistance">น้ำหนักช่วย (ลบออกจากน้ำหนักตัว)</option>
            <option value="bodyweight">น้ำหนักตัว</option>
          </select>
        </Field>
        <details>
          <summary>กล้ามเนื้อที่ได้</summary>
          {!levels && !resetLevels && base?.muscleOverride && <p className="muted">แก้โดย {base.muscleOverride.editedBy} · {dateLabel(today(new Date(base.muscleOverride.editedAt)))}</p>}
          <div className="form-grid">
            {muscleIds.map((muscle) => <Field key={muscle} label={muscleLabels[muscle]}>
              <select value={shownLevels[muscle] ?? ""} onChange={(event) => {
                const value = event.target.value as MuscleLevel | "";
                const next = { ...shownLevels };
                if (value) next[muscle] = value;
                else delete next[muscle];
                setLevels(next);
              }}>
                <option value="">ไม่ระบุ</option>
                {muscleLevels.map((level) => <option key={level} value={level}>{muscleLevelLabels[level]}</option>)}
              </select>
            </Field>)}
          </div>
          {(levels || !resetLevels && (base?.muscleOverride || base?.trains || base?.muscles)) &&
            <button type="button" className="text-button" onClick={() => { setResetLevels(true); setLevels(undefined); }}>คืนค่าตามคลัง</button>}
        </details>
        <Field label="การตั้งเบาะ / เครื่อง">
          <textarea name="setup" defaultValue={m?.setup} />
        </Field>
        <Field label="วิธีเล่น / จุดที่ต้องระวัง">
          <textarea name="cues" defaultValue={m?.cues} />
        </Field>
        <div className="sticky-actions">
          {entry && (
            <button
              type="button"
              className="danger"
              onClick={() =>
                run(async () => {
                  await trash(entry.id);
                  close();
                  onDeleted?.();
                }, "ย้ายเครื่องเข้าถังขยะแล้ว", () => restoreEntry(entry.id))
              }
            >
              <Trash2 size={16} />
              ลบเครื่อง
            </button>
          )}
          {!!suggestions.length && !match && !distinct ? (
            // The question sits at the top of a long form, out of sight from this button.
            <button type="button" className="primary" onClick={(e) =>
              e.currentTarget.form?.querySelector(".match-question")?.scrollIntoView({ block: "center" })}>ตอบก่อนว่าใช่ท่าเดิมไหม</button>
          ) : <button className="primary" disabled={saving}>{saving ? "กำลังบันทึก…" : "บันทึกเครื่อง"}</button>}
        </div>
      </form>
    </Modal>
  );
}
/** Runs one save at a time, so a double tap cannot create the record twice. */
function useOnce() {
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  return [busy, async (action: () => Promise<unknown>) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await action();
    } finally {
      running.current = false;
      setBusy(false);
    }
  }] as const;
}
function StartSession({
  close,
  done,
  initial = [],
  initialTitle,
  initialNote,
  initialTargets,
  initialRoutine,
}: {
  close: () => void;
  done: (id: string) => void;
  initialRoutine?: { id?: string; data: { machineIds: string[]; targets?: Record<string, ExerciseTarget> } };
  initial?: string[];
  initialTitle?: string;
  initialNote?: string;
  initialTargets?: Record<string, ExerciseTarget>;
}) {
  const { entries, run, refresh } = useData(),
    [selection, setSelection] = useState(initial),
    [title, setTitle] = useState(initialTitle ?? (initial.length ? "ฝึกเวท" : "Upper Body")),
    [routineNote, setRoutineNote] = useState(initialNote ?? ""),
    [targets, setTargets] = useState(initialTargets ?? {}),
    [query, setQuery] = useState(""),
    [create, setCreate] = useState(false),
    [date, setDate] = useState(today()),
    [starting, once] = useOnce();
  const allMachines = entries.filter(
      (e) => e.kind === "machine" && !e.deleted && !e.data.archived && !isPendingMachine(e),
    );
  const gyms = gymsFor(entries).filter((gym) => !gym.archived);
  const [gym, setGym] = useState(() => {
    if (initialRoutine?.id?.startsWith("routine-home-") && gyms.some((item) => item.id === homeGym)) return homeGym;
    const recent = entries.filter((e) => e.kind === "session" && !e.deleted && e.data.status !== "draft")
      .sort((a, b) => b.data.date.localeCompare(a.data.date) || b.updatedAt.localeCompare(a.updatedAt));
    return [...allMachines.filter((e) => initial.includes(e.id)).map((e) => e.data.gym),
      ...recent.flatMap((e) => sessionGyms(entries, e.data))]
      .find((id) => gyms.some((gym) => gym.id === id)) ?? gyms[0]?.id ?? "";
  });
  // A portable card chosen for this workout (e.g. by a program) stays listed even when its card names another gym.
  const machines = allMachines.filter((e) => e.data.gym === gym ||
    (portableExercise(e) && (e.data.gym === noGym || selection.includes(e.id))));
  const selectedMachines = selection.filter((id) => machines.some((m) => m.id === id));
  const routines = entries.filter((e) => e.kind === "routine" && !e.deleted && !isObsoleteHomeRoutine(e));
  const [routineId, setRoutineId] = useState<string | null>(null);
  const [gaps, setGaps] = useState<ReturnType<typeof routineAtGym>["gaps"]>([]);
  // A program never loses an exercise quietly: each one maps to this gym's machine or is listed as missing.
  function applyRoutine(r: { id?: string; data: { machineIds: string[]; targets?: Record<string, ExerciseTarget> } }, at: string) {
    const { picked, gaps } = routineAtGym(entries, r.data.machineIds, at);
    const planned = r.data.targets ?? {};
    setRoutineId(r.id ?? null);
    setGaps(gaps);
    setSelection(picked.map((p) => p.id));
    setTargets(Object.fromEntries(picked.filter((p) => planned[p.from]).map((p) => [p.id, planned[p.from]])));
  }
  useEffect(() => {
    if (initialRoutine && gym) applyRoutine(initialRoutine, gym);
  }, []);
  const addGap = (gap: (typeof gaps)[number]) => void run(async () => {
    const made = await createMachineAtGym(gap.source!, gym);
    const r = routines.find((item) => item.id === routineId) ?? initialRoutine;
    const planned = r?.data.targets?.[gap.from];
    setGaps((current) => current.filter((item) => item !== gap));
    setSelection((current) => current.includes(made.id) ? current : [...current, made.id]);
    if (planned) setTargets((current) => ({ ...current, [made.id]: planned }));
  }, "เพิ่มเครื่องที่ยิมนี้แล้ว");
  return (
    <Modal title="เริ่มฝึก" close={close}>
      <div className="form">
        <div className="form-grid">
          <Field label="ชื่อครั้งฝึก">
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="วันที่ฝึก">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <Field label="ยิมที่ฝึก">
            <select value={gym} onChange={(e) => {
              setGym(e.target.value);
              const r = routines.find((item) => item.id === routineId);
              if (r) applyRoutine(r, e.target.value);
              else setSelection([]);
            }}>
              {!gyms.length && <option value="">เพิ่มยิมในหน้าตั้งค่าก่อน</option>}
              {gyms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="chips">
          {["Upper Body", "Lower Body", "Full Body"].map((t) => (
            <button
              key={t}
              onClick={() => {
                setTitle(t);
                setRoutineNote("");
                setTargets({});
                setRoutineId(null);
                setGaps([]);
                setSelection(
                  machines
                    .filter(
                      (e) =>
                        e.data.gym === gym && !isStretch(e.id) && (t === "Full Body" ||
                          (t === "Lower Body"
                            ? [...legMuscles, "abdominals"].includes(categoryOf(e.data))
                            : !legMuscles.includes(categoryOf(e.data)))),
                    )
                    .map((e) => e.id),
                );
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="chips">
          {routines.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setTitle(r.data.title);
                setRoutineNote(r.data.note ?? "");
                const routineMachines = allMachines.filter((machine) =>
                  r.data.machineIds.includes(machine.id) && gyms.some((item) => item.id === machine.data.gym));
                const home = r.id.startsWith("routine-home-") && gyms.some((item) => item.id === homeGym);
                const routineGym = home ? homeGym : routineMachines.find((machine) => machine.data.gym === gym)?.data.gym ??
                  routineMachines.find((machine) => machine.data.gym !== noGym)?.data.gym ?? gym;
                setGym(routineGym);
                applyRoutine(r, routineGym);
              }}
            >
              {r.data.title}
            </button>
          ))}
        </div>
        {routineNote && <p className="notice preserve">{routineNote}</p>}
        {gaps.map((gap) => (
          <div className="notice warning" key={gap.from} role="alert">
            <p>
              <strong>{gap.name}</strong>{" "}
              {gap.reason === "missing" ? `ยังไม่มีเครื่องที่ ${gymName(entries, gym)}` :
                gap.reason === "retired" ? "เครื่องในโปรแกรมถูกเก็บเข้าคลังหรือลบแล้ว" : "ไม่พบเครื่องที่โปรแกรมอ้างถึง"}
            </p>
            <div className="upload-row">
              {gap.source && <button type="button" className="secondary" onClick={() => addGap(gap)}>สร้างเครื่องที่นี่</button>}
              <button type="button" className="text-button" onClick={() => setGaps((current) => current.filter((item) => item !== gap))}>
                ข้ามท่านี้ / เลือกเครื่องอื่นจากรายการ
              </button>
            </div>
          </div>
        ))}
        <p>เลือกท่าตามลำดับที่จะเล่น</p>
        <input aria-label="ค้นหาท่าที่จะเลือก" placeholder="ค้นหาท่า" value={query} onChange={(e) => setQuery(e.target.value)} />
        {machines.filter((e) => selection.includes(e.id) ||
          `${e.data.name} ${e.data.thai}`.toLowerCase().includes(query.trim().toLowerCase())).map((e) => (
          <label className="select-row" key={e.id}>
            <input
              type="checkbox"
              checked={selection.includes(e.id)}
              onChange={() =>
                setSelection((s) =>
                  s.includes(e.id)
                    ? s.filter((id) => id !== e.id)
                    : [...s, e.id],
                )
              }
            />
            <span>
              {e.data.name}
              <small>
                {[gymName(entries, e.data.gym), e.data.label, e.data.thai,
                  targets[e.id] && targetText(targets[e.id])].filter(Boolean).join(" · ")}
              </small>
            </span>
            {selection.includes(e.id) && <b>{selection.indexOf(e.id) + 1}</b>}
          </label>
        ))}
        <MissingGymMachines key={gym} gym={gym} entries={entries} choose={(picked) =>
          setSelection((current) => current.includes(picked.id) ? current : [...current, picked.id])
        } />
        {gym && <CatalogSearch query={query} gym={gym} choose={(picked) =>
          setSelection((current) => current.includes(picked.id) ? current : [...current, picked.id])} />}
        {gym && query.trim() && <button className="secondary" onClick={() => setCreate(true)}>+ สร้างท่าใหม่ «{query.trim()}»</button>}
        <button
          className="primary wide"
          disabled={starting || !selectedMachines.length || !date || !title}
          onClick={() =>
            void once(() => run(async () => {
              const e = await save(
                "session",
                newSession(title, selectedMachines, entries, date, gym, targets),
              );
              await refresh();
              done(e.id);
            }))
          }
        >
          เริ่มบันทึก {selectedMachines.length} ท่า <ArrowUpRight size={18} />
        </button>
      </div>
      {create && <MachineForm initialName={query.trim()} fixedGym={gym} close={() => setCreate(false)}
        onSaved={(id) => setSelection((previous) => previous.includes(id) ? previous : [...previous, id])} />}
    </Modal>
  );
}
const defaultShortcut = "LillyRest";

function launchRestShortcut(name: string, seconds: number) {
  const params = new URLSearchParams({ name, input: "text", text: String(seconds) });
  location.href = `shortcuts://run-shortcut?${params}`;
}

function RestShortcutSettings() {
  const [enabled, setEnabled] = useState(() => readRestPreference("rest-shortcuts-enabled") === "true");
  const [name, setName] = useState(() => readRestPreference("rest-shortcut-name") ?? defaultShortcut);
  return (
    <section className="panel">
      <h2>ตัวจับเวลาพักบน iPhone</h2>
      <label className="check-label">
        <input type="checkbox" checked={enabled} onChange={(e) => {
          setEnabled(e.target.checked);
          writeRestPreference("rest-shortcuts-enabled", String(e.target.checked));
        }} />
        ใช้ตัวจับเวลา iPhone (Shortcuts)
      </label>
      <Field label="ชื่อคำสั่งลัด">
        <input value={name} maxLength={80} onChange={(e) => {
          setName(e.target.value);
          writeRestPreference("rest-shortcut-name", e.target.value.trim() || defaultShortcut);
        }} />
      </Field>
      <ol>
        <li>ในแอปคำสั่งลัด สร้างคำสั่งลัดชื่อ {name.trim() || defaultShortcut}</li>
        <li>เพิ่มการทำงาน “เริ่มตัวจับเวลา” และใช้ “อินพุตคำสั่งลัด” เป็นระยะเวลา หน่วยวินาที</li>
        <li>กดทดสอบบน iPhone แล้วกลับมาที่ Lilly Training</li>
      </ol>
      <button type="button" className="secondary" onClick={() => launchRestShortcut(name.trim() || defaultShortcut, 5)}>
        ทดสอบ 5 วินาที
      </button>
    </section>
  );
}

function readRestPreference(name: string) {
  try { return localStorage.getItem(viewStorageKey(name)); } catch { return null; }
}

function writeRestPreference(name: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(viewStorageKey(name));
    else localStorage.setItem(viewStorageKey(name), value);
  } catch { /* The in-page timer still works. */ }
}

const defaultRest = () => Number(readRestPreference("rest-default") ?? 90);
const autoRest = () => readRestPreference("rest-auto") !== "false";
const showRpe = () => readRestPreference("show-rpe") === "true";
let restSound: AudioContext | undefined;
function startRest(sessionId: string, seconds: number) {
  if (!seconds) return;
  try {
    // Sound is only allowed after a tap, so the context is opened while the set is being confirmed.
    if (readRestPreference("rest-sound") !== "false" && "AudioContext" in window) {
      restSound ??= new AudioContext();
      void restSound.resume();
    }
  } catch { /* The visible timer still works. */ }
  // Stored first, so a timer that is re-drawn at this moment still picks it up.
  writeRestPreference(`rest:${sessionId}`, String(Date.now() + seconds * 1000));
  window.dispatchEvent(new CustomEvent("lilly-rest", { detail: { sessionId, seconds } }));
}
function restBeep(cue: RestCue) {
  if (!restSound || document.hidden || readRestPreference("rest-sound") === "false" ||
    readRestPreference(cueKeys[cue]) === "false") return;
  try { playCue(restSound, cue); } catch { /* The visible timer still works. */ }
}
const restChoices = [0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const restText = (seconds: number) => !seconds ? "ไม่จับเวลา" :
  seconds < 60 ? `${seconds} วิ` : `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")} นาที`;

/** Choices that follow the device, not the account. */
function WorkoutPreferences() {
  const [auto, setAuto] = useState(autoRest);
  const [rest, setRest] = useState(defaultRest);
  const [rpe, setRpe] = useState(showRpe);
  const [sound, setSound] = useState(() => readRestPreference("rest-sound") !== "false");
  const [cues, setCues] = useState(() => Object.fromEntries((Object.keys(cueKeys) as RestCue[])
    .map((cue) => [cue, readRestPreference(cueKeys[cue]) !== "false"])) as Record<RestCue, boolean>);
  return (
    <section className="panel">
      <h2>การบันทึกเวท</h2>
      <div className="preference-list">
        <label className="check-label">
          <input type="checkbox" checked={auto} onChange={(e) => {
            setAuto(e.target.checked);
            writeRestPreference("rest-auto", String(e.target.checked));
          }} />
          จับเวลาพักเองเมื่อกดเสร็จเซต
        </label>
        <Field label="เวลาพักเริ่มต้น">
          <select value={rest} disabled={!auto} onChange={(e) => {
            setRest(Number(e.target.value));
            writeRestPreference("rest-default", e.target.value);
          }}>
            {restChoices.map((seconds) => <option key={seconds} value={seconds}>{restText(seconds)}</option>)}
          </select>
        </Field>
        <label className="check-label">
          <input type="checkbox" checked={sound} onChange={(e) => {
            setSound(e.target.checked);
            writeRestPreference("rest-sound", String(e.target.checked));
          }} />
          เสียงตัวจับเวลาพัก (ขณะเปิดแอปอยู่บนจอ)
        </label>
        {sound && (
          <div className="sound-cues">
            {([["soon", "ติ๊ง เมื่อเหลือ 10 วิ"], ["end", "ติ๊ง-ติ๊ง เมื่อหมดเวลา"], ["over", "ติ๊ง ทุก 30 วิ เมื่อพักเกินเวลา"]] as const).map(([cue, text]) => (
              <label className="check-label" key={cue}>
                <input type="checkbox" checked={cues[cue]} onChange={(e) => {
                  setCues({ ...cues, [cue]: e.target.checked });
                  writeRestPreference(cueKeys[cue], String(e.target.checked));
                }} />
                {text}
              </label>
            ))}
            <button type="button" className="secondary" onClick={() => {
              try {
                restSound ??= new AudioContext();
                void restSound.resume();
                playCue(restSound, "end");
              } catch { /* No sound on this browser. */ }
            }}>ทดสอบเสียง</button>
            <small className="muted">iPhone: ดังเฉพาะตอนแอปเปิดอยู่บนจอ และอาจไม่ดังถ้าเปิดสวิตช์เงียบ</small>
          </div>
        )}
        <label className="check-label">
          <input type="checkbox" checked={rpe} onChange={(e) => {
            setRpe(e.target.checked);
            writeRestPreference("show-rpe", String(e.target.checked));
          }} />
          แสดงช่อง RPE (ความหนัก 6–10)
        </label>
      </div>
    </section>
  );
}

function RestTimer({ sessionId }: { sessionId: string }) {
  const key = `rest:${sessionId}`;
  const [end, setEnd] = useState(() => Number(readRestPreference(key)) || null);
  const [now, setNow] = useState(Date.now);
  const seconds = end === null ? 0 : Math.ceil((end - now) / 1000);
  const expired = end !== null && end <= now;
  function updateEnd(value: number | null) {
    stage.current = value === null ? 0 : restStage(value, Date.now());
    writeRestPreference(key, value === null ? null : String(value));
    setNow(Date.now());
    setEnd(value);
  }
  useEffect(() => {
    const start = (event: Event) => {
      const { sessionId: target, seconds: rest } = (event as CustomEvent<{ sessionId: string; seconds: number }>).detail;
      if (target === sessionId) updateEnd(Date.now() + rest * 1000);
    };
    window.addEventListener("lilly-rest", start);
    return () => window.removeEventListener("lilly-rest", start);
  }, [sessionId]);
  // The stage already announced; a cue plays only when its moment has just passed on screen.
  const stage = useRef(end === null ? 0 : restStage(end, Date.now()));
  useEffect(() => {
    if (end === null) { stage.current = 0; return; }
    const cue = restCue(end, now, stage.current);
    stage.current = restStage(end, now);
    if (cue) restBeep(cue);
  }, [end, now]);
  useEffect(() => {
    if (!end) return;
    const tick = () => setNow(Date.now());
    const t = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, [end]);
  return (
    <div className="rest-timer" data-state={!end ? "idle" : expired ? "expired" : seconds <= 10 ? "soon" : "running"}>
      <Timer size={17} />
      <span className="sr-only" role="status">{expired ? "หมดเวลาพัก เริ่มเซ็ตถัดไปได้" : ""}</span>
      <span>
        {expired
          ? `หมดเวลาพัก — เริ่มเซ็ตถัดไป +${Math.floor(Math.abs(seconds) / 60)}:${(Math.abs(seconds) % 60).toString().padStart(2, "0")}`
          : end
          ? `พัก ${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`
          : "จับเวลาพัก"}
      </span>
      {!end && [60, 90, 120].map((n) => (
        <button
          key={n}
          onClick={() => {
            updateEnd(Date.now() + n * 1000);
            if (readRestPreference("rest-shortcuts-enabled") === "true")
              launchRestShortcut(readRestPreference("rest-shortcut-name") || defaultShortcut, n);
          }}
        >
          {n}วิ
        </button>
      ))}
      {end && !expired && ([[-15, "ลด 15 วิ"], [15, "เพิ่ม 15 วิ"]] as const).map(([change, label]) => (
        <button key={change} aria-label={label} onClick={() => updateEnd(Math.max(Date.now(), end + change * 1000))}>
          {change > 0 ? "+15" : "−15"}
        </button>
      ))}
      {end && (
        <button onClick={() => updateEnd(null)} aria-label="ปิดตัวจับเวลา">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
function CardioPage({ openReport = false, nutritionUser }: { openReport?: boolean; nutritionUser?: string | null }) {
  const { entries, notify, run, copy: copyOut } = useData(),
    [storedWeek, setWeek] = useRememberedView("cardio-week", weekOf(today())),
    [date, setDate] = useState(today()),
    [reportWeek, setReportWeek] = useState(weekOf(today())),
    [withWeights, setWithWeights] = useState(true),
    [editId, setEditId] = useRememberedView("cardio-edit"),
    [copy, setCopy] = useState(openReport);
  const [withNutrition, setWithNutrition] = useState(false);
  const [nutritionText, setNutritionText] = useState("");
  useEffect(() => {
    let active = true;
    setNutritionText("");
    if (copy && withNutrition && nutritionUser) void nutritionReport(nutritionUser, date).then((value) => {
      if (active) setNutritionText(value);
    }).catch(() => {
      if (active) notify("เปิดสรุปโภชนาการไม่ได้");
    });
    return () => { active = false; };
  }, [copy, withNutrition, nutritionUser, date]);
  const week = storedWeek ?? weekOf(today());
  const edit = editId === "new" ? null :
    entries.find((e) => e.id === editId && e.kind === "cardio" && !e.deleted);
  const setEdit = (entry: Entry | null | undefined) =>
    setEditId(entry === undefined ? null : entry?.id ?? "new");
  useEffect(() => setCopy(openReport), [openReport]);
  const pickReportDate = (d: string) => {
    setDate(d);
    // Use the credited week of that day's logs so catch-up walks are reported correctly.
    const credited = entries.find(
      (e) =>
        e.kind === "cardio" &&
        !e.deleted &&
        e.data.status === "confirmed" &&
        e.data.date === d,
    )?.data.week;
    setReportWeek(credited ?? weekOf(d));
  };
  const settings =
      entries.find((e) => e.id === "settings-main" && !e.deleted)?.data ?? {},
    goal = settings.cardioGoal ?? 150,
    totals = cardioTotals(entries, week);
  const logs = entries
    .filter(
      (e) =>
        e.kind === "cardio" &&
        !e.deleted &&
        e.data.week === week,
    )
    .sort((a, b) => b.data.date.localeCompare(a.data.date));
  const message = coachMessage(
    entries,
    date,
    reportWeek,
    goal,
    false,
    withWeights,
  ) + (nutritionText ? `\n\n${nutritionText}` : "");
  const mix = cardioMix(logs, goal * 60);
  return (
    <>
      <Header title="Cardio" subtitle="รอบสัปดาห์อาทิตย์–เสาร์ · เวลาไทย">
        <button className="primary" onClick={() => setEdit(null)}>
          <Plus size={18} />
          บันทึกคาร์ดิโอ
        </button>
      </Header>
      <div className="toolbar">
        <div className="week-select">
          <button
            className="icon"
            aria-label="สัปดาห์ก่อน"
            onClick={() => setWeek(addDays(week, -7))}
          >
            <ArrowLeft size={18} />
          </button>
          <span>
            {dateLabel(week)} – {dateLabel(addDays(week, 6))}
          </span>
          <button
            className="icon"
            aria-label="สัปดาห์ถัดไป"
            onClick={() => setWeek(addDays(week, 7))}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="cardio-grid">
        <section className="hero">
          <div className="eyebrow light">
            คาร์ดิโอสะสม ·{" "}
            {weekOf(today()) === week ? "สัปดาห์นี้ · " : ""}
            {dateLabel(week)} – {dateLabel(addDays(week, 6))}
          </div>
          <div className="hero-main">
            <div>
              <h2>
                {Math.floor(totals.seconds / 60)}
                <span> นาที {totals.seconds % 60} วิ</span>
              </h2>
              <p>
                จากเป้าหมาย {goal} นาที · {totals.count} รายการ
              </p>
            </div>
            <div className="ring cardio-mix-ring" style={{ background: mix.background }}>
              <div><strong>{mix.percent.toFixed(1)}<small>%</small></strong><span>ของเป้าหมาย</span></div>
            </div>
          </div>
          <dl className="cardio-mix-legend">
            {mix.groups.map(({ label, color, seconds }) => (
              <div key={label}>
                <dt><span style={{ background: color }} aria-hidden="true" />{label}</dt>
                <dd>{duration(seconds)}</dd>
              </div>
            ))}
          </dl>
          <div className="hero-bottom">
            <span>
              <Target size={16} />
              {totals.seconds >= goal * 60
                ? `เกินเป้า ${duration(totals.seconds - goal * 60)}`
                : `เหลือ ${duration(goal * 60 - totals.seconds)}`}
            </span>
          </div>
        </section>
        <section className="coach-intro">
          <span className="icon-disc">
            <Copy size={22} />
          </span>
          <h3>รายงานเทรนเนอร์</h3>
          <p>คาร์ดิโอ ยอดสะสมรอบสัปดาห์ และท่าเวทของวันนั้น พร้อมคัดลอก</p>
          <button
            className="secondary"
            onClick={() => {
              pickReportDate(today());
              setCopy(true);
            }}
          >
            สร้างข้อความ <ArrowUpRight size={17} />
          </button>
        </section>
      </div>
      <div className="section-title">
        <div>
          <h2>ล็อกในรอบนี้</h2>
          <p>วันที่เล่นจริงแยกจากรอบที่นับได้ เพื่อบันทึกการชดเชย</p>
        </div>
        <span className="tag">
          {totals.distance.toFixed(2)} กม.
          {totals.unknownDistance ? " ที่ทราบ" : ""}
        </span>
      </div>
      <div className="log-list">
        {logs.map((e) => (
          <button key={e.id} className="cardio-row" onClick={() => setEdit(e)}>
            <span
              className={`activity-disc ${e.data.activity.includes("มวย") ? "boxing" : ""}`}
            >
              {activityEmoji(e.data.activity)}
            </span>
            <div className="cardio-info">
              <strong>{e.data.activity}</strong>
              <small>
                {dateLabel(e.data.date)}
                {weekOf(e.data.date) !== e.data.week ? " · ชดเชยข้ามรอบ" : ""}
              </small>
              <small>{e.data.note}</small>
            </div>
            <div className="cardio-values">
              <strong>{duration(e.data.seconds)}</strong>
              <small>
                {e.data.distance !== null
                  ? `${e.data.distance} กม.`
                  : "ไม่ได้บันทึกระยะ"}
                {cardioPace(e.data) && ` · pace ${cardioPace(e.data)}`}{" "}
                · {e.data.status === "confirmed" ? "ยืนยันแล้ว" : "รอตรวจ"}
              </small>
            </div>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
      {!logs.length && (
        <Empty
          text="ยังไม่มีรายการในสัปดาห์นี้"
          action={
            <button className="secondary" onClick={() => setEdit(null)}>
              บันทึกรายการแรก
            </button>
          }
        />
      )}
      <div className="notice">
        วงกลมและยอดรวมใช้เฉพาะรายการที่ยืนยันแล้วตามสัปดาห์ที่เลือกให้นับ
      </div>
      {edit !== undefined && (
        <CardioForm
          key={editId}
          entry={edit ?? undefined}
          close={() => setEdit(undefined)}
        />
      )}{" "}
      {copy && (
        <Modal title="ข้อความส่งเทรนเนอร์" close={() => setCopy(false)}>
          <div className="form">
            <div className="form-grid">
              <Field label="วันที่ที่ต้องการรายงาน">
                <input
                  type="date"
                  value={date}
                  max={today()}
                  onChange={(e) => pickReportDate(e.target.value)}
                />
              </Field>
              <Field label="นับยอดของรอบ (เริ่มวันอาทิตย์)">
                <input
                  type="date"
                  value={reportWeek}
                  onChange={(e) =>
                    e.target.value && setReportWeek(weekOf(e.target.value))
                  }
                />
              </Field>
            </div>
            <label className="check-label">
              <input
                type="checkbox"
                checked={withWeights}
                onChange={(e) => setWithWeights(e.target.checked)}
              />
              ใส่สรุปท่าเวทของวันนั้นด้วย
            </label>
            {nutritionUser && <label className="check-label">
              <input type="checkbox" checked={withNutrition} onChange={(event) => setWithNutrition(event.target.checked)} />
              ใส่สรุปโภชนาการของวันนั้นด้วย
            </label>}
            <textarea
              className="coach-text"
              aria-label="ข้อความส่งเทรนเนอร์"
              value={message}
              readOnly
            />
            <button
              className="primary wide"
              onClick={() =>
                copyOut(message, "คัดลอกแล้ว พร้อมส่งให้โค้ช")
              }
            >
              <Copy size={17} />
              คัดลอกข้อความ
            </button>
            <button
              className="text-button"
              onClick={() => {
                download(
                  new Blob([message], { type: "text/plain;charset=utf-8" }),
                  `coach-${date}.txt`,
                );
                notify("ดาวน์โหลดข้อความแล้ว");
              }}
            >
              <Download size={16} />
              ดาวน์โหลดข้อความ
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function CardioForm({ entry, close }: { entry?: Entry; close: () => void }) {
  const draft = useFormDraft("cardio", entry);
  const form = useRef<HTMLFormElement>(null);
  const [revision, setRevision] = useState(0);
  const { entries, run, notify, readOnly } = useData(),
    c = entry?.data as Cardio | undefined,
    [date, setDate] = useState(draft.initial.date ?? c?.date ?? today()),
    [weekOverride, setWeekOverride] = useState<string | null>(
      draft.initial.weekOverride === "auto" ? null :
        draft.initial.weekOverride ?? (c && c.date && c.week !== weekOf(c.date) ? c.week : null),
    ),
    [confirmed, setConfirmed] = useState(draft.initial.verified === undefined ? !c || c.status === "confirmed" : draft.initial.verified === "true"),
    [time, setTime] = useState(draft.initial.time ?? (c ? timeInput(c.seconds) : "")),
    [activity, setActivity] = useState(draft.initial.activity ?? c?.activity ?? "เดินลู่วิ่ง"),
    [walkGoal, setWalkGoal] = useState(draft.initial.walk === undefined ? c?.walkGoal ?? true : draft.initial.walk === "true"),
    [distance, setDistance] = useState(draft.initial.distance ?? c?.distance?.toString() ?? ""),
    [photoId, setPhotoId] = useState<string | undefined>(draft.initial.photoId ?? c?.photoId),
    [ocr, setOcr] = useState<Blob | null>(null),
    [saving, setSaving] = useState(false),
    [duplicateId, setDuplicateId] = useState(""),
    [allowDuplicate, setAllowDuplicate] = useState(false);
  const edited = useRef(false);
  function persist() {
    if (!form.current || !edited.current) return;
    draft.write({
      ...draft.read(form.current), date, time, activity, distance,
      verified: String(confirmed), walk: String(walkGoal),
      weekOverride: weekOverride ?? "auto",
      ...(photoId && { photoId }),
    });
  }
  useEffect(persist, [date, time, activity, distance, confirmed, walkGoal, weekOverride, photoId]);
  const actualWeek = date ? weekOf(date) : "";
  const week = weekOverride ?? actualWeek;
  const goal = entries.find((e) => e.id === "settings-main" && !e.deleted)?.data.cardioGoal ?? 150;
  const savedPace = c?.speed ? formatPace(c.speed) : "";
  let averagePace: string | null = null;
  try {
    averagePace = cardioPace({ activity, seconds: parseTime(time), distance: Number(distance) || null, speed: null });
  } catch {
    // An incomplete duration has no pace.
  }
  let previewSeconds: number | null = null;
  if (week && date && weekOf(week) === week) {
    try {
      const seconds = parseTime(time);
      previewSeconds = cardioTotals(entries.filter((e) => e.id !== entry?.id), week).seconds +
        (confirmed ? seconds : 0);
    } catch {
      // An incomplete duration has no preview.
    }
  }
  useEffect(() => {
    setDuplicateId("");
    setAllowDuplicate(false);
  }, [date, time, distance, activity]);
  const upload = async (f?: File) => {
    if (!f) return;
    await run(async () => {
      const id = await addPhoto(f, `หลักฐาน ${date}`);
      edited.current = true;
      setPhotoId(id);
      if (entry && c) {
        // A photo added to a saved log is attached right away; the numbers stay as they are.
        await attachPhoto(id);
        return;
      }
      setOcr(f);
    }, entry ? "แนบรูปติดล็อกแล้ว ตัวเลขเดิมไม่เปลี่ยน" : undefined);
  };
  async function attachPhoto(id: string) {
    const current = (await allEntries()).find((x) => x.id === entry!.id && !x.deleted);
    if (!current) throw Error("ไม่พบล็อกนี้แล้ว");
    await save("cardio", { ...current.data, photoId: id }, entry!.id);
  }
  const unsavedPhoto = entry && photoId && photoId !== c?.photoId;
  usePastedImage(form, upload);
  return (
    <Modal title={readOnly ? "ล็อกคาร์ดิโอ" : entry ? "แก้ไขล็อกคาร์ดิโอ" : "บันทึกคาร์ดิโอ"} close={close}>
      <form
        ref={form}
        key={revision}
        className="form"
        onChange={() => { edited.current = true; persist(); }}
        onSubmit={(e) => {
          e.preventDefault();
          if (saving) return;
          const f = new FormData(e.currentTarget);
          void run(async () => {
            setSaving(true);
            try {
              const seconds = parseTime(time);
              const data: Cardio = {
                date,
                week,
                activity,
                seconds,
                distance: distance === "" ? null : Number(distance),
                // Untouched text keeps the exact stored speed instead of one rounded to a second of pace.
                speed: String(f.get("pace") ?? "") === savedPace ? c?.speed ?? null : parsePace(String(f.get("pace") ?? "")),
                incline: number(f.get("incline")),
                kcal: number(f.get("kcal")),
                status: f.get("confirmed") ? "confirmed" : "review",
                walkGoal,
                note: String(f.get("note") ?? ""),
                photoId,
                source: c?.source,
                sourceId: c?.sourceId,
              };
              if (!date || !week) throw Error("เลือกวันที่และรอบสัปดาห์");
              if (data.status === "confirmed" && date > today())
                throw Error("ผลที่ทำแล้วต้องไม่เป็นวันที่ในอนาคต");
              if (
                weekOf(week) !== week &&
                !(c && c.week === week && date < "2026-11-01")
              )
                throw Error("วันเริ่มรอบต้องเป็นวันอาทิตย์");
              if (
                [data.distance, data.speed, data.incline, data.kcal].some(
                  (n) => n !== null && (!Number.isFinite(n) || n < 0),
                )
              )
                throw Error("ตัวเลขต้องไม่ติดลบ");
              const duplicate = entries.find(
                (x) =>
                  x.kind === "cardio" &&
                  !x.deleted &&
                  x.id !== entry?.id &&
                  x.data.date === date &&
                  x.data.seconds === seconds &&
                  x.data.activity === activity &&
                  x.data.distance === data.distance,
              );
              if (duplicate && !allowDuplicate) {
                setDuplicateId(duplicate.id);
                throw Error(
                  "พบรายการคล้ายกันแล้ว ถ้าเป็นคนละครั้งให้ยืนยันช่องรายการซ้ำก่อนบันทึก",
                );
              }
              await save("cardio", data, entry?.id);
              draft.clear();
              close();
              notify("บันทึกคาร์ดิโอแล้ว ยอดและข้อความโค้ชอัปเดตแล้ว");
            } finally {
              setSaving(false);
            }
          });
        }}
      >
        <fieldset className="form-lock" disabled={readOnly}>
        {Object.keys(draft.initial).length > 0 && (
          <div className="notice">
            เปิดแบบร่างที่กรอกค้างไว้แล้ว
            <button type="button" className="text-button" onClick={() => {
              edited.current = false;
              draft.discard();
              setDate(c?.date ?? today());
              setWeekOverride(c?.date && c.week !== weekOf(c.date) ? c.week : null);
              setTime(c ? timeInput(c.seconds) : "");
              setActivity(c?.activity ?? "เดินลู่วิ่ง");
              setWalkGoal(c?.walkGoal ?? true);
              setDistance(c?.distance?.toString() ?? "");
              setConfirmed(!c || c.status === "confirmed");
              setPhotoId(c?.photoId);
              setRevision((n) => n + 1);
            }}>ทิ้งแบบร่าง</button>
          </div>
        )}
        <div className="upload-drop edit-only">
          <ImagePlus size={26} />
          <h3>{entry ? "+ เพิ่มรูปหน้าจอเครื่อง" : "เริ่มจากรูปหน้าจอเครื่องได้เลย"}</h3>
          <p>{entry ? "รูปจะบันทึกติดล็อกนี้ทันที ตัวเลขเดิมไม่เปลี่ยน" : "อ่านตัวเลขในเครื่องนี้ แล้วตรวจให้ตรงก่อนยืนยัน · วางรูปที่คัดลอกไว้ได้เลย"}</p>
          <div className="upload-row">
            <label className="secondary">
              <Camera size={17} />
              ถ่ายรูป
              <input
                hidden
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => upload(e.target.files?.[0])}
              />
            </label>
            <label className="secondary">
              <ImagePlus size={17} />
              เลือกรูป
              <input
                hidden
                type="file"
                accept="image/*"
                onChange={(e) => upload(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>
        {unsavedPhoto && !readOnly && (
          <div className="notice warning" role="alert">
            <p>รูปนี้ยังไม่ได้บันทึกติดล็อก เครื่องอื่นจะไม่เห็น</p>
            <button type="button" className="secondary" onClick={() =>
              run(() => attachPhoto(photoId!), "แนบรูปติดล็อกแล้ว ตัวเลขเดิมไม่เปลี่ยน")}>บันทึกรูปนี้ติดล็อก</button>
          </div>
        )}
        {photoId && (
          <div className="evidence-preview">
            <Photo id={photoId} alt="หลักฐานคาร์ดิโอ" />
            <button
              type="button"
              className="text-button edit-only"
              onClick={() =>
                run(async () => {
                  const b = await photoBlob(photoId);
                  if (b) setOcr(b);
                })
              }
            >
              {entry ? "อ่านตัวเลขจากรูปเพื่อเทียบ" : "ครอปและอ่านรูปอีกครั้ง"}
            </button>
          </div>
        )}
        <div className="form-grid">
          <Field label="วันที่ออกกำลังกายจริง">
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <Field label="กิจกรรม">
            <select
              value={activity}
              onChange={(e) => {
                setActivity(e.target.value);
                setWalkGoal(["เดิน", "เดินลู่วิ่ง"].includes(e.target.value));
              }}
            >
              {[
                "เดินลู่วิ่ง",
                "เดิน",
                "วิ่ง",
                "ต่อยมวย",
                "ปั่นจักรยาน",
                "แบดมินตัน",
                "คาร์ดิโออื่น ๆ",
              ].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="เวลา mm:ss หรือ hh:mm:ss">
            <input
              required
              placeholder="เช่น 34:09 หรือ 2:01:14"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </Field>
          <Field label="ระยะทาง (กม.) · ไม่ทราบเว้นว่าง">
            <input
              type="number"
              min="0"
              step="0.001"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
            />
          </Field>
          <Field label="Pace (นาที:วินาที ต่อ กม.)">
            <input
              name="pace"
              type="text"
              autoComplete="off"
              placeholder={averagePace ? `เฉลี่ย ${averagePace} จากระยะและเวลา` : "เช่น 7:30"}
              defaultValue={draft.initial.pace ?? savedPace}
            />
          </Field>
          <Field label="ความชัน (%)">
            <input
              name="incline"
              type="number"
              min="0"
              step="0.1"
              defaultValue={draft.initial.incline ?? c?.incline ?? ""}
            />
          </Field>
          <Field label="พลังงานตามเครื่อง (kcal)">
            <input
              name="kcal"
              type="number"
              min="0"
              step="1"
              defaultValue={draft.initial.kcal ?? c?.kcal ?? ""}
            />
          </Field>
          <Field label="นับให้รอบเริ่มวันอาทิตย์">
            <input
              type="date"
              required
              value={week}
              onChange={(e) => setWeekOverride(e.target.value === actualWeek ? null : e.target.value)}
            />
          </Field>
        </div>
        {date && week && week !== actualWeek && (
          <div className="notice">
            ชดเชยให้รอบ {dateLabel(week)} –{" "}
            {dateLabel(addDays(week, 6))}
            <button type="button" className="text-button" onClick={() => setWeekOverride(null)}>
              ใช้รอบตามวันที่จริง
            </button>
          </div>
        )}
        {previewSeconds !== null && (
          <p className="muted" aria-live="polite">
            {readOnly ? "ยอดรอบที่นับ" : "ยอดรอบนี้หลังบันทึก"} {minuteDuration(previewSeconds)} / {goal} นาที
            {!confirmed && " · รายการรอตรวจไม่นับยอด"}
          </p>
        )}
        <label className="check-label">
          <input
            name="walkGoal"
            type="checkbox"
            checked={walkGoal}
            onChange={(e) => setWalkGoal(e.target.checked)}
          />
          นับเข้าเป้าเดินด้วย
        </label>
        <Field label="หมายเหตุ / ที่มาหรือข้อจำกัด">
          <textarea
            name="note"
            defaultValue={draft.initial.note ?? c?.note}
            placeholder="เช่น ชดเชยสัปดาห์ก่อน / ปรับ pace ระหว่างเดิน"
          />
        </Field>
        <label className="check-label confirm">
          <input
            name="confirmed"
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          ตรวจข้อมูลแล้ว ยืนยันให้นับยอด
        </label>
        {duplicateId && (
          <label className="check-label notice">
            <input
              type="checkbox"
              checked={allowDuplicate}
              onChange={(e) => setAllowDuplicate(e.target.checked)}
            />
            ตรวจแล้ว เป็นการออกกำลังกายคนละครั้งกับรายการเดิม จึงให้นับเพิ่มได้
          </label>
        )}
        <div className="sticky-actions">
          {entry && (
            <button
              type="button"
              className="danger"
              onClick={() =>
                run(async () => {
                  await trash(entry.id);
                  close();
                }, "ย้ายเข้าถังขยะแล้ว", () => restoreEntry(entry.id))
              }
            >
              <Trash2 size={16} />
              ลบรายการ
            </button>
          )}
          <button disabled={saving} className="primary">
            <Check size={18} />
            {saving ? "กำลังบันทึก…" : "บันทึกและคำนวณยอด"}
          </button>
        </div>
        </fieldset>
      </form>
      {ocr && (
        <OCRModal
          image={ocr}
          close={() => setOcr(null)}
          apply={(t, d) => {
            if (t) setTime(t);
            if (d !== undefined) setDistance(String(d));
            setOcr(null);
            notify("นำค่าจากรูปมาแล้ว ตรวจช่องอื่นก่อนยืนยัน");
          }}
        />
      )}
    </Modal>
  );
}
const OCR_WORKER =
  "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js";
const OCR_CORE = "https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0";
function OCRModal({
  image,
  close,
  apply,
}: {
  image: Blob;
  close: () => void;
  apply: (t?: string, d?: number) => void;
}) {
  const [src, setSrc] = useState(""),
    [crop, setCrop] = useState({ top: 0, bottom: 100, left: 0, right: 100 }),
    [text, setText] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [chosen, setChosen] = useState(""),
    [dist, setDist] = useState("");
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(image);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);
  async function recognize() {
    setBusy(true);
    setStatus("กำลังโหลดตัวอ่านภาพ…");
    let worker: any;
    try {
      const { createWorker } = await import("tesseract.js");
      const im = img.current!;
      const x = (im.naturalWidth * crop.left) / 100,
        y = (im.naturalHeight * crop.top) / 100,
        w = (im.naturalWidth * (crop.right - crop.left)) / 100,
        h = (im.naturalHeight * (crop.bottom - crop.top)) / 100;
      if (w < 20 || h < 20) throw Error("เลือกกรอบให้กว้างและสูงอย่างน้อย 20 พิกเซล");
      const scale = Math.min(3, 2000 / w, 3000 / h);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      canvas
        .getContext("2d")!
        .drawImage(im, x, y, w, h, 0, 0, canvas.width, canvas.height);
      // Pinned CDN paths; the production CSP only allows these packages.
      worker = await createWorker(["eng", "tha"], 1, {
        workerPath: OCR_WORKER,
        corePath: OCR_CORE,
        logger: (m) =>
          setStatus(`${m.status} ${Math.round((m.progress ?? 0) * 100)}%`),
      });
      const { data } = await worker.recognize(canvas);
      setText(data.text);
      const candidates = ocrCandidates(data.text);
      if (candidates.times.length === 1) setChosen(candidates.times[0]);
      if (candidates.distances.length === 1)
        setDist(String(candidates.distances[0]));
      setStatus("อ่านแล้ว · ตรวจตัวเลขกับภาพก่อนใช้ ค่าที่อ่านได้อาจคลาดเคลื่อน");
    } catch (e) {
      setStatus(
        `อ่านภาพไม่สำเร็จ: ${e instanceof Error ? e.message : String(e)} · กรอกตัวเลขจากภาพเองได้`,
      );
    } finally {
      await worker?.terminate();
      setBusy(false);
    }
  }
  const candidates = ocrCandidates(text);
  return (
    <Modal title="ครอปและอ่านตัวเลขจากรูป" close={close}>
      <div className="form">
        <p>
          สำหรับภาพแชทยาว เลือกกรอบเฉพาะหน้าจอเครื่องหนึ่งรูป เพื่อไม่อ่านยอดสะสมปนกับเวลาวันนี้
        </p>
        <div className="crop-image">
          <img ref={img} src={src} alt="ภาพสำหรับอ่านตัวเลข" />
          <div
            className="crop-selection"
            style={{
              top: `${crop.top}%`,
              left: `${crop.left}%`,
              right: `${100 - crop.right}%`,
              bottom: `${100 - crop.bottom}%`,
            }}
          />
        </div>
        <div className="form-grid">
          {(["top", "bottom", "left", "right"] as const).map((key, i) => (
            <Field
              key={key}
              label={`${["ขอบบน", "ขอบล่าง", "ขอบซ้าย", "ขอบขวา"][i]} ${crop[key]}%`}
            >
              <input
                type="range"
                min="0"
                max="100"
                value={crop[key]}
                onChange={(e) =>
                  setCrop({ ...crop, [key]: Number(e.target.value) })
                }
              />
            </Field>
          ))}
        </div>
        <button className="secondary" disabled={busy} onClick={recognize}>
          <Search size={17} />
          {busy ? "กำลังอ่าน…" : "อ่านตัวเลขในกรอบ"}
        </button>
        <p role="status" className="muted">
          {status}
        </p>
        {candidates.times.length > 0 && (
          <div className="chips">
            {candidates.times.map((t) => (
              <button
                key={t}
                className={chosen === t ? "selected" : ""}
                onClick={() => setChosen(t)}
              >
                {t}
              </button>
            ))}
          </div>
        )}
        <div className="form-grid">
          <Field label="เวลาจากภาพที่เลือก">
            <input
              placeholder="mm:ss หรือ hh:mm:ss"
              value={chosen}
              onChange={(e) => setChosen(e.target.value)}
            />
          </Field>
          <Field label="ระยะทางที่ตรวจแล้ว (กม.)">
            <input
              type="number"
              min="0"
              step="0.001"
              value={dist}
              onChange={(e) => setDist(e.target.value)}
            />
          </Field>
        </div>
        <details>
          <summary>ข้อความที่อ่านได้ / วางข้อความเอง</summary>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="วางข้อความจากรูปเพื่อหาตัวเลือกเวลา"
          />
        </details>
        <div className="notice">
          รูปอ่านในเบราว์เซอร์ ไม่ส่งเข้า AI ภายนอก
          การอ่านครั้งแรกต้องใช้อินเทอร์เน็ตโหลดโมเดลภาษา
        </div>
        <button
          className="primary"
          disabled={busy || (!chosen && !dist)}
          onClick={() => {
            try {
              if (chosen) parseTime(chosen);
              if (dist && (!Number.isFinite(Number(dist)) || Number(dist) < 0))
                throw Error("ระยะไม่ถูกต้อง");
              apply(chosen || undefined, dist ? Number(dist) : undefined);
            } catch (e) {
              setStatus(String(e));
            }
          }}
        >
          ใช้ค่าที่ตรวจแล้ว <Check size={17} />
        </button>
      </div>
    </Modal>
  );
}
function useFormDraft(kind: "body" | "cardio", entry?: Entry) {
  const { entries, run } = useData();
  const recordId = `settings-form-draft-${kind}-${entry?.id ?? "new"}`;
  const version = entry?.updatedAt ?? "";
  const cloudEnabled = Boolean(config());
  const owner = config() ? localStorage.getItem("lilly-owner") ?? "owner" : "local";
  const key = `lilly-form:${sandbox ? "sandbox" : config()?.url ?? "local"}:${owner}:${kind}:${entry?.id ?? "new"}`;
  const [initial, setInitial] = useState<Record<string, string>>(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(key) ?? "null");
      const remote = cloudEnabled ? entries.find((e) => e.id === recordId) : undefined;
      return recoverFormDraft(cached?.fields ? { ...cached, at: cached.at ?? 0 } : null, remote, version);
    } catch {
      return {};
    }
  });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef<{ version: string; fields: Record<string, string>; at: number } | null>(null);
  const queue = useRef(Promise.resolve());
  function flush() {
    const data = pending.current;
    if (!cloudEnabled || !data) return;
    pending.current = null;
    queue.current = queue.current.then(() => run(() => save("settings", data, recordId)));
  }
  useEffect(() => {
    const hide = () => { if (document.hidden) flush(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", flush);
    return () => {
      clearTimeout(timer.current);
      flush();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", flush);
    };
  }, [recordId, cloudEnabled]);
  function clear() {
    clearTimeout(timer.current);
    pending.current = null;
    try { localStorage.removeItem(key); } catch { /* Storage is optional. */ }
    if (cloudEnabled) queue.current = queue.current.then(() => run(async () => {
      if ((await allEntries()).some((e) => e.id === recordId && !e.deleted)) await trash(recordId);
    }));
  }
  function write(fields: Record<string, string>) {
    const data = { version, fields, at: Date.now() };
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch { /* The form remains usable if storage is unavailable. */ }
    if (cloudEnabled) {
      pending.current = data;
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 1200);
    }
  }
  function read(form: HTMLFormElement) {
    return Object.fromEntries(Array.from(new FormData(form), ([name, value]) =>
      [name, typeof value === "string" ? value : ""] as const,
    ));
  }
  return { initial, write, read, clear, discard: () => { clear(); setInitial({}); } };
}

export function BodyForm({
  entry,
  close,
}: {
  entry?: Entry;
  close: () => void;
}) {
  const { run, readOnly } = useData();
  const [saving, once] = useOnce();
  const draft = useFormDraft("body", entry);
  const [revision, setRevision] = useState(0);
  const [photoId, setPhotoId] = useState<string | undefined>(draft.initial.photoId ?? entry?.data.photoId);
  const formRef = useRef<HTMLFormElement>(null);
  const attach = (file?: File) => {
    const form = formRef.current;
    if (file && form) void run(async () => {
      const id = await addPhoto(file, "ผลวัดร่างกาย");
      setPhotoId(id);
      draft.write({ ...draft.read(form), photoId: id });
    });
  };
  usePastedImage(formRef, attach);
  return (
    <Modal title={readOnly ? "ผลวัดร่างกาย" : "บันทึกผลวัดร่างกาย"} close={close}>
      <form
        ref={formRef}
        key={revision}
        className="form"
        onChange={(e) => draft.write({ ...draft.read(e.currentTarget), ...(photoId && { photoId }) })}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void once(() => run(async () => {
            const enteredUrl = String(f.get("reportUrl") ?? "").trim();
            const url = reportUrl(enteredUrl);
            if (enteredUrl && !url) throw Error("กรอกลิงก์เอกสารที่ขึ้นต้นด้วย HTTPS");
            const inBody: Record<string, number | string> = {};
            for (const [key] of inBodyNumbers) {
              const value = number(f.get(key));
              if (value !== null) inBody[key] = value;
            }
            for (const key of ["balanceUpper", "balanceLower", "balanceUpperLower"]) {
              const value = String(f.get(key) ?? "").trim();
              if (value) inBody[key] = value;
            }
            const segments: NonNullable<Body["segments"]> = {};
            for (const [segment] of inBodySegments) {
              const values: Record<string, number | string> = {};
              for (const [key] of segmentFields) {
                const raw = f.get(`${segment}-${key}`);
                const value = key.endsWith("Status") ? String(raw ?? "").trim() : number(raw);
                if (value !== null && value !== "") values[key] = value;
              }
              if (Object.keys(values).length) segments[segment] = values;
            }
            const data: Body = {
              ...entry?.data,
              date: String(f.get("date")),
              weight: number(f.get("weight")),
              waist: number(f.get("waist")),
              fat: number(f.get("fat")),
              smm: number(f.get("smm")),
              device: String(f.get("device") ?? "").trim() || undefined,
              measuredAt: String(f.get("measuredAt") ?? "") || undefined,
              bmi: typeof inBody.bmi === "number" ? inBody.bmi : undefined,
              inBody,
              segments,
              note: String(f.get("note")),
              reportUrl: url,
              photoId,
            };
            if (
              [data.weight, data.waist, data.fat, data.smm].every(
                (v) => v === null,
              ) && !Object.keys(inBody).length && !Object.keys(segments).length && !url && !photoId
            )
              throw Error("กรอกผลวัดอย่างน้อยหนึ่งค่า หรือแนบเอกสาร");
            await save("body", data, entry?.id);
            draft.clear();
            close();
          }, "บันทึกผลวัดแล้ว"));
        }}
      >
        <fieldset className="form-lock" disabled={readOnly}>
        {Object.keys(draft.initial).length > 0 && (
          <div className="notice">
            เปิดแบบร่างที่กรอกค้างไว้แล้ว
            <button type="button" className="text-button" onClick={() => {
              draft.discard();
              setPhotoId(entry?.data.photoId);
              setRevision((value) => value + 1);
            }}>ทิ้งแบบร่าง</button>
          </div>
        )}
        <Field label="วันที่วัด">
          <input
            name="date"
            type="date"
            required
            defaultValue={draft.initial.date ?? entry?.data.date ?? today()}
          />
        </Field>
        <div className="form-grid">
          {[
            ["weight", "น้ำหนัก (กก.)"],
            ["waist", "รอบเอว (ซม.)"],
            ["fat", "ไขมัน (%)"],
            ["smm", "มวลกล้ามเนื้อ (กก.)"],
          ].map(([k, l]) => (
            <Field key={k} label={l}>
              <input
                name={k}
                type="number"
                min="0.1"
                max={k === "fat" ? 100 : 400}
                step="0.1"
                defaultValue={draft.initial[k] ?? entry?.data[k] ?? ""}
              />
            </Field>
          ))}
        </div>
        <details>
          <summary>ข้อมูลเพิ่มเติมจากใบผล InBody</summary>
          <div className="form-grid">
            <Field label="อุปกรณ์วัด"><input name="device" defaultValue={draft.initial.device ?? entry?.data.device ?? ""} /></Field>
            <Field label="เวลาที่วัด"><input name="measuredAt" type="time" defaultValue={draft.initial.measuredAt ?? entry?.data.measuredAt ?? ""} /></Field>
            {inBodyNumbers.map(([key, label, unit]) => <Field key={key} label={[label, unit].filter(Boolean).join(" · ")}>
              <input name={key} type="number" step="any" defaultValue={draft.initial[key] ?? entry?.data.inBody?.[key] ?? entry?.data[key] ?? ""} />
            </Field>)}
            {([["balanceUpper", "สมดุลร่างกายส่วนบน"], ["balanceLower", "สมดุลร่างกายส่วนล่าง"], ["balanceUpperLower", "สมดุลส่วนบนกับส่วนล่าง"]] as const)
              .map(([key, label]) => <Field key={key} label={label}><input name={key} defaultValue={draft.initial[key] ?? entry?.data.inBody?.[key] ?? ""} /></Field>)}
          </div>
          {inBodySegments.map(([segment, label]) => <details key={segment}>
            <summary>{label}</summary>
            <div className="form-grid">{segmentFields.map(([key, title]) => {
              const name = `${segment}-${key}`;
              return <Field key={key} label={title}><input name={name} type={key.endsWith("Status") ? "text" : "number"} step="any"
                defaultValue={draft.initial[name] ?? entry?.data.segments?.[segment]?.[key] ?? ""} /></Field>;
            })}</div>
          </details>)}
        </details>
        <Field label="วิธีวัด / หมายเหตุ">
          <textarea
            name="note"
            defaultValue={draft.initial.note ?? entry?.data.note}
            placeholder="เช่น InBody / ก่อนอาหารเช้า"
          />
        </Field>
        <Field label="ลิงก์ PDF หรือเอกสาร InBody">
          <input name="reportUrl" type="url" placeholder="https://…" maxLength={2000}
            defaultValue={draft.initial.reportUrl ?? entry?.data.reportUrl ?? ""} />
        </Field>
        <label className="secondary edit-only">
          <ImagePlus size={18} />
          แนบผล InBody (หรือวางรูปที่คัดลอกไว้)
          <input
            hidden
            type="file"
            accept="image/*"
            onChange={(e) => attach(e.target.files?.[0])}
          />
        </label>
        {photoId && (
          <div className="evidence-preview">
            <Photo id={photoId} alt="ผลวัด" />
          </div>
        )}
        <button className="primary" disabled={saving}>{saving ? "กำลังบันทึก…" : "บันทึกผลวัด"}</button>
        </fieldset>
      </form>
    </Modal>
  );
}
function HistoryPage() {
  const { entries, run } = useData(),
    [selectedId, setSelectedId] = useRememberedView("history-detail"),
    [filter, setFilter] = useState("all"),
    [gym, setGym] = useState("");
  const selected = entries.find((e) => e.id === selectedId && !e.deleted);
  const setSelected = (entry: Entry | null) => setSelectedId(entry?.id ?? null);
  const sessionSummary = (session: Session) => {
    const sets = session.exercises.flatMap((exercise) => {
      const done = exercise.sets.filter((set) => set.done);
      if (!done.length) return [];
      const name = entries.find((e) => e.id === exercise.machineId)?.data.name ?? exercise.originalName;
      const result = formatSets(done, exercise.loadMode);
      return [name && session.exercises.length > 1 ? `${name}: ${result}` : result];
    });
    const venues = sessionGyms(entries, session).map((id) => gymName(entries, id));
    return [...(venues.length ? venues : ["ไม่ระบุยิม"]), ...(sets.length ? sets : [session.summary])]
      .filter(Boolean).join(" · ");
  };
  const rows = entries
    .filter(
      (e) =>
        !e.deleted &&
        ["session", "cardio", "body"].includes(e.kind) &&
        (filter === "all" || e.kind === filter) &&
        (!gym || (e.kind === "session" && sessionGyms(entries, e.data).includes(gym))),
    )
    .sort((a, b) => (b.data.date || "").localeCompare(a.data.date || ""));
  return (
    <>
      <Header title="History" subtitle="เวท คาร์ดิโอ และผลวัด เรียงจากล่าสุด" />
      <div className="chips">
        {[
          ["all", "ทั้งหมด"],
          ["session", "เวท"],
          ["cardio", "คาร์ดิโอ"],
          ["body", "ผลวัด"],
        ].map(([k, l]) => (
          <button
            className={filter === k ? "selected" : ""}
            key={k}
            onClick={() => {
              setFilter(k);
              if (k !== "session") setGym("");
            }}
          >
            {l}
          </button>
        ))}
      </div>
      {filter === "session" && (
        <div className="chips">
          {[
            ["", "ทุกฟิตเนส"],
            ...gymsFor(entries).map(({ id, name }) => [id, name]),
          ].map(([k, l]) => (
            <button
              className={gym === k ? "selected" : ""}
              key={k}
              onClick={() => setGym(k)}
            >
              {l}
            </button>
          ))}
        </div>
      )}
      {rows.map((e) => (
        <div key={e.id} className="history-row">
          <button className="history-open" onClick={() => setSelected(e)}>
            <span className="icon-disc">
              {e.kind === "session" ? (
                <Dumbbell />
              ) : e.kind === "cardio" ? (
                activityEmoji(e.data.activity)
              ) : (
                <Scale />
              )}
            </span>
            <div>
              <strong>
                {e.data.title ??
                  e.data.activity ??
                  `ผลวัด ${e.data.weight ?? "–"} กก.`}
              </strong>
              <small>
                {dateLabel(e.data.date)}
                {e.data.status === "draft"
                  ? " · กำลังฝึก"
                  : e.data.status === "review"
                    ? " · รอตรวจ"
                    : ""}
              </small>
              <small>
                {e.kind === "session"
                  ? sessionSummary(e.data)
                  : e.kind === "cardio"
                    ? cardioSummary(e.data)
                    : [
                        e.data.waist !== null && `เอว ${e.data.waist} ซม.`,
                        e.data.fat !== null && `ไขมัน ${e.data.fat}%`,
                        e.data.smm !== null && `กล้ามเนื้อ ${e.data.smm} กก.`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
              </small>
              {e.kind === "session" && <WorkoutNumbers entry={e} entries={entries} />}
            </div>
            <ChevronRight size={18} />
          </button>
          <button
            className="icon edit-only"
            aria-label="ย้ายเข้าถังขยะ"
            onClick={() => run(() => trash(e.id), "ย้ายเข้าถังขยะแล้ว", () => restoreEntry(e.id))}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      {!rows.length && <Empty text="ยังไม่มีบันทึก เริ่มวันนี้ได้เลย" />}
      {selected &&
        (selected.kind === "session" ? (
          <SessionEditor id={selected.id} close={() => setSelected(null)} />
        ) : selected.kind === "cardio" ? (
          <CardioForm entry={selected} close={() => setSelected(null)} />
        ) : (
          <BodyForm entry={selected} close={() => setSelected(null)} />
        ))}
    </>
  );
}
function Login({ close, done, inline = false }: { close: () => void; done: () => void; inline?: boolean }) {
  const { run } = useData(),
    [busy, setBusy] = useState(false),
    [signup, setSignup] = useState(false);
  if (signup) return <SignupForm close={inline ? () => setSignup(false) : close} back={() => setSignup(false)} done={done} />;
  const form = (
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void run(async () => {
            setBusy(true);
            try {
              const c = await cloud();
              if (!c) throw Error("ตั้งค่า Supabase ก่อน");
              const { error } = await c.auth.signInWithPassword({
                email: loginEmail(String(f.get("email"))),
                password: String(f.get("password")),
              });
              if (error)
                throw Error(
                  /invalid/i.test(error.message)
                    ? "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"
                    : error.message,
                );
              done();
            } finally {
              setBusy(false);
            }
          });
        }}
      >
        <Field label="ชื่อผู้ใช้หรืออีเมล">
          <input
            name="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </Field>
        <Field label="รหัสผ่าน">
          <PasswordInput
            name="password"
            autoComplete="current-password"
            required
          />
        </Field>
        <button className="primary" disabled={busy}>
          {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
        </button>
        <details className="muted">
          <summary>ลืมรหัสผ่าน?</summary>
          ติดต่อเจ้าของสมุดเพื่อตั้งรหัสใหม่
        </details>
        <button type="button" className="secondary" onClick={() => setSignup(true)}>
          สมัครสมาชิก
        </button>
      </form>
  );
  return inline ? form : <Modal title="เข้าสู่สมุดฝึกส่วนตัว" close={close}>{form}</Modal>;
}
function GymSettings() {
  const { entries, run } = useData();
  const gyms = gymsFor(entries).filter((gym) => gym.id !== noGym);
  const [editing, setEditing] = useState<Gym | null>(null);
  const editNew = () => setEditing({ id: uid(), name: "", shortCode: "", archived: false });
  return (
    <section className="panel">
      <div className="section-title">
        <h2>ยิมของคุณ</h2>
        <button className="secondary" onClick={editNew}>เพิ่มยิม</button>
      </div>
      {gyms.map((gym) => (
        <button className="select-row" key={gym.id} onClick={() => setEditing(gym)}>
          {gym.name}{gym.shortCode ? ` · ${gym.shortCode}` : ""}
          {gym.archived && " · เก็บเข้าคลังแล้ว"}
        </button>
      ))}
      {editing && (
        <Modal title="รายละเอียดสถานที่ฝึก" close={() => setEditing(null)}>
          <form className="form" onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const updated = {
              ...editing,
              name: String(form.get("name")).trim(),
              shortCode: String(form.get("shortCode")).trim(),
              archived: form.has("archived"),
            };
            void run(async () => {
              const current = await allEntries();
              const removed = (current.find((e) => e.id === gymCatalogId && !e.deleted)?.data.gyms as Gym[] | undefined ?? [])
                .filter((gym) => gym.removed);
              const latest = gymsFor(current).filter((gym) => gym.id !== noGym);
              // Typing a removed gym's name again brings it back instead of creating a second one.
              const back = removed.find((gym) => gym.name.trim().toLowerCase() === updated.name.toLowerCase());
              await save("settings", {
                gyms: [...removed.filter((gym) => gym !== back), ...latest.filter((gym) => gym.id !== updated.id),
                  back ? { ...updated, id: back.id, archived: false } : updated],
              }, gymCatalogId);
              setEditing(null);
            }, "บันทึกยิมแล้ว");
          }}>
            <Field label="ชื่อยิม"><input name="name" required maxLength={80} defaultValue={editing.name} /></Field>
            <Field label="ตัวย่อ"><input name="shortCode" maxLength={8} defaultValue={editing.shortCode} /></Field>
            <label className="check-label">
              <input name="archived" type="checkbox" defaultChecked={editing.archived} />
              เก็บเข้าคลัง
            </label>
            <button className="primary">บันทึกยิม</button>
            {gyms.some((gym) => gym.id === editing.id) && (gymInUse(entries, editing.id)
              ? <p className="muted">ยิมนี้มีเครื่องที่ใช้อยู่หรือมีประวัติการฝึก จึงลบไม่ได้ เก็บเข้าคลังแทนได้</p>
              : <button type="button" className="danger" onClick={() => run(async () => {
                  await removeGym(editing.id);
                  setEditing(null);
                }, "ลบยิมแล้ว เครื่องที่ซ่อนไว้ย้ายไปถังขยะ")}>ลบยิมนี้</button>)}
          </form>
        </Modal>
      )}
    </section>
  );
}

function ReviewedSessionMigration() {
  const { entries, run } = useData();
  const [review, setReview] = useState<{ expected: Entry; gym: string; moves: MachineMove[] } | null>(null);
  const [applying, setApplying] = useState(false);
  return (
    <details className="panel">
      <summary>ย้ายครั้งฝึกไปเครื่องที่ตรวจแล้ว</summary>
      <label className="secondary">
        เปิดไฟล์รายการย้าย
        <input hidden type="file" accept=".json,application/json" onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setReview(null);
          void run(async () => {
            const data = JSON.parse(await file.text());
            const current = entries.find((e) => e.id === data.expected?.id);
            if (!current || current.version !== data.expected.version ||
              JSON.stringify(current.data) !== JSON.stringify(data.expected.data))
              throw Error("ไฟล์รายการย้ายไม่ตรงกับครั้งฝึกล่าสุด");
            planSessionMove(entries, current.id, data.gym, data.moves);
            setReview({ expected: current, gym: data.gym, moves: data.moves });
          });
        }} />
      </label>
      {review && (
        <div className="notice">
          <p>{dateLabel(review.expected.data.date)} · {gymName(entries, review.gym)}</p>
          <ul>{review.moves.map((move) => <li key={move.from}>{move.machine.name}</li>)}</ul>
          <button className="primary" disabled={applying} onClick={() => {
            setApplying(true);
            void run(async () => {
              await moveReviewedSession(review.expected, review.gym, review.moves);
              setReview(null);
            }, "ย้ายครั้งฝึกแล้ว").finally(() => setApplying(false));
          }}>ยืนยันย้ายครั้งฝึก</button>
        </div>
      )}
    </details>
  );
}

function PendingMachines() {
  const { entries, run } = useData();
  const [applying, setApplying] = useState(false);
  const pending = entries.filter((entry) => !entry.deleted && isPendingMachine(entry))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  return pending.length > 0 && (
    <section className="panel">
      <h2>เครื่อง Jett ที่รอตอบ</h2>
      {pending.some(identifiedJettMachine) && <button className="secondary" disabled={applying} onClick={() => {
        setApplying(true);
        void run(async () => {
          for (const entry of await allEntries()) {
            const machine = identifiedJettMachine(entry);
            if (machine) await save("machine", machine, entry.id);
          }
        }, "บันทึกชื่อเครื่อง Jett แล้ว").finally(() => setApplying(false));
      }}>ใช้ชื่อที่ระบุสำหรับเครื่อง Jett</button>}
      <div className="machine-grid">
        {pending.map((entry) => <PendingMachineQuestion key={entry.id} entry={entry} />)}
      </div>
    </section>
  );
}

function PendingMachineQuestion({ entry }: { entry: Entry }) {
  const { entries, run } = useData();
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  const items = useCatalog(open);
  return (
    <article className="panel pending-machine">
      <div className="machine-photo"><MachineCover entry={entry} entries={entries} /></div>
      <h3>{entry.data.name}</h3>
      {identifiedJettMachine(entry) && <p className="muted">{jettIdentification(entry.id)?.name}</p>}
      {!open ? <button className="secondary" onClick={() => setOpen(true)}>เลือกท่าจากรายการ</button> :
        <form className="form" onSubmit={(event) => {
          event.preventDefault();
          if (!items?.some((item) => item.id === answer && !item.archived)) return;
          void run(async () => {
            const current = (await allEntries()).find((item) => item.id === entry.id);
            if (current && !current.deleted && isPendingMachine(current)) {
              await save("machine", { ...current.data, catalogId: answer }, current.id);
            }
          }, "บันทึกคำตอบแล้ว");
        }}>
          <select aria-label={`เลือกท่าสำหรับ ${entry.data.name}`} value={answer} onChange={(event) => setAnswer(event.target.value)}>
            <option value="">{items === null ? "โหลดรายการท่าไม่สำเร็จ" : items ? "เลือกท่า" : "กำลังโหลดรายการท่า…"}</option>
            {items?.filter((item) => !item.archived).map((item) =>
              <option key={item.id} value={item.id}>{item.en} · {item.th}</option>)}
          </select>
          <button className="primary" disabled={!answer}>ยืนยันคำตอบ</button>
        </form>}
    </article>
  );
}

function SettingsPage({
  synchronize,
  busy,
  openLogin,
  profile,
  viewJournal,
  clients,
}: {
  synchronize: () => void;
  busy: boolean;
  openLogin: () => void;
  profile: Profile | null;
  viewJournal: (client: Client) => void;
  clients: Client[];
}) {
  const { entries, run, notify, readOnly } = useData(),
    [cfg, setCfg] = useState(config()),
    [importFile, setImportFile] = useState<Blob | null>(null),
    [preview, setPreview] = useState<Entry[]>([]),
    [future, setFuture] = useState(0),
    [user, setUser] = useState(""),
    [configOpen, setConfigOpen] = useState(false);
  const [reviewAssisted, setReviewAssisted] = useState(false);
  const settings = entries.find((e) => e.id === "settings-main")?.data ?? {},
    conflicts = entries.filter((e) => e.conflict);
  useEffect(() => {
    void cloud().then((c) =>
      c?.auth
        .getSession()
        .then(({ data }) => setUser(data.session?.user.email ?? "")),
    );
  }, [cfg]);
  async function inspect(f: Blob) {
    const p = await inspectBackup(f);
    setImportFile(f);
    setPreview(p.entries);
    setFuture(p.future.length);
  }
  // These settings belong to the signed-in coach; while a client's journal is open only switching makes sense.
  if (readOnly) return (
    <>
      <Header title="Settings" subtitle="กลับไปข้อมูลของฉันเพื่อแก้การตั้งค่า" />
      <MyClients clients={clients} viewJournal={viewJournal} />
    </>
  );
  const showOwnerSettings = !cfg || profile?.role === "owner";
  const signOut = () => run(async () => {
    const result = await (await cloud())?.auth.signOut({ scope: "local" });
    if (result?.error) throw result.error;
    // Remove this account's copy from the browser so the next person can sign in cleanly.
    const cleared = await clearLocalAccount();
    if (!cleared) {
      localStorage.setItem("lilly-locked", "true");
      notify("รายการรอซิงก์ยังอยู่ในเครื่อง จะส่งเมื่อกลับเข้าบัญชีเดิม");
    }
    setUser("");
  }, "ออกจากระบบแล้ว");
  return (
    <>
      <Header
        title="Settings"
        subtitle={showOwnerSettings ? "การซิงก์ เป้าหมาย โปรแกรมฝึก และการสำรองข้อมูล" : undefined}
      />
      {profile && (
        <section className="panel account-panel">
          <div className="section-title">
            <div>
              <h2>บัญชีของฉัน</h2>
              <p>
                {profile.displayName} ·{" "}
                {profile.role === "owner" ? "เจ้าของสมุด" : profile.role === "trainer" ? "เทรนเนอร์" : "เพื่อน"}
              </p>
            </div>
          </div>
          <div className="upload-row">
            <EditDisplayName profile={profile} />
            <ChangePassword profile={profile} />
            <button className="danger sign-out" onClick={signOut}>
              ออกจากระบบ
            </button>
          </div>
        </section>
      )}
      {profile?.role === "trainer" && (
        <MyClients clients={clients} viewJournal={viewJournal} />
      )}
      {profile && profile.role !== "trainer" && <MyCoaches />}
      {profile?.role === "owner" && <SignupSettings />}
      {profile?.role === "owner" && <TrainerAccounts />}
      {showOwnerSettings && <PendingMachines />}
      {!profile && user && (
        <section className="panel account-panel">
          <div className="upload-row">
            <button className="danger sign-out" onClick={signOut}>
              ออกจากระบบ
            </button>
          </div>
        </section>
      )}
      {showOwnerSettings && <section className="panel">
        <div className="section-title">
          <div>
            <h2>การซิงก์ส่วนตัว</h2>
            <p>
              {user
                ? `เข้าสู่ระบบ: ${user}`
                : cfg
                  ? "ตั้งค่าแล้ว · เข้าสู่ระบบเพื่อซิงก์"
                  : "ตอนนี้บันทึกในเบราว์เซอร์เครื่องนี้ ยังไม่เชื่อมออนไลน์"}
            </p>
          </div>
          <Cloud size={24} />
        </div>
        <div className="upload-row">
          <button className="secondary" onClick={() => setConfigOpen(true)}>
            {cfg ? "แก้การเชื่อมต่อ" : "ตั้งค่า Supabase"}
          </button>
          {cfg && (
            <>
              <button className="primary" onClick={openLogin}>
                เข้าสู่ระบบ
              </button>
              <button
                className="secondary"
                onClick={synchronize}
                disabled={busy}
              >
                <RefreshCw size={16} />
                {busy ? "กำลังซิงก์…" : "ซิงก์ตอนนี้"}
              </button>
            </>
          )}
        </div>
        <p className="muted">
          ข้อมูลและรูปส่วนตัวอยู่ในฐานข้อมูล ไม่อยู่ในโค้ด GitHub · รอซิงก์{" "}
          {entries.filter((e) => e.dirty).length} รายการ
        </p>
      </section>}
      <WorkoutPreferences />
      <RoutineSettings />
      {showOwnerSettings && <><GymSettings /><ReviewedSessionMigration /></>}
      {showOwnerSettings && <RestShortcutSettings />}
      <section className="panel">
        <h2>เป้าหมายรายสัปดาห์</h2>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void run(
              () =>
                save(
                  "settings",
                  {
                    ...settings,
                    cardioGoal: Number(f.get("cardioGoal")),
                    walkGoal: Number(f.get("walkGoal")),
                  },
                  "settings-main",
                ),
              "บันทึกเป้าหมายแล้ว",
            );
          }}
        >
          <div className="form-grid">
            <Field label="คาร์ดิโอทั้งหมด (นาที)">
              <input
                type="number"
                name="cardioGoal"
                min="1"
                max="10080"
                required
                defaultValue={settings.cardioGoal ?? 150}
              />
            </Field>
            <Field label="เฉพาะเดิน (นาที)">
              <input
                type="number"
                name="walkGoal"
                min="1"
                max="10080"
                required
                defaultValue={settings.walkGoal ?? 150}
              />
            </Field>
          </div>
          <p className="muted">
            รอบเริ่มอาทิตย์ สิ้นสุดเสาร์ · เวลาไทย · เลือกรอบชดเชยเป็นรายกิจกรรม
          </p>
          <button className="secondary">บันทึกเป้าหมาย</button>
        </form>
      </section>
      {showOwnerSettings && <><section className="panel">
        <h2>สำรองข้อมูล</h2>
        <details open={reviewAssisted} onToggle={(event) => setReviewAssisted(event.currentTarget.open)}>
          <summary>ตรวจผลแรงช่วยเก่า</summary>
          {reviewAssisted && (() => {
            const changes = assistedHistoryChanges(entries);
            return <>
              <p>{changes.length} การฝึก · {changes.filter((change) => change.hasBodyweight).length} การฝึกมีน้ำหนักตัวสำหรับคำนวณ</p>
              <button type="button" className="secondary" disabled={!changes.length} onClick={() => run(async () => {
                download(await exportBackup(), `lilly-before-assist-${today()}.zip`);
                await applyAssistedHistory(changes);
                setReviewAssisted(false);
              }, "สำรองข้อมูลและปรับผลแรงช่วยแล้ว")}>สำรอง ZIP และปรับผลแรงช่วย</button>
            </>;
          })()}
        </details>
        <p className="muted">
          ZIP รวมข้อมูลและรูปทั้งหมด · CSV สำหรับเปิดใน Excel / Google Sheets
        </p>
        <div className="upload-row">
          <button
            className="primary"
            onClick={() =>
              run(
                async () =>
                  download(await exportBackup(), `lilly-backup-${today()}.zip`),
                "ดาวน์โหลดข้อมูลสำรองแล้ว",
              )
            }
          >
            <Download size={17} />
            สำรอง ZIP พร้อมรูป
          </button>
          <button
            className="secondary"
            onClick={() =>
              run(async () =>
                download(await exportCSV(), `lilly-data-${today()}.csv`),
              )
            }
          >
            ส่งออก CSV
          </button>
          {import.meta.env.DEV && (
            <label className="secondary">
              เลือก ZIP ข้อมูลตั้งต้น (เฉพาะโหมดพัฒนา)
              <input hidden type="file" accept=".zip,application/zip" onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void run(() => inspect(file));
              }} />
            </label>
          )}
        </div>
      </section>
      {conflicts.length > 0 && (
        <section className="panel">
          <h2>รายการแก้ไขชนกัน</h2>
          {conflicts.map((e) => (
            <div className="conflict" key={e.id}>
              <strong>
                {e.data.title ?? e.data.name ?? e.data.activity ?? e.kind}
              </strong>
              <div className="form-grid">
                <div>
                  <h4>ในเครื่องนี้</h4>
                  <pre>{JSON.stringify(e.data, null, 2)}</pre>
                  <button
                    className="secondary"
                    onClick={() =>
                      run(
                        () => resolveConflict(e.id, "local"),
                        "เลือกฉบับในเครื่องแล้ว กดซิงก์เพื่อส่ง",
                      )
                    }
                  >
                    ใช้ฉบับในเครื่อง
                  </button>
                </div>
                <div>
                  <h4>จากออนไลน์</h4>
                  <pre>
                    {e.conflict?.deleted
                      ? "รายการถูกลบ"
                      : JSON.stringify(e.conflict?.data, null, 2)}
                  </pre>
                  <button
                    className="secondary"
                    onClick={() =>
                      run(
                        () => resolveConflict(e.id, "remote"),
                        "ใช้ฉบับออนไลน์แล้ว",
                      )
                    }
                  >
                    ใช้ฉบับออนไลน์
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}
      <section className="panel">
        <h2>ถังขยะ · กู้คืนได้</h2>
        {entries
          .filter((e) => e.deleted)
          .map((e) => (
            <div className="trash-row" key={e.id}>
              <span>
                {e.data.name ?? e.data.title ?? e.data.activity ?? e.data.label ?? (e.kind === "photo" ? "รูปเครื่อง" : e.kind)}
                {e.data.date ? ` · ${dateLabel(e.data.date)}` : ""}
              </span>
              <button
                className="text-button"
                onClick={() => run(() => restoreEntry(e.id), "กู้คืนแล้ว")}
              >
                กู้คืน
              </button>
            </div>
          ))}
        {!entries.some((e) => e.deleted) && (
          <p className="muted">ไม่มีรายการในถังขยะ</p>
        )}
      </section></>}
      {configOpen && (
        <Modal title="เชื่อม Supabase" close={() => setConfigOpen(false)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void run(async () => {
                configure({
                  url: String(f.get("url")).trim().replace(/\/$/, ""),
                  key: String(f.get("key")).trim(),
                });
                setCfg(config());
                setConfigOpen(false);
              }, "บันทึกการเชื่อมต่อแล้ว");
            }}
          >
            <p>
              ใช้ Project URL และ Publishable key จากบัญชีของคุณ ต้องรัน schema.sql
              และตั้งบัญชีเจ้าของก่อน
            </p>
            <Field label="Project URL">
              <input
                name="url"
                type="url"
                placeholder="https://project.supabase.co"
                defaultValue={cfg?.url}
                required
              />
            </Field>
            <Field label="Publishable key / anon key">
              <input
                name="key"
                defaultValue={cfg?.key}
                required
                placeholder="sb_publishable_…"
              />
            </Field>
            <div className="notice">
              ห้ามใส่ Secret key หรือ service_role · เปลี่ยนโปรเจกต์ให้สำรองข้อมูลก่อนเสมอ
            </div>
            <button className="primary">บันทึกการเชื่อมต่อ</button>
          </form>
        </Modal>
      )}
      {importFile && (
        <Modal title="ตรวจข้อมูลก่อนนำเข้า" close={() => setImportFile(null)}>
          <div className="form">
            <p>
              พบ {preview.length} รายการ · จะเพิ่ม{" "}
              {
                preview.filter((e) => !entries.some((x) => x.id === e.id))
                  .length
              }{" "}
              รายการใหม่
            </p>
            <p className="muted">
              รายการที่มีรหัสอยู่แล้วจะถูกข้าม จึงโหลดซ้ำได้โดยยอดไม่เบิ้ล
            </p>
            {future > 0 && (
              <div className="notice">
                มี {future} รายการลงวันที่ในอนาคต จะเก็บเป็น “รอตรวจ/ร่าง” ไม่นับเป็นผลจริง
              </div>
            )}
            <div className="import-preview">
              {preview
                .filter((e) => e.kind !== "photo")
                .map((e) => (
                  <div key={e.id}>
                    <strong>
                      {e.data.name ?? e.data.title ?? e.data.activity ?? e.kind}
                    </strong>
                    <small>
                      {e.data.date ?? "ไม่ทราบวัน"} · {e.data.status ?? e.kind}
                    </small>
                    {e.data.note && <p>{e.data.note}</p>}
                  </div>
                ))}
            </div>
            <button
              className="primary"
              onClick={() =>
                run(async () => {
                  const result = await importBackup(importFile, false);
                  setImportFile(null);
                  notify(
                    `นำเข้าแล้ว ${result.added} รายการ · ข้ามรหัสเดิม ${result.skipped} รายการ`,
                  );
                  if (config()) await synchronize();
                })
              }
            >
              ยืนยันนำเข้า
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function SessionView({ source, close }: { source: Entry; close: () => void }) {
  const { entries, copy } = useData();
  const session = source.data as Session;
  const venues = sessionGyms(entries, session).map((gym) => gymName(entries, gym));
  const [summary, setSummary] = useState(false);
  if (summary) return (
    <Modal title="สรุปการฝึก" close={() => setSummary(false)}>
      <div className="form"><WorkoutSummary entry={source} entries={entries} /></div>
    </Modal>
  );
  return (
    <Modal title={session.title || "การฝึก"} close={close}>
      <div className="form">
        <p className="muted">
          {[dateLabel(session.date), ...venues, session.status === "draft" && "กำลังฝึก"].filter(Boolean).join(" · ")}
        </p>
        {session.summary && <div className="notice preserve">{session.summary}</div>}
        {session.source && <p className="muted">{session.source}</p>}
        {session.status !== "draft" && <WorkoutMuscles session={session} entries={entries} />}
        <div className="exercise-list">
          {session.exercises.map((x, i) => {
            const m = entries.find((e) => e.id === x.machineId)?.data as Machine | undefined;
            const done = x.sets.filter((set) => set.done);
            return (
              <div className={`exercise-item ${done.length ? "done" : ""}`} key={x.machineId}>
                <div className="exercise-open">
                  <span className="exercise-thumb">
                    <MachinePhoto id={x.machineId} />
                    <b>{i + 1}</b>
                  </span>
                  <span className="exercise-text">
                    <strong>{m?.name ?? x.originalName ?? "ไม่ทราบเครื่อง"}</strong>
                    {done.length ? done.map((set) => (
                      <small className="ok" key={set.id}>{formatSet(set, x.loadMode)}</small>
                    )) : <small>ยังไม่มีเซตที่ยืนยัน</small>}
                    {x.setup && <small className="muted">{x.setup}</small>}
                    {x.note && <small className="muted">{x.note}</small>}
                    {m && x.originalName && x.originalName !== m.name && (
                      <small className="muted">บันทึกเดิม: {x.originalName}</small>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <WorkoutNumbers entry={source} entries={entries} />
        {session.status !== "draft" && session.exercises.length > 0 && (
          <button className="secondary" onClick={() => setSummary(true)}>ดูสรุปและกล้ามเนื้อ</button>
        )}
        {session.note && <p className="preserve">{session.note}</p>}
        <button className="secondary" onClick={() =>
          copy(workoutMessage(session, entries), "คัดลอกสรุปเวทแล้ว")}>
          <Copy size={16} />
          คัดลอกสรุปเวท
        </button>
      </div>
    </Modal>
  );
}
export function SessionEditor({
  id,
  close,
  focusMachine,
}: {
  id: string;
  close: () => void;
  focusMachine?: string;
}) {
  const { entries, readOnly } = useData();
  const source = entries.find((e) => e.id === id);
  if (source && readOnly) return <SessionView source={source} close={close} />;
  return source ? (
    <SessionEditorForm
      source={source}
      close={close}
      focusMachine={focusMachine}
    />
  ) : (
    <Modal title="กำลังเปิดการฝึก" close={close}>
      <Empty text="กำลังอ่านข้อมูลที่บันทึก…" />
    </Modal>
  );
}
/** Everything a set of this exercise needs before it can be confirmed. */
const setReady = (a: SetLog, x: ExerciseLog) => !!a.reps && a.reps > 0 && hasLoad(a, x.loadMode) &&
  (x.record !== "time" && x.record !== "distance_time" || !!a.holdSeconds) && (x.record !== "distance" && x.record !== "distance_time" || !!a.meters);
/** How weights are typed when an exercise opens: as last typed, else from the machine's way of counting. */
const loadInputFor = (x: ExerciseLog, m?: Machine): LoadInput =>
  [...x.sets].reverse().find((set) => set.enteredAs)?.enteredAs ??
  (m?.loadMode === "assistance" ? "assist" : x.loadMode === "per-side" ? "perSide" : "total");
const emptySet = (prev?: SetLog): SetLog => ({
  ...(prev?.timed && { timed: true, holdSeconds: prev.holdSeconds }),
  ...(prev?.meters != null && { meters: prev.meters }),
  id: uid(),
  load: prev?.load ?? null,
  enteredAs: prev?.enteredAs,
  ...(prev?.enteredAs === "assist" && { assist: prev.assist, bodyweight: prev.bodyweight }),
  ...(prev?.loadText !== undefined && prev.load === null
    ? { loadText: prev.loadText }
    : {}),
  reps: prev?.reps ?? null,
  warmup: false,
  done: false,
});
const isTextLoad = (x: ExerciseLog) =>
  x.loadMode !== "bodyweight" &&
  x.sets.some((a) => a.load === null && typeof a.loadText === "string");
/** A workout still being logged moves assisted machines to real total weight, typed as help. Finished workouts stay as recorded. */
export function openDraft(session: Session, entries: Entry[]): Session {
  if (session.status !== "draft") return session;
  const bodyweight = latestBodyweight(entries, session.date)?.value;
  return {
    ...session,
    exercises: session.exercises.map((x) => x.loadMode !== "assistance" ? x : {
      ...x, loadMode: "total",
      sets: x.sets.map((set) => set.load === null ? { ...set, enteredAs: "assist" as const, bodyweight } : {
        ...set, enteredAs: "assist" as const, assist: set.load, bodyweight, load: assistedLoad(bodyweight, set.load),
      }),
    }),
  };
}
const deletedElsewhere = "ครั้งฝึกนี้ถูกลบจากเครื่องอื่นแล้ว ไม่ได้บันทึกการแก้ไข กู้คืนจากถังขยะก่อนถ้าต้องการแก้ต่อ";
function SessionEditorForm({
  source,
  close,
  focusMachine,
}: {
  source: Entry;
  close: () => void;
  focusMachine?: string;
}) {
  const id = source.id;
  const { entries, run, notify, copy } = useData(),
    [s, setS] = useState<Session>(() => openDraft(structuredClone(source.data), entries)),
    [stretchProgram, setStretchProgram] = useRememberedView(`stretch-program:${id}`),
    [saving, setSaving] = useState(false),
    [addMachine, setAddMachine] = useState(false),
    [confirmDelete, setConfirmDelete] = useState(false),
    [removeExercise, setRemoveExercise] = useState<number | null>(null),
    [menu, setMenu] = useState<string | null>(null),
    [summary, setSummary] = useState<Entry | null>(null),
    [clock, setClock] = useState(Date.now),
    [focus, setFocus] = useState<number | null>(() => {
      const machine = focusMachine ?? (source.data.status === "draft" ? readView(`focus:${id}`) : null);
      const i = (source.data as Session).exercises.findIndex(
        (x) => x.machineId === machine,
      );
      return i >= 0 ? i : null;
    });
  const latest = useRef(s);
  latest.current = s;
  const savedText = useRef(JSON.stringify(source.data));
  const writeQueue = useRef(Promise.resolve());
  const finishing = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const saveDraft = (next: Session) => {
    const snapshot = structuredClone(next);
    writeQueue.current = writeQueue.current
      .catch(() => {})
      .then(async () => {
        const text = JSON.stringify(snapshot);
        if (text === savedText.current) return;
        // A sync may have pulled a deletion made on another device; saving now would quietly undo it.
        if ((await getEntry(id))?.deleted) throw Error(deletedElsewhere);
        await save("session", snapshot, id);
        savedText.current = text;
      });
    return writeQueue.current;
  };
  useEffect(() => {
    if (JSON.stringify(s) === savedText.current) return;
    const timeout = setTimeout(() => {
      if (!finishing.current) void run(() => saveDraft(s));
    }, 500);
    return () => clearTimeout(timeout);
  }, [s]);
  useEffect(() => {
    const prevent = (e: BeforeUnloadEvent) => {
      if (JSON.stringify(latest.current) !== savedText.current)
        e.preventDefault();
    };
    const flush = () => {
      if (!finishing.current && JSON.stringify(latest.current) !== savedText.current)
        void run(() => saveDraft(latest.current));
    };
    const visibility = () => { if (document.hidden) flush(); };
    window.addEventListener("beforeunload", prevent);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("beforeunload", prevent);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    const modal = scroller.current?.closest<HTMLElement>(".modal");
    if (modal) modal.scrollTop = 0;
    if (s.status === "draft" && !summary) writeView(`focus:${id}`, focus === null ? null : s.exercises[focus]?.machineId ?? null);
  }, [focus, !!summary]);
  const update = (i: number, x: ExerciseLog) =>
    setS((v) => ({
      ...v,
      exercises: v.exercises.map((a, n) => (n === i ? x : a)),
    }));
  const patchSet = (i: number, j: number, patch: Partial<SetLog>) =>
    setS((v) => ({
      ...v,
      exercises: v.exercises.map((x, n) =>
        n === i
          ? {
              ...x,
              sets: x.sets.map((a, k) => (k === j ? { ...a, ...patch } : a)),
            }
          : x,
      ),
    }));
  const doneCount = s.exercises.filter((x) =>
    x.sets.some((a) => a.done),
  ).length;
  const loggedCount = s.exercises.filter((x) => x.sets.some((set) =>
    set.done || set.reps != null || set.load != null || !!set.loadText?.trim())).length;
  const progressCount = s.status === "draft" ? s.exercises.length : loggedCount;
  async function finish() {
    if (finishing.current) return;
    if (!s.date) {
      notify("เลือกวันที่ฝึก");
      return;
    }
    if (s.date > today()) {
      notify("ผลที่ทำแล้วต้องไม่เป็นวันที่ในอนาคต");
      return;
    }
    if (
      s.exercises.some(
        (x) =>
          !x.reportedOnly &&
          x.sets.some(
            (a) =>
              a.done && !setReady(a, x),
          ),
      )
    ) {
      notify("เซตที่ยืนยันต้องมีน้ำหนักและจำนวนครั้งครบ");
      return;
    }
    if (!s.exercises.some((x) => x.sets.some((a) => a.done)) && !s.summary) {
      notify("ยืนยันอย่างน้อยหนึ่งเซตก่อนจบ");
      return;
    }
    finishing.current = true;
    setSaving(true);
    let finished = false;
    await run(
      async () => {
        const final: Session = {
          ...s,
          status: s.status === "draft" ? "completed" : s.status,
          ...(s.status === "draft" && s.startedAt && { endedAt: new Date().toISOString() }),
        };
        await saveDraft(final);
        finished = true;
        writeView(`focus:${id}`, null);
        if (s.status === "draft") tapFeedback([20, 60, 30]);
        if (s.status === "draft") setSummary({ ...source, data: final, updatedAt: new Date().toISOString() });
        else close();
      },
      s.status === "draft" ? "บันทึกการฝึกแล้ว" : "บันทึกการแก้ไขแล้ว",
    );
    // After a successful finish this form still holds the draft copy, so it must never save again.
    if (finished) return;
    finishing.current = false;
    setSaving(false);
  }
  useEffect(() => {
    if (s.status !== "draft" || !s.startedAt) return;
    setClock(Date.now());
    const t = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(t);
  }, [s.status, s.startedAt]);
  const toggleSet = (i: number, j: number) => {
    const exercise = s.exercises[i], a = exercise.sets[j];
    if (!a.done && !setReady(a, exercise)) {
      notify(exercise.record && exercise.record !== "added" ? "กรอกเวลาหรือระยะให้ครบก่อนยืนยัน" : "กรอกน้ำหนักและจำนวนครั้งก่อนยืนยัน");
      return;
    }
    patchSet(i, j, { done: !a.done });
    if (a.done || s.status !== "draft") return;
    const past = setsBefore(entries, exercise.machineId, { id, date: s.date });
    const earlier = exercise.sets.filter((set, n) => n !== j && set.done).map((set) => ({ set, mode: exercise.loadMode }));
    const kinds = past.length ? setRecords([...past, ...earlier], { ...a, done: true }, exercise.loadMode) : [];
    const name = entries.find((e) => e.id === exercise.machineId)?.data.name ?? "ท่านี้";
    if (kinds.length) notify(`สถิติใหม่ ${name}: ${kinds.map((kind) => recordLabels[kind]).join(" · ")}`);
    const partner = exercise.superset === undefined ? undefined :
      s.exercises.find((other, n) => n > i && other.superset === exercise.superset);
    if (partner) document.getElementById(`exercise-${partner.machineId}`)?.scrollIntoView?.({ behavior: "smooth", block: "center" });
    else if (autoRest() && s.date === today()) startRest(id, exercise.restSeconds ?? exercise.target?.rest ?? defaultRest());
  };
  const moveExercise = (i: number, by: number) => setS((v) => {
    const exercises = [...v.exercises];
    const [item] = exercises.splice(i, 1);
    exercises.splice(i + by, 0, item);
    return { ...v, exercises };
  });
  const toggleSuperset = (i: number) => setS((v) => {
    const group = v.exercises[i].superset;
    if (group !== undefined) {
      const left = v.exercises.filter((other, n) => n !== i && other.superset === group);
      return { ...v, exercises: v.exercises.map((other, n) => n === i || (other.superset === group && left.length < 2)
        ? { ...other, superset: undefined } : other) };
    }
    const joined = v.exercises[i + 1].superset ?? Math.max(0, ...v.exercises.map((other) => other.superset ?? 0)) + 1;
    return { ...v, exercises: v.exercises.map((other, n) => n === i || n === i + 1 ? { ...other, superset: joined } : other) };
  });
  const supersetLetter = (group: number) => {
    const groups = [...new Set(s.exercises.flatMap((other) => other.superset ?? []))];
    return String.fromCharCode(65 + groups.indexOf(group) % 26);
  };
  const keep = () => {
    if (summary) return close();
    if (finishing.current) return;
    return run(async () => {
      if ((await getEntry(id))?.deleted) {
        // Nothing to keep: the workout is in the trash, where it can still be restored.
        finishing.current = true;
        close();
        throw Error(deletedElsewhere);
      }
      await saveDraft(latest.current);
      close();
    });
  };
  const x = focus !== null ? s.exercises[focus] : undefined;
  const m = x
    ? (entries.find((e) => e.id === x.machineId)?.data as Machine | undefined)
    : undefined;
  const stretchIds = s.exercises.filter(({ machineId }) => isStretch(machineId)).map(({ machineId }) => machineId);
  const timerIds = stretchProgram && stretchIds.length ? stretchIds : x && isStretch(x.machineId) ? [x.machineId] : [];
  const leaveStretch = () => {
    setStretchProgram(null);
    setFocus(null);
  };
  const addStretch = (results: Map<string, StretchResult>) => setS((previous) => ({
    ...previous,
    exercises: previous.exercises.map((exercise) => {
      const result = results.get(exercise.machineId);
      if (!result) return exercise;
      const set: SetLog = { id: uid(), reps: result.reps, holdSeconds: result.hold, load: null, warmup: false, done: true };
      return { ...exercise, sets: [...exercise.sets, set] };
    }),
  }));
  const saveStretch = (results: Map<string, StretchResult>) => {
    addStretch(results);
    leaveStretch();
  };
  const removeStretchSet = (machineId: string, setId: string) => setS((previous) => ({
    ...previous,
    exercises: previous.exercises.map((exercise) => exercise.machineId === machineId
      ? { ...exercise, sets: exercise.sets.filter((set) => set.id !== setId) } : exercise),
  }));
  if (summary) return (
    <Modal title="สรุปการฝึก" close={() => finishing.current ? close() : setSummary(null)}>
      <div className="form" ref={scroller}>
        <WorkoutSummary entry={summary} entries={entries} />
        <div className="sticky-actions">
          <button className="secondary" onClick={() => copy(workoutMessage(summary.data, entries), "คัดลอกสรุปเวทแล้ว")}>
            <Copy size={16} /> คัดลอกสรุปเวท
          </button>
          <button className="primary" onClick={() => finishing.current ? close() : setSummary(null)}>เสร็จ</button>
        </div>
      </div>
    </Modal>
  );
  const seconds = s.status === "draft" ? workoutSeconds(s, clock) : undefined;
  const workoutGyms = gymsFor(entries);
  return (
    <Modal title={x ? (m?.name ?? "เครื่อง") : s.title || "การฝึก"} close={keep}>
      <div className="form" ref={scroller}>
        <div className="form-grid">
          <Field label="วันที่ฝึก">
            <input type="date" value={s.date} max={today()}
              onChange={(e) => setS({ ...s, date: e.target.value })} />
          </Field>
          <Field label="ฟิตเนส">
            <select value={s.gym ?? ""} onChange={(e) => setS({ ...s, gym: e.target.value || undefined })}>
              {!s.gym && <option value="">ตามเครื่องที่บันทึก</option>}
              {workoutGyms.filter((gym) => !gym.archived || gym.id === s.gym).map((gym) => (
                <option key={gym.id} value={gym.id}>{gym.name}</option>
              ))}
              {s.gym && !workoutGyms.some((gym) => gym.id === s.gym) && <option value={s.gym}>{s.gym}</option>}
            </select>
          </Field>
        </div>
        {s.status === "draft" && !timerIds.length && (
          <div className="workout-bar">
            <dl className="workout-numbers">
              {seconds !== undefined && <div><dt>เวลา</dt><dd>{timeInput(seconds)}</dd></div>}
              <div><dt>เซตรวม</dt><dd>{sessionSets(s)}</dd></div>
              <div><dt>ปริมาณรวม</dt><dd>{kg(sessionVolume(s))}</dd></div>
            </dl>
            <RestTimer key={id} sessionId={id} />
          </div>
        )}
        {timerIds.length ? (
          <>
            {s.exercises.filter((exercise) => timerIds.includes(exercise.machineId) && exercise.sets.some((set) => set.done)).map((exercise) => (
              <div className="stretch-done" key={exercise.machineId}>
                {timerIds.length > 1 && <strong>{entries.find((e) => e.id === exercise.machineId)?.data.thai}</strong>}
                {exercise.sets.filter((set) => set.done).map((set) => (
                  <span key={set.id}>
                    <span className="ok">{formatSet(set, exercise.loadMode)}</span>
                    <button type="button" className="icon" aria-label={`ลบ ${formatSet(set, exercise.loadMode)}`}
                      onClick={() => removeStretchSet(exercise.machineId, set.id)}><X size={15} /></button>
                  </span>
                ))}
              </div>
            ))}
            {s.status === "draft"
              ? <Stretch key={timerIds.join(",")} ids={timerIds} sessionId={id} onSave={saveStretch} back={leaveStretch}
                  onLog={(machineId, result) => {
                    addStretch(new Map([[machineId, result]]));
                    notify("บันทึกแล้ว กลับไปที่รายการฝึกเพื่อจบการฝึก");
                  }}
                  photo={(machineId) => <div className="focus-photo"><MachinePhoto id={machineId} /></div>} />
              : <button className="secondary" onClick={leaveStretch}>กลับไปที่รายการฝึก</button>}
          </>
        ) : x && focus !== null ? (
          <ExerciseFocus
            key={x.machineId}
            x={x}
            index={focus}
            total={s.exercises.length}
            sessionId={id}
            date={s.date}
            update={(v) => update(focus, v)}
            patchSet={(j, p) => patchSet(focus, j, p)}
            toggle={(j) => toggleSet(focus, j)}
            back={() => setFocus(null)}
            go={(n) => setFocus(n)}
          />
        ) : (
          <>
            <div className="form-grid">
              <Field label="ชื่อการฝึก">
                <input
                  value={s.title}
                  onChange={(e) => setS({ ...s, title: e.target.value })}
                />
              </Field>
            </div>
            {progressCount > 0 && (
              <div className="progress-line">
                <div>
                  <span
                    style={{
                      transform: `translateX(${(doneCount / progressCount) * 100 - 100}%)`,
                    }}
                  />
                </div>
                <small>
                  เสร็จ {doneCount}/{progressCount} ท่า
                  {s.status === "draft" ? " · บันทึกร่างอัตโนมัติ" : ""}
                </small>
              </div>
            )}
            {s.summary && <div className="notice preserve">{s.summary}</div>}
            {s.status === "draft" && stretchIds.length > 1 && (
              <button className="primary" onClick={() => setStretchProgram("open")}>เปิดตัวจับเวลา Stretch · {stretchIds.length} ท่า</button>
            )}
            {s.source && <p className="muted">{s.source}</p>}
            {s.status !== "draft" && <WorkoutMuscles session={s} entries={entries} />}
            {s.status !== "draft" && s.exercises.length > 0 && (
              <button className="secondary" onClick={() => setSummary({ ...source, data: s })}>ดูสรุปและกล้ามเนื้อ</button>
            )}
            <div className="exercise-list">
              {s.exercises.map((x, i) => {
                const m = entries.find((e) => e.id === x.machineId)?.data as
                  Machine | undefined;
                const last = latestExercise(entries, x.machineId, s.date, id);
                const done = x.sets.filter((a) => a.done);
                const name = m?.name ?? "เครื่อง";
                // The list is a summary: photo, name and results. Sets are logged after tapping the exercise.
                const inline = !isStretch(x.machineId) && !x.reportedOnly && !isTextLoad(x);
                const complete = inline ? x.sets.length > 0 && x.sets.every((a) => a.done) : done.length > 0;
                return (
                  <div
                    className={`exercise-item ${complete ? "done" : ""}`}
                    id={`exercise-${x.machineId}`}
                    key={x.machineId}
                  >
                    <div className="exercise-head">
                    <button
                      className="exercise-open"
                      aria-label={`เปิด ${m?.name ?? "เครื่อง"}`}
                      onClick={() => setFocus(i)}
                    >
                      <span className="exercise-thumb">
                        <MachinePhoto id={x.machineId} />
                        <b>{i + 1}</b>
                      </span>
                      <span className="exercise-text">
                        {x.superset !== undefined && <small className="superset">ซูเปอร์เซต {supersetLetter(x.superset)}</small>}
                        <strong>{m?.name ?? "ไม่ทราบเครื่อง"}</strong>
                        {x.target && <small>เป้า {targetText(x.target)} · เสร็จ {done.length}/{x.target.sets}</small>}
                        {done.length ? (
                          <small className="ok">
                            {formatSets(done, x.loadMode)}
                          </small>
                        ) : (
                          <small>
                            {isStretch(x.machineId) && `${planText(x.machineId)} · `}ครั้งก่อน{" "}
                            {last
                              ? `${shortDate(last.entry.data.date)}: ${formatSets(
                                  last.exercise!.sets.filter((a) => a.done), last.exercise!.loadMode)}`
                              : "· ยังไม่มีผล"}
                          </small>
                        )}
                        {x.setup && <small className="muted">{x.setup}</small>}
                        {m && x.originalName && x.originalName !== m.name && (
                          <small className="muted">บันทึกเดิม: {x.originalName}</small>
                        )}
                      </span>
                      {complete ? (
                        <span className="state-badge">
                          <Check size={15} />
                        </span>
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>
                    <button
                      className="icon remove"
                      aria-label={`ตัวเลือก ${name}`}
                      aria-expanded={menu === x.machineId}
                      onClick={() => setMenu(menu === x.machineId ? null : x.machineId)}
                    >
                      <MoreHorizontal size={18} />
                    </button>
                    </div>
                    {menu === x.machineId && (
                      <div className="exercise-menu" role="group" aria-label={`ตัวเลือกของ ${name}`}>
                        <button type="button" disabled={!i} onClick={() => moveExercise(i, -1)}>เลื่อนขึ้น</button>
                        <button type="button" disabled={i === s.exercises.length - 1} onClick={() => moveExercise(i, 1)}>เลื่อนลง</button>
                        {inline && (x.superset !== undefined || i < s.exercises.length - 1) && (
                          <button type="button" onClick={() => toggleSuperset(i)}>
                            {x.superset !== undefined ? "ออกจากซูเปอร์เซต" : "ซูเปอร์เซตกับท่าถัดไป"}
                          </button>
                        )}
                        {inline && (
                          <label>พักท่านี้
                            <select value={x.restSeconds ?? ""} onChange={(e) =>
                              update(i, { ...x, restSeconds: e.target.value === "" ? undefined : Number(e.target.value) })}>
                              <option value="">ค่าเริ่มต้น</option>
                              {restChoices.map((seconds) => <option key={seconds} value={seconds}>{restText(seconds)}</option>)}
                            </select>
                          </label>
                        )}
                        <button type="button" className="danger-text" aria-label={`เอา ${m?.name ?? "ท่านี้"} ออกจากการฝึก`}
                          onClick={() => setRemoveExercise(i)}>เอาออก</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {!s.exercises.length && (
              <Empty text="ยังไม่มีท่าในการฝึกนี้ กดเพิ่มท่าเพื่อเริ่ม" />
            )}
            <div className="upload-row">
              <button className="secondary" onClick={() => setAddMachine(true)}>
                <Plus size={16} />
                เพิ่มท่า
              </button>
              <button
                className="secondary"
                onClick={() =>
                  copy(workoutMessage(s, entries), "คัดลอกสรุปเวทแล้ว")
                }
              >
                <Copy size={16} />
                คัดลอกสรุปเวท
              </button>
            </div>
            <Field label="บันทึกการฝึก">
              <textarea
                value={s.note}
                placeholder="เช่น สิ่งที่โค้ชแนะนำวันนี้"
                onChange={(e) => setS({ ...s, note: e.target.value })}
              />
            </Field>
            {confirmDelete ? (
              <div className="notice confirm-delete">
                ย้ายการฝึกนี้เข้าถังขยะ? กู้คืนได้ที่หน้าตั้งค่า
                <div className="upload-row">
                  <button
                    className="danger"
                    onClick={() =>
                      run(async () => {
                        finishing.current = true;
                        await writeQueue.current.catch(() => {});
                        await trash(id).catch((error) => { finishing.current = false; throw error; });
                        close();
                      }, "ย้ายการฝึกเข้าถังขยะแล้ว", () => restoreEntry(id))
                    }
                  >
                    <Trash2 size={16} />
                    ย้ายเข้าถังขยะ
                  </button>
                  <button
                    className="secondary"
                    onClick={() => setConfirmDelete(false)}
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="text-button danger-text"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} />
                ลบการฝึกนี้
              </button>
            )}
            <div className="sticky-actions">
              {s.status === "draft" && (
                <button className="secondary" onClick={keep}>
                  เก็บไว้ก่อน
                </button>
              )}
              <button className="primary" disabled={saving} onClick={finish}>
                <Check size={18} />
                {s.status === "draft" ? "จบการฝึก" : "บันทึกการแก้ไข"}
              </button>
            </div>
          </>
        )}
        {addMachine && (
          <MachinePicker
            gym={s.gym}
            excluded={s.exercises.map((x) => x.machineId)}
            close={() => setAddMachine(false)}
            choose={(picked) => {
              // A second tap can arrive while the first is still saving.
              setS((v) => v.exercises.some((x) => x.machineId === picked.id) ? v : ({
                ...v,
                exercises: [...v.exercises, exerciseFor(picked, entries, v.date, id)],
              }));
              setAddMachine(false);
            }}
          />
        )}
        {removeExercise !== null && (
          <Modal title="เอาท่านี้ออกจากการฝึก" close={() => setRemoveExercise(null)}>
            <div className="form">
              <p>รายการนี้และเซตของท่านี้จะถูกเอาออกจากการฝึกครั้งนี้</p>
              <button className="danger" onClick={() => {
                const index = removeExercise;
                setS((previous) => ({ ...previous, exercises: previous.exercises.filter((_, i) => i !== index) }));
                setRemoveExercise(null);
              }}>ยืนยันเอาท่าออก</button>
            </div>
          </Modal>
        )}
      </div>
    </Modal>
  );
}
/** Every picture of the exercise during a workout, with a way to add one for this gym's machine. */
function FocusGallery({ machineId }: { machineId: string }) {
  const { entries, run, readOnly } = useData();
  const [shown, setShown] = useState<string | undefined>();
  const machine = entries.find((e) => e.id === machineId && e.kind === "machine");
  const items = exerciseGallery(entries, machineId);
  const preferred = machine && machinePhotoIds(entries, machineId, machine.data).main;
  const primary = (machine && machineAnatomy(machine.data).mode === "primary"
    ? items.find((item) => item.key.startsWith("anatomy:"))
    : items.find((item) => item.photoId && item.photoId === preferred))?.key;
  const add = (file?: File) => {
    if (!file || !machine) return;
    void run(async () => {
      const m = machine.data as Machine;
      const photoId = await addPhoto(file, `${m.gym} ${m.name}`);
      await save("photo", { label: m.name, machineId, mime: "image/jpeg" }, photoId);
      if (!m.photoId) await save("machine", { ...m, photoId }, machineId);
      setShown(photoId);
    }, `เพิ่มรูปเครื่องที่ ${machine ? gymName(entries, machine.data.gym) : ""} แล้ว`);
  };
  return (
    <div className="focus-gallery">
      <Gallery items={items} shown={shown ?? primary} show={setShown} alt={machine?.data.name ?? "เครื่อง"} />
      {machine && !readOnly && (
        <div className="photo-add-row">
          <label className="secondary">
            <Camera size={16} /> ถ่ายรูปเพิ่ม
            <input hidden type="file" accept="image/*" capture="environment"
              onChange={(ev) => { add(ev.target.files?.[0]); ev.target.value = ""; }} />
          </label>
          <label className="secondary">
            <ImagePlus size={16} /> เลือกรูป
            <input hidden type="file" accept="image/*" onChange={(ev) => { add(ev.target.files?.[0]); ev.target.value = ""; }} />
          </label>
        </div>
      )}
    </div>
  );
}
/** Text that is read far more often than changed: shown as text, editable after ✏️ แก้. */
export function ReadEdit({ label, value, empty, placeholder, multiline, save }: {
  label: string; value: string; empty: string; placeholder?: string; multiline?: boolean;
  save?: (value: string) => void | Promise<unknown>;
}) {
  const { run, readOnly } = useData();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="read-edit">
      <div className="read-edit-head">
        <h4>{label}</h4>
        {save && !readOnly && draft === null && (
          <button type="button" className="text-button" aria-label={`แก้${label}`} onClick={() => setDraft(value)}>
            <Pencil size={14} /> แก้
          </button>
        )}
      </div>
      {draft === null ? (
        <p className={value.trim() ? "preserve" : "muted"}>{value.trim() || empty}</p>
      ) : (
        <div className="form">
          {multiline
            ? <textarea aria-label={label} rows={4} value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} />
            : <input aria-label={label} value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} />}
          <div className="upload-row">
            <button type="button" className="primary" onClick={() => void run(async () => {
              await save!(draft.trim());
              setDraft(null);
            }, `บันทึก${label}แล้ว`)}>บันทึก</button>
            <button type="button" className="secondary" onClick={() => setDraft(null)}>ยกเลิก</button>
          </div>
        </div>
      )}
    </div>
  );
}
function ExerciseFocus({
  x,
  index,
  total,
  sessionId,
  date,
  update,
  patchSet,
  toggle,
  back,
  go,
}: {
  x: ExerciseLog;
  index: number;
  total: number;
  sessionId: string;
  date: string;
  update: (x: ExerciseLog) => void;
  patchSet: (j: number, p: Partial<SetLog>) => void;
  toggle: (j: number) => void;
  back: () => void;
  go: (n: number) => void;
}) {
  const { entries } = useData();
  const own = entries.find((e) => e.id === x.machineId && e.kind === "machine");
  const [inputMode, setInputMode] = useState<LoadInput>(() => loadInputFor(x, own?.data as Machine | undefined));
  const catalog = useCatalog();
  const m = own?.data as Machine | undefined;
  const last = latestExercise(entries, x.machineId, date || today(), sessionId),
    best = bestSet(
      entries.filter((e) => e.id !== sessionId),
      x.machineId,
    ),
    textLoad = isTextLoad(x);
  const configurableLoad = x.loadMode === "total" || x.loadMode === "per-side";
  const divisor = configurableLoad && inputMode === "perSide" ? 2 : 1;
  const reference = !last && m
    ? machineVariants(entries, m)
        .filter((variant) => variant.data.gym !== m.gym)
        .flatMap((variant) => {
          const result = latestExercise(entries, variant.id, date || today(), sessionId);
          return result ? [{ gym: gymName(entries, variant.data.gym), result }] : [];
        })
        .sort((a, b) => b.result.entry.data.date.localeCompare(a.result.entry.data.date))[0]
    : undefined;
  return (
    <>
      <div className="focus-nav">
        <button className="text-button" onClick={back}>
          <ArrowLeft size={17} />
          รายการวันนี้
        </button>
        <span className="muted">
          ท่า {index + 1}/{total}
        </span>
      </div>
      <FocusGallery machineId={x.machineId} />
      <div className="focus-title">
        <small>
          {m && gymName(entries, m.gym)} · {m && categoryLabel(categoryOf(m))} · {loadLabel(x.loadMode)}
        </small>
        <h3>{m?.name ?? "ไม่ทราบเครื่อง"}</h3>
        {m?.thai && <p className="muted">{m.thai}</p>}
      </div>
      {x.target && (
        <div className="notice">
          <strong>เป้าวันนี้ {targetText(x.target)}</strong>
          {x.target.note && <p>{x.target.note}</p>}
        </div>
      )}
      <div className="info-grid">
        <div className="previous">
          <span className="eyebrow">ครั้งก่อน</span>
          <h4>{last ? dateLabel(last.entry.data.date) : "ยังไม่มีผลที่ยืนยัน"}</h4>
          {last?.exercise?.sets
            .filter((a) => a.done)
            .map((a, k) => (
              <p key={k}>
                {last.exercise!.reportedOnly ? "ผลที่รายงาน" : `เซต ${k + 1}`}:{" "}
                <strong>{formatSet(a, last.exercise!.loadMode)}</strong>
              </p>
            ))}
        </div>
        <div className="previous best">
          <span className="eyebrow">สถิติสูงสุด</span>
          {best ? (
            <>
              <h4>{formatSet(best.set, best.mode)}</h4>
              <p className="muted">{dateLabel(best.date)}</p>
            </>
          ) : (
            <h4>ยังไม่มี</h4>
          )}
          {m?.historicalResult && (
            <p className="muted">สถิติเก่า (ไม่ทราบวัน): {m.historicalResult}</p>
          )}
        </div>
      </div>
      {x.reportedOnly && (
        <div className="notice">
          ผลที่รายงาน · ไม่ทราบจำนวนเซตจริง แถวนี้ไม่ใช่จำนวนเซตที่เล่น
        </div>
      )}
      {reference && !(own && portableExercise(own, catalog)) && (
        <p className="muted">
          อ้างอิง: {reference.gym} · {reference.result.exercise!.sets.filter((set) => set.done)
            .map((set) => formatSet(set, reference.result.exercise!.loadMode)).join(" / ")}
          {" "} (คนละเครื่อง น้ำหนักอาจไม่เท่ากัน)
        </p>
      )}
      <SetTable x={x} textLoad={textLoad} unit={inputMode} onUnit={setInputMode} bodyweight={latestBodyweight(entries, date || today())} showRpe={showRpe()}
        previous={previousExercise(entries, x.machineId, { id: sessionId, date: date || today() })?.exercise}
        patch={patchSet} toggle={toggle}
        remove={(j) => update({ ...x, sets: x.sets.filter((_, k) => k !== j) })} />
      <div className="upload-row set-tools">
        <button
          className="secondary"
          onClick={() =>
            update({ ...x, sets: [...x.sets, emptySet(x.sets.at(-1))] })
          }
        >
          <Plus size={16} />
          เพิ่มเซต
        </button>
        {x.loadMode !== "bodyweight" && (
          <button
            className="text-button"
            onClick={() =>
              update({
                ...x,
                sets: x.sets.map((a) => {
                  if (textLoad) {
                    if (a.load !== null) return a;
                    const n = Number(
                      a.loadText?.replace(/กก\.?|kg/gi, "").trim(),
                    );
                    if (a.loadText?.trim() && !Number.isFinite(n)) return a;
                    const { loadText: _drop, ...rest } = a;
                    return {
                      ...rest,
                      load: a.loadText?.trim() && Number.isFinite(n) ? n * divisor : null,
                      enteredAs: configurableLoad ? (inputMode === "assist" ? "total" : inputMode) : undefined,
                    };
                  }
                  return {
                    ...a,
                    loadText:
                      a.load !== null ? `${totalLoad(a, x.loadMode)! / divisor} กก.` : (a.loadText ?? ""),
                    load: null,
                  };
                }),
              })
            }
          >
            {textLoad ? "กรอกน้ำหนักเป็นตัวเลข" : "กรอกน้ำหนักเป็นข้อความ"}
          </button>
        )}
      </div>
      <ReadEdit label="การตั้งเครื่อง" value={own ? sharedNote(entries, own, "setup") : x.setup} empty="ยังไม่ได้จดการตั้งเครื่อง"
        placeholder="เช่น เบาะระดับ 6"
        save={async (setup) => {
          update({ ...x, setup });
          // The setting belongs to the exercise at every gym; a note for today goes in "โน้ตท่านี้".
          if (own) await saveSharedNote(entries, own, "setup", setup);
        }} />
      <div className="how-to merged">
        <ReadEdit label="วิธีเล่น" value={own ? exerciseHowTo(entries, own, catalog) : ""} empty="ยังไม่ได้เขียนวิธีเล่น" multiline
          placeholder="ขั้นตอน / จุดที่ต้องระวัง / สิ่งที่โค้ชแนะนำ"
          save={own ? (cues) => saveSharedNote(entries, own, "cues", cues) : undefined} />
      </div>
      {m && !isStretch(x.machineId) && <section>
        <h4>ท่านี้ได้อะไร</h4>
        <ExerciseMuscleMap machine={m} />
      </section>}
      <Field label="โน้ตท่านี้">
        <input
          value={x.note}
          placeholder="ความรู้สึก / สิ่งที่โค้ชแนะนำ"
          onChange={(e) => update({ ...x, note: e.target.value })}
        />
      </Field>
      <div className="sticky-actions split">
        <button
          className="secondary"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <ArrowLeft size={16} />
          ก่อนหน้า
        </button>
        {index < total - 1 ? (
          <button className="primary" onClick={() => go(index + 1)}>
            ท่าถัดไป
            <ChevronRight size={17} />
          </button>
        ) : (
          <button className="primary" onClick={back}>
            <Check size={17} />
            กลับรายการ
          </button>
        )}
      </div>
    </>
  );
}
