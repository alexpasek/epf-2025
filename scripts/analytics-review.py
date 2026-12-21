#!/usr/bin/env python3
"""Collect aggregate, read-only GA4 evidence for EPF property 375828312.

Run with ~/.local/share/epf-google-analytics/venv/bin/python.
Credentials and reports stay outside the website repository. This script never
changes Analytics settings, tags, events, website content or publishing state.
"""

import argparse
from datetime import date, datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import sys
import tempfile
from zoneinfo import ZoneInfo

from google.analytics import admin_v1alpha, admin_v1beta, data_v1beta
from google.api_core.retry import Retry, if_transient_error
from google.oauth2.credentials import Credentials


PROPERTY = "properties/375828312"
SCOPE = "https://www.googleapis.com/auth/analytics.readonly"
BASE = Path.home() / ".local/share/epf-google-analytics"
REPO = Path(__file__).resolve().parents[1]
TIMEOUT = 30
RETRY = Retry(predicate=if_transient_error, initial=1, maximum=4, timeout=40)
PAGE_SIZE = 500
ADMIN_ROW_LIMIT = 200
SESSION_METRICS = [
    "sessions", "totalUsers", "engagedSessions", "engagementRate",
    "averageSessionDuration", "keyEvents",
]
AI_SOURCES = (
    r"(?:.*\.)?(?:chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|"
    r"gemini\.google\.com|copilot\.microsoft\.com|copilot\.com|you\.com|"
    r"phind\.com|poe\.com)|chatgpt|perplexity|claude|gemini|copilot"
)
REPORTS = {
    "totals": ([], SESSION_METRICS + ["activeUsers", "screenPageViews", "eventCount"]),
    "sources": (["sessionSource", "sessionMedium", "sessionCampaignName"], SESSION_METRICS),
    "landing_pages": (["landingPage"], SESSION_METRICS),
    "channels": (["sessionDefaultChannelGroup"], SESSION_METRICS),
    "organic_landing_pages": (["landingPage"], SESSION_METRICS),
    "devices": (["deviceCategory"], SESSION_METRICS),
    "cities": (["country", "region", "city"], SESSION_METRICS),
    "events": (["eventName"], ["eventCount", "totalUsers", "keyEvents"]),
    "ai_referral_sources": (["sessionSource", "sessionMedium"], SESSION_METRICS),
    "hostnames": (["hostName"], ["sessions", "totalUsers", "screenPageViews"]),
}


def safe_text(value):
    """Do not retain query strings, fragments or accidental email addresses."""
    value = str(value).split("?", 1)[0].split("#", 1)[0]
    return re.sub(r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}", "[redacted-email]", value)


def windows(as_of):
    # Exclude the incomplete review day AND the two most recent completed days.
    end = as_of - timedelta(days=3)
    start = end - timedelta(days=27)
    return {
        "current": {"start_date": start.isoformat(), "end_date": end.isoformat()},
        "previous": {
            "start_date": (start - timedelta(days=28)).isoformat(),
            "end_date": (start - timedelta(days=1)).isoformat(),
        },
    }


def dimension_filter(report):
    if report == "organic_landing_pages":
        return data_v1beta.FilterExpression(filter=data_v1beta.Filter(
            field_name="sessionDefaultChannelGroup",
            string_filter=data_v1beta.Filter.StringFilter(
                match_type="EXACT", value="Organic Search", case_sensitive=True,
            ),
        ))
    if report == "ai_referral_sources":
        return data_v1beta.FilterExpression(filter=data_v1beta.Filter(
            field_name="sessionSource",
            string_filter=data_v1beta.Filter.StringFilter(
                match_type="FULL_REGEXP", value=AI_SOURCES, case_sensitive=False,
            ),
        ))
    return None


def metadata(response):
    source = response.metadata
    return {
        "data_loss_from_other_row": source.data_loss_from_other_row,
        "subject_to_thresholding": source.subject_to_thresholding,
        "sampling": [
            {"samples_read_count": item.samples_read_count,
             "sampling_space_size": item.sampling_space_size}
            for item in source.sampling_metadatas
        ],
        "schema_restrictions": type(source.schema_restriction_response).to_dict(
            source.schema_restriction_response, preserving_proto_field_name=True,
        ),
        "empty_reason": safe_text(source.empty_reason),
        "time_zone": source.time_zone,
        "currency_code": source.currency_code,
        "property_quota": type(response.property_quota).to_dict(
            response.property_quota, preserving_proto_field_name=True,
        ),
    }


def collect_report(client, name, period, max_rows):
    dimensions, metrics = REPORTS[name]
    rows, pages = [], []
    while True:
        request = data_v1beta.RunReportRequest(
            property=PROPERTY,
            date_ranges=[data_v1beta.DateRange(**period)],
            dimensions=[data_v1beta.Dimension(name=value) for value in dimensions],
            metrics=[data_v1beta.Metric(name=value) for value in metrics],
            dimension_filter=dimension_filter(name),
            order_bys=[data_v1beta.OrderBy(
                metric=data_v1beta.OrderBy.MetricOrderBy(metric_name=metrics[0]),
                desc=True,
            )] + [data_v1beta.OrderBy(
                dimension=data_v1beta.OrderBy.DimensionOrderBy(dimension_name=value),
            ) for value in dimensions],
            offset=len(rows), limit=min(PAGE_SIZE, max_rows - len(rows)),
            return_property_quota=True,
        )
        response = client.run_report(request=request, timeout=TIMEOUT, retry=RETRY)
        pages.append(metadata(response))
        for row in response.rows:
            entry = {header.name: safe_text(value.value) for header, value in
                     zip(response.dimension_headers, row.dimension_values)}
            for header, value in zip(response.metric_headers, row.metric_values):
                entry[header.name] = (
                    int(value.value) if header.type_.name == "TYPE_INTEGER"
                    else float(value.value)
                )
            rows.append(entry)
        if not response.rows or len(rows) >= response.row_count or len(rows) >= max_rows:
            break
    return {
        "dimensions": dimensions, "metrics": metrics, "period": period,
        "row_count": response.row_count, "returned_rows": len(rows),
        "row_limit": max_rows, "page_size": PAGE_SIZE,
        "truncated": len(rows) < response.row_count,
        "pages": pages, "rows": rows,
    }


def admin_rows(pager, field):
    rows = []
    for page in pager.pages:
        entries = list(getattr(page, field))
        available = ADMIN_ROW_LIMIT - len(rows)
        rows.extend(entries[:available])
        if len(entries) > available or (len(rows) >= ADMIN_ROW_LIMIT and page.next_page_token):
            raise RuntimeError(f"Admin {field} exceeds the explicit {ADMIN_ROW_LIMIT}-row limit")
    return rows


def collect_admin(credentials):
    client = admin_v1beta.AnalyticsAdminServiceClient(credentials=credentials, transport="rest")
    alpha = admin_v1alpha.AnalyticsAdminServiceClient(credentials=credentials, transport="rest")
    prop = client.get_property(name=PROPERTY, timeout=TIMEOUT, retry=RETRY)
    streams = admin_rows(client.list_data_streams(
        request={"parent": PROPERTY, "page_size": ADMIN_ROW_LIMIT},
        timeout=TIMEOUT, retry=RETRY,
    ), "data_streams")
    key_events = admin_rows(client.list_key_events(
        request={"parent": PROPERTY, "page_size": ADMIN_ROW_LIMIT},
        timeout=TIMEOUT, retry=RETRY,
    ), "key_events")
    stream_info = []
    for stream in streams:
        item = {
            "name": stream.name, "display_name": safe_text(stream.display_name),
            "type": stream.type_.name,
            "measurement_id": stream.web_stream_data.measurement_id,
            "default_uri": safe_text(stream.web_stream_data.default_uri),
        }
        if stream.web_stream_data.measurement_id:
            settings = alpha.get_enhanced_measurement_settings(
                name=f"{stream.name}/enhancedMeasurementSettings", timeout=TIMEOUT, retry=RETRY,
            )
            item["enhanced_measurement"] = {
                name: getattr(settings, name) for name in (
                    "stream_enabled", "scrolls_enabled", "outbound_clicks_enabled",
                    "site_search_enabled", "video_engagement_enabled",
                    "file_downloads_enabled", "page_changes_enabled", "form_interactions_enabled",
                )
            }
        stream_info.append(item)
    return {
        "property": prop.name, "display_name": safe_text(prop.display_name),
        "time_zone": prop.time_zone, "currency_code": prop.currency_code,
        "create_time": prop.create_time.isoformat(),
        "streams": stream_info,
        "key_events": [{"event_name": safe_text(event.event_name),
                        "counting_method": event.counting_method.name}
                       for event in key_events],
        "admin_row_limit": ADMIN_ROW_LIMIT,
    }


def write_report(output, report):
    output = output.expanduser().resolve()
    if output == REPO or REPO in output.parents:
        raise ValueError("Aggregate reports must be saved outside the website repository")
    if not output.parent.is_dir():
        output.parent.mkdir(parents=True, mode=0o700)
    fd, temporary = tempfile.mkstemp(prefix=".analytics-review-", dir=output.parent)
    try:
        with os.fdopen(fd, "w") as handle:
            json.dump(report, handle, indent=2, allow_nan=False)
            handle.write("\n")
        os.replace(temporary, output)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--as-of", type=date.fromisoformat,
                        default=datetime.now(ZoneInfo("America/Toronto")).date(),
                        help="Review date in Toronto, YYYY-MM-DD; default: today")
    parser.add_argument("--output", type=Path, help="Private JSON destination outside the repository")
    parser.add_argument("--max-rows", type=int, default=2000,
                        help="Maximum rows per report/window (100–10000; default: 2000)")
    args = parser.parse_args()
    if not 100 <= args.max_rows <= 10000:
        parser.error("--max-rows must be between 100 and 10000")
    output = args.output or BASE / "reports" / f"analytics-review-{args.as_of}.json"
    # Validate the destination before making any API requests.
    resolved = output.expanduser().resolve()
    if resolved == REPO or REPO in resolved.parents:
        parser.error("--output must be outside the website repository")
    stage = "loading local read-only credentials"
    try:
        credentials = Credentials.from_authorized_user_file(
            str(BASE / "credentials.json"), scopes=[SCOPE],
        )
        stage = "reading Analytics property, streams, enhanced measurement and key events"
        admin = collect_admin(credentials)
        periods = windows(args.as_of)
        report = {
            "schema_version": 1, "property": PROPERTY,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "review_date": args.as_of.isoformat(), "review_time_zone": "America/Toronto",
            "windows": periods, "admin": admin, "reports": {},
            "caveats": [
                "Date ranges use the GA4 property timezone; the review date uses America/Toronto.",
                "Exclude the review day and two latest completed days to reduce processing-delay effects.",
                "Only aggregate dimensions are requested; no visitor IDs, emails, search terms or URL query strings.",
                "GA4 sessions and engagement are not search impressions, keyword positions or verified leads.",
                "Key events reflect account configuration; missing events do not prove that no enquiries occurred.",
                "Users are not additive across rows. Rates and averages must not be summed.",
                "Compare raw counts before percentages; small samples do not establish reliable trends.",
                "Inspect each page's thresholding, sampling, schema restrictions, other-row loss and truncation flags.",
                "AI referrals match known session-source names only; untagged/direct visits and AI citations are not measurable here.",
                "Stream URL and enhanced-measurement settings describe configuration, not proof that the live tag is installed.",
            ],
            "ai_source_pattern": AI_SOURCES,
        }
        data = data_v1beta.BetaAnalyticsDataClient(credentials=credentials, transport="rest")
        for period_name, period in periods.items():
            report["reports"][period_name] = {}
            for name in REPORTS:
                stage = f"reading {period_name}/{name}"
                report["reports"][period_name][name] = collect_report(data, name, period, args.max_rows)
        stage = "saving private aggregate report"
        saved = write_report(output, report)
        print(f"Saved read-only Analytics report: {saved}")
        for period_name in periods:
            totals = report["reports"][period_name]["totals"]["rows"]
            print(f"{period_name}: {json.dumps(totals[0] if totals else {})}")
        return 0
    except Exception as error:
        # Never print token responses, request headers, credentials or raw tracebacks.
        print(f"Analytics review failed while {stage}: {type(error).__name__}.", file=sys.stderr)
        print("Check local authorization, enabled Analytics APIs and property access; no report was saved.",
              file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
