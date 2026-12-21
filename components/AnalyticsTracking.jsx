"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageNavigation, trackSiteClick, observePageInteractions } from "@/lib/analytics";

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
    document.addEventListener("click", trackSiteClick, true);
    document.addEventListener("auxclick", trackSiteClick, true);
    return () => {
      document.removeEventListener("click", trackSiteClick, true);
      document.removeEventListener("auxclick", trackSiteClick, true);
    };
  }, []);
  useEffect(() => observePageInteractions(), [pathname]);
  return null;
}
