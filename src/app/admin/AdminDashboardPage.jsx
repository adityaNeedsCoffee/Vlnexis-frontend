import Link from "next/link";

const STATS = [
  {
    label: "Total bookings",
    value: "128",
    note: "+14 this week",
    icon: "calendar",
    tone: "blue",
  },
  {
    label: "Pending confirmation",
    value: "9",
    note: "Needs review",
    icon: "clock",
    tone: "yellow",
  },
  {
    label: "Active services",
    value: "6",
    note: "2 featured",
    icon: "briefcase",
    tone: "blue",
  },
];

const RECENT_BOOKINGS = [
  {
    id: "BK-1042",
    client: "Aarav Sharma",
    service: "Business Registration",
    date: "26 Nov 2026",
    status: "Confirmed",
  },
  {
    id: "BK-1041",
    client: "Meera Nair",
    service: "GST & Compliance Audit",
    date: "27 Nov 2026",
    status: "Pending",
  },
  {
    id: "BK-1040",
    client: "Rohan Verma",
    service: "Market Entry Consultation",
    date: "28 Nov 2026",
    status: "Confirmed",
  },
];

const QUICK_ACTIONS = [
  {
    label: "Edit services",
    hint: "Update offerings and pricing",
    href: "/admin/services",
    icon: "briefcase",
  },
  {
    label: "Review pending",
    hint: "Confirm or reschedule requests",
    href: "/admin/consultation",
    icon: "clock",
  },
  {
    label: "All bookings",
    hint: "Search and filter every booking",
    href: "/admin/bookings",
    icon: "calendar",
  },
];

const ICONS = {
  calendar: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round" />
    </svg>
  ),
  clock: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  briefcase: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path
        d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"
        strokeLinecap="round"
      />
    </svg>
  ),
  chevron: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

// "Aarav Sharma" -> "AS"
const getInitials = (fullName) =>
  fullName
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const TONES = {
  blue: {
    card: "bg-white border-blackk/10",
    icon: "bg-bluee/10 text-bluee",
    pill: "bg-bluee/10 text-bluee",
  },
  yellow: {
    card: "bg-yelloww/15 border-yelloww/60",
    icon: "bg-yelloww text-blackk",
    pill: "bg-yelloww text-blackk",
  },
};

export default function AdminDashboardPage() {
  const pendingCount = RECENT_BOOKINGS.filter(
    (b) => b.status === "Pending",
  ).length;

  return (
    <div className="space-y-6 px-5 py-6 xl:px-8 2xl:px-12">
      {/* Header panel */}
      <section className="relative overflow-hidden rounded-3xl bg-blackk px-6 py-8 text-white sm:px-10 sm:py-10">
        {/* soft glow accents */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-bluee/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-yelloww/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Admin overview
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-white/70">
              Manage client bookings, update service offerings, and review
              portal access.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/admin/consultation"
                className="rounded-xl bg-yelloww px-5 py-2.5 text-sm font-semibold text-blackk transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yelloww"
              >
                View all bookings
              </Link>
              <Link
                href="/admin/services"
                className="rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Edit services
              </Link>
            </div>
          </div>

          {/* The one memorable element: what needs attention right now */}
          <Link
            href="/admin/consultation"
            className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur transition-colors hover:bg-white/15 lg:min-w-72"
          >
            <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-yelloww text-blackk">
              {ICONS.clock}
              <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-bluee ring-2 ring-blackk" />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-semibold leading-none">
                {STATS[1].value} pending
              </span>
              <span className="mt-1 block text-sm text-white/65">
                {pendingCount} in the latest requests
              </span>
            </span>
            <span className="text-white/60 transition-transform group-hover:translate-x-0.5">
              {ICONS.chevron}
            </span>
          </Link>
        </div>
      </section>

      {/* KPI cards */}
      <div className="grid gap-5 sm:grid-cols-3">
        {STATS.map((stat) => {
          const tone = TONES[stat.tone];
          return (
            <div
              key={stat.label}
              className={`rounded-2xl border p-6 ${tone.card}`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone.icon}`}
                >
                  {ICONS[stat.icon]}
                </span>
                <p className="text-sm font-medium text-blackk/65">
                  {stat.label}
                </p>
              </div>
              <div className="mt-5 flex items-end justify-between gap-3">
                <p className="text-5xl font-semibold tracking-tight text-blackk">
                  {stat.value}
                </p>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone.pill}`}
                >
                  {stat.note}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bookings + quick actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent bookings */}
        <section className="overflow-hidden rounded-3xl border border-blackk/10 bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-blackk/10 px-6 py-5 sm:px-8">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-blackk">
                Recent bookings
              </h2>
              <p className="mt-0.5 text-sm text-blackk/55">
                Latest consultation requests
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-bluee transition-colors hover:bg-bluee/10 focus-visible:outline-2 focus-visible:outline-bluee"
            >
              Manage all {ICONS.chevron}
            </Link>
          </div>

          <ul className="divide-y divide-blackk/10">
            {RECENT_BOOKINGS.map((booking) => {
              const isConfirmed = booking.status === "Confirmed";

              return (
                <li
                  key={booking.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-grayy/60 sm:flex-row sm:items-center sm:px-8"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        isConfirmed
                          ? "bg-bluee/10 text-bluee"
                          : "bg-yelloww text-blackk"
                      }`}
                    >
                      {getInitials(booking.client)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-blackk">
                        {booking.client}
                        <span className="ml-2 rounded-md bg-grayy px-1.5 py-0.5 text-xs font-normal text-blackk/60">
                          {booking.id}
                        </span>
                      </p>
                      <p className="truncate text-sm text-blackk/60">
                        {booking.service} &bull; {booking.date}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      isConfirmed
                        ? "bg-bluee/10 text-bluee"
                        : "bg-yelloww/30 text-blackk"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${isConfirmed ? "bg-bluee" : "bg-yelloww ring-1 ring-blackk/30"}`}
                    />
                    {booking.status}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Quick actions */}
        <section className="rounded-3xl bg-grayy p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight text-blackk">
            Quick actions
          </h2>
          <p className="mt-0.5 text-sm text-blackk/55">
            Jump to what you do most
          </p>

          <div className="mt-5 space-y-3">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="group flex items-center gap-3 rounded-2xl bg-white p-4 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-bluee"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bluee/10 text-bluee transition-colors group-hover:bg-bluee group-hover:text-white">
                  {ICONS[action.icon]}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-blackk">
                    {action.label}
                  </span>
                  <span className="block text-xs text-blackk/55">
                    {action.hint}
                  </span>
                </span>
                <span className="text-blackk/40 transition-colors group-hover:text-bluee">
                  {ICONS.chevron}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
