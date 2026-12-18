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
    // Simple white container: solid bg, light border, soft shadow
    <div className="w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-blackk/10 bg-white shadow-xl">
      {/* Loading state */}
      {isLoading && (
        <div className="space-y-2.5 p-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-xl bg-grayy" />
          ))}
        </div>
      )}

      {/* Error + empty states */}
      {isError && (
        <p className="p-6 text-center text-sm font-medium text-red-600">
          {getServiceError(error)}
        </p>
      )}

      {!isLoading && !isError && services.length === 0 && (
        <p className="p-6 text-center text-sm text-blackk/60">No services found.</p>
      )}

      {/* Services list */}
      {!isLoading && !isError && active && (
        <ul
          className="max-h-[460px] space-y-1 overflow-y-auto bg-white p-3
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
                  className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors duration-200 ${
                    isActive
                      ? "bg-grayy font-semibold text-bluee"
                      : "text-blackk hover:bg-grayy"
                  }`}
                >
                  {/* Number badge */}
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

                  {/* Title (wraps for long names) */}
                  <span className="flex-1">{s.title}</span>

                  {/* Arrow on active row */}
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