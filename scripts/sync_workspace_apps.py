#!/usr/bin/env python3
"""Merge multi-machine catalog/, sync web-live apps, generate feed.xml & updates/*.json."""

from __future__ import annotations

import json
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape


HUB_DIR = Path(__file__).resolve().parent.parent
WORKSPACE_ROOT = HUB_DIR.parent
CATALOG_DIR = HUB_DIR / "catalog"
SITE_JSON = CATALOG_DIR / "site.json"
CATALOG_PROJECTS_DIR = CATALOG_DIR / "projects"
PROJECTS_JSON = HUB_DIR / "projects.json"
CATALOG_JS = HUB_DIR / "catalog-data.js"
FEED_XML = HUB_DIR / "feed.xml"
UPDATES_DIR = HUB_DIR / "updates"
APPS_DIR = HUB_DIR / "apps"
SAFE_SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9_-]*$")

EXCLUDED_NAMES = {
    ".git",
    "tests",
    "__pycache__",
    ".DS_Store",
    "SPEC.md",
    "spec.json",
    "README.md",
    "BUILD_RECEIPT.json",
    "FAILURE_REPORT.md",
    "DELIVERY_NOTE.md",
    "preview.png",
}

BACK_BAR_MARKER = "<!-- star-ai-hub-nav -->"
BACK_BAR_SNIPPET = (
    f'{BACK_BAR_MARKER}\n'
    '<div style="background:#0f172a;color:#f8fafc;padding:8px 16px;font-family:-apple-system,BlinkMacSystemFont,\'PingFang SC\',sans-serif;'
    'font-size:13px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">'
    '<a href="../../index.html" style="color:#93c5fd;text-decoration:none;font-weight:600;">← 返回 Star AI Hub 门户</a>'
    '<span style="color:#cbd5e1;">由 Web Software Factory 自动构建 · 纯本地离线运行</span>'
    '</div>\n'
)


def merge_catalog_from_dir() -> dict:
    """Deterministically merge catalog/site.json + catalog/projects/*.json if present."""
    if SITE_JSON.exists() and CATALOG_PROJECTS_DIR.exists():
        site = json.loads(SITE_JSON.read_text(encoding="utf-8"))
        items = []
        for pfile in sorted(CATALOG_PROJECTS_DIR.glob("*.json")):
            obj = json.loads(pfile.read_text(encoding="utf-8"))
            if not isinstance(obj, dict) or not str(obj.get("id") or "").strip():
                raise ValueError(f"Invalid project catalog file: {pfile}")
            items.append(obj)
        items.sort(key=lambda x: (int(x.get("order", 999)) if isinstance(x.get("order"), int) else 999, str(x.get("id", ""))))
        catalog = {"site": site, "projects": items}
        PROJECTS_JSON.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return catalog
    return json.loads(PROJECTS_JSON.read_text(encoding="utf-8"))


def _inject_back_bar(index_html: Path) -> None:
    if not index_html.exists():
        return
    text = index_html.read_text(encoding="utf-8")
    if BACK_BAR_MARKER in text:
        return
    match = re.search(r"<body[^>]*>", text, flags=re.I)
    if not match:
        return
    pos = match.end()
    updated = text[:pos] + "\n" + BACK_BAR_SNIPPET + text[pos:]
    index_html.write_text(updated, encoding="utf-8")


def sync_apps(catalog: dict) -> list[str]:
    synced: list[str] = []
    APPS_DIR.mkdir(parents=True, exist_ok=True)
    hub_resolved = HUB_DIR.resolve()
    ws_resolved = WORKSPACE_ROOT.resolve()
    apps_resolved = APPS_DIR.resolve()

    for proj in catalog.get("projects", []):
        live_url = str(proj.get("liveUrl") or "").strip()
        if not live_url.startswith("apps/"):
            continue
        parts = Path(live_url).parts
        if len(parts) < 2:
            continue
        slug = parts[1]
        if not SAFE_SLUG_RE.match(slug):
            raise ValueError(f"Unsafe app slug in liveUrl '{live_url}': '{slug}'")
        source_dir = (WORKSPACE_ROOT / slug).resolve()
        try:
            source_dir.relative_to(ws_resolved)
        except ValueError as exc:
            raise ValueError(f"Source app path escapes workspace root: {source_dir}") from exc
        if source_dir == hub_resolved:
            raise ValueError(f"Refusing to recursively sync hub directory into itself: {slug}")
        if not source_dir.exists() or not source_dir.is_dir():
            # Still ensure already-copied sub-app gets the back-to-hub bar
            _inject_back_bar(APPS_DIR / slug / "index.html")
            continue
        dest_dir = (APPS_DIR / slug).resolve()
        try:
            dest_dir.relative_to(apps_resolved)
        except ValueError as exc:
            raise ValueError(f"Destination path escapes apps directory: {dest_dir}") from exc
        if dest_dir == apps_resolved:
            raise ValueError("Refusing to overwrite apps root directory.")
        if dest_dir.exists():
            shutil.rmtree(dest_dir)
        shutil.copytree(
            source_dir,
            dest_dir,
            ignore=lambda _d, names: [n for n in names if n in EXCLUDED_NAMES],
        )
        _inject_back_bar(dest_dir / "index.html")
        synced.append(slug)
    return synced


def write_catalog_fallback_js(catalog: dict) -> None:
    payload = json.dumps(catalog, ensure_ascii=False, indent=2)
    content = (
        "// Auto-generated from projects.json by scripts/sync_workspace_apps.py\n"
        "// Enables offline file:// browsing without CORS errors.\n"
        f"window.STAR_AI_HUB_CATALOG = {payload};\n"
    )
    CATALOG_JS.write_text(content, encoding="utf-8")


def write_updates_and_feed(catalog: dict) -> None:
    site = catalog.get("site") or {}
    base_url = str(site.get("baseUrl") or "https://watsoncdus.github.io/star-ai-hub/").rstrip("/") + "/"
    site_name = str(site.get("name") or "Star AI Hub")
    projects = catalog.get("projects") or []

    UPDATES_DIR.mkdir(parents=True, exist_ok=True)
    # Remove stale update files for removed projects
    valid_files = {f"{p['id']}.json" for p in projects if p.get("id")}
    for old_f in UPDATES_DIR.glob("*.json"):
        if old_f.name not in valid_files:
            old_f.unlink()

    dates = [str(p.get("updatedAt") or "2026-12-16") for p in projects]
    latest_date = max(dates) if dates else datetime.now(timezone.utc).strftime("%Y-%m-%d")

    entries_xml = []
    for proj in projects:
        pid = str(proj.get("id") or "").strip()
        if not pid or not SAFE_SLUG_RE.match(pid):
            continue
        upd_payload = {
            "id": pid,
            "name": proj.get("name", pid),
            "version": proj.get("version", ""),
            "status": proj.get("status", ""),
            "updatedAt": proj.get("updatedAt", latest_date),
            "downloadablePlatforms": proj.get("downloadablePlatforms", []),
            "waitlistPlatforms": proj.get("waitlistPlatforms", []),
            "downloads": proj.get("downloads", []),
            "changelog": proj.get("changelog", []),
            "detailUrl": f"{base_url}?app={pid}",
        }
        (UPDATES_DIR / f"{pid}.json").write_text(
            json.dumps(upd_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        updated_iso = f"{upd_payload['updatedAt']}T00:00:00Z" if len(str(upd_payload["updatedAt"])) == 10 else str(upd_payload["updatedAt"])
        summary = str(proj.get("shortDesc") or "")
        entries_xml.append(
            "  <entry>\n"
            f"    <id>{xml_escape(base_url + '?app=' + pid + '&v=' + str(proj.get('version', '')))}</id>\n"
            f"    <title>{xml_escape(str(proj.get('name', pid)) + ' ' + str(proj.get('version', '')))}</title>\n"
            f"    <link href=\"{xml_escape(base_url + '?app=' + pid)}\" />\n"
            f"    <updated>{xml_escape(updated_iso)}</updated>\n"
            f"    <summary>{xml_escape(summary)}</summary>\n"
            "  </entry>"
        )

    feed_text = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<feed xmlns="http://www.w3.org/2005/Atom">\n'
        f"  <id>{xml_escape(base_url + 'feed.xml')}</id>\n"
        f"  <title>{xml_escape(site_name)} — 产品更新订阅</title>\n"
        f'  <link href="{xml_escape(base_url)}" />\n'
        f'  <link rel="self" href="{xml_escape(base_url + "feed.xml")}" />\n'
        f"  <updated>{xml_escape(latest_date + 'T00:00:00Z')}</updated>\n"
        + "\n".join(entries_xml)
        + "\n</feed>\n"
    )
    FEED_XML.write_text(feed_text, encoding="utf-8")


def main() -> int:
    if not PROJECTS_JSON.exists() and not SITE_JSON.exists():
        print(f"Error: {PROJECTS_JSON} not found", file=sys.stderr)
        return 1
    catalog = merge_catalog_from_dir()
    synced = sync_apps(catalog)
    write_catalog_fallback_js(catalog)
    write_updates_and_feed(catalog)
    print(f"Synced {len(synced)} web app(s): {', '.join(synced) or '(none)'}")
    print(f"Regenerated projects.json, {CATALOG_JS.name}, {FEED_XML.name}, and updates/*.json ({len(catalog.get('projects', []))} projects)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
