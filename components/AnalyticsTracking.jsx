"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageNavigation, trackPhoneLinkClick } from "@/lib/analytics";

export default function AnalyticsTracking() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  useEffect(() => {
    // The Google tag handles the initial page view. Enhanced history tracking
    // is disabled for this stream, so record only subsequent route changes.
    trackPageNavigation(previousPath.current, pathname);
    previousPath.current = pathname;
  }, [pathname]);
  useEffect(() => {
    document.addEventListener("click", trackPhoneLinkClick);
    return () => document.removeEventListener("click", trackPhoneLinkClick);
  }, []);
  return null;
}
