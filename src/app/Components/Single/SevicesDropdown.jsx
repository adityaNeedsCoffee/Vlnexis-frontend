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
    <div
      className="w-[min(92vw,720px)] overflow-hidden rounded-2xl border border-white/60 bg-white/70 ring-1 ring-blackk/5
                 backdrop-blur-xl backdrop-saturate-150
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_20px_45px_-12px_rgba(23,23,23,0.35)]"
    >
      {isLoading && (
        <div className="space-y-2 p-4"> 
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-9 animate-pulse rounded-lg bg-grayy/80" />
          ))}
        </div>
      )}

      {isError && (
        <p className="p-5 text-sm text-red-600">{getServiceError(error)}</p>
      )}

      {!isLoading && !isError && services.length === 0 && (
        <p className="p-5 text-sm text-blackk/60">No services found.</p>
      )}

      {!isLoading && !isError && active && (
        <div className="grid grid-cols-[260px_1fr]">
          {/* Left: categories */}
          <ul
            className="max-h-[440px] overflow-y-auto border-r border-blackk/5 bg-grayy/40 p-2
                       [scrollbar-width:thin] [scrollbar-color:rgba(23,23,23,0.25)_transparent]"
          >
            {services.map((s) => {
              const isActive = s.slug === active.slug;
              return (
                <li key={s.slug}>
                  <Link
                    href={`/services-provided/${s.slug}`}
                    onClick={onNavigate}
                    onMouseEnter={() => setActiveSlug(s.slug)}
                    onFocus={() => setActiveSlug(s.slug)}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 ${
                      isActive
                        ? "bg-white font-semibold text-bluee shadow-[0_4px_14px_-6px_rgba(54,112,255,0.45)]"
                        : "text-blackk hover:bg-white/60"
                    }`}
                  >
                    <span
                      className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-yelloww transition-opacity ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {s.number != null && (
                      <span
                        className={`text-xs tabular-nums transition-colors ${
                          isActive ? "text-bluee" : "text-blackk/40"
                        }`}
                      >
                        {String(s.number).padStart(2, "0")}
                      </span>
                    )}
                    <span className="line-clamp-1">{s.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right: active category + items */}
          <div className="max-h-[440px] overflow-y-auto p-5 [scrollbar-width:thin]">
            <h3 className="text-base font-semibold text-blackk">
              {active.title}
            </h3>
            <span className="mt-1.5 block h-[3px] w-10 rounded-full bg-yelloww" />
            {active.tagline && (
              <p className="mt-2 text-sm text-blackk/60">{active.tagline}</p>
            )}

            {active.items?.length > 0 ? (
              <ul className="mt-4 grid gap-1 sm:grid-cols-2">
                {active.items.map((item) => (
                  <li key={item.slug || item.title}>
                    <Link
                      href={`/services-provided/${active.slug}/${item.slug}`}
                      onClick={onNavigate}
                      className="block rounded-lg px-3 py-2 text-sm text-blackk transition-colors hover:bg-white hover:text-bluee"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-blackk/50">Details coming soon.</p>
            )}

            <Link
              href={`/services-provided/${active.slug}`}
              onClick={onNavigate}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-bluee px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(54,112,255,0.8)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-8px_rgba(54,112,255,0.9)]"
            >
              View all in {active.title}
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}