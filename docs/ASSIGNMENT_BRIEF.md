# Assignment Brief — Royalty Dashboard & Notifications

**BookLeaf Publishing · Technical Assignment 2 of 2**  
**Platform:** Bubble.io + n8n + AI API  
**Duration:** 7 days

This document summarizes requirements for this standalone project. All data lives in `data/` in this repository.

---

## Deliverables

1. **Bubble application** — live URL + editor collaborator access
2. **n8n workflow export** — `n8n/royalty-summary-workflow.json`
3. **Documentation** — README + docs in this folder
4. **Screen recording** — 3–5 min Loom walkthrough

---

## Part A — Bubble Application

### A1. Database
- Import `data/bookleaf_sample_data.json` (10 authors, 18 books)
- Separate Authors, Books, Users, Notification Log
- See [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md)

### A2. Author Portal
- Email/password login (own data only)
- My Books: title, ISBN, genre, status, publication date, MRP, availability
- Royalty overview per book + consolidated totals
- Status badges: green / yellow / red (see [`ROYALTY_STATUS_LOGIC.md`](ROYALTY_STATUS_LOGIC.md))

### A3. Admin Portal
- Author list with filters (city, payout status, name search)
- Author detail with full royalty data
- **Generate & Send Royalty Summary** → n8n webhook
- Bulk trigger for all authors with pending royalties
- Notification log (Success / Failed, timestamp, email content)

### A4. Privacy Rules
- Authors: own data only
- Admins: all data

---

## Part B — n8n Workflow

1. Webhook from Bubble (author ID + log ID)
2. Fetch author data (Bubble Data API or webhook payload)
3. AI generates royalty summary email
4. Log output in Bubble Notification Log (required); optional real email
5. Callback with Success / Failed status

Email must include: greeting, per-book summary, totals, payout timing per [`KNOWLEDGE_BASE.md`](KNOWLEDGE_BASE.md), in-production status, professional closing.

---

## Part C — Integration

- Webhook authentication (shared secret)
- Error handling in n8n and Bubble UI
- Idempotency for duplicate clicks

---

## Evaluation weights

| Criteria | Weight |
|----------|--------|
| Bubble proficiency | 25% |
| n8n workflow design | 25% |
| AI integration & output | 20% |
| Integration quality | 15% |
| Documentation & learning | 15% |

---

**Confidential — do not share publicly.**
