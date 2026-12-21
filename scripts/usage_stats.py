"""Maintainer-only report from public aggregate analytics and GitHub release assets.

Never imported or called by the Home Assistant integration.
"""
from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from urllib.request import Request, urlopen

HA_URL = "https://analytics.home-assistant.io/custom_integrations.json"
GH_URL = "https://api.github.com/repos/Quevinsta/home-assistant-nl-radio/releases"
DOMAIN = "nl_radio"


def count(value):
    return value if type(value) is int and value >= 0 else None


def get_json(url, *, github=False):
    headers = {"Accept": "application/json", "User-Agent": "Quevinsta-NL-Radio-usage-report"}
    if github and (token := os.environ.get("GH_TOKEN")):
        headers["Authorization"] = f"Bearer {token}"
    with urlopen(Request(url, headers=headers), timeout=30) as response:
        return json.load(response)


def analytics(data):
    if not isinstance(data, dict):
        raise ValueError("Unexpected Home Assistant analytics format")
    entry = data.get(DOMAIN)
    if entry is None:
        return None, {}
    if not isinstance(entry, dict):
        raise ValueError("Unexpected domain format")
    versions = entry.get("versions", {})
    if not isinstance(versions, dict):
        raise ValueError("Unexpected analytics versions format")
    return count(entry.get("total")), {str(k): count(v) for k, v in versions.items()}


def release_counts(releases):
    """Count every attached asset separately; repository archives are not assets."""
    result = {}
    seen = set()
    for release in releases:
        if release.get("draft") or release.get("id") in seen:
            continue
        if release.get("id") is not None:
            seen.add(release["id"])
        tag = release["tag_name"]
        assets = release.get("assets", [])
        counts = {asset["name"]: count(asset.get("download_count")) for asset in assets}
        total = sum(counts.values()) if counts and all(v is not None for v in counts.values()) else None
        result[tag] = {"downloads": total, "assets": counts}
    return result


def fetch_releases():
    releases = []
    for page in range(1, 101):
        batch = get_json(f"{GH_URL}?per_page=100&page={page}", github=True)
        if not isinstance(batch, list):
            raise ValueError("Unexpected GitHub releases format")
        releases.extend(batch)
        if len(batch) < 100:
            return release_counts(releases)
    raise ValueError("GitHub release pagination exceeded limit; totals may be incomplete")


def normalize_version(version):
    return version.removeprefix("v")


def fmt(value):
    return "—" if value is None else str(value)


def cell(value):
    return str(value).replace("|", "&#124;").replace("\n", " ").replace("<", "&lt;").replace(">", "&gt;")


def report(total, versions, releases, *, errors=(), now=None):
    """A missing entry is unknown, not zero; downloads are never called installs."""
    now = now or datetime.now(timezone.utc)
    normalized = {normalize_version(k): v for k, v in versions.items()}
    downloads = [r["downloads"] for r in releases.values() if r["downloads"] is not None]
    lines = [
        "# NL Radio — usage statistics",
        "",
        f"Retrieved: {now.isoformat(timespec='seconds')}",
        "",
        f"- Reported Home Assistant installations (opt-in): **{fmt(total)}**",
        f"- Measured GitHub release-asset downloads: **{fmt(sum(downloads) if downloads else None)}**",
        "",
        "These metrics are not equivalent. Analytics covers participating Home Assistant installations only.",
        "GitHub counts downloads of attached release assets, including repeat downloads and updates.",
        "GitHub does not expose a count for automatic source archives / individual repository files.",
        "An em dash means not reported or not measurable, not zero. Older releases without assets are not included in the download sum.",
        "",
        "| Version | Reported installations | Measured asset downloads |",
        "| --- | ---: | ---: |",
    ]
    tags = {normalize_version(k): k for k in releases}
    for ver in [*tags, *sorted(set(normalized) - set(tags), reverse=True)]:
        row = releases.get(tags.get(ver), {})
        lines.append(f"| {cell(ver)} | {fmt(normalized.get(ver))} | {fmt(row.get('downloads'))} |")
    if not normalized and not tags:
        lines.append("| — | — | — |")
    if errors:
        lines.extend(["", "## Source warnings", *[f"- {cell(e)}" for e in errors]])
    lines.extend(["", f"Sources: [Home Assistant Analytics]({HA_URL}) · [GitHub Releases]({GH_URL}).", ""])
    return "\n".join(lines)


def main():
    errors = []
    try:
        total, versions = analytics(get_json(HA_URL))
        if total is None:
            errors.append("No total reported for nl_radio in Home Assistant Analytics.")
    except (OSError, ValueError, TypeError):
        total, versions = None, {}
        errors.append("Home Assistant Analytics unavailable or unexpected format.")
    try:
        releases = fetch_releases()
    except (OSError, ValueError, TypeError, KeyError, AttributeError):
        releases = {}
        errors.append("GitHub release counts unavailable or unexpected format.")
    print(report(total, versions, releases, errors=errors))


if __name__ == "__main__":
    main()
