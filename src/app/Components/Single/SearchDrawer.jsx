"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link"; 
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, Briefcase, Factory, FileText, Users } from "lucide-react";

const QUICK_LINKS = [
  { label: "Key Services", desc: "Advisory, strategy and compliance", href: "/key-services", icon: Briefcase },
  { label: "About Us", desc: "Who we are and what we do", href: "/about-us", icon: Users },
];

const SearchDrawer = ({ open, onClose }) => {
  const [query, setQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Lock body scroll + focus input when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      const t = setTimeout(() => inputRef.current?.focus(), 300);
      return () => {
        clearTimeout(t);
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  // Push the page aside (CSS in globals.css reads this attribute)
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      root.setAttribute("data-search-open", "true");
    } else {
      root.removeAttribute("data-search-open");
    }
    return () => root.removeAttribute("data-search-open");
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <>
      {/* STEP 3: click-catcher over the pushed page now has cursor-pointer */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-y-0 left-0 right-[min(420px,100vw)] z-[90] ${
          open ? "cursor-pointer" : "pointer-events-none"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        aria-hidden={!open}
        className={`fixed right-0 top-0 z-[100] flex h-full w-full max-w-[420px] isolate flex-col overflow-hidden border-l border-blackk/5 bg-white shadow-[-20px_0_50px_-15px_rgba(23,23,23,0.3)]
                    transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      open ? "translate-x-0" : "translate-x-full"
                    }`}
      >
        {/* Decorative glows */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-bluee/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-56 w-56 rounded-full bg-yelloww/15 blur-3xl"
        />

        {/* Header */}
        <div className="flex items-start justify-between px-7 pb-5 pt-7">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-blackk">Search</h2>
            <span className="mt-2 block h-[3px] w-10 rounded-full bg-yelloww" />
            <p className="mt-3 text-sm text-blackk/60">
              Find services, industries and articles.
            </p>
          </div>
          {/* STEP 4: close button: cursor-pointer added */}
          <button
            onClick={onClose}
            aria-label="Close search"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-blackk/10 text-blackk/70 transition-all duration-200 hover:rotate-90 hover:border-bluee hover:bg-bluee hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search input */}
        <form onSubmit={handleSubmit} className="px-7">
          {/* The wrapper is a text field, so it keeps the text cursor */}
          <div className="flex items-center gap-3 rounded-2xl border border-blackk/10 bg-grayy/50 px-4 py-3.5 transition-all duration-200 focus-within:border-bluee focus-within:bg-white focus-within:ring-4 focus-within:ring-bluee/10">
            <Search size={20} className="shrink-0 text-bluee" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services, industries, blogs..."
              className="w-full bg-transparent text-[15px] text-blackk outline-none placeholder:text-blackk/40"
            />
            {/* STEP 5: clear button: cursor-pointer added */}
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear"
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-blackk/10 text-blackk/60 transition-colors hover:bg-blackk hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* STEP 6: search button: cursor-pointer, and not-allowed when disabled */}
          <button
            type="submit"
            disabled={!query.trim()}
            className="group mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-bluee py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(54,112,255,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-blackk disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:bg-bluee"
          >
            Search
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>

          <p className="mt-3 text-center text-xs text-blackk/40">
            Press{" "}
            <kbd className="rounded border border-blackk/15 bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-blackk/60">
              Esc
            </kbd>{" "}
            to close
          </p>
        </form>

        {/* STEP 7: QUICK LINKS: <button + router.push> replaced by <Link>.
            onClick={onClose} closes the drawer; Link handles the navigation.
            A real <a> also lets users open the page in a new tab. */}
        <div className="mt-8 flex-1 overflow-y-auto px-7 pb-7 [scrollbar-width:thin]">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-blackk/50">
            Quick Links
          </p>
          <ul className="space-y-2">
            {QUICK_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-blackk/5 bg-white p-3 text-left shadow-[0_6px_18px_-14px_rgba(23,23,23,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:border-bluee/30 hover:bg-bluee/5 hover:shadow-[0_14px_26px_-16px_rgba(54,112,255,0.6)]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-bluee/10 text-bluee transition-colors duration-200 group-hover:bg-bluee group-hover:text-white">
                      <Icon size={20} />
                    </span>

                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-blackk transition-colors group-hover:text-bluee">
                        {link.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-blackk/55">{link.desc}</span>
                    </span>

                    <ArrowRight
                      size={16}
                      className="-translate-x-2 text-blackk/30 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-yelloww group-hover:opacity-100"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </>,
    document.body
  );
};

export default SearchDrawer;