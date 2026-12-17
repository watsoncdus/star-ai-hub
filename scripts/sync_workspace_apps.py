#!/usr/bin/env python3
"""Sync bundled web-live apps from factory workspace and regenerate catalog-data.js."""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path


HUB_DIR = Path(__file__).resolve().parent.parent
WORKSPACE_ROOT = HUB_DIR.parent
PROJECTS_JSON = HUB_DIR / "projects.json"
CATALOG_JS = HUB_DIR / "catalog-data.js"
APPS_DIR = HUB_DIR / "apps"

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
}


def sync_apps(catalog: dict) -> list[str]:
    synced: list[str] = []
    APPS_DIR.mkdir(parents=True, exist_ok=True)

    for proj in catalog.get("projects", []):
        live_url = str(proj.get("liveUrl") or "").strip()
        if not live_url.startswith("apps/"):
            continue
        parts = Path(live_url).parts
        if len(parts) < 2:
            continue
        slug = parts[1]
        source_dir = WORKSPACE_ROOT / slug
        if not source_dir.exists() or not source_dir.is_dir():
            continue
        dest_dir = APPS_DIR / slug
        if dest_dir.exists():
            shutil.rmtree(dest_dir)
        shutil.copytree(
            source_dir,
            dest_dir,
            ignore=lambda _d, names: [n for n in names if n in EXCLUDED_NAMES],
        )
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


def main() -> int:
    if not PROJECTS_JSON.exists():
        print(f"Error: {PROJECTS_JSON} not found", file=sys.stderr)
        return 1
    catalog = json.loads(PROJECTS_JSON.read_text(encoding="utf-8"))
    synced = sync_apps(catalog)
    write_catalog_fallback_js(catalog)
    print(f"Synced {len(synced)} web app(s): {', '.join(synced) or '(none)'}")
    print(f"Regenerated {CATALOG_JS.name} ({len(catalog.get('projects', []))} projects)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
