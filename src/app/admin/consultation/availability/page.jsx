"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAdminAvailability } from "@/app/api/hooks/consultation/useAdminConsultation";
import { getConsultationError } from "@/app/api/hooks/consultation/useUserConsultation";

// Route of the consultations page. Change it to match your folder structure
const CONSULTATIONS_PATH = "/admin/consultation";

// ---------- constants & styles ----------
const DAYS = [
  { day: 1, short: "Mon", name: "Monday" },
  { day: 2, short: "Tue", name: "Tuesday" },
  { day: 3, short: "Wed", name: "Wednesday" },
  { day: 4, short: "Thu", name: "Thursday" },
  { day: 5, short: "Fri", name: "Friday" },
  { day: 6, short: "Sat", name: "Saturday" },
  { day: 0, short: "Sun", name: "Sunday" },
];

const WEEK_HEAD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const inputCls =
  "w-full rounded-xl border border-blackk/15 bg-white px-3.5 py-2.5 text-sm text-blackk placeholder:text-blackk/40 outline-none transition focus:border-bluee focus:ring-2 focus:ring-bluee/20";
const btnPrimary =
  "rounded-xl bg-bluee px-4 py-2.5 text-sm font-medium text-white transition hover:bg-bluee/90 disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost =
  "rounded-xl border border-blackk/15 bg-white px-4 py-2.5 text-sm font-medium text-blackk transition hover:bg-grayy disabled:cursor-not-allowed disabled:opacity-50";
const btnDanger =
  "rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50";

// ---------- helpers ----------
const pad = (n) => String(n).padStart(2, "0");
const toTime = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
const dateStr = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const monthStr = (y, m) => `${y}-${pad(m + 1)}`;
const weekdayOf = (d) => new Date(`${d}T12:00:00`).getDay();
const prettyDate = (d) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const today = () => {
  const n = new Date();
  return dateStr(n.getFullYear(), n.getMonth(), n.getDate());
};

// From 08:00 to 20:00, step = slot length. Existing slots that fall outside the grid are added too.
function buildGrid(step = 30, extra = []) {
  const safe = Math.max(10, Number(step) || 30);
  const out = [];
  for (let m = 8 * 60; m < 20 * 60; m += safe) out.push(toTime(m));
  return [...new Set([...out, ...extra])].sort();
}

const sortUnique = (arr) => [...new Set(arr)].sort();

function Notice({ notice }) {
  if (!notice) return null;
  const tone =
    notice.type === "ok" ? "bg-green-50 text-green-800" : notice.type === "warn" ? "bg-yelloww/25 text-blackk" : "bg-red-50 text-red-700";
  return <div className={`rounded-xl px-4 py-3 text-sm ${tone}`}>{notice.text}</div>;
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-bluee" : "bg-blackk/20"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

// ---------- page ----------
const Page = () => {
  const now = new Date();
  const [tab, setTab] = useState("weekly");
  const [year, setYear] = useState(now.getFullYear());
  const [monthIdx, setMonthIdx] = useState(now.getMonth());
  const month = monthStr(year, monthIdx);

  const api = useAdminAvailability(month);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 text-blackk sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Availability</h1>
          <p className="mt-1 text-sm text-blackk/60">
            Decide which days and time slots customers can book. All times are IST.
          </p>
        </div>
        <Link href={CONSULTATIONS_PATH} className={btnGhost}>
          ← Back to consultations
        </Link>
      </div>

      <div className="flex gap-2">
        {[
          { key: "weekly", label: "Weekly schedule" },
          { key: "exceptions", label: "Date exceptions" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition ${
              tab === t.key ? "bg-blackk text-white" : "bg-grayy text-blackk/70 hover:bg-blackk/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {api.loading && <p className="py-10 text-center text-sm text-blackk/40">Loading...</p>}
      {!api.loading && api.error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {api.error}
          <div className="mt-1 text-red-600/80">
            If this is a 404, the availability routes have not been added to the backend yet.
          </div>
        </div>
      )}

      {!api.loading && !api.error && api.availability && tab === "weekly" && <WeeklyTab api={api} />}

      {!api.loading && !api.error && api.availability && tab === "exceptions" && (
        <ExceptionsTab
          api={api}
          year={year}
          monthIdx={monthIdx}
          setYear={setYear}
          setMonthIdx={setMonthIdx}
        />
      )}
    </div>
  );
};

// =====================================================================
// Weekly tab
// =====================================================================
function WeeklyTab({ api }) {
  const server = api.availability;

  const normalize = (a) => ({
    weekly: [0, 1, 2, 3, 4, 5, 6].map((d) => {
      const f = a.weekly?.find((w) => w.day === d);
      return { day: d, enabled: !!f?.enabled, slots: sortUnique(f?.slots || []) };
    }),
    slotDurationMins: a.slotDurationMins ?? 30,
    minNoticeHours: a.minNoticeHours ?? 24,
    maxDaysAhead: a.maxDaysAhead ?? 60,
  });

  const [draft, setDraft] = useState(() => normalize(server));
  const [notice, setNotice] = useState(null);

  const serverSnap = useMemo(() => JSON.stringify(normalize(server)), [server]);
  const dirty = JSON.stringify(draft) !== serverSnap;

  // Sync the draft when server data changes (e.g. after saving)
  useEffect(() => {
    setDraft(normalize(server));
  }, [serverSnap]); // eslint-disable-line react-hooks/exhaustive-deps

  const allSlots = draft.weekly.flatMap((w) => w.slots);
  const grid = useMemo(() => buildGrid(draft.slotDurationMins, allSlots), [draft.slotDurationMins, allSlots.join(",")]); // eslint-disable-line

  const setDay = (day, patch) =>
    setDraft((d) => ({ ...d, weekly: d.weekly.map((w) => (w.day === day ? { ...w, ...patch } : w)) }));

  const toggleSlot = (day, t) => {
    const w = draft.weekly.find((x) => x.day === day);
    const slots = w.slots.includes(t) ? w.slots.filter((s) => s !== t) : sortUnique([...w.slots, t]);
    setDay(day, { slots });
  };

  const copyFrom = (src, targets) => {
    const s = draft.weekly.find((w) => w.day === src);
    setDraft((d) => ({
      ...d,
      weekly: d.weekly.map((w) => (targets.includes(w.day) ? { ...w, enabled: s.enabled, slots: [...s.slots] } : w)),
    }));
  };

  const save = async () => {
    setNotice(null);
    const { slotDurationMins, minNoticeHours, maxDaysAhead } = draft;
    if (slotDurationMins < 10 || slotDurationMins > 240) return setNotice({ type: "err", text: "Slot length must be between 10 and 240 minutes." });
    if (minNoticeHours < 0 || minNoticeHours > 720) return setNotice({ type: "err", text: "Minimum notice must be between 0 and 720 hours." });
    if (maxDaysAhead < 1 || maxDaysAhead > 365) return setNotice({ type: "err", text: "Booking window must be between 1 and 365 days." });

    try {
      await api.saveAvailability({
        weekly: draft.weekly,
        slotDurationMins,
        minNoticeHours,
        maxDaysAhead,
      });
      setNotice({ type: "ok", text: "Weekly schedule saved. Customers will see the new slots right away." });
    } catch (e) {
      setNotice({ type: "err", text: getConsultationError(e) });
    }
  };

  const num = (k) => (e) => setDraft((d) => ({ ...d, [k]: Number(e.target.value) || 0 }));
+
  return (
    <div className="space-y-6">
      <Notice notice={notice} />

      {/* settings */}
      <div className="grid gap-4 rounded-2xl border border-blackk/10 bg-white p-5 sm:grid-cols-3">
        <label className="text-sm">
          <span className="mb-1.5 block font-semibold">Slot length (minutes)</span>
          <input type="number" min={10} max={240} step={5} value={draft.slotDurationMins} onChange={num("slotDurationMins")} className={inputCls} />
          <span className="mt-1 block text-xs text-blackk/50">Slot buttons are generated at this interval.</span>
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block font-semibold">Minimum notice (hours)</span>
          <input type="number" min={0} max={720} value={draft.minNoticeHours} onChange={num("minNoticeHours")} className={inputCls} />
          <span className="mt-1 block text-xs text-blackk/50">Slots starting sooner than this can't be booked.</span>
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block font-semibold">Booking window (days)</span>
          <input type="number" min={1} max={365} value={draft.maxDaysAhead} onChange={num("maxDaysAhead")} className={inputCls} />
          <span className="mt-1 block text-xs text-blackk/50">How many days ahead customers can book.</span>
        </label>
      </div>

      {/* days */}
      <div className="space-y-4">
        {DAYS.map(({ day, short, name }) => {
          const w = draft.weekly.find((x) => x.day === day);
          return (
            <div key={day} className={`rounded-2xl border bg-white p-5 transition ${w.enabled ? "border-blackk/10" : "border-blackk/5 bg-grayy/50"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Toggle checked={w.enabled} onChange={(v) => setDay(day, { enabled: v })} label={`${name} open`} />
                  <div>
                    <div className="font-semibold">{name}</div>
                    <div className="text-xs text-blackk/50">
                      {w.enabled ? `${w.slots.length} slot${w.slots.length === 1 ? "" : "s"} open` : "Closed"}
                    </div>
                  </div>
                </div>

                {w.enabled && (
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button onClick={() => setDay(day, { slots: [...grid] })} className="rounded-lg bg-grayy px-3 py-1.5 font-medium hover:bg-blackk/10">Select all</button>
                    <button onClick={() => setDay(day, { slots: [] })} className="rounded-lg bg-grayy px-3 py-1.5 font-medium hover:bg-blackk/10">Clear</button>
                    <button onClick={() => copyFrom(day, [1, 2, 3, 4, 5])} className="rounded-lg bg-grayy px-3 py-1.5 font-medium hover:bg-blackk/10">Copy to Mon–Fri</button>
                    <button onClick={() => copyFrom(day, [0, 1, 2, 3, 4, 5, 6])} className="rounded-lg bg-grayy px-3 py-1.5 font-medium hover:bg-blackk/10">Copy to all days</button>
                  </div>
                )}
              </div>

              {w.enabled && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {grid.map((t) => {
                    const on = w.slots.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() => toggleSlot(day, t)}
                        aria-pressed={on}
                        aria-label={`${short} ${t}`}
                        className={`rounded-xl border px-3 py-1.5 text-sm transition ${
                          on ? "border-bluee bg-bluee text-white" : "border-blackk/15 bg-white text-blackk/50 hover:border-bluee hover:text-bluee"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* sticky save bar */}
      <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-blackk/10 bg-white p-4 shadow-lg">
        <span className="text-sm text-blackk/60">
          {dirty ? "You have unsaved changes." : "All changes saved."}
        </span>
        <div className="flex gap-2">
          <button onClick={() => setDraft(normalize(server))} disabled={!dirty || api.saving} className={btnGhost}>Reset</button>
          <button onClick={save} disabled={!dirty || api.saving} className={btnPrimary}>
            {api.saving ? "Saving..." : "Save schedule"}
          </button>
        </div>
      </div>
    </div>
  );
}

// =====================================================================
// Date exceptions tab
// =====================================================================
function ExceptionsTab({ api, year, monthIdx, setYear, setMonthIdx }) {
  const [selected, setSelected] = useState(null);

  const overrideMap = useMemo(() => Object.fromEntries(api.overrides.map((o) => [o.date, o])), [api.overrides]);

  const firstDow = new Date(year, monthIdx, 1).getDay();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const todayS = today();

  const go = (delta) => {
    const d = new Date(year, monthIdx + delta, 1);
    setYear(d.getFullYear());
    setMonthIdx(d.getMonth());
    setSelected(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      {/* calendar */}
      <div className="rounded-2xl border border-blackk/10 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {MONTHS[monthIdx]} {year}
            {api.loadingCalendar && <span className="ml-2 text-xs font-normal text-blackk/40">updating...</span>}
          </h2>
          <div className="flex gap-2">
            <button onClick={() => go(-1)} className={`${btnGhost} !px-3 !py-1.5`} aria-label="Previous month">‹</button>
            <button onClick={() => go(1)} className={`${btnGhost} !px-3 !py-1.5`} aria-label="Next month">›</button>
          </div>
        </div>

        {api.calendarError && <p className="mb-3 text-sm text-red-600">{api.calendarError}</p>}

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-blackk/40">
          {WEEK_HEAD.map((h) => <div key={h} className="py-1">{h}</div>)}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} />;
            const ds = dateStr(year, monthIdx, d);
            const o = overrideMap[ds];
            const count = api.bookingCounts[ds] || 0;
            const isPast = ds < todayS;
            const isSel = selected === ds;
            const hasCustom = o && (o.blockedSlots?.length || o.extraSlots?.length);

            return (
              <button
                key={ds}
                onClick={() => setSelected(ds)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-sm transition ${
                  isSel
                    ? "border-bluee bg-bluee/10"
                    : o?.closed
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-transparent hover:border-blackk/15 hover:bg-grayy"
                } ${isPast ? "opacity-50" : ""} ${ds === todayS ? "font-bold ring-1 ring-blackk/30" : ""}`}
              >
                {d}
                <span className="mt-0.5 flex gap-1">
                  {hasCustom && <span className="h-1.5 w-1.5 rounded-full bg-yelloww" />}
                  {o?.closed && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
                </span>
                {count > 0 && (
                  <span className="absolute right-1 top-1 rounded-full bg-bluee px-1.5 text-[10px] font-medium leading-4 text-white">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-blackk/60">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500" />Day closed</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-yelloww" />Custom slots</span>
          <span className="flex items-center gap-1.5"><span className="rounded-full bg-bluee px-1.5 text-[10px] leading-4 text-white">2</span>Active bookings</span>
        </div>
      </div>

      {/* side panel */}
      <div>
        {selected ? (
          <DayPanel
            key={selected}
            date={selected}
            override={overrideMap[selected]}
            bookings={api.bookingCounts[selected] || 0}
            api={api}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-blackk/15 p-8 text-center text-sm text-blackk/50">
            Select a date on the calendar. You can close the whole day, remove specific slots, or open extra slots.
          </div>
        )}
      </div>
    </div>
  );
}

function DayPanel({ date, override, bookings, api }) {
  const base = useMemo(() => {
    const w = api.availability.weekly?.find((x) => x.day === weekdayOf(date));
    return w?.enabled ? sortUnique(w.slots || []) : [];
  }, [api.availability, date]);
  const weekdayOpen = !!api.availability.weekly?.find((x) => x.day === weekdayOf(date))?.enabled;

  const [closed, setClosed] = useState(!!override?.closed);
  const [blocked, setBlocked] = useState(override?.blockedSlots || []);
  const [extra, setExtra] = useState(override?.extraSlots || []);
  const [reason, setReason] = useState(override?.reason || "");
  const [notice, setNotice] = useState(null);
  const [conflicts, setConflicts] = useState([]);

  const grid = useMemo(
    () => buildGrid(api.availability.slotDurationMins, [...base, ...blocked, ...extra]),
    [api.availability.slotDurationMins, base, blocked, extra]
  );

  const chipState = (t) => {
    if (blocked.includes(t)) return "blocked";
    if (base.includes(t)) return "open";
    if (extra.includes(t)) return "extra";
    return "off";
  };

  const clickChip = (t) => {
    const st = chipState(t);
    if (st === "blocked") setBlocked((b) => b.filter((x) => x !== t));
    else if (st === "open") setBlocked((b) => sortUnique([...b, t]));
    else if (st === "extra") setExtra((e) => e.filter((x) => x !== t));
    else setExtra((e) => sortUnique([...e, t]));
  };

  const hasOverride = !!override;

  const save = async () => {
    setNotice(null);
    setConflicts([]);
    try {
      const res = await api.setOverride({
        date,
        closed,
        blockedSlots: closed ? [] : blocked,
        extraSlots: closed ? [] : extra,
        reason: reason.trim(),
      });
      const list = res?.conflictingBookings || [];
      if (list.length) {
        setConflicts(list);
        setNotice({
          type: "warn",
          text: `Saved, but ${list.length} active booking${list.length > 1 ? "s are" : " is"} affected. Cancel or reschedule ${list.length > 1 ? "them" : "it"} from the Consultations page.`,
        });
      } else {
        setNotice({ type: "ok", text: "Exception saved for this date." });
      }
    } catch (e) {
      setNotice({ type: "err", text: getConsultationError(e) });
    }
  };

  const remove = async () => {
    setNotice(null);
    setConflicts([]);
    try {
      await api.deleteOverride(date);
      setClosed(false);
      setBlocked([]);
      setExtra([]);
      setReason("");
      setNotice({ type: "ok", text: "Exception removed. This date now follows the weekly schedule." });
    } catch (e) {
      setNotice({ type: "err", text: getConsultationError(e) });
    }
  };

  const busy = api.savingOverride || api.deletingOverride;

  return (
    <div className="space-y-5 rounded-2xl border border-blackk/10 bg-white p-5">
      <div>
        <h3 className="text-lg font-semibold">{prettyDate(date)}</h3>
        <p className="mt-0.5 text-sm text-blackk/60">
          {weekdayOpen
            ? `The weekly schedule has ${base.length} slot${base.length === 1 ? "" : "s"} open on this day.`
            : "The weekly schedule is closed on this day."}
          {bookings > 0 && (
            <span className="font-medium text-bluee"> {bookings} active booking{bookings > 1 ? "s" : ""}.</span>
          )}
        </p>
      </div>

      <Notice notice={notice} />

      {conflicts.length > 0 && (
        <ul className="space-y-1 rounded-xl bg-grayy/70 p-3 text-xs">
          {conflicts.map((c) => (
            <li key={c.ref} className="flex justify-between gap-2">
              <span>{c.name} <span className="text-blackk/50">({c.email})</span></span>
              <span className="font-mono">{c.slot}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between rounded-xl bg-grayy/60 p-3">
        <div>
          <div className="text-sm font-semibold">Close whole day</div>
          <div className="text-xs text-blackk/50">Use this for holidays or days off</div>
        </div>
        <Toggle checked={closed} onChange={setClosed} label="Close whole day" />
      </div>

      <label className="block text-sm">
        <span className="mb-1.5 block font-semibold">Reason (internal)</span>
        <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Diwali" maxLength={200} className={inputCls} />
      </label>

      {!closed && (
        <div>
          <div className="mb-2 text-sm font-semibold">Slots for this day</div>
          <div className="flex flex-wrap gap-2">
            {grid.map((t) => {
              const st = chipState(t);
              const cls = {
                open: "border-bluee bg-bluee text-white",
                blocked: "border-red-300 bg-red-50 text-red-600 line-through",
                extra: "border-green-500 bg-green-50 text-green-700 border-dashed",
                off: "border-blackk/10 bg-white text-blackk/35 hover:border-bluee hover:text-bluee",
              }[st];
              return (
                <button key={t} onClick={() => clickChip(t)} className={`rounded-xl border px-3 py-1.5 text-sm transition ${cls}`}>
                  {t}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-blackk/60">
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded bg-bluee" />Open (weekly)</span>
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded bg-red-300" />Blocked today</span>
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded border border-dashed border-green-500 bg-green-50" />Extra today</span>
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded border border-blackk/20" />Not offered</span>
          </div>
          <p className="mt-2 text-xs text-blackk/50">Click a slot to block it, or to open an extra slot, for this date only.</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <button onClick={save} disabled={busy} className={btnPrimary}>
          {api.savingOverride ? "Saving..." : "Save for this date"}
        </button>
        {hasOverride && (
          <button onClick={remove} disabled={busy} className={btnDanger}>
            {api.deletingOverride ? "Removing..." : "Remove exception"}
          </button>
        )}
      </div>
    </div>
  );
}

export default Page;