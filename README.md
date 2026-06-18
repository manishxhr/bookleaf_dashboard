# BookLeaf — Author Royalty Dashboard & Automated Notifications

**Technical Assignment 2 of 2** · Bubble.io + n8n + OpenAI

Standalone project: all data, docs, scripts, and n8n workflows live in **this folder only**.

**Stack:** Bubble.io · n8n · OpenAI gpt-4o-mini

---

## Project structure

```
bookleaf-royalty-dashboard/
├── data/
│   ├── bookleaf_sample_data.json   # Source dataset (10 authors, 18 books)
│   └── import/                     # Bubble CSV uploads
├── docs/
│   ├── ASSIGNMENT_BRIEF.md         # Requirements summary
│   ├── BUBBLE_SETUP.md             # Step-by-step Bubble guide
│   ├── DATABASE_SCHEMA.md          # Data model
│   ├── INTEGRATION.md              # Bubble ↔ n8n
│   ├── KNOWLEDGE_BASE.md           # Royalty policy + tone (for AI)
│   └── ROYALTY_STATUS_LOGIC.md     # Badge rules
├── n8n/
│   └── royalty-summary-workflow.json
├── prompts/                        # AI prompt templates
└── scripts/                        # CSV + test payload generators
```

The Bubble app itself is built on [bubble.io](https://bubble.io). This repo is your assignment workspace and submission bundle.

---

## Quick start

```bash
cd bookleaf-royalty-dashboard
npm run generate:csv      # Regenerate data/import/*.csv from JSON
npm run generate:payload AUTH003   # Sample n8n test payload
```

1. **Bubble** — follow [`docs/BUBBLE_SETUP.md`](docs/BUBBLE_SETUP.md)
2. **n8n** — import [`n8n/royalty-summary-workflow.json`](n8n/royalty-summary-workflow.json), configure `.env`
3. **Wire integration** — [`docs/INTEGRATION.md`](docs/INTEGRATION.md)

Copy `.env.example` → `.env` and fill in secrets before deploying.

---

## Test credentials

Create these in Bubble after importing data:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bookleaf.com | Admin@123 |
| Author | priya.sharma@email.com | Author@123 |

All author emails in `data/bookleaf_sample_data.json` use password `Author@123`.

---

## Submission checklist

- [ ] Bubble live URL + collaborator access
- [ ] Author + admin test logins
- [ ] Updated `n8n/royalty-summary-workflow.json`
- [ ] README + docs (PDF if required)
- [ ] 3–5 min Loom: author portal → admin trigger → n8n → notification log

---

## Requirements map

| Requirement | Implementation |
|-------------|----------------|
| Author login + data isolation | Bubble privacy rules |
| My Books + royalty overview | `/author` page |
| Green / yellow / red badges | `docs/ROYALTY_STATUS_LOGIC.md` |
| Admin list + filters | `/admin` |
| Trigger royalty summary | n8n webhook from author detail |
| Bulk pending trigger | Admin list workflow |
| Notification log | `/admin/notifications` |
| AI royalty email | n8n + `prompts/` + `docs/KNOWLEDGE_BASE.md` |
| Webhook security | Shared secret (`.env`) |
| Error handling | n8n branches + Bubble Failed status |

Full brief: [`docs/ASSIGNMENT_BRIEF.md`](docs/ASSIGNMENT_BRIEF.md)

---

## 7-day plan

| Day | Focus |
|-----|--------|
| 1 | Bubble data types + CSV import + users |
| 2 | Privacy rules + author portal |
| 3 | Admin pages + royalty badges |
| 4 | Notification log + Bubble API workflows |
| 5 | n8n import + credentials |
| 6 | End-to-end integration + idempotency |
| 7 | Docs, Loom, submission |

---

## Learning notes (for submission)

### What I tried first

_(your notes)_

### What was harder than expected

_(your notes)_

### How I verified privacy rules

_(your notes)_

---

## Documentation index

- [Assignment Brief](docs/ASSIGNMENT_BRIEF.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Bubble Setup](docs/BUBBLE_SETUP.md)
- [Integration](docs/INTEGRATION.md)
- [Royalty Status Logic](docs/ROYALTY_STATUS_LOGIC.md)
- [Knowledge Base](docs/KNOWLEDGE_BASE.md)
- [Write-Up](docs/WRITEUP.md)
- [n8n Setup](n8n/README.md)

---

**Confidential — BookLeaf technical assignment. Do not share publicly.**
