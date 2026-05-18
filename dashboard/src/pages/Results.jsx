import { useState } from "react"

function sevColor(s) {
  return { critical:"var(--red)", high:"var(--orange)", medium:"var(--yellow)", low:"var(--blue)", none:"var(--text3)" }[s] || "var(--text3)"
}

function RiskBar({ score }) {
  const color = score >= 70 ? "var(--red)" : score >= 40 ? "var(--orange)" : score >= 20 ? "var(--yellow)" : "var(--green)"
  return (
    <div className="risk-wrap" style={{width:"80px"}}>
      <div className="risk-bar" style={{width:`${score}%`,background:color}}/>
    </div>
  )
}

function VulnItem({ v }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="vuln-item">
      <div className="vuln-header" onClick={() => setOpen(o=>!o)}>
        <span className={`sev sev-${v.severity}`}>{v.severity}</span>
        <span className="vuln-id">{v.id}</span>
        <span className="vuln-summary">{v.summary}</span>
        {v.cvss_score && <span style={{fontFamily:"var(--mono)",fontSize:"11px",color:"var(--text3)",flexShrink:0}}>{v.cvss_score.toFixed(1)}</span>}
        <span style={{color:"var(--text3)",fontSize:"12px",flexShrink:0}}>{open?"−":"+"}</span>
      </div>
      <div className={`vuln-body ${open?"open":""}`}>
        {v.fixed_version && <div className="vuln-row"><span className="vuln-key">fixed in</span><span className="vuln-val fixed">{v.fixed_version}</span></div>}
        {v.published && <div className="vuln-row"><span className="vuln-key">published</span><span className="vuln-val">{v.published}</span></div>}
        <div className="vuln-row"><span className="vuln-key">affected</span><span className="vuln-val">{v.affected_versions}</span></div>
        {v.references.map(r => (
          <div key={r} className="vuln-row"><span className="vuln-key">reference</span><a href={r} target="_blank" className="vuln-val ref">{r.substring(0,60)}{r.length>60?"...":""}</a></div>
        ))}
      </div>
    </div>
  )
}

function DepRow({ result }) {
  const [open, setOpen] = useState(false)
  const score = result.risk_score
  const color = sevColor(result.vulnerabilities[0]?.severity || "none")
  return (
    <>
      <tr style={{cursor:result.vulnerabilities.length?"pointer":"default"}} onClick={() => result.vulnerabilities.length && setOpen(o=>!o)}>
        <td>
          <div className="pkg-name">{result.dependency.name}</div>
          <div className="pkg-eco">{result.dependency.ecosystem}</div>
        </td>
        <td><span className="pkg-version">{result.dependency.version}</span></td>
        <td>
          {result.vulnerabilities.length > 0
            ? <span style={{fontFamily:"var(--mono)",fontSize:"12px",color}}>{result.vulnerabilities.length} vuln{result.vulnerabilities.length>1?"s":""}</span>
            : <span style={{fontFamily:"var(--mono)",fontSize:"12px",color:"var(--green)"}}>clean</span>}
        </td>
        <td><RiskBar score={score}/></td>
        <td><span style={{fontFamily:"var(--mono)",fontSize:"12px",color:score>0?sevColor(result.vulnerabilities[0]?.severity||"none"):"var(--green)"}}>{score}</span></td>
        <td>{result.vulnerabilities.length > 0 && <span style={{color:"var(--text3)",fontSize:"12px"}}>{open?"collapse":"expand"}</span>}</td>
      </tr>
      {open && result.vulnerabilities.length > 0 && (
        <tr>
          <td colSpan={6} style={{padding:"8px 16px",background:"var(--bg3)"}}>
            {result.vulnerabilities.map(v => <VulnItem key={v.id} v={v}/>)}
          </td>
        </tr>
      )}
    </>
  )
}

export default function Results({ data, onBack }) {
  if (!data) return (
    <div className="page">
      <div style={{textAlign:"center",padding:"4rem",color:"var(--text3)"}}>
        No scan results yet. <span style={{color:"var(--green)",cursor:"pointer"}} onClick={onBack}>Run a scan</span>
      </div>
    </div>
  )

  const riskColor = data.risk_score >= 70 ? "var(--red)" : data.risk_score >= 40 ? "var(--orange)" : data.risk_score >= 20 ? "var(--yellow)" : "var(--green)"

  return (
    <div className="page">
      <div className="page-header" style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div>
          <div className="page-title">{data.project_name || "Scan Results"}</div>
          <div className="page-sub">{data.total_dependencies} dependencies scanned via OSV.dev</div>
        </div>
        <button className="btn btn-ghost" onClick={onBack}>New scan</button>
      </div>

      <div className="stats-row">
        <div className="stat">
          <div className="stat-label">Risk score</div>
          <div className="stat-value" style={{color:riskColor}}>{data.risk_score}</div>
          <div className="stat-sub">out of 100</div>
        </div>
        <div className="stat">
          <div className="stat-label">Scanned</div>
          <div className="stat-value c-muted">{data.total_dependencies}</div>
          <div className="stat-sub">packages</div>
        </div>
        <div className="stat">
          <div className="stat-label">Vulnerable</div>
          <div className="stat-value" style={{color:data.vulnerable_count>0?"var(--red)":"var(--green)"}}>{data.vulnerable_count}</div>
          <div className="stat-sub">packages</div>
        </div>
        <div className="stat">
          <div className="stat-label">Critical</div>
          <div className="stat-value c-red">{data.critical_count}</div>
          <div className="stat-sub">findings</div>
        </div>
        <div className="stat">
          <div className="stat-label">High</div>
          <div className="stat-value c-orange">{data.high_count}</div>
          <div className="stat-sub">findings</div>
        </div>
        <div className="stat">
          <div className="stat-label">Medium</div>
          <div className="stat-value c-yellow">{data.medium_count}</div>
          <div className="stat-sub">findings</div>
        </div>
      </div>

      {data.vulnerable_count === 0 ? (
        <div className="alert alert-success" style={{marginBottom:"1.5rem"}}>All {data.total_dependencies} dependencies are clean. No known vulnerabilities found.</div>
      ) : (
        <div className="alert alert-danger" style={{marginBottom:"1.5rem"}}>{data.vulnerable_count} of {data.total_dependencies} packages have known vulnerabilities. Review findings below.</div>
      )}

      <div className="card">
        <div className="card-header"><span className="card-title">Dependency findings</span></div>
        <table className="table">
          <thead>
            <tr>
              <th>Package</th>
              <th>Version</th>
              <th>Status</th>
              <th>Risk</th>
              <th>Score</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.results.map((r,i) => <DepRow key={i} result={r}/>)}
          </tbody>
        </table>
      </div>
    </div>
  )
}
