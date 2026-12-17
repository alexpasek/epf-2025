"use client";
import { runTrackingSafely } from "@/lib/analytics";

function track(event, payload) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...payload });
  if (typeof window.gtag === "function") {
    window.gtag("event", event, payload);
  }
}

function firePhoneConversion(href) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag_report_call_conversion === "function") {
    window.gtag_report_call_conversion(href);
  }
}

export default function LandingActionButtons({
  city,
  service = "popcorn-ceiling-removal",
  phoneHref,
  phoneLabel = "Call Now",
  quoteHref = "#quick-quote",
  quoteLabel = "Get My Quote",
  className = "",
  callClassName = "",
  quoteClassName = "",
  showCall = true,
  showQuote = true,
}) {
  return (
    <div className={className}>
      {showQuote && (
        <a
          href={quoteHref}
          onClick={() =>
            runTrackingSafely(() => track("ads_quote_click", {
              city,
              service,
              location: "landing-page",
            }))
          }
          className={quoteClassName}
        >
          {quoteLabel}
        </a>
      )}
      {showCall && (
        <a
          href={phoneHref}
          onClick={() => {
            runTrackingSafely(() => track("ads_phone_click", {
              city,
              service,
              location: "landing-page",
            }));
            runTrackingSafely(() => firePhoneConversion(phoneHref));
          }}
          className={callClassName}
        >
          {phoneLabel}
        </a>
      )}
    </div>
  );
}
