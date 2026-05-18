import httpx
from typing import List, Dict
from app.models.scan import Vulnerability, Severity

OSV_API = "https://api.osv.dev/v1"

SEVERITY_MAP = {
    "CRITICAL": Severity.critical,
    "HIGH": Severity.high,
    "MEDIUM": Severity.medium,
    "LOW": Severity.low,
}

ECOSYSTEM_MAP = {
    "npm": "npm",
    "pip": "PyPI",
    "pypi": "PyPI",
    "maven": "Maven",
    "cargo": "crates.io",
    "go": "Go",
    "rubygems": "RubyGems",
    "nuget": "NuGet",
}


async def query_osv(name: str, version: str, ecosystem: str) -> List[Vulnerability]:
    eco = ECOSYSTEM_MAP.get(ecosystem.lower(), ecosystem)
    payload = {
        "version": version,
        "package": {"name": name, "ecosystem": eco}
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(f"{OSV_API}/query", json=payload)
            if resp.status_code != 200:
                return []
            data = resp.json()
    except Exception:
        return []

    vulns = []
    for vuln in data.get("vulns", []):
        sev = Severity.none
        cvss = None
        severity_list = vuln.get("severity", [])
        if severity_list:
            for s in severity_list:
                if s.get("type") == "CVSS_V3":
                    score_str = s.get("score", "")
                    try:
                        cvss = float(score_str.split("/")[0]) if "/" in score_str else None
                        if cvss:
                            if cvss >= 9.0: sev = Severity.critical
                            elif cvss >= 7.0: sev = Severity.high
                            elif cvss >= 4.0: sev = Severity.medium
                            else: sev = Severity.low
                    except: pass

        if sev == Severity.none:
            db_sev = vuln.get("database_specific", {}).get("severity", "")
            sev = SEVERITY_MAP.get(db_sev.upper(), Severity.medium)

        affected = vuln.get("affected", [{}])
        ranges_str = version
        fixed = None
        for aff in affected:
            for rng in aff.get("ranges", []):
                for evt in rng.get("events", []):
                    if "fixed" in evt:
                        fixed = evt["fixed"]
                        break

        refs = [r.get("url", "") for r in vuln.get("references", [])[:3] if r.get("url")]

        vulns.append(Vulnerability(
            id=vuln.get("id", "UNKNOWN"),
            summary=vuln.get("summary", "No summary available.")[:200],
            severity=sev,
            cvss_score=cvss,
            affected_versions=ranges_str,
            fixed_version=fixed,
            published=vuln.get("published", "")[:10] if vuln.get("published") else None,
            references=refs,
        ))

    return vulns
