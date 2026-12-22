import React from "react";

/* ------------------------------------------------------------------
   STEP 1: Data for the four arch cards (financial experts).
   - archColor -> your theme colors from globals.css
   - height    -> different heights give the staggered look
                  (all cards are a bit taller now so the photos fit bigger)
   - photo     -> image path. Leave "" to show a silhouette placeholder.
------------------------------------------------------------------- */
const teamMembers = [
  {
    name: "Rohan Mehta",
    role: "Tax consultant",
    archColor: "bg-yelloww",
    height: "h-[360px] md:h-[460px]",
    photo: "/HomePageImages/portrait-of-an-indian-man.png",
  },
  {
    name: "Priya Sharma",
    role: "Loan specialist",
    archColor: "bg-grayy",
    height: "h-[320px] md:h-[420px]",
    photo: "",
  },
  {
    name: "Arjun Kapoor",
    role: "Wealth advisor",
    archColor: "bg-bluee",
    height: "h-[380px] md:h-[500px]",
    photo: "",
  },
  {
    name: "Neha Verma",
    role: "Insurance expert",
    archColor: "bg-white",
    height: "h-[340px] md:h-[440px]",
    photo: "",
  },
];

/* ------------------------------------------------------------------
   STEP 2: One arch card.
------------------------------------------------------------------- */
const ArchCard = ({ member }) => {
  return (
    <div
      className={`
        ${member.archColor} ${member.height}
        relative flex flex-col items-center overflow-hidden
        rounded-t-full px-4 pt-12 text-blackk
      `}
    >
      {/* Name + role at the top of the arch */}
      <div className="text-center">
        <p className="text-sm font-semibold">{member.name}</p>
        <p className="text-xs font-light">{member.role}</p>
      </div>

      {/* Photo (or silhouette if no photo is given) pinned to the bottom.
          Image size: max-h-[230px] on phones, md:max-h-[340px] on desktop
          (it was 300px before, so it's bigger now). */}
      <div className="mt-auto w-full">
        {member.photo ? (
          <img
            src={member.photo}
            alt={`${member.name}, ${member.role}`}
            className="mx-auto h-full max-h-[230px] w-auto object-contain md:max-h-[340px]"
          />
        ) : (
          <svg
            viewBox="0 0 120 120"
            className="mx-auto w-4/5 max-w-[240px] text-blackk/80"
            fill="currentColor"
            role="img"
            aria-label={`Placeholder for ${member.name}`}
          >
            {/* head */}
            <circle cx="60" cy="40" r="22" />
            {/* shoulders */}
            <path d="M12 120c0-26 21-44 48-44s48 18 48 44z" />
          </svg>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------
   STEP 3: The page.
------------------------------------------------------------------- */
const page = () => {
  return (
    <>
      <main className="min-h-screen bg-blackk font-sans text-grayy">
        {/* ---------------- HERO TEXT ---------------- */}
        <div><p>Our Team Wala Page hai, put them on news, huh</p></div>
        <section className="mx-auto max-w-7xl px-6 pt-16 md:px-10 md:pt-24">
          <div className="grid items-start gap-10 md:grid-cols-[1.4fr_1fr] md:gap-16">
            <h1 className="text-5xl leading-[1.05] tracking-tight uppercase md:text-7xl">
              <span className="block font-extrabold text-white">
                The financial experts.
              </span>
              <span className="block font-light">
                You’ve been searching for         
              </span>
            </h1>

            <div className="md:pt-3">
              <p className="max-w-md text-sm leading-relaxed text-grayy/70 md:text-base">
                Why waste time comparing dozens of advisors, forms and offers,
                only to find out it’s not the right fit? We match you with the
                right expert for tax, loans, investments and insurance. No more
                back and forth. Get matched today.
              </p>

              <a
                href="#"
                className="
                  mt-8 inline-block rounded-full bg-white px-7 py-3
                  text-sm font-medium text-blackk
                  transition-colors hover:bg-yelloww
                "
              >
                Find your advisor
              </a>
            </div>
          </div>
        </section>

        {/* ---------------- ARCH CARDS ---------------- */}
        <section className="mx-auto mt-16 max-w-7xl px-6 md:mt-24 md:px-10">
          <div className="grid grid-cols-2 items-end gap-4 md:grid-cols-4 md:gap-6">
            {teamMembers.map((member) => (
              <ArchCard key={member.name} member={member} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
};

export default page;