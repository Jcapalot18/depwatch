from fastapi import APIRouter
from app.models.scan import ScanRequest, ScanResponse, DependencyResult, Severity
from app.services.osv import query_osv
import asyncio

router = APIRouter()

SEVERITY_SCORES = {
    Severity.critical: 40,
    Severity.high: 25,
    Severity.medium: 10,
    Severity.low: 3,
    Severity.none: 0,
}


@router.post("/scan", response_model=ScanResponse)
async def scan_dependencies(req: ScanRequest):
    tasks = [
        query_osv(dep.name, dep.version, dep.ecosystem)
        for dep in req.dependencies
    ]
    all_vulns = await asyncio.gather(*tasks)

    results = []
    total_score = 0
    critical = high = medium = low = vulnerable = 0

    for dep, vulns in zip(req.dependencies, all_vulns):
        dep_score = 0
        for v in vulns:
            dep_score += SEVERITY_SCORES.get(v.severity, 0)
            if v.severity == Severity.critical: critical += 1
            elif v.severity == Severity.high: high += 1
            elif v.severity == Severity.medium: medium += 1
            elif v.severity == Severity.low: low += 1

        dep_score = min(dep_score, 100)
        total_score += dep_score
        if vulns:
            vulnerable += 1

        results.append(DependencyResult(
            dependency=dep,
            vulnerabilities=vulns,
            safe=len(vulns) == 0,
            risk_score=dep_score,
        ))

    overall = min(int(total_score / max(len(req.dependencies), 1)), 100) if results else 0

    return ScanResponse(
        project_name=req.project_name,
        total_dependencies=len(req.dependencies),
        vulnerable_count=vulnerable,
        critical_count=critical,
        high_count=high,
        medium_count=medium,
        low_count=low,
        risk_score=overall,
        results=sorted(results, key=lambda r: r.risk_score, reverse=True),
    )
