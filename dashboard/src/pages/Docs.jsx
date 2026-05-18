export default function Docs() {
  return (
    <div className="page" style={{maxWidth:"760px"}}>
      <div className="page-header">
        <div className="page-title">Documentation</div>
        <div className="page-sub">DepWatch API reference and integration guide</div>
      </div>

      <div className="card" style={{marginBottom:"1rem"}}>
        <div className="card-header"><span className="card-title">Overview</span></div>
        <div className="card-body" style={{color:"var(--text2)",lineHeight:"1.8",fontSize:"13px"}}>
          <p style={{marginBottom:"12px"}}>DepWatch scans software dependencies against the <a href="https://osv.dev" target="_blank" style={{color:"var(--blue)"}}>OSV (Open Source Vulnerabilities)</a> database — a free, open-source vulnerability database maintained by Google covering npm, PyPI, Maven, Cargo, Go, RubyGems, and more.</p>
          <p style={{marginBottom:"12px"}}>Supply chain attacks doubled year-over-year in 2025 (Verizon DBIR). DepWatch gives development teams a fast, dependency-free way to check for known vulnerabilities before shipping.</p>
          <p>Built by <a href="https://github.com/Jcapalot18" target="_blank" style={{color:"var(--blue)"}}>Njiru Sankar</a> — Cybersecurity & Information Systems, CUNY College of Staten Island.</p>
        </div>
      </div>

      <div className="card" style={{marginBottom:"1rem"}}>
        <div className="card-header"><span className="card-title">POST /api/scan</span></div>
        <div className="card-body">
          <div style={{fontSize:"13px",color:"var(--text2)",marginBottom:"12px"}}>Scan a list of dependencies and return vulnerability findings from OSV.dev.</div>
          <div style={{fontSize:"11px",color:"var(--text3)",fontFamily:"var(--mono)",textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:"6px"}}>Request body</div>
          <div className="terminal">{`{
  "project_name": "my-app",       // optional
  "dependencies": [
    {
      "name": "lodash",
      "version": "4.17.15",
      "ecosystem": "npm"           // npm | pypi | maven | cargo | go | rubygems
    }
  ]
}`}</div>
          <div style={{fontSize:"11px",color:"var(--text3)",fontFamily:"var(--mono)",textTransform:"uppercase",letterSpacing:"0.8px",margin:"12px 0 6px"}}>Response</div>
          <div className="terminal">{`{
  "project_name": "my-app",
  "total_dependencies": 1,
  "vulnerable_count": 1,
  "critical_count": 0,
  "high_count": 1,
  "medium_count": 0,
  "low_count": 0,
  "risk_score": 25,
  "results": [
    {
      "dependency": { "name": "lodash", "version": "4.17.15", "ecosystem": "npm" },
      "safe": false,
      "risk_score": 25,
      "vulnerabilities": [
        {
          "id": "GHSA-jf85-cpcp-j695",
          "summary": "Prototype Pollution in lodash",
          "severity": "high",
          "cvss_score": 7.4,
          "fixed_version": "4.17.21",
          "published": "2021-02-15",
          "references": ["https://github.com/..."]
        }
      ]
    }
  ]
}`}</div>
        </div>
      </div>

      <div className="card" style={{marginBottom:"1rem"}}>
        <div className="card-header"><span className="card-title">Supported ecosystems</span></div>
        <div className="card-body">
          <table className="table">
            <thead><tr><th>Ecosystem</th><th>Value</th><th>Example</th></tr></thead>
            <tbody>
              {[
                ["npm","npm","lodash 4.17.15 npm"],
                ["PyPI","pypi","django 3.0.0 pypi"],
                ["Maven","maven","log4j-core 2.14.1 maven"],
                ["Cargo","cargo","tokio 1.0.0 cargo"],
                ["Go","go","golang.org/x/net go"],
                ["RubyGems","rubygems","rails 6.0.0 rubygems"],
              ].map(([name,val,ex]) => (
                <tr key={val}>
                  <td style={{fontFamily:"var(--mono)",fontSize:"13px"}}>{name}</td>
                  <td><span className="sev sev-none">{val}</span></td>
                  <td style={{fontFamily:"var(--mono)",fontSize:"12px",color:"var(--text3)"}}>{ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Self-host</span></div>
        <div className="card-body">
          <div className="terminal">
<span className="term-comment"># Clone and run locally</span>
git clone https://github.com/Jcapalot18/depwatch.git
cd depwatch/backend
pip install -r requirements.txt
uvicorn app.main:app --reload

<span className="term-comment"># Dashboard</span>
cd ../dashboard && npm install && npm run dev</div>
        </div>
      </div>
    </div>
  )
}
