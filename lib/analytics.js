export const GA_MEASUREMENT_ID = "G-P7TVGPRXG1";

const FORM_NAMES = new Set(["quote", "popcorn-estimate", "drywall-estimate"]);
const SERVICES = new Set(["general", "popcorn-ceiling-removal", "drywall-repair"]);

export function runTrackingSafely(callback) {
  try {
    callback();
  } catch {
    // Measurement must never prevent a form result or a link from working.
  }
}

export function trackAnalyticsEvent(eventName, context = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  if (!["page_view", "generate_lead", "click_to_call"].includes(eventName)) return;

  runTrackingSafely(() => {
    const page = new URL(window.location.href);
    if (!["epfproservices.com", "www.epfproservices.com"].includes(page.hostname)) return;
    // Use only controlled labels and the page path, never form values or query strings.
    const parameters = {
      send_to: GA_MEASUREMENT_ID,
      page_location: `${page.origin}${page.pathname}`,
      page_path: page.pathname,
      transport_type: "beacon",
    };
    if (FORM_NAMES.has(context.formName)) parameters.form_name = context.formName;
    if (SERVICES.has(context.service)) parameters.service = context.service;
    if (typeof context.previousPath === "string" && context.previousPath.startsWith("/")) {
      const previous = new URL(context.previousPath, page.origin);
      if (previous.origin === page.origin) parameters.page_referrer = `${page.origin}${previous.pathname}`;
    }
    window.gtag("event", eventName, parameters);
  });
}

export function trackPageNavigation(previousPath, pathname) {
  if (!previousPath || previousPath === pathname) return;
  trackAnalyticsEvent("page_view", { previousPath });
}

export function isConfirmedLeadResponse(response, result) {
  return response?.ok === true && result?.ok === true;
}

export function trackPhoneLinkClick(event) {
  runTrackingSafely(() => {
    if (event.defaultPrevented || (event.button !== undefined && event.button !== 0)) return;
    const link = event.target?.closest?.('a[href^="tel:"]');
    if (link) trackAnalyticsEvent("click_to_call");
  });
}
