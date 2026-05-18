import { useState } from "react"
import axios from "axios"

const API = import.meta.env.VITE_API_URL || ""

const EXAMPLES = {
  npm: `lodash 4.17.15
express 4.18.0
axios 0.21.1
moment 2.29.1`,
  pypi: `django 3.0.0
requests 2.25.0
pillow 8.0.0
flask 1.0.0`,
  mixed: `lodash 4.17.15 npm
django 3.0.0 pypi
axios 0.21.1 npm`,
}

function parseInput(raw, defaultEco) {
  return raw.trim().split("\n")
    .map(l => l.trim()).filter(Boolean)
    .map(line => {
      const parts = line.split(/\s+/)
      if (parts.length >= 3) return { name: parts[0], version: parts[1], ecosystem: parts[2] }
      if (parts.length === 2) return { name: parts[0], version: parts[1], ecosystem: defaultEco }
      return null
    }).filter(Boolean)
}

export default function Scanner({ onResults }) {
  const [input, setInput] = useState("")
  const [eco, setEco] = useState("npm")
  const [project, setProject] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function runScan() {
    const deps = parseInput(input, eco)
    if (!deps.length) { setError("Enter at least one dependency."); return }
    setLoading(true); setError("")
    try {
      const res = await axios.post(`${API}/api/scan`, {
        dependencies: deps,
        project_name: project || undefined
      })
      onResults(res.data)
    } catch (e) {
      setError("Scan failed. Check that the API is reachable.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Dependency Scanner</div>
        <div className="page-sub">Scan your dependencies against the OSV vulnerability database</div>
      </div>

      <div className="two-col" style={{alignItems:"start",gap:"1.5rem"}}>
        <div>
          <div className="card" style={{marginBottom:"1rem"}}>
            <div className="card-header"><span className="card-title">Project</span></div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Project name</label>
                <input className="form-input" placeholder="my-app" value={project} onChange={e=>setProject(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Default ecosystem</label>
                <select className="form-input" value={eco} onChange={e=>setEco(e.target.value)}>
                  <option value="npm">npm</option>
                  <option value="pypi">PyPI</option>
                  <option value="maven">Maven</option>
                  <option value="cargo">Cargo (Rust)</option>
                  <option value="go">Go</option>
                  <option value="rubygems">RubyGems</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><span className="card-title">Quick examples</span></div>
            <div className="card-body" style={{display:"flex",flexDirection:"column",gap:"6px"}}>
              {Object.entries(EXAMPLES).map(([k,v]) => (
                <button key={k} className="btn btn-ghost" style={{justifyContent:"flex-start",width:"100%"}} onClick={() => { setInput(v); setEco(k === "pypi" ? "pypi" : "npm") }}>
                  {k === "mixed" ? "Mixed ecosystems" : k === "pypi" ? "Python packages" : "Node packages"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">Dependencies</span>
              <span style={{fontSize:"11px",color:"var(--text3)",fontFamily:"var(--mono)"}}>name version [ecosystem]</span>
            </div>
            <div className="card-body">
              <div className="form-group">
                <textarea
                  className="form-input"
                  style={{minHeight:"200px"}}
                  placeholder={"lodash 4.17.15\nexpress 4.18.0\naxios 0.21.1"}
                  value={input}
                  onChange={e=>setInput(e.target.value)}
                />
              </div>
              {error && <div className="alert alert-danger" style={{marginBottom:"1rem"}}>{error}</div>}
              <button className="btn btn-primary" style={{width:"100%",justifyContent:"center"}} onClick={runScan} disabled={loading}>
                {loading ? <><div className="spinner"/>Scanning...</> : "Run Scan"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <hr className="divider"/>

      <div className="card">
        <div className="card-header"><span className="card-title">API usage</span></div>
        <div className="card-body">
          <div className="terminal">
<span className="term-comment"># Scan dependencies via REST API</span>
{`curl -X POST https://depwatch-api.onrender.com/api/scan \\
  -H "Content-Type: application/json" \\
  -d '{
    "project_name": "my-app",
    "dependencies": [
      {"name": "lodash", "version": "4.17.15", "ecosystem": "npm"},
      {"name": "django",  "version": "3.0.0",   "ecosystem": "pypi"}
    ]
  }'`}
</div>
        </div>
      </div>
    </div>
  )
}
