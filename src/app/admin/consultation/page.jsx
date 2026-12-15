"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link"; // NEW
import useAdminConsultation from "@/app/api/hooks/consultation/useAdminConsultation";
import useUserConsultation, { getConsultationError } from "@/app/api/hooks/consultation/useUserConsultation";

// NEW: availability page ka route. Apne folder ke hisaab se badlo
const AVAILABILITY_PATH = "/admin/consultation/availability";

// ---------- constants ----------
const TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "no_show", label: "No show" },
];

const BADGE = {
  pending: "bg-yelloww/25 text-blackk",
  confirmed: "bg-bluee/10 text-bluee",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  no_show: "bg-grayy text-blackk/70",
};

const STATS = [
  { key: "pending", label: "Pending", dot: "bg-yelloww" },
  { key: "confirmed", label: "Confirmed", dot: "bg-bluee" },
  { key: "completed", label: "Completed", dot: "bg-green-500" },
  { key: "cancelled", label: "Cancelled", dot: "bg-red-500" },
];

const MODE_LABEL = { video: "Video call", phone: "Phone call", "in-person": "In person" };

// backend ke TRANSITIONS ke hisaab se
const NEXT = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled", "no_show"],
  completed: [],
  cancelled: [],
  no_show: [],
};

// shared styles
const inputCls =
  "w-full rounded-xl border border-blackk/15 bg-white px-3.5 py-2.5 text-sm text-blackk placeholder:text-blackk/40 outline-none transition focus:border-bluee focus:ring-2 focus:ring-bluee/20";
const btnPrimary =
  "rounded-xl bg-bluee px-4 py-2.5 text-sm font-medium text-white transition hover:bg-bluee/90 disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost =
  "rounded-xl border border-blackk/15 bg-white px-4 py-2.5 text-sm font-medium text-blackk transition hover:bg-grayy disabled:cursor-not-allowed disabled:opacity-50";
const btnDanger =
  "rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50";
const btnDangerSolid =
  "rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50";

// ---------- helpers ----------
const fmtDate = (d) =>
  d
    ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short", day: "numeric", month: "short", year: "numeric",
      })
    : "-";

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function useDebounced(value, ms = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

const StatusBadge = ({ status }) => (
  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${BADGE[status] || "bg-grayy text-blackk"}`}>
    {status?.replace("_", " ")}
  </span>
);

// ---------- page ----------
const Page = () => {
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("startAt_desc");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);

  const q = useDebounced(search);

  // filter badalte hi page 1 par
  useEffect(() => setPage(1), [status, q, from, to, sort]);

  const {
    items, total, pages, counts, loading, fetching, error, refetch,
    detail, loadingDetail, detailError,
    updateStatus, updatingStatus,
    updateBooking, updating,
  } = useAdminConsultation({ status, q, from, to, sort, page, limit: 15 }, selectedId);

  const allCount = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 text-blackk sm:p-8">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Consultations</h1>
          <p className="mt-1 text-sm text-blackk/60">Review, confirm and manage booking requests.</p>
        </div>
        {/* NEW: availability link + refresh */}
        <div className="flex flex-wrap gap-2">
          <Link href={AVAILABILITY_PATH} className={btnPrimary}>
            Manage availability
          </Link>
          <button onClick={() => refetch()} className={btnGhost}>
            {fetching ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATS.map((s) => (
          <button
            key={s.key}
            onClick={() => setStatus(s.key)}
            className={`rounded-2xl border p-4 text-left transition hover:shadow-sm ${
              status === s.key ? "border-bluee bg-bluee/5" : "border-blackk/10 bg-white"
            }`}
          >
            <div className="flex items-center gap-2 text-sm text-blackk/60">
              <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
              {s.label}
            </div>
            <div className="mt-2 text-3xl font-semibold">{counts[s.key] || 0}</div>
          </button>
        ))}
      </div>

      {/* tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const count = t.key === "all
          " ? allCount : counts[t.key] || 0;
          const active = status === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setStatus(t.key)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition hover:cursor-pointer ${
                active ? "bg-blackk text-white" : "bg-grayy text-blackk/70 hover:bg-blackk/10"
              }`}
            >
              {t.label} <span className={active ? "text-white/60" : "text-blackk/40"}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, company, ref..."
          className={inputCls}
        />
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} aria-label="From date" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} aria-label="To date" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={inputCls}>
          <option value="startAt_desc">Latest first</option>
          <option value="startAt_asc">Earliest first</option>
        </select>
      </div>

      {/* list */}
      <div className="overflow-hidden rounded-2xl border border-blackk/10 bg-white">
        {loading && <p className="px-4 py-14 text-center text-sm text-blackk/40">Loading...</p>}
        {!loading && error && <p className="px-4 py-14 text-center text-sm text-red-600">{error}</p>}
        {!loading && !error && items.length === 0 && (
          <p className="px-4 py-14 text-center text-sm text-blackk/40">No consultations found.</p>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            {/* desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-blackk/10 bg-grayy/60 text-xs uppercase tracking-wide text-blackk/50">
                  <tr>
                    <th className="px-5 py-3 font-medium">Ref</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Service</th>
                    <th className="px-5 py-3 font-medium">When</th>
                    <th className="px-5 py-3 font-medium">Mode</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blackk/5">
                  {items.map((c) => (
                    <tr key={c._id} onClick={() => setSelectedId(c._id)} className="cursor-pointer transition hover:bg-grayy/60">
                      <td className="px-5 py-4 font-mono text-xs text-blackk/60">{c.ref}</td>
                      <td className="px-5 py-4">
                        <div className="font-medium">{c.name}</div>
                        <div className="text-xs text-blackk/50">{c.email}</div>
                      </td>
                      <td className="px-5 py-4 text-blackk/80">{c.serviceTitle || "-"}</td>
                      <td className="px-5 py-4">
                        {fmtDate(c.date)}
                        <div className="text-xs text-blackk/50">{c.slot} IST</div>
                      </td>
                      <td className="px-5 py-4 text-blackk/80">{MODE_LABEL[c.mode] || c.mode}</td>
                      <td className="px-5 py-4"><StatusBadge status={c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* mobile cards */}
            <div className="divide-y divide-blackk/5 md:hidden">
              {items.map((c) => (
                <div key={c._id} onClick={() => setSelectedId(c._id)} className="cursor-pointer space-y-2 p-4 active:bg-grayy/60">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-blackk/50">{c.email}</div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="text-sm text-blackk/80">{c.serviceTitle || "-"}</div>
                  <div className="flex justify-between text-xs text-blackk/50">
                    <span>{fmtDate(c.date)}, {c.slot} IST</span>
                    <span className="font-mono">{c.ref}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* pagination */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-blackk/10 px-5 py-3 text-sm text-blackk/60">
          <span>{total} result{total === 1 ? "" : "s"}</span>
          <div className="flex items-center gap-3">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={`${btnGhost} !px-3 !py-1.5`}>
              Prev
            </button>
            <span>Page {page} of {pages}</span>
            <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className={`${btnGhost} !px-3 !py-1.5`}>
              Next
            </button>
          </div>
        </div>
      </div>

      {/* drawer */}
      {selectedId && (
        <Drawer
          booking={detail || items.find((i) => i._id === selectedId)}
          loading={loadingDetail}
          loadError={detailError}
          busy={updatingStatus || updating}
          onClose={() => setSelectedId(null)}
          updateStatus={updateStatus}
          updateBooking={updateBooking}
        />
      )}
    </div>
  );
};

// ---------- detail drawer ----------
function Drawer({ booking, loading, loadError, busy, onClose, updateStatus, updateBooking }) {
  const [notice, setNotice] = useState(null); // { type: "ok" | "err", text }
  const [meetingLink, setMeetingLink] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [showCancel, setShowCancel] = useState(false);
  const [showResched, setShowResched] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("");

  // reschedule ke slots (public slots hook reuse)
  const { slots, loadingSlots } = useUserConsultation(showResched ? newDate : "");

  // booking aane/badalne par form fields sync
  useEffect(() => {
    if (!booking) return;
    setMeetingLink(booking.meetingLink || "");
    setAdminNotes(booking.adminNotes || "");
  }, [booking?._id, booking?.meetingLink, booking?.adminNotes]);

  // Esc se band
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const run = async (fn, okText) => {
    setNotice(null);
    try {
      await fn();
      setNotice({ type: "ok", text: okText });
    } catch (e) {
      setNotice({ type: "err", text: getConsultationError(e) });
    }
  };

  const id = booking?._id;
  const actions = NEXT[booking?.status] || [];

  const doStatus = (st, extra = {}) =>
    run(() => updateStatus({ id, status: st, ...extra }), `Marked as ${st.replace("_", " ")}.`);

  const saveDetails = () =>
    run(() => updateBooking({ id, meetingLink: meetingLink.trim(), adminNotes }), "Saved.");

  const doReschedule = () =>
    run(async () => {
      await updateBooking({ id, date: newDate, slot: newSlot });
      setShowResched(false);
      setNewDate("");
      setNewSlot("");
    }, "Rescheduled. Customer has been emailed.");

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-blackk/50" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-xl flex-col bg-white text-blackk shadow-2xl">
        {/* head */}
        <div className="flex items-start justify-between border-b border-blackk/10 p-6">
          <div>
            <div className="font-mono text-xs text-blackk/50">{booking?.ref}</div>
            <h2 className="mt-0.5 text-xl font-semibold">{booking?.name || "Consultation"}</h2>
            {booking && <div className="mt-2"><StatusBadge status={booking.status} /></div>}
          </div>
          <button onClick={onClose} className="rounded-xl p-2 text-blackk/50 transition hover:bg-grayy" aria-label="Close">
            ✕
          </button>
        </div>

        {/* body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {loadError && <p className="text-sm text-red-600">{loadError}</p>}
          {loading && !booking && <p className="text-sm text-blackk/40">Loading...</p>}

          {booking && (
            <>
              {notice && (
                <div className={`rounded-xl px-4 py-3 text-sm ${notice.type === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
                  {notice.text}
                </div>
              )}

              {/* info */}
              <dl className="grid grid-cols-[100px_1fr] gap-x-3 gap-y-3 rounded-2xl bg-grayy/60 p-4 text-sm">
                <dt className="text-blackk/50">Email</dt>
                <dd className="break-all"><a className="text-bluee hover:underline" href={`mailto:${booking.email}`}>{booking.email}</a></dd>
                <dt className="text-blackk/50">Phone</dt>
                <dd>{booking.phone ? <a className="text-bluee hover:underline" href={`tel:${booking.phone}`}>{booking.phone}</a> : "-"}</dd>
                <dt className="text-blackk/50">Company</dt><dd>{booking.company || "-"}</dd>
                <dt className="text-blackk/50">Service</dt><dd>{booking.serviceTitle || "-"}</dd>
                <dt className="text-blackk/50">When</dt>
                <dd>{fmtDate(booking.date)}, {booking.slot} IST ({booking.durationMins} min)</dd>
                <dt className="text-blackk/50">Mode</dt><dd>{MODE_LABEL[booking.mode] || booking.mode}</dd>
                {booking.cancelReason && (<><dt className="text-blackk/50">Cancel reason</dt><dd>{booking.cancelReason}</dd></>)}
              </dl>

              {booking.message && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">Customer message</h3>
                  <p className="whitespace-pre-wrap rounded-2xl border border-blackk/10 p-4 text-sm leading-relaxed text-blackk/80">
                    {booking.message}
                  </p>
                </div>
              )}

              {/* meeting link + notes */}
              <div className="space-y-4">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold">Meeting link</span>
                  <input
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className={inputCls}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold">Internal notes</span>
                  <textarea
                    rows={3}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Only visible to admins"
                    className={inputCls}
                  />
                </label>
                <button onClick={saveDetails} disabled={busy} className={btnGhost}>
                  Save link & notes
                </button>
              </div>

              {/* reschedule */}
              {["pending", "confirmed"].includes(booking.status) && (
                <div className="rounded-2xl border border-blackk/10 p-4">
                  <button
                    onClick={() => setShowResched((s) => !s)}
                    className="text-sm font-semibold text-bluee hover:underline"
                  >
                    {showResched ? "Hide reschedule" : "Reschedule"}
                  </button>

                  {showResched && (
                    <div className="mt-4 space-y-4">
                      <input
                        type="date" min={todayStr()} value={newDate}
                        onChange={(e) => { setNewDate(e.target.value); setNewSlot(""); }}
                        className={inputCls}
                      />
                      {newDate && (
                        loadingSlots ? (
                          <p className="text-sm text-blackk/40">Loading slots...</p>
                        ) : slots.length === 0 ? (
                          <p className="text-sm text-blackk/50">No slots on this day.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {slots.map((s) => (
                              <button
                                key={s.time}
                                disabled={!s.available}
                                onClick={() => setNewSlot(s.time)}
                                className={`rounded-xl border px-3.5 py-2 text-sm transition ${
                                  newSlot === s.time
                                    ? "border-bluee bg-bluee text-white"
                                    : "border-blackk/15 hover:border-bluee hover:text-bluee"
                                } disabled:cursor-not-allowed disabled:border-blackk/5 disabled:bg-grayy disabled:text-blackk/30 disabled:line-through disabled:hover:text-blackk/30`}
                              >
                                {s.time}
                              </button>
                            ))}
                          </div>
                        )
                      )}
                      <button onClick={doReschedule} disabled={busy || !newDate || !newSlot} className={btnPrimary}>
                        Confirm new time
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* history */}
              {booking.history?.length > 0 && (
                <div>
                  <h3 className="mb-3 text-sm font-semibold">History</h3>
                  <ul className="space-y-3 border-l-2 border-bluee/20 pl-4 text-sm">
                    {[...booking.history].reverse().map((h, i) => (
                      <li key={i}>
                        <span className="font-medium capitalize">{h.status?.replace("_", " ")}</span>
                        <span className="text-blackk/50"> · {h.by} · {fmtDateTime(h.at)}</span>
                        {h.note && <div className="text-blackk/60">{h.note}</div>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        {/* footer actions */}
        {booking && actions.length > 0 && (
          <div className="space-y-3 border-t border-blackk/10 bg-white p-6">
            {showCancel ? (
              <div className="space-y-3">
                <input
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Reason (shown to customer, optional)"
                  className={inputCls}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => doStatus("cancelled", { cancelReason: cancelReason.trim() })}
                    disabled={busy}
                    className={btnDangerSolid}
                  >
                    Yes, cancel booking
                  </button>
                  <button onClick={() => setShowCancel(false)} className={btnGhost}>Back</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {actions.includes("confirmed") && (
                  <button
                    onClick={() => doStatus("confirmed", { meetingLink: meetingLink.trim() })}
                    disabled={busy}
                    className={btnPrimary}
                  >
                    Confirm & email customer
                  </button>
                )}
                {actions.includes("completed") && (
                  <button
                    onClick={() => doStatus("completed")}
                    disabled={busy}
                    className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
                  >
                    Mark completed
                  </button>
                )}
                {actions.includes("no_show") && (
                  <button onClick={() => doStatus("no_show")} disabled={busy} className={btnGhost}>
                    No show
                  </button>
                )}
                {actions.includes("cancelled") && (
                  <button onClick={() => setShowCancel(true)} disabled={busy} className={btnDanger}>
                    Cancel
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

export default Page;