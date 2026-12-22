"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import ServicesDropdown from "./SevicesDropdown";


export const NAV_LINKS = [
  { label: "About Us", href: "/about-us" },
  { label: "Our Services", href: "/services-provided", mega: "services" },
  { label: "Our Team", href: "/our-team" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "Blogs", href: "/blogs", },
];

const Navlinks = () => {
  const [suppressed, setSuppressed] = useState(null);

  return (
    <nav className="hidden items-center gap-4 xl:flex 2xl:gap-7">
      {NAV_LINKS.map((item) => {
        const hasPanel = Boolean(item.children || item.mega);
        const isSuppressed = suppressed === item.label;

        return (
          <div
            key={item.label}
            className="group relative"
            onMouseLeave={() => setSuppressed(null)}
          >
            <Link
              href={item.href}
              onClick={() => setSuppressed(item.label)}
              className="flex items-center gap-1 whitespace-nowrap py-3 text-[14px] font-medium transition-colors group-hover:text-nocturnal group-focus-within:text-nocturnal 2xl:text-[15px]"
            >
              {item.label}
              {hasPanel && (
                <ChevronDown
                  size={16}
                  className="shrink-0 transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180"
                />
              )}
            </Link>

            {hasPanel && (
              <div
                className={`absolute left-0 top-full z-50 origin-top-left pt-5
                           transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                           ${
                             isSuppressed
                               ? "invisible translate-y-4 scale-95 opacity-0"
                               : "invisible translate-y-4 scale-95 opacity-0 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100"
                           }`}
              >
                {/* Notch */}
                <span className="absolute left-6 top-[14px] z-10 h-3 w-3 rotate-45 rounded-[2px] border-l border-t border-mystic bg-white" />

                {item.mega === "services" && (
                  <ServicesDropdown onNavigate={() => setSuppressed(item.label)} />
                )}

                {item.children && (
                  <ul className="relative min-w-[220px] overflow-hidden rounded-lg border border-mystic bg-white py-2 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)]">
                    {item.children.map((child, i) => (
                      <li key={child.label}>
                        <Link
                          href={child.href}
                          onClick={() => setSuppressed(item.label)}
                          style={{ transitionDelay: `${i * 40}ms` }}
                          className="group/item relative flex items-center whitespace-nowrap px-5 py-2.5 text-sm text-gray-700 transition-all duration-200 hover:bg-arctic hover:pl-6 hover:text-nocturnal"
                        >
                          <span className="absolute left-0 top-1/2 h-0 w-[3px] -translate-y-1/2 rounded-r bg-nocturnal transition-all duration-200 group-hover/item:h-5" />
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Navlinks;