# DepWatch

Software supply-chain vulnerability scanner powered by the OSV.dev database.

DepWatch scans project dependencies against a continuously updated database of known vulnerabilities across npm, PyPI, Maven, Cargo, Go, and RubyGems — helping development teams catch vulnerable packages before they ship.

Built by [Njiru Sankar](https://github.com/Jcapalot18) · [LinkedIn](https://linkedin.com/in/njirusankar)

---

## Why this exists

The 2025 Verizon Data Breach Investigations Report found third-party and supply-chain involvement in breaches doubled year-over-year to 30%. Log4Shell, XZ Utils, and Polyfill.io demonstrated how a single vulnerable dependency can compromise thousands of projects. Most teams have no systematic way to check for these vulnerabilities before deploying.

---

## Features

- Scans against OSV.dev — Google's open-source vulnerability database
- Covers npm, PyPI, Maven, Cargo, Go, and RubyGems ecosystems
- Returns severity ratings (Critical, High, Medium, Low), CVSS scores, and fix versions
- Clean REST API for CI/CD integration
- React dashboard with expandable vulnerability detail view
- No accounts, no API keys, no rate limits for reasonable use

---

## API

```bash
curl -X POST https://depwatch-api.onrender.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{
    "project_name": "my-app",
    "dependencies": [
      {"name": "lodash", "version": "4.17.15", "ecosystem": "npm"},
      {"name": "django",  "version": "3.0.0",   "ecosystem": "pypi"}
    ]
  }'
```

---

## Run locally

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Dashboard
cd dashboard
npm install
npm run dev
```

---

## License

Apache 2.0
