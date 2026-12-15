"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { userService } from "../api/services/userService";
// Step 1: Adjust this path to where your userService.js lives

// Step 2: Small inline SVG icons (no extra library needed)
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.8",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-5 w-5 shrink-0",
};

const ICONS = {
  dashboard: (
    <svg {...iconProps}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  ),
  bookings: (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  ),
  services: (
    <svg {...iconProps}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
    </svg>
  ),
  admin: (
    <svg {...iconProps}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M19 8v6M16 11h6" />
    </svg>
  ),
  logout: (
    <svg {...iconProps}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5M21 12H9" />
    </svg>
  ),
  menu: (
    <svg {...iconProps}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  close: (
    <svg {...iconProps}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ),
};

// Step 3: All sidebar links in one place. Change hrefs here to match your routes
const NAV_LINKS = [
  { label: "Dashboard", href: "/admin", icon: "dashboard" },
  { label: "Bookings", href: "/admin/consultation", icon: "bookings" },
  { label: "Services", href: "/admin/services", icon: "services" },
  { label: "Make Admin", href: "/admin/make-admin", icon: "admin" },
];

export default function AdminSidebar() {
  const currentPath = usePathname();
  const router = useRouter();

  // Step 4: Mobile drawer open/closed state (desktop ignores this)
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Step 5: Logout mutation. Clears the cookie, then goes to the login page
  const { mutate: logout, isPending: isLoggingOut } = useMutation({
    mutationFn: () => userService.logout(),
    onSuccess: () => router.push("/login"), // change if your login route differs
  });

  // Step 6: "Dashboard" must match exactly, others match any child route
  const isLinkActive = (href) =>
    href === "/admin" ? currentPath === "/admin" : currentPath.startsWith(href);

  return (
    <>
      {/* Step 7: Top bar with hamburger (mobile only) */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-blackk/10 bg-white px-5 py-3 lg:hidden">
        <span className="text-lg font-semibold tracking-tight text-blackk">
          Admin Panel
        </span>
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-2 text-blackk hover:bg-blackk/5"
        >
          {ICONS.menu}
        </button>
      </div>

      {/* Step 8: Dark overlay behind the drawer (mobile only) */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-blackk/40 lg:hidden"
        />
      )}

      {/* Step 9: The sidebar itself. Slides in on mobile, sticky on desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-blackk/10 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand + close button */}
        <div className="flex items-center justify-between px-6 py-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bluee">
              Admin
            </p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-blackk">
              Control Panel
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-2 text-blackk hover:bg-blackk/5 lg:hidden"
          >
            {ICONS.close}
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4">
          {NAV_LINKS.map((navLink) => {
            const isActive = isLinkActive(navLink.href);

            return (
              <Link
                key={navLink.href}
                href={navLink.href}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-bluee text-white shadow-sm"
                    : "text-blackk/70 hover:bg-bluee/10 hover:text-bluee"
                }`}
              >
                {ICONS[navLink.icon]}
                {navLink.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout button at the bottom */}
        <div className="border-t border-blackk/10 p-4">
          <button
            type="button"
            onClick={() => logout()}
            disabled={isLoggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-blackk/70 transition-colors hover:bg-blackk/5 hover:text-blackk disabled:cursor-not-allowed disabled:opacity-60"
          >
            {ICONS.logout}
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
}