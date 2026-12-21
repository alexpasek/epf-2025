const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { transformSync } = require("next/dist/build/swc");

const root = path.resolve(__dirname, "..");
const privateFields = {
  name: "PRIVATE_NAME",
  email: "PRIVATE_EMAIL@example.test",
  phone: "PRIVATE_PHONE",
  details: "PRIVATE_NOTES",
  notes: "PRIVATE_NOTES",
  rooms: "1 room",
  height: "8 ft",
};

function harness({ status = 200, body = '{"ok":true}', trackingThrows = false, networkFails = false, hostname = "epfproservices.com" } = {}) {
  const events = [];
  const navigations = [];
  const requests = [];
  const states = [];
  const effects = [];
  const refs = [];
  const listeners = new Set();
  const handlers = {};
  let observe;
  const visibleForms = [];
  let refIndex = 0;
  let pathname = "/contact/";
  let adsConversions = 0;
  const window = {
    location: { href: `https://${hostname}/contact/?email=PRIVATE_EMAIL#PRIVATE_FRAGMENT`, hostname },
    dataLayer: [],
    addEventListener(type, listener) { listeners.add(listener); handlers[type] = listener; },
    removeEventListener(type, listener) { listeners.delete(listener); },
    gtag(...args) { if (trackingThrows) throw new Error("Blocked analytics"); events.push(args); },
    gtag_report_conversion() { adsConversions++; if (trackingThrows) throw new Error("Blocked Ads"); },
    gtag_report_call_conversion() { if (trackingThrows) throw new Error("Blocked Ads"); },
  };
  const cache = new Map();
  function load(relative) {
    if (cache.has(relative)) return cache.get(relative);
    const filename = path.join(root, relative);
    const { code } = transformSync(fs.readFileSync(filename, "utf8"), {
      filename,
      jsc: { parser: { syntax: "ecmascript", jsx: true }, target: "es2020", transform: { react: { runtime: "automatic" } } },
      module: { type: "commonjs" },
    });
    const module = { exports: {} };
    const context = {
      module, exports: module.exports, window, URL, console,
      IntersectionObserver: class {
        constructor(callback) { observe = callback; }
        observe(form) { visibleForms.push(form); }
        disconnect() { visibleForms.length = 0; }
      },
      document: {
        documentElement: { scrollHeight: 2000 },
        querySelectorAll() { return []; },
        addEventListener(type, listener) { listeners.add(listener); handlers[type] = listener; },
        removeEventListener(type, listener) { listeners.delete(listener); },
      },
      FormData: class {
        get(key) { return privateFields[key] || ""; }
        getAll() { return []; }
        *[Symbol.iterator]() { yield* Object.entries(privateFields); }
      },
      async fetch(url, options) {
        assert.equal(url, "/api/sendmail/");
        requests.push({ url, options });
        if (networkFails) throw new Error("Network unavailable");
        return { ok: status >= 200 && status < 300, text: async () => body };
      },
      require(specifier) {
        if (specifier === "react") return {
          useState: initial => [initial, value => states.push(value)],
          useRef: initial => refs[refIndex++] ||= { current: initial },
          useEffect: effect => effects.push(effect),
        };
        if (specifier === "react/jsx-runtime") return require(specifier);
        if (specifier === "next/navigation") return { useRouter: () => ({ push: url => navigations.push(url) }), usePathname: () => pathname };
        if (specifier === "@/lib/analytics") return load("lib/analytics.js");
        throw new Error(`Unexpected test import: ${specifier}`);
      },
    };
    vm.runInNewContext(code, context, { filename, timeout: 10000 });
    cache.set(relative, module.exports);
    return module.exports;
  }
  return {
    load, events, navigations, requests, states, window, listeners, handlers,
    observe(entries) { observe(entries); },
    get adsConversions() { return adsConversions; },
    renderTracking(nextPath) {
      pathname = nextPath;
      window.location.href = `https://${hostname}${nextPath}?email=PRIVATE_EMAIL#PRIVATE_FRAGMENT`;
      refIndex = 0;
      effects.length = 0;
      load("components/AnalyticsTracking.jsx").default();
      return effects.map(effect => effect()).filter(Boolean);
    },
  };
}

function findElement(node, predicate) {
  if (!node || typeof node !== "object") return null;
  if (predicate(node)) return node;
  const children = Array.isArray(node) ? node : node.props?.children;
  for (const child of [children].flat(Infinity)) {
    const found = findElement(child, predicate);
    if (found) return found;
  }
  return null;
}

function gaEvents(test, name) {
  return test.events.filter(event => event[0] === "event" && event[1] === name);
}

function assertSafePayload(event) {
  const parameters = event[2];
  assert.equal(parameters.send_to, "G-P7TVGPRXG1");
  assert.ok(!JSON.stringify(parameters).includes("PRIVATE_"));
  assert.ok(!parameters.page_location.includes("?"));
  assert.ok(!parameters.page_location.includes("#"));
  assert.ok(Object.keys(parameters).every(key => ["send_to", "page_location", "page_path", "page_referrer", "transport_type", "form_name", "service", "placement", "link_type", "link_url", "control_type", "error_type", "percent_scrolled"].includes(key)));
}

async function main() {
  const forms = [
    ["components/QuoteForm.jsx", "quote", false],
    ["components/landing/QuickEstimateCard.jsx", "popcorn-estimate", true],
    ["components/landing/DrywallEstimateCard.jsx", "drywall-estimate", true],
  ];
  let formCases = 0;
  for (const [filename, formName, hasAds] of forms) {
    for (const options of [{}, { status: 502, body: '{"ok":false}' }, { body: '{"ok":false}' }, { body: "Invalid JSON" }, { networkFails: true }, { trackingThrows: true }, { hostname: "localhost" }]) {
      const test = harness(options);
      const tree = test.load(filename).default({ city: "Oakville" });
      const form = findElement(tree, element => element.type === "form");
      assert.ok(form, filename);
      await form.props.onSubmit({ preventDefault() {}, currentTarget: {} });
      const success = !options.networkFails && (!options.status || options.status === 200) && (!options.body || options.body === '{"ok":true}');
      const measurable = success && !options.trackingThrows && options.hostname !== "localhost";
      assert.equal(gaEvents(test, "generate_lead").length, measurable ? 1 : 0, `${filename}: lead count`);
      assert.equal(test.navigations.length, success ? 1 : 0, `${filename}: navigation`);
      assert.equal(test.requests.length, 1);
      const trackingEnabled = !options.trackingThrows && options.hostname !== "localhost";
      assert.equal(gaEvents(test, "quote_form_attempt").length, trackingEnabled ? 1 : 0);
      assert.equal(gaEvents(test, "quote_form_error").length, trackingEnabled && !success ? 1 : 0);
      if (trackingEnabled && !success) {
        assert.equal(gaEvents(test, "quote_form_error")[0][2].error_type, options.networkFails ? "network" : "server");
        assertSafePayload(gaEvents(test, "quote_form_error")[0]);
      }
      if (measurable) {
        const event = gaEvents(test, "generate_lead")[0];
        assertSafePayload(event);
        assert.equal(event[2].form_name, formName);
      }
      if (success && hasAds) assert.equal(test.adsConversions, 1, "Preserve existing Ads form conversion");
      formCases++;
    }
  }

  const test = harness();
  const analytics = test.load("lib/analytics.js");
  const cleanup = test.renderTracking("/contact/");
  assert.equal(gaEvents(test, "page_view").length, 0, "No manual initial page view");
  assert.equal(test.listeners.size, 7);
  cleanup.forEach(fn => fn());
  assert.equal(test.listeners.size, 0, "Remove click listener on unmount");
  test.renderTracking("/contact/").forEach(fn => fn());
  assert.equal(gaEvents(test, "page_view").length, 0, "No duplicate on repeated hydration effect");
  test.renderTracking("/quote/").forEach(fn => fn());
  assert.equal(gaEvents(test, "page_view").length, 1);
  assert.equal(gaEvents(test, "page_view")[0][2].page_referrer, "https://epfproservices.com/contact/");
  assertSafePayload(gaEvents(test, "page_view")[0]);
  test.renderTracking("/quote/").forEach(fn => fn());
  assert.equal(gaEvents(test, "page_view").length, 1, "No duplicate for unchanged pathname");

  const click = { button: 0, defaultPrevented: false, target: { closest: selector => selector === 'a[href^="tel:"]' ? {} : null }, preventDefault() { throw new Error("Navigation was blocked"); } };
  analytics.trackPhoneLinkClick(click);
  assert.equal(gaEvents(test, "click_to_call").length, 1);
  assertSafePayload(gaEvents(test, "click_to_call")[0]);
  analytics.trackPhoneLinkClick({ ...click, defaultPrevented: true });
  analytics.trackPhoneLinkClick({ ...click, button: 1 });
  analytics.trackPhoneLinkClick({ ...click, target: { closest: () => null } });
  assert.equal(gaEvents(test, "click_to_call").length, 1, "Ignore cancelled, non-primary and non-phone clicks");
  test.window.gtag = () => { throw new Error("Blocked"); };
  assert.doesNotThrow(() => analytics.trackPhoneLinkClick(click));

  test.window.gtag = (...args) => test.events.push(args);
  const element = (href, region = "main") => ({
    type: "button", disabled: false,
    closest: selector => selector === region ? {} : null,
    getAttribute: name => name === "href" ? href : null,
    hasAttribute: () => false,
  });
  for (const [href, eventName, destination, linkType] of [
    ["/quote/?email=PRIVATE_EMAIL#PRIVATE_FRAGMENT", "site_link_click", "https://epfproservices.com/quote/", "internal"],
    ["https://example.org/private?email=PRIVATE_EMAIL", "site_link_click", "https://example.org", "external"],
    ["tel:PRIVATE_PHONE", "click_to_call", "tel:", "phone"],
    ["mailto:PRIVATE_EMAIL@example.test?body=PRIVATE_NOTES", "click_to_email", "mailto:", "email"],
    ["sms:PRIVATE_PHONE", "click_to_sms", "sms:", "sms"],
    ["/guide.pdf?token=PRIVATE_TOKEN", "site_link_click", "https://epfproservices.com/guide.pdf", "download"],
  ]) {
    const before = gaEvents(test, eventName).length;
    analytics.trackSiteClick({ button: 0, target: { closest: () => element(href) } });
    const recorded = gaEvents(test, eventName);
    assert.equal(recorded.length, before + 1);
    assert.equal(recorded.at(-1)[2].link_url, destination);
    assert.equal(recorded.at(-1)[2].link_type, linkType);
    assertSafePayload(recorded.at(-1));
  }
  const beforeLinks = test.events.length;
  analytics.trackSiteClick({ button: 2, target: { closest: () => element("/quote/") } });
  analytics.trackSiteClick({ button: 0, target: { closest: () => element("javascript:alert(1)") } });
  assert.equal(test.events.length, beforeLinks);
  analytics.trackSiteClick({ button: 0, target: { closest: () => element(null) } });
  assert.equal(gaEvents(test, "site_button_click").at(-1)[2].control_type, "button");
  analytics.trackAnalyticsEvent("quote_form_error", { errorType: "PRIVATE_ERROR", percent: 13 });
  assertSafePayload(gaEvents(test, "quote_form_error").at(-1));
  assert.equal(gaEvents(test, "quote_form_error").at(-1)[2].error_type, undefined);

  const interaction = harness();
  const interactionCleanup = interaction.renderTracking("/quote/");
  const form = { dataset: { analyticsForm: "quote" }, querySelector: () => input };
  const input = { closest: () => form };
  interaction.observe([{ target: form, isIntersecting: false }]);
  assert.equal(gaEvents(interaction, "quote_form_view").length, 0);
  interaction.observe([{ target: form, isIntersecting: true }]);
  interaction.observe([{ target: form, isIntersecting: true }]);
  assert.equal(gaEvents(interaction, "quote_form_view").length, 1);
  interaction.handlers.focusin({ target: input });
  interaction.handlers.change({ target: input });
  assert.equal(gaEvents(interaction, "quote_form_start").length, 1);
  interaction.handlers.invalid({ target: input });
  assert.equal(gaEvents(interaction, "quote_form_error").at(-1)[2].error_type, "validation");
  interaction.window.innerHeight = 1000;
  interaction.window.scrollY = 750;
  interaction.handlers.scroll(); interaction.handlers.scroll();
  assert.equal(gaEvents(interaction, "content_scroll").length, 3);
  interaction.window.scrollY = 950;
  interaction.handlers.scroll();
  assert.equal(gaEvents(interaction, "content_scroll").length, 4);
  interaction.handlers.toggle({ target: { tagName: "DETAILS", open: true } });
  interaction.handlers.toggle({ target: { tagName: "DETAILS", open: false } });
  assert.equal(gaEvents(interaction, "faq_open").length, 1);
  const video = { tagName: "VIDEO", currentSrc: "https://epfproservices.com/video.mp4?token=PRIVATE_TOKEN" };
  interaction.handlers.play({ target: video }); interaction.handlers.play({ target: video });
  interaction.handlers.ended({ target: video });
  assert.equal(gaEvents(interaction, "site_video_start").length, 1);
  assert.equal(gaEvents(interaction, "site_video_complete").length, 1);
  interaction.events.filter(event => event[0] === "event").forEach(assertSafePayload);
  interactionCleanup.forEach(fn => fn());
  assert.equal(interaction.listeners.size, 0);

  const buttons = harness();
  const buttonTree = buttons.load("components/landing/LandingActionButtons.jsx").default({ service: "drywall-repair", city: "GTA & Nearby Areas", phoneHref: "tel:+16479236784" });
  const phoneLink = findElement(buttonTree, element => element.type === "a" && element.props.href.startsWith("tel:"));
  phoneLink.props.onClick();
  assert.equal(gaEvents(buttons, "ads_phone_click")[0][2].service, "drywall-repair");
  assert.equal(gaEvents(buttons, "click_to_call").length, 0, "Phone event belongs only to the global listener");
  buttons.window.gtag = () => { throw new Error("Blocked"); };
  assert.doesNotThrow(() => phoneLink.props.onClick());
  assert.equal(phoneLink.props.href, "tel:+16479236784", "Native phone navigation remains available");

  test.window.gtag = (...args) => test.events.push(args);
  analytics.trackAnalyticsEvent("generate_lead", { ...privateFields, formName: "PRIVATE_NAME", service: "PRIVATE_NOTES", query: "PRIVATE_QUERY" });
  const filtered = gaEvents(test, "generate_lead").at(-1);
  assertSafePayload(filtered);
  assert.equal(filtered[2].form_name, undefined);
  assert.equal(filtered[2].service, undefined);

  const layoutSource = fs.readFileSync(path.join(root, "app/layout.jsx"), "utf8");
  const bootstrap = layoutSource.match(/__html: `(window\.dataLayer[\s\S]*?)`,/)[1]
    .replace("${GA_MEASUREMENT_ID}", analytics.GA_MEASUREMENT_ID);
  for (const hostname of ["epfproservices.com", "www.epfproservices.com", "localhost", "preview.pages.dev"]) {
    const browser = { location: { hostname } };
    browser.window = browser;
    vm.runInNewContext(bootstrap, browser);
    const commands = browser.dataLayer.map(entry => Array.from(entry));
    assert.equal(commands.filter(entry => entry[0] === "config" && entry[1] === "AW-17986124771").length, 1);
    const gaConfig = commands.filter(entry => entry[0] === "config" && entry[1] === analytics.GA_MEASUREMENT_ID);
    const production = ["epfproservices.com", "www.epfproservices.com"].includes(hostname);
    assert.equal(gaConfig.length, production ? 1 : 0);
    if (production) {
      assert.equal(gaConfig[0][2].allow_google_signals, false);
      assert.equal(gaConfig[0][2].allow_ad_personalization_signals, false);
      assert.notEqual(gaConfig[0][2].send_page_view, false, "Keep automatic initial pageview and attribution");
    }
  }
  for (const filename of ["app/layout.jsx", "app/privacy-policy/page.jsx", "components/landing/DrywallAdsLandingPage.jsx"]) {
    transformSync(fs.readFileSync(path.join(root, filename), "utf8"), { filename, jsc: { parser: { syntax: "ecmascript", jsx: true } } });
  }
  console.log(`Analytics checks passed: ${formCases} form cases; navigation, link destinations, form progress/errors, scroll milestones, FAQ/video events, listener cleanup, payload privacy and JSX compilation. No network requests or live events sent.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
