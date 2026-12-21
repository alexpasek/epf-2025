export const GA_MEASUREMENT_ID = "G-P7TVGPRXG1";

const FORM_NAMES = new Set(["quote", "popcorn-estimate", "drywall-estimate"]);
const EVENTS = new Set(["page_view", "generate_lead", "click_to_call", "click_to_email", "click_to_sms", "site_link_click", "site_button_click", "quote_form_view", "quote_form_start", "quote_form_attempt", "quote_form_error", "content_scroll", "faq_open", "site_video_start", "site_video_complete"]);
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
  if (!EVENTS.has(eventName)) return;

  runTrackingSafely(() => {
    const page = new URL(window.location.href);
    if (!["epfproservices.com", "www.epfproservices.com"].includes(page.hostname) || /^\/(seo|api)(\/|$)/.test(page.pathname)) return;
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
    if (["header", "footer", "sticky_cta", "form", "main", "other"].includes(context.placement)) parameters.placement = context.placement;
    if (["internal", "external", "anchor", "download", "phone", "email", "sms"].includes(context.linkType)) parameters.link_type = context.linkType;
    if (["submit", "button", "menu", "gallery"].includes(context.control)) parameters.control_type = context.control;
    if (["server", "network", "validation", "file_size"].includes(context.errorType)) parameters.error_type = context.errorType;
    if ([25, 50, 75, 90].includes(context.percent)) parameters.percent_scrolled = context.percent;
    if (context.destination) parameters.link_url = safeDestination(context.destination, page.href);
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

// Never send mail recipients, telephone numbers, query strings, hashes, or link text.
export function safeDestination(href, base) {
  try {
    const url = new URL(href, base);
    if (["tel:", "mailto:", "sms:"].includes(url.protocol)) return url.protocol;
    if (!["http:", "https:"].includes(url.protocol)) return "";
    if (!["epfproservices.com", "www.epfproservices.com"].includes(url.hostname)) return url.origin;
    if (/^\/(seo|api)(\/|$)/.test(url.pathname)) return url.origin;
    return `${url.origin}${url.pathname}`;
  } catch { return ""; }
}

function placement(element) {
  if (element.closest("#sticky-cta")) return "sticky_cta";
  if (element.closest("header")) return "header";
  if (element.closest("footer")) return "footer";
  if (element.closest("form")) return "form";
  if (element.closest("main")) return "main";
  return "other";
}

export function trackSiteClick(event) {
  runTrackingSafely(() => {
    if (event.button !== undefined && event.button !== 0 && event.button !== 1) return;
    const element = event.target?.closest?.("a[href], button");
    if (!element || element.disabled) return;
    const context = { placement: placement(element) };
    const href = element.getAttribute("href");
    if (href) {
      const url = new URL(href, window.location.href);
      context.destination = href;
      if (["tel:", "mailto:", "sms:"].includes(url.protocol)) {
        const types = { "tel:": ["click_to_call", "phone"], "mailto:": ["click_to_email", "email"], "sms:": ["click_to_sms", "sms"] };
        const [name, linkType] = types[url.protocol];
        trackAnalyticsEvent(name, { ...context, linkType });
        return;
      }
      if (!["http:", "https:"].includes(url.protocol)) return;
      const internal = ["epfproservices.com", "www.epfproservices.com"].includes(url.hostname);
      context.linkType = !internal ? "external" : url.pathname === window.location.pathname && url.hash ? "anchor" : "internal";
      if (element.hasAttribute("download") || /\.(pdf|docx?|xlsx?|zip)$/i.test(url.pathname)) context.linkType = "download";
      trackAnalyticsEvent("site_link_click", context);
    } else {
      context.control = element.type === "submit" ? "submit" : element.hasAttribute("aria-expanded") ? "menu" : "button";
      trackAnalyticsEvent("site_button_click", context);
    }
  });
}

export function observePageInteractions() {
  const started = new WeakSet();
  const viewed = new WeakSet();
  const depths = new Set();
  const videoStarts = new WeakSet();
  const formContext = form => ({ formName: form?.dataset?.analyticsForm });
  const formFor = event => event.target?.closest?.("form[data-analytics-form]");
  const start = event => runTrackingSafely(() => {
    const form = formFor(event);
    if (!form || started.has(form)) return;
    started.add(form);
    trackAnalyticsEvent("quote_form_start", formContext(form));
  });
  const invalid = event => runTrackingSafely(() => {
    const form = formFor(event);
    // A submit can invalidate several fields; report only the first invalid field.
    if (form && form.querySelector("input:invalid, select:invalid, textarea:invalid") === event.target) {
      trackAnalyticsEvent("quote_form_error", { ...formContext(form), errorType: "validation" });
    }
  });
  const scroll = () => runTrackingSafely(() => {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    if (height <= 0) return;
    const percent = 100 * window.scrollY / height;
    for (const depth of [25, 50, 75, 90]) {
      if (percent >= depth && !depths.has(depth)) {
        depths.add(depth);
        trackAnalyticsEvent("content_scroll", { percent: depth });
      }
    }
  });
  const toggle = event => {
    if (event.target?.tagName === "DETAILS" && event.target.open) trackAnalyticsEvent("faq_open");
  };
  const play = event => {
    if (event.target?.tagName === "VIDEO" && !videoStarts.has(event.target)) {
      videoStarts.add(event.target);
      trackAnalyticsEvent("site_video_start", { destination: event.target.currentSrc });
    }
  };
  const ended = event => {
    if (event.target?.tagName === "VIDEO") trackAnalyticsEvent("site_video_complete", { destination: event.target.currentSrc });
  };
  let observer;
  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || viewed.has(entry.target)) continue;
        viewed.add(entry.target);
        trackAnalyticsEvent("quote_form_view", formContext(entry.target));
      }
    }, { threshold: 0.1 });
    document.querySelectorAll("form[data-analytics-form]").forEach(form => observer.observe(form));
  }
  const listeners = [["focusin", start], ["change", start], ["invalid", invalid], ["toggle", toggle], ["play", play], ["ended", ended]];
  listeners.forEach(([name, handler]) => document.addEventListener(name, handler, true));
  window.addEventListener("scroll", scroll, { passive: true });
  return () => {
    observer?.disconnect();
    listeners.forEach(([name, handler]) => document.removeEventListener(name, handler, true));
    window.removeEventListener("scroll", scroll);
  };
}
