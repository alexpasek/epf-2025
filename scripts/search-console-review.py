#!/usr/bin/env python3
"""Collect private, read-only Search Console evidence for EPF Pro Services.

Run with ~/.local/share/epf-google-analytics/venv/bin/python. This uses separate
Search Console credentials and never changes properties, sitemaps or indexing.
"""

import argparse
from datetime import date, datetime, timedelta, timezone
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile
import time
from urllib.parse import quote, unquote, urlsplit, urlunsplit
from zoneinfo import ZoneInfo

from google.auth.exceptions import GoogleAuthError
from google.auth.transport.requests import AuthorizedSession
from google.oauth2.credentials import Credentials
from requests.exceptions import RequestException


BASE = Path.home() / ".local/share/epf-google-search-console"
CREDENTIALS = BASE / "credentials.json"
REPO = Path(__file__).resolve().parents[1]
SCOPE = "https://www.googleapis.com/auth/webmasters.readonly"
API = "https://www.googleapis.com/webmasters/v3"
DOMAIN = "sc-domain:epfproservices.com"
PREFIX = "https://epfproservices.com/"
PT = "America/Los_Angeles"
PAGE_SIZE = 25000
LOOKBACK_DAYS = 35
PERMISSIONS = {"siteOwner", "siteFullUser", "siteRestrictedUser"}
REPORTS = {"totals": [], "dates": ["date"], "queries": ["query"],
           "pages": ["page"], "devices": ["device"], "countries": ["country"]}
KNOWN_REASONS = {
    "SERVICE_DISABLED", "ACCESS_TOKEN_SCOPE_INSUFFICIENT", "PERMISSION_DENIED",
    "UNAUTHENTICATED", "INVALID_ARGUMENT", "NOT_FOUND", "RESOURCE_EXHAUSTED",
    "RATE_LIMIT_EXCEEDED", "API_KEY_SERVICE_BLOCKED", "USER_PROJECT_DENIED",
}


class ReviewError(Exception):
    """An error whose message is safe to show without private API payloads."""


class ApiError(ReviewError):
    def __init__(self, status, reason=""):
        self.status = status
        self.reason = reason if reason in KNOWN_REASONS else ""
        super().__init__(f"Google API HTTP {status}" +
                         (f" ({self.reason})" if self.reason else ""))


class ApiTransportError(ReviewError):
    """An expected connection failure with a safe, fixed message."""


class ApiAuthorizationError(ReviewError):
    """An expected authorization failure with a safe, fixed message."""


def optional_error_details(error):
    if isinstance(error, ApiError):
        return {"http_status": error.status, "reason": error.reason or "unspecified"}
    if isinstance(error, ApiTransportError):
        return {"reason": "CONNECTION_FAILED"}
    if isinstance(error, ApiAuthorizationError):
        return {"reason": "AUTHORIZATION_FAILED"}
    raise error


def sanitize(value, is_url=False):
    """Retain useful private terms, but remove emails and URL parameters."""
    text = unquote(str(value))
    if is_url:
        parts = urlsplit(text)
        # Remove URL credentials, query strings and fragments.
        text = urlunsplit((parts.scheme, parts.netloc.rsplit("@", 1)[-1],
                           parts.path, "", ""))
    else:
        text = re.sub(r"https?://[^\s<>]+", lambda m: sanitize(m.group(), True), text)
    text = re.sub(r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}", "[redacted-email]", text)
    return re.sub(r"[\x00-\x1f\x7f]", " ", text)


def is_epf_site(site):
    if site == DOMAIN:
        return True
    parts = urlsplit(site)
    return (parts.scheme in {"https", "http"}
            and parts.netloc in {"epfproservices.com", "www.epfproservices.com"}
            and not parts.query and not parts.fragment)


def select_site(entries, requested=None):
    eligible = {entry.get("siteUrl"): entry.get("permissionLevel")
                for entry in entries if isinstance(entry, dict)
                and isinstance(entry.get("siteUrl"), str)
                and is_epf_site(entry["siteUrl"])
                and entry.get("permissionLevel") in PERMISSIONS}
    if requested:
        if requested not in eligible:
            raise ReviewError("--site must exactly match an accessible, verified EPF property")
        return requested, eligible
    for candidate in (DOMAIN, PREFIX):
        if candidate in eligible:
            return candidate, eligible
    raise ReviewError("No accessible EPF domain or exact HTTPS apex property; use --site for an accessible EPF URL prefix")


def windows(last_day):
    start = last_day - timedelta(days=27)
    return {
        "current": {"startDate": start.isoformat(), "endDate": last_day.isoformat()},
        "previous": {"startDate": (start - timedelta(days=28)).isoformat(),
                     "endDate": (start - timedelta(days=1)).isoformat()},
    }


def output_path(path):
    resolved = path.expanduser().resolve()
    if resolved == REPO or REPO in resolved.parents:
        raise ReviewError("Reports must be saved outside the website repository")
    analytics_credentials = Path.home() / ".local/share/epf-google-analytics/credentials.json"
    if resolved in {CREDENTIALS.resolve(), analytics_credentials.resolve()}:
        raise ReviewError("The report destination cannot overwrite credentials")
    if resolved.suffix.lower() != ".json":
        raise ReviewError("The private report destination must be a .json file")
    return resolved


def write_report(path, report):
    path = output_path(path)
    old_mask = os.umask(0o077)
    try:
        path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        fd, temporary = tempfile.mkstemp(prefix=".search-console-review-", dir=path.parent)
    finally:
        os.umask(old_mask)
    try:
        with os.fdopen(fd, "w") as handle:
            json.dump(report, handle, indent=2, allow_nan=False)
            handle.write("\n")
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)
    return path


class SearchConsole:
    def __init__(self, session):
        self.session = session

    def request(self, method, path, body=None):
        # The only POST is a read-only report query; no mutation routes exist.
        allowed = (method == "GET" and (path == "/sites" or path.endswith("/sitemaps")))
        allowed = allowed or (method == "POST" and path.endswith("/searchAnalytics/query"))
        if not allowed or not path.startswith("/sites"):
            raise ReviewError("Refused an unsupported API operation")
        for attempt in range(3):
            try:
                response = self.session.request(
                    method, API + path, json=body, timeout=(10, 30),
                    max_allowed_time=45, allow_redirects=False,
                )
            except GoogleAuthError:
                raise ApiAuthorizationError("Google authorization failed; verify the separate read-only Search Console credentials and access") from None
            except RequestException:
                if attempt < 2:
                    time.sleep(2 ** attempt)
                    continue
                raise ApiTransportError("Google API connection failed after three bounded attempts") from None
            if response.status_code in {429, 500, 502, 503, 504} and attempt < 2:
                response.close()
                time.sleep(2 ** attempt)
                continue
            try:
                payload = response.json()
            except ValueError:
                payload = None
            finally:
                response.close()
            if response.status_code != 200:
                reason = ""
                if isinstance(payload, dict) and isinstance(payload.get("error"), dict):
                    error = payload["error"]
                    if error.get("status") in KNOWN_REASONS:
                        reason = error["status"]
                    for detail in error.get("details", []):
                        if isinstance(detail, dict) and detail.get("reason") in KNOWN_REASONS:
                            reason = detail["reason"]
                # Never include Google's message, headers, request or token values.
                raise ApiError(response.status_code, reason)
            if not isinstance(payload, dict):
                raise ReviewError("Google API returned an unexpected response format")
            return payload
        raise ReviewError("Google API request did not complete")

    def sites(self):
        entries = self.request("GET", "/sites").get("siteEntry", [])
        if not isinstance(entries, list):
            raise ReviewError("Google API returned an invalid property list")
        return entries

    def query(self, site, body):
        return self.request("POST", f"/sites/{quote(site, safe='')}/searchAnalytics/query", body)

    def sitemaps(self, site):
        result = self.request("GET", f"/sites/{quote(site, safe='')}/sitemaps")
        entries = []
        for item in result.get("sitemap", []):
            entry = {key: item[key] for key in (
                "type", "lastSubmitted", "lastDownloaded", "isPending",
                "isSitemapsIndex", "errors", "warnings", "contents",
            ) if key in item}
            entry["path"] = sanitize(item.get("path", ""), True)
            entries.append(entry)
        return entries


def clean_row(row, dimensions):
    keys = row.get("keys", [])
    if len(keys) != len(dimensions):
        raise ReviewError("Google API returned unexpected report dimensions")
    result = {dimension: sanitize(value, dimension == "page")
              for dimension, value in zip(dimensions, keys)}
    for metric in ("clicks", "impressions", "ctr", "position"):
        if metric not in row and metric == "position":
            continue  # Google AI reports do not return position.
        value = row.get(metric)
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
            raise ReviewError("Google API returned an invalid report metric")
        result[metric] = value
    return result


def collect_report(client, site, period, dimensions, max_rows, scope="overall"):
    body = {**period, "dimensions": dimensions, "type": "web", "dataState": "final",
            "aggregationType": "auto" if "page" in dimensions else "byProperty"}
    if scope != "overall":
        body["scope"] = scope
    rows, aggregations, page_count = [], set(), 0
    truncated = False
    while True:
        limit = min(PAGE_SIZE, max_rows - len(rows))
        response = client.query(site, {**body, "rowLimit": limit, "startRow": len(rows)})
        page_count += 1
        entries = response.get("rows", [])
        if not isinstance(entries, list) or len(entries) > limit:
            raise ReviewError("Google API returned an invalid report page")
        aggregations.add(response.get("responseAggregationType", "unspecified"))
        rows.extend(clean_row(row, dimensions) for row in entries)
        if len(entries) < limit:
            break
        if len(rows) == max_rows:
            # A one-row probe distinguishes an exact fit from local truncation.
            probe = client.query(site, {**body, "rowLimit": 1, "startRow": len(rows)})
            page_count += 1
            truncated = bool(probe.get("rows"))
            break
    return {
        "period": period, "dimensions": dimensions, "type": "web", "scope": scope,
        "data_state": "final", "requested_aggregation": body["aggregationType"],
        "response_aggregations": sorted(aggregations), "request_count": page_count,
        "returned_rows": len(rows), "row_limit": max_rows, "page_size_max": PAGE_SIZE,
        "truncated_by_local_row_limit": truncated,
        "detail_may_omit_rows": bool({"page", "query"}.intersection(dimensions)),
        "exhaustive_keywords": False if "query" in dimensions else None,
        "status": "available" if rows else "available_no_rows", "rows": rows,
    }


def collect(client, as_of, requested, max_rows, include_ai):
    site, eligible = select_site(client.sites(), requested)
    recent_period = {"startDate": (as_of - timedelta(days=LOOKBACK_DAYS)).isoformat(),
                     "endDate": (as_of - timedelta(days=1)).isoformat()}
    recent = collect_report(client, site, recent_period, ["date"], LOOKBACK_DAYS)
    if not recent["rows"]:
        raise ReviewError("No final daily rows in the last 35 completed Pacific days; cannot select comparable recent windows")
    final_dates = [date.fromisoformat(row["date"]) for row in recent["rows"]]
    if any(not date.fromisoformat(recent_period["startDate"]) <= day < as_of for day in final_dates):
        raise ReviewError("Google API returned a date outside the requested discovery window")
    latest = max(final_dates)
    periods = windows(latest)
    report = {
        "schema_version": 1, "generated_at": datetime.now(timezone.utc).isoformat(),
        "review_date": as_of.isoformat(), "date_time_zone": PT, "property": site,
        "permission": eligible[site], "accessible_epf_properties": eligible,
        "latest_final_day_with_data": latest.isoformat(), "windows": periods,
        "recent_final_dates": recent, "reports": {},
        "sitemaps": {"status": "not_requested"},
        "generative_ai": {"status": "not_requested"},
        "caveats": [
            "Dates are inclusive Pacific calendar dates; they may differ from Toronto or GA4 reporting dates.",
            "The window ends on the latest returned final day with data, not a proven Google processing cutoff; no-data dates are omitted.",
            "One property is selected. Domain and URL-prefix totals overlap and must not be added together.",
            "Property totals are queried separately; page totals use different aggregation and keyword rows omit anonymized queries.",
            "Detailed page/query reports may omit data even without local truncation; the API exposes at most 50,000 rows per day per search type.",
            "Rows are ordered by clicks; tied rows have arbitrary order. Detailed keyword reports are not exhaustive.",
            "CTR and position are averages, not additive metrics; query or page rows must not be summed into property totals.",
            "Search Console clicks and impressions are not GA4 sessions, enquiries or Maps rankings.",
            "Search terms remain private data. Emails and URL parameters are redacted; this does not identify every form of personal information.",
            "Redaction may make separate dimension values look identical; sanitized rows are not merged.",
            "Optional generative AI results are a subset of overall Google Search performance, not additional traffic or all AI mentions.",
            "Unavailable optional sitemap or AI data is recorded separately and does not imply empty data or zero traffic.",
            "URL Inspection and account changes are not performed by this collector.",
        ],
    }
    for name, dimensions in REPORTS.items():
        limit = 1 if name == "totals" else (28 if name == "dates" else max_rows)
        report["reports"][name] = {
            label: collect_report(client, site, period, dimensions, limit)
            for label, period in periods.items()
        }
    try:
        report["sitemaps"] = {"status": "available", "entries": client.sitemaps(site)}
    except (ApiError, ApiTransportError, ApiAuthorizationError) as error:
        report["sitemaps"] = {
            "status": "unavailable", **optional_error_details(error),
            "note": "Optional sitemap data could not be read; core performance reports are retained.",
        }
    if include_ai:
        try:
            ai_reports = {}
            for name in ("totals", "dates", "pages", "devices", "countries"):
                limit = 1 if name == "totals" else (28 if name == "dates" else max_rows)
                ai_reports[name] = {
                    label: collect_report(client, site, period, REPORTS[name], limit, "generativeAi")
                    for label, period in periods.items()
                }
            report["generative_ai"] = {"status": "available", "reports": ai_reports}
        except (ApiError, ApiTransportError, ApiAuthorizationError) as error:
            report["generative_ai"] = {
                "status": "unsupported_or_unavailable" if isinstance(error, ApiError) and error.status in {400, 404} else "unavailable",
                **optional_error_details(error),
                "note": "Optional scope was not returned successfully; core performance reports are retained. This is not a zero-traffic result.",
            }
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--as-of", type=date.fromisoformat,
                        default=datetime.now(ZoneInfo(PT)).date(),
                        help="Review calendar date in Pacific Time, YYYY-MM-DD; default: today")
    parser.add_argument("--site", help="Exact accessible EPF property; default: domain, then HTTPS apex")
    parser.add_argument("--output", type=Path, help="Private JSON destination outside the repository")
    parser.add_argument("--max-rows", type=int, default=2000,
                        help="Maximum detailed rows per report/window (100–50000; default: 2000)")
    parser.add_argument("--include-ai", action="store_true",
                        help="Also attempt the documented optional Google generativeAi scope")
    args = parser.parse_args()
    if not 100 <= args.max_rows <= 50000:
        parser.error("--max-rows must be between 100 and 50000")
    session = None
    try:
        output = output_path(args.output or BASE / "reports" / f"search-console-review-{args.as_of}.json")
        credentials = Credentials.from_authorized_user_file(str(CREDENTIALS), scopes=[SCOPE])
        session = AuthorizedSession(credentials, max_refresh_attempts=1, refresh_timeout=20)
        report = collect(SearchConsole(session), args.as_of, args.site, args.max_rows, args.include_ai)
        saved = write_report(output, report)
        print(f"Saved private Search Console report: {saved}")
        return 0
    except ReviewError as error:
        print(f"Search Console review failed: {error}. No new report was saved.", file=sys.stderr)
    except Exception:
        # Credential, network and API exception strings can contain private data.
        print("Search Console review failed because of an unexpected local or response error. No new report was saved; credentials and API payloads are not logged.", file=sys.stderr)
    finally:
        if session is not None:
            session.close()
    return 1


if __name__ == "__main__":
    sys.exit(main())
