# Bubble Database Schema

## Overview

The Bubble database mirrors the relational structure in `data/bookleaf_sample_data.json`. Royalty figures are stored **on each Book** (denormalized), matching the provided dataset. A separate `RoyaltyRecord` type is not needed for this assignment.

```
User (1) ──► (0..1) Author (1) ──► (*) Book
User (admin) ──► (*) Notification Log ──► (1) Author
```

## Data types

### User (built-in, extended)

| Field | Type | Notes |
|-------|------|-------|
| email | text | Login |
| password | — | Bubble built-in |
| role | Option Set `User Role` | `Author` \| `Admin` |
| author | Author | Link; only set for author users |

### Author

| Field | Type | Notes |
|-------|------|-------|
| author_id | text | Unique; `AUTH001`… from CSV |
| name | text | |
| email | text | Matches user email |
| phone | text | |
| city | text | Admin filter |
| joined_date | date | |

**Optional computed fields** (can use dynamic expressions instead):
- `total_royalty_earned` — sum of linked books’ `total_royalty_earned` (published only)
- `total_royalty_pending` — sum of `royalty_pending`
- `payout_status` — Option Set derived from books (see `ROYALTY_STATUS_LOGIC.md`)

### Book

| Field | Type | Notes |
|-------|------|-------|
| book_id | text | Unique; `BK001`… |
| author | Author | Parent link |
| title | text | |
| isbn | text | |
| genre | text | |
| status | text or Option Set | e.g. `Published & Live`, `In Production - Cover Design` |
| publication_date | date | Optional |
| mrp | number | Optional (in-production books) |
| author_royalty_per_copy | number | Optional |
| total_copies_sold | number | Default 0 |
| total_royalty_earned | number | Default 0 |
| royalty_paid | number | Default 0 |
| royalty_pending | number | Default 0 |
| last_royalty_payout_date | date | Optional |
| print_partner | text | Optional |
| available_on | text | Semicolon-separated platforms from import; or list of texts |

### Notification Log

| Field | Type | Notes |
|-------|------|-------|
| author | Author | |
| triggered_by | User | Admin who clicked |
| status | Option Set | `Pending` \| `Success` \| `Failed` |
| email_subject | text | AI output |
| email_body | text | AI output (required deliverable) |
| triggered_at | date | On button click |
| completed_at | date | n8n callback |
| error_message | text | If failed |
| idempotency_key | text | Prevent duplicate sends |

## Option sets

### User Role
- `Author`
- `Admin`

### Notification Status
- `Pending`
- `Success`
- `Failed`

### Royalty Badge (per book UI)
- `Paid Up` (green)
- `Pending` (yellow)
- `Overdue` (red)
- `In Production` (gray)

### Author Payout Status (admin filter)
- `Fully Paid`
- `Pending`
- `Overdue`

## Why this structure

1. **Matches the dataset** — Import CSVs map 1:1 to Author and Book fields.
2. **Simple privacy rules** — Authors filter `Book's author = Current User's author`.
3. **n8n-friendly** — Fetch author by `author_id`, constrain books by author link.
4. **Clear relationships** — Author owns many Books; royalty fields live on each Book for simple queries and CSV import.

## Import order

1. Create data types and option sets in Bubble.
2. Import `data/import/authors.csv` → Author.
3. Import `data/import/books.csv` → Book (map `author_id` column to Author link **after** import via bulk update, or use Bubble’s “link by field” if available).
4. Create User accounts (10 authors + 1 admin) and link each author user to their Author record.

See [`BUBBLE_SETUP.md`](BUBBLE_SETUP.md) for step-by-step instructions.

## Test accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bookleaf.com | Admin@123 |
| Author | priya.sharma@email.com | Author@123 |

All author emails from `data/bookleaf_sample_data.json` use password `Author@123`.
