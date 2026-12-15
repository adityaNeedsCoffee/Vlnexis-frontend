"use client";
import { useState } from "react";
import Link from "next/link";
import { getServiceError, useServices } from "@/app/api/hooks/services/useService";

export default function ServicesDropdown({ onNavigate }) {
  const { data: services = [], isLoading, isError, error } = useServices();
  const [activeSlug, setActiveSlug] = useState(null);

  const active =
    services.find((s) => s.slug === activeSlug) || services[0] || null;

  return (
    // 1. OUTER CONTAINER: width reduced from 760px to 380px since the right section is gone.
    <div
      className="relative isolate w-[min(92vw,380px)] overflow-hidden rounded-3xl border border-white/70 bg-white/80 ring-1 ring-blackk/5
                 backdrop-blur-2xl backdrop-saturate-150
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_30px_60px_-15px_rgba(23,23,23,0.35)]"
    >
      {/* 2. DECORATIVE GLOWS: soft blue + yellow blurred circles behind the content */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-bluee/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 left-1/3 -z-10 h-48 w-48 rounded-full bg-yelloww/20 blur-3xl"
      />

      {/* 3. LOADING STATE: same skeleton, just rounder and slightly taller rows */}
      {isLoading && (
        <div className="space-y-2.5 p-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-xl bg-grayy/80" />
          ))}
        </div>
      )}

      {/* 4. ERROR + EMPTY STATES: centered with a bit more breathing room */}
      {isError && (
        <p className="p-6 text-center text-sm font-medium text-red-600">
          {getServiceError(error)}
        </p>
      )}

      {!isLoading && !isError && services.length === 0 && (
        <p className="p-6 text-center text-sm text-blackk/60">No services found.</p>
      )}

      {/* 5. CATEGORIES LIST: the grid and right column are removed, so the list is the only content.
             The right border is removed too, since there is nothing on the right anymore. */}
      {!isLoading && !isError && active && (
        <ul
          className="max-h-[460px] space-y-1 overflow-y-auto bg-gradient-to-b from-grayy/60 to-grayy/20 p-3
                     [scrollbar-width:thin] [scrollbar-color:rgba(23,23,23,0.25)_transparent]"
        >
          {services.map((s) => {
            const isActive = s.slug === active.slug;
            return (
              <li key={s.slug}>
                <Link
                  href={`/${s.slug}`}
                  onClick={onNavigate}
                  onMouseEnter={() => setActiveSlug(s.slug)}
                  onFocus={() => setActiveSlug(s.slug)}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-white font-semibold text-bluee shadow-[0_8px_20px_-10px_rgba(54,112,255,0.55)] ring-1 ring-bluee/10"
                      : "text-blackk hover:bg-white/70"
                  }`}
                >
                  {/* 5a. Yellow indicator bar on the left (only visible when active) */}


                  {/* 5b. Number is now a small rounded badge */}
                  {s.number != null && (
                    <span
                      className={`flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md px-1 text-[11px] font-semibold tabular-nums transition-colors ${
                        isActive
                          ? "bg-bluee text-white"
                          : "bg-blackk/5 text-blackk/50 group-hover:bg-blackk/10"
                      }`}
                    >
                      {String(s.number).padStart(2, "0")}
                    </span>
                  )}

                  {/* 5c. Title: line-clamp-1 removed so long titles wrap and show fully */}
                  <span className="flex-1">{s.title}</span>

                  {/* 5d. Small arrow that slides in on the active row */}
                  <span
                    aria-hidden
                    className={`text-xs transition-all duration-200 ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-2 opacity-0"
                    }`}
                  >
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}