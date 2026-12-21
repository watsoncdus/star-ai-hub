"""Standalone strict verification suite for Star AI Hub portal (runs locally & in CI)."""

from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from typing import List, Set, Tuple


FORBIDDEN_CATALOG_MARKERS = (
    "YOUR_USERNAME",
    "YOUR_GITHUB_USERNAME",
    "PLACEHOLDER",
    ".example",
)

SAFE_REL_RE = re.compile(r"^[A-Za-z0-9._/-]+(?:\?[A-Za-z0-9._=&%-]*)?(?:#[A-Za-z0-9._-]*)?$")
SHA256_RE = re.compile(r"^[0-9a-fA-F]{64}$")
HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?$")


class _IdParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: Set[str] = set()
        self.duplicates: Set[str] = set()

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, str | None]]) -> None:
        for k, v in attrs:
            if k.lower() == "id" and v:
                dom_id = v.strip()
                if dom_id in self.ids:
                    self.duplicates.add(dom_id)
                self.ids.add(dom_id)


def _is_safe_url(raw: str) -> bool:
    url = raw.strip()
    if not url or "\x00" in url:
        return False
    if url.lower().startswith(("http://", "https://")):
        return True
    if url.startswith("//") or ".." in url or ":" in url:
        return False
    return bool(SAFE_REL_RE.match(url))


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    index_html = (root / "index.html").read_text(encoding="utf-8")
    styles_css = (root / "styles.css").read_text(encoding="utf-8")
    app_js = (root / "app.js").read_text(encoding="utf-8")
    spec = json.loads((root / "spec.json").read_text(encoding="utf-8"))
    raw_projects_text = (root / "projects.json").read_text(encoding="utf-8")
    catalog = json.loads(raw_projects_text)

    # 1. HTML DOM IDs & duplicate check + app.js parity
    parser = _IdParser()
    parser.feed(index_html)
    if parser.duplicates:
        print(f"FAIL: duplicate HTML IDs in index.html: {sorted(parser.duplicates)}")
        return 1

    missing_ids = [d for d in spec.get("required_dom_ids", []) if d not in parser.ids]
    if missing_ids:
        print(f"FAIL: missing required DOM IDs: {missing_ids}")
        return 1

    no_comments = re.sub(r"/\*.*?\*/", "", app_js, flags=re.DOTALL)
    no_comments = re.sub(r"(?m)(^|[^:\\])//.*$", r"\1", no_comments)
    queried_ids = set(re.findall(r"""getElementById\(\s*["'`]([A-Za-z_][\w-]*)["'`]\s*\)""", no_comments))
    missing_from_html = sorted(queried_ids - parser.ids)
    if missing_from_html:
        print(f"FAIL: app.js references DOM IDs absent in index.html: {missing_from_html}")
        return 1

    # 2. Catalog placeholder, schema, URL safety & visual asset validation
    for marker in FORBIDDEN_CATALOG_MARKERS:
        if marker in raw_projects_text:
            print(f"FAIL: forbidden placeholder marker '{marker}' found in projects.json")
            return 1

    projects = catalog.get("projects")
    if not isinstance(projects, list) or not projects:
        print("FAIL: projects.json must contain a non-empty 'projects' array")
        return 1

    seen_ids = set()
    valid_statuses = {"web-live", "released", "beta-waitlist"}
    valid_tiers = {"flagship", "labs", "roadmap"}
    for idx, proj in enumerate(projects):
        if not isinstance(proj, dict):
            print(f"FAIL: project at index {idx} is not an object")
            return 1
        pid = str(proj.get("id") or "").strip()
        if not pid or pid in seen_ids:
            print(f"FAIL: missing or duplicate project id at index {idx}: {pid!r}")
            return 1
        seen_ids.add(pid)
        for req_str in ("name", "shortDesc", "category", "version"):
            if not isinstance(proj.get(req_str), str) or not proj[req_str].strip():
                print(f"FAIL: project '{pid}' missing non-empty string field '{req_str}'")
                return 1
        if "tier" in proj and proj["tier"] not in valid_tiers:
            print(f"FAIL: project '{pid}' has invalid tier '{proj['tier']}'")
            return 1
        if "accent" in proj and proj["accent"] and not HEX_COLOR_RE.match(str(proj["accent"])):
            print(f"FAIL: project '{pid}' has invalid hex accent '{proj['accent']}'")
            return 1
        for list_field in ("platforms", "downloadablePlatforms", "waitlistPlatforms", "tags", "features", "installSteps", "changelog", "screenshots"):
            if list_field in proj and not isinstance(proj[list_field], list):
                print(f"FAIL: project '{pid}' field '{list_field}' must be a list")
                return 1
        if not proj.get("platforms"):
            print(f"FAIL: project '{pid}' must declare at least one platform")
            return 1

        cover = str(proj.get("coverImage") or "").strip()
        if cover:
            if not _is_safe_url(cover):
                print(f"FAIL: unsafe coverImage '{cover}' for '{pid}'")
                return 1
            if not cover.startswith(("http://", "https://")) and not (root / cover).exists():
                print(f"FAIL: coverImage '{cover}' missing on disk for '{pid}'")
                return 1
        for shot in proj.get("screenshots") or []:
            if isinstance(shot, dict) and shot.get("src"):
                ssrc = str(shot["src"]).strip()
                if not _is_safe_url(ssrc):
                    print(f"FAIL: unsafe screenshot src '{ssrc}' for '{pid}'")
                    return 1
                if not ssrc.startswith(("http://", "https://")) and not (root / ssrc).exists():
                    print(f"FAIL: screenshot '{ssrc}' missing on disk for '{pid}'")
                    return 1

        status = proj.get("status")
        if status not in valid_statuses:
            print(f"FAIL: invalid status '{status}' for project '{pid}'")
            return 1
        live_url = str(proj.get("liveUrl") or "").strip()
        if status == "web-live" and not live_url:
            print(f"FAIL: web-live project '{pid}' must define liveUrl")
            return 1
        if live_url:
            if not _is_safe_url(live_url):
                print(f"FAIL: unsafe liveUrl '{live_url}' for project '{pid}'")
                return 1
            if not live_url.startswith(("http://", "https://")) and not (root / live_url).exists():
                print(f"FAIL: bundled liveUrl '{live_url}' for '{pid}' not found on disk")
                return 1

        downloads = proj.get("downloads", [])
        if not isinstance(downloads, list):
            print(f"FAIL: downloads must be a list for project '{pid}'")
            return 1
        if status == "released" and not downloads:
            print(f"FAIL: released project '{pid}' must include at least one download entry")
            return 1
        for dl_idx, dl in enumerate(downloads):
            if not isinstance(dl, dict):
                print(f"FAIL: downloads[{dl_idx}] for '{pid}' must be an object")
                return 1
            for url_key in ("url", "mirrorUrl"):
                uval = str(dl.get(url_key) or "").strip()
                if uval and not _is_safe_url(uval):
                    print(f"FAIL: unsafe {url_key} '{uval}' in '{pid}'")
                    return 1
            if not str(dl.get("url") or "").strip():
                print(f"FAIL: downloads[{dl_idx}] missing url in '{pid}'")
                return 1
            sha = str(dl.get("sha256") or "").strip()
            if sha and not SHA256_RE.match(sha):
                print(f"FAIL: invalid sha256 '{sha}' in '{pid}'")
                return 1

    # 3. Verify catalog/projects/*.json matches projects.json (when catalog/ exists)
    cat_site = root / "catalog" / "site.json"
    cat_projs = root / "catalog" / "projects"
    if cat_site.exists() and cat_projs.exists():
        merged_site = json.loads(cat_site.read_text(encoding="utf-8"))
        merged_items = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(cat_projs.glob("*.json"))]
        merged_items.sort(key=lambda x: (int(x.get("order", 999)) if isinstance(x.get("order"), int) else 999, str(x.get("id", ""))))
        if {"site": merged_site, "projects": merged_items} != catalog:
            print("FAIL: catalog/ is out of sync with projects.json; run scripts/sync_workspace_apps.py")
            return 1

    # 4. Verify catalog-data.js strictly matches projects.json
    catalog_js_path = root / "catalog-data.js"
    if not catalog_js_path.exists():
        print("FAIL: catalog-data.js missing; run scripts/sync_workspace_apps.py")
        return 1
    cat_js_text = catalog_js_path.read_text(encoding="utf-8")
    if "STAR_AI_HUB_CATALOG" not in cat_js_text:
        print("FAIL: catalog-data.js missing STAR_AI_HUB_CATALOG binding")
        return 1
    parsed_fallback = json.loads(cat_js_text[cat_js_text.index("{") : cat_js_text.rindex("}") + 1])
    if parsed_fallback != catalog:
        print("FAIL: catalog-data.js is out of sync with projects.json; run scripts/sync_workspace_apps.py")
        return 1

    # 5. Verify assets, Atom feed.xml, and updates/<id>.json manifests
    if not (root / "assets" / "favicon.svg").exists() or not (root / "assets" / "og-cover.svg").exists():
        print("FAIL: missing assets/favicon.svg or assets/og-cover.svg")
        return 1
    feed_path = root / "feed.xml"
    if not feed_path.exists():
        print("FAIL: feed.xml missing; run scripts/sync_workspace_apps.py")
        return 1
    ET.fromstring(feed_path.read_text(encoding="utf-8"))
    for pid in seen_ids:
        upd_file = root / "updates" / f"{pid}.json"
        if not upd_file.exists():
            print(f"FAIL: missing update manifest updates/{pid}.json")
            return 1
        json.loads(upd_file.read_text(encoding="utf-8"))

    # 6. Verify workflow files exist and stay synchronized
    workflow_live = root / ".github" / "workflows" / "deploy-pages.yml"
    workflow_template = root / "scripts" / "deploy-pages.workflow.yml"
    if not workflow_live.exists() or not workflow_template.exists():
        print("FAIL: missing deploy-pages workflow file(s)")
        return 1
    if workflow_live.read_text(encoding="utf-8").strip() != workflow_template.read_text(encoding="utf-8").strip():
        print("FAIL: .github/workflows/deploy-pages.yml differs from scripts/deploy-pages.workflow.yml")
        return 1
    if "needs.build.result == 'success'" not in workflow_live.read_text(encoding="utf-8"):
        print("FAIL: deploy job missing explicit if: always() && needs.build.result == 'success' guard")
        return 1

    if len(styles_css.strip()) < 500 or len(app_js.strip()) < 500:
        print("FAIL: styles.css or app.js unexpectedly short")
        return 1

    print(
        f"PASS: Star AI Hub verified ({len(spec['required_dom_ids'])} DOM contracts, "
        f"{len(projects)} catalog projects, assets/feeds/CI parity & URL safety OK)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
