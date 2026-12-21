# EPF Analytics tracking guide

Property: `375828312`. Web stream: `5203321245`. Measurement ID: `G-P7TVGPRXG1`.

## What the website measures

| Event | Meaning | Details available |
| --- | --- | --- |
| `page_view` | Initial page load and subsequent Next.js route changes | Page, referrer, acquisition and device dimensions |
| `generate_lead` | Quote API returned both HTTP success and `{ok:true}` | Form and service; the primary enquiry key event |
| `click_to_call` | Phone link activated; not a completed call | Page, placement, link type |
| `click_to_email`, `click_to_sms` | Email or SMS link activated; not a sent message | Page, placement, link type |
| `site_link_click` | Internal, external, anchor or download link activated | Page, safe destination, link type, placement |
| `site_button_click` | Button activated | Page, placement, control type |
| `quote_form_view` | A quote form intersected the viewport | Form; once per mounted form per route visit |
| `quote_form_start` | First focus/change in a quote form | Form; once per mounted form per route visit |
| `quote_form_attempt` | Valid browser submission reached its handler | Form, service; includes later API failures |
| `quote_form_error` | Browser validation, server, network or file-size failure | Form, controlled error category; no error text |
| `content_scroll` | Crossed 25%, 50%, 75%, or 90% of scrollable distance | Depth; once per milestone per route visit |
| `faq_open` | A native details disclosure opened | Page; also covers other native details disclosures |
| `site_video_start`, `site_video_complete` | Native HTML video playback started/ended | Page and safe video destination; not embedded YouTube |
| `video_start`, `video_progress`, `video_complete` | Google enhanced measurement for eligible YouTube embeds | Stream video measurement enabled; existing embeds now use `enablejsapi=1` |

The global click listener uses capture so menus and gallery controls that stop event bubbling can still be measured. Keyboard link activation is included; middle-button link activation is included via `auxclick`. These events measure activation, not proof that the destination loaded. Disabled controls, right clicks, input keystrokes and empty-area clicks are not tracked. Buttons use controlled categories rather than copying arbitrary visible text. Use page/path exploration to confirm subsequent navigation.

The existing initial Google pageview preserves UTM/referrer/ad-click attribution. Manual route pageviews strip query strings and fragments and report the previous internal path. Do not enable enhanced browser-history pageviews alongside these manual route events. The existing Ads conversion implementation remains separate; do not sum Ads custom events with GA enquiry events or import a duplicate primary Ads conversion.

## Reporting setup

Seven event-scoped custom dimensions were created and API-verified on December 21, 2026:

| Report label | Event parameter |
| --- | --- |
| Interaction placement | `placement` |
| Link type | `link_type` |
| Quote form | `form_name` |
| Service | `service` |
| Form error type | `error_type` |
| Control type | `control_type` |
| Scroll depth | `percent_scrolled` |

Use the standard **Link URL** dimension for `link_url`; do not create another high-cardinality URL dimension. Use standard page, landing page, country/city, device and source/medium dimensions. Visitor city is approximate and does not establish the customer's service address.

`generate_lead` was observed among recent stream events before marking it as a key event. Only confirmed API success emits it. Direct thank-you-page visits, failed requests and phone clicks do not. The default `purchase` definition was left untouched; use `generate_lead` specifically in enquiry reporting. Historical traffic cannot be backfilled with interactions that were not measured.

The stream URL was corrected from a typo to `https://epfproservices.com`. Email redaction is enabled, along with these URL keys: `email`, `phone`, `name`, `firstname`, `lastname`, `address`, `details`, `notes`, `message`, `token`. Campaign parameters are deliberately retained. Custom events exclude customer values, uploaded files, phone/email recipients and URL query/hash values. External link destinations are reduced to their origin; internal links retain their page path. Production hostnames only; custom tracking excludes `/seo` and `/api`.

## Reports to use

1. **Reports → Acquisition → Traffic acquisition:** session source/medium and campaign, sessions, engaged sessions and the `generate_lead` key event. Compare Canada and mobile/desktop separately without discarding other visitors from collection.
2. **Landing page report:** landing page, sessions, engagement and successful enquiries. A blog visit is not itself an enquiry.
3. **Explore → Free form:** event name, page path, Link URL, placement and link type; metric event count. Filter to `site_link_click` for destinations or contact events for contact actions.
4. **Explore → Funnel exploration:** `quote_form_view` → `quote_form_start` → `quote_form_attempt` → `generate_lead`; break down by device and form. Use indirect-follow steps. Start with an open funnel because visitors may submit without a measured view/focus. Counts are visitor-based in a funnel and are not interchangeable with event totals.
5. **Form friction:** `quote_form_error` by form, error type and device; compare errors and attempts with successful requests. Events may be blocked by browsers, consent choices or extensions.
6. **Search Console:** query and landing-page impressions, clicks, CTR and average position. Compare these with GA enquiry outcomes, not as equivalent metrics. A link into GA is optional for the existing separate private collector.

Saved Explorations/dashboards are not created merely by registering dimensions. Custom reporting data can take 24–48 hours to become available. Verify new names and parameters in Realtime/DebugView first, then check processed reports. Browser code, a successful build, and a deployed asset do not prove that every event reached Google.

## Campaign URL convention

Use lowercase, consistent, non-personal labels on external campaign links. Never place customer names/emails in UTMs, and never put UTMs on the website's own internal links (that can contaminate attribution).

| Placement | Example URL |
| --- | --- |
| Hamilton Business Profile website link | `https://epfproservices.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp_hamilton&utm_content=website` |
| Facebook post | `https://epfproservices.com/?utm_source=facebook&utm_medium=social&utm_campaign=winter_ceiling&utm_content=post_01` |
| Email campaign | `https://epfproservices.com/?utm_source=newsletter&utm_medium=email&utm_campaign=winter_ceiling&utm_content=quote_cta` |
| Printed flyer QR code | `https://epfproservices.com/?utm_source=flyer&utm_medium=offline&utm_campaign=winter_ceiling&utm_content=qr` |

These examples have NOT been applied to live Business Profiles, social accounts or email campaigns. For each real profile, retain its correct service/city destination and tag it with the actual location. Keep Google Ads auto-tagging if already in use; do not replace ad-click identifiers with manually invented attribution. Direct traffic includes visits with unavailable attribution, not only people typing the address.

## Visibility and business follow-up

Use the existing weekly GA + Search Console workflow rather than creating a duplicate schedule. The collector now includes source/medium/campaign and all landing-page reports. Cover every actual service city. Evaluate complete comparable periods and enquiries, not only click totals. Prioritize broken quote paths and mobile errors; investigate relevant high-impression queries before making focused content or snippet changes. Tracking supplies evidence; it does not improve rankings on its own.

Actual answered calls, qualified leads, booked jobs and revenue need a call-tracking provider and/or CRM follow-up. No paid call-tracking subscription, call recording, CRM upload or advertising change is included here. Do not describe phone clicks as completed calls. Do not infer AI mentions or Maps rankings from GA referrals.

The property's existing `America/Dawson_Creek` timezone and USD currency were not changed. Review a possible Toronto/CAD correction separately because historical comparisons and monetary reporting can be affected. Current privacy/consent requirements and retention choices also need their own business review; no Google signals or ad-personalization expansion was made.

References: [Google custom dimensions](https://support.google.com/analytics/answer/14240153), [enhanced measurement](https://support.google.com/analytics/answer/9216061), [manual pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views).
