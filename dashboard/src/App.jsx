import { useState } from "react"
import Scanner from "./pages/Scanner"
import Results from "./pages/Results"
import Docs from "./pages/Docs"

export default function App() {
  const [page, setPage] = useState("scanner")
  const [results, setResults] = useState(null)

  function handleResults(data) {
    setResults(data)
    setPage("results")
  }

  return (
    <div>
      <header className="topbar">
        <div className="topbar-logo">
          <span className="topbar-logo-bracket">[</span>
          DepWatch
          <span className="topbar-logo-bracket">]</span>
        </div>
        <nav className="topbar-nav">
          {[["scanner","Scanner"],["results","Results"],["docs","Docs"]].map(([k,v]) => (
            <span key={k} className={`topbar-link ${page===k?"active":""}`} onClick={() => setPage(k)}>{v}</span>
          ))}
        </nav>
        <div className="topbar-right">
          <span className="topbar-badge">OSV.dev</span>
          <a href="https://github.com/Jcapalot18/depwatch" target="_blank" style={{fontSize:"12px",color:"var(--text3)"}}>GitHub</a>
        </div>
      </header>

      {page === "scanner" && <Scanner onResults={handleResults} />}
      {page === "results" && <Results data={results} onBack={() => setPage("scanner")} />}
      {page === "docs" && <Docs />}
    </div>
  )
}
