"use client";

import { usePathname } from "next/navigation";
import { CONTACT } from "@/app/config";
import { isAdsLandingPath } from "@/lib/isAdsLandingPath";

export default function StickyCTA() {
  const pathname = usePathname();
  if (isAdsLandingPath(pathname || "")) return null;

  return (
    <div
      id="sticky-cta"
      className="sticky bottom-0 z-40 grid shrink-0 grid-cols-2 md:hidden"
    >
      <a href={CONTACT.phoneHref}>
        <span>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.14.38 2.35.58 3.6.58a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.58 3.6a1 1 0 0 1-.24 1z" />
          </svg>
          Call EPF
        </span>
        <strong>{CONTACT.phone}</strong>
      </a>
      <a href="/quote/">
        <span>No obligation</span>
        <strong>
          Free Quote
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
        </strong>
      </a>
    </div>
  );
}
