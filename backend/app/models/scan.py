from pydantic import BaseModel
from typing import List, Optional
from enum import Enum

class Severity(str, Enum):
    critical = "critical"
    high = "high"
    medium = "medium"
    low = "low"
    none = "none"

class Dependency(BaseModel):
    name: str
    version: str
    ecosystem: str

class Vulnerability(BaseModel):
    id: str
    summary: str
    severity: Severity
    cvss_score: Optional[float] = None
    affected_versions: str
    fixed_version: Optional[str] = None
    published: Optional[str] = None
    references: List[str] = []

class DependencyResult(BaseModel):
    dependency: Dependency
    vulnerabilities: List[Vulnerability] = []
    safe: bool
    risk_score: int

class ScanRequest(BaseModel):
    dependencies: List[Dependency]
    project_name: Optional[str] = None

class ScanResponse(BaseModel):
    project_name: Optional[str]
    total_dependencies: int
    vulnerable_count: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    risk_score: int
    results: List[DependencyResult]
