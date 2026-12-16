"""Automated verification suite for Star AI Hub portal."""

from __future__ import annotations

import json
import sys
from pathlib import Path


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    index_html = (root / "index.html").read_text(encoding="utf-8")
    styles_css = (root / "styles.css").read_text(encoding="utf-8")
    app_js = (root / "app.js").read_text(encoding="utf-8")
    spec = json.loads((root / "spec.json").read_text(encoding="utf-8"))
    catalog = json.loads((root / "projects.json").read_text(encoding="utf-8"))

    # 1. Verify all spec DOM IDs exist in index.html
    missing_ids = [
        dom_id
        for dom_id in spec.get("required_dom_ids", [])
        if f'id="{dom_id}"' not in index_html
    ]
    if missing_ids:
        print(f"FAIL: missing required DOM IDs: {missing_ids}")
        return 1

    # 2. Verify catalog JSON structure & unique IDs
    projects = catalog.get("projects")
    if not isinstance(projects, list) or not projects:
        print("FAIL: projects.json must contain a non-empty 'projects' array")
        return 1

    seen_ids = set()
    valid_statuses = {"web-live", "released", "beta-waitlist"}
    for idx, proj in enumerate(projects):
        pid = proj.get("id")
        if not pid or pid in seen_ids:
            print(f"FAIL: missing or duplicate project id at index {idx}: {pid!r}")
            return 1
        seen_ids.add(pid)
        if proj.get("status") not in valid_statuses:
            print(f"FAIL: invalid status '{proj.get('status')}' for project '{pid}'")
            return 1
        live_url = str(proj.get("liveUrl") or "").strip()
        if live_url and not live_url.startswith(("http://", "https://")):
            if not (root / live_url).exists():
                print(f"FAIL: bundled liveUrl '{live_url}' for '{pid}' not found on disk")
                return 1

    # 3. Verify offline fallback catalog-data.js & GitHub Actions workflow exist
    catalog_js = root / "catalog-data.js"
    if not catalog_js.exists() or "STAR_AI_HUB_CATALOG" not in catalog_js.read_text(encoding="utf-8"):
        print("FAIL: catalog-data.js missing or invalid; run scripts/sync_workspace_apps.py")
        return 1

    workflow_live = root / ".github" / "workflows" / "deploy-pages.yml"
    workflow_template = root / "scripts" / "deploy-pages.workflow.yml"
    if not workflow_live.exists() and not workflow_template.exists():
        print("FAIL: missing deploy-pages workflow file")
        return 1

    if len(styles_css.strip()) < 500 or len(app_js.strip()) < 500:
        print("FAIL: styles.css or app.js unexpectedly short")
        return 1

    print(
        f"PASS: Star AI Hub verified ({len(spec['required_dom_ids'])} DOM contracts, "
        f"{len(projects)} catalog projects, workflow ready)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
