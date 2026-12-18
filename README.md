# ClauseForge — AI Contract Risk Scanner

**Live demo:** https://clauseforge-iota.vercel.app/

Never sign blind again. Paste any contract, terms of service or agreement and ClauseForge scans it **100% in your browser** (nothing is uploaded) and explains the risk in plain English.

## Features
- **Risk score 0–100** with a plain-English verdict
- **Flagged clauses** across 12 categories: auto-renewal, termination, liability, intellectual property, payment & fees, confidentiality, disputes & law, non-compete, data & privacy, indemnity, changes to terms, deadlines
- Each clause shows *why* it matters, danger flags (e.g. "unlimited", "without notice", "you give up a right") and a negotiation tip
- **Missing-protection checklist** — termination notice, liability cap, refund policy, IP ownership, data deletion and more
- **Money / percentages / dates / time limits** automatically extracted
- Readability score, reading time, plain-English summary
- **"Ask before you sign"** question list generated from the findings
- 3 built-in samples (risky freelance contract, SaaS terms, fair agreement), copy/download report, recent-scan history on your device
- Filter flagged clauses by severity or category

> Educational tool only — not legal advice. For important contracts, talk to a qualified lawyer.

## Tech stack
Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS. Fully client-side NLP rule engine — no API keys, no backend, no sign-up.

## Run locally
```bash
npm install
npm run dev
# open http://localhost:3000
```

Built in public by [Dilawar Ayaz](https://github.com/dilawarayaz) — Day 49 of building a unique tool every day.
