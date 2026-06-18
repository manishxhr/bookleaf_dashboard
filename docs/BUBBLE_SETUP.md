# Bubble Setup Guide

Step-by-step checklist for building the app in Bubble.io. Work in this order.

## Phase 1 — App shell (Day 1)

### 1. Create app

1. Go to [bubble.io](https://bubble.io) → New app → name: `BookLeaf Royalty Dashboard`.
2. Settings → **General** → note your app name for API URLs.

### 2. Option sets

Create under **Data → Option sets**:

| Name | Values |
|------|--------|
| User Role | Author, Admin |
| Notification Status | Pending, Success, Failed |
| Royalty Badge | In Production, Paid Up, Pending, Overdue |
| Author Payout Status | Fully Paid, Pending, Overdue |

### 3. Data types

**Author** — fields per [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md).

**Book** — fields per schema; `author` → Author.

**Notification Log** — fields per schema.

**User** — add fields:
- `role` (User Role)
- `author` (Author)

### 4. Import data

1. **Data → App data → Author → Upload data** → `data/import/authors.csv`
2. **Book → Upload data** → `data/import/books.csv`
3. Link books to authors:
   - Option A: During import, map `author_id` if Bubble offers link-by-text matching to Author’s `author_id`
   - Option B: Backend workflow “Link books” — for each Book where author is empty, search Author where `author_id` = Book’s `author_id` text field (add temporary `author_id` text on Book during import, then set `author` link and delete temp field)

> **Tip:** Add a temporary text field `author_id` on Book for import, then run a one-time API workflow to set `author` = Search Author:first item where author_id = Book's author_id.

### 5. Create users

| Email | Role | Link author |
|-------|------|-------------|
| admin@bookleaf.com | Admin | — |
| (each author email) | Author | matching Author record |

Passwords: `Admin@123` / `Author@123`

App → **Data → Users** → create manually or sign up via UI once, then set role in editor.

---

## Phase 2 — Privacy rules (Day 2)

**Data → Privacy → Author**

| Role | View | Search | Auto-binding |
|------|------|--------|--------------|
| Everyone | No | No | — |
| Author (Current User's role = Author) | Yes if `This Author = Current User's author` | Same | Yes |
| Admin | Yes all | Yes all | Yes |

**Book**

| Role | View | Search |
|------|------|--------|
| Author | `This Book's author = Current User's author` | Same |
| Admin | All | All |

**Notification Log**

| Role | View |
|------|------|
| Author | No |
| Admin | All |

**Test:** Preview as `priya.sharma@email.com` — only 2 books. Switch to `rohit.kapoor@email.com` — different books.

---

## Phase 3 — Pages (Day 2–3)

### Login (`/login`)

- Email + password inputs
- Button: **Log in** → `Log the user in`
- Event: `When Page is loaded` AND `Current User is logged in`:
  - If `Current User's role = Admin` → go to `/admin`
  - Else → go to `/author`

### Author — My Books & Royalties (`/author`)

Single page with two sections (or tabs):

**Repeating group** — data source:
```
Current User's author's Books
```

Columns: title, ISBN, genre, status, publication date, MRP, available_on, copies sold, earned, paid, pending, last payout, **badge** (conditional background per `ROYALTY_STATUS_LOGIC.md`).

**Summary group** (text elements):
```
Total Earned: Current User's author's Books:filtered (status contains Published):each item's total_royalty_earned:sum
```
(same pattern for paid / pending)

### Admin — Author list (`/admin`)

**Repeating group** — `Search for Authors` (sorted by name)

Show: name, city, book count, total earned, total pending, payout status badge.

**Filters:**
- Dropdown city → constrain search `city = dropdown's value`
- Dropdown payout status → custom filter or pre-filtered searches
- Search input → `name contains input's value`

**Button:** `Send summaries to all with pending` → see Phase 5.

Row click → navigate to `/admin/author` with `?id=` or custom state.

### Admin — Author detail (`/admin/author`)

Page type: custom state or URL param `author_id`.

- Same book repeating group as author portal but for selected author
- Button: **Generate & Send Royalty Summary** → workflow below

### Admin — Notification log (`/admin/notifications`)

Repeating group: `Search for Notification Logs` (descending `triggered_at`)

Columns: author name, status, triggered_at, completed_at, email_subject, view body (popup).

Optional: `:do every 5 seconds` refresh while any log has status Pending.

---

## Phase 4 — API & app settings (Day 4)

### Enable API

Settings → **API** → enable Data API and Workflow API.

Generate **API token** (save to `.env` as `BUBBLE_API_TOKEN`).

### App settings (for secrets)

**App → Settings → App settings** (or Option Set / a `Config` data type — one row):

| Key | Value |
|-----|-------|
| webhook_secret | same as `BOOKLEAF_WEBHOOK_SECRET` |
| n8n_webhook_url | your n8n production webhook URL |

Reference in workflows: `App setting webhook_secret` (or search Config:first item).

### API Workflow: `royalty-summary-callback`

**POST**, expose publicly, **ignore privacy rules** (validate secret in workflow).

Parameters (detect in request data):
- `secret` (text)
- `notification_log_id` (text)
- `status` (text: Success | Failed)
- `email_subject` (text)
- `email_body` (text)
- `error_message` (text, optional)

Steps:
1. Only when `request's secret` = App setting webhook_secret
2. Search Notification Log:first item where unique id = notification_log_id
3. Make changes: status, email_subject, email_body, completed_at = current date/time, error_message
4. Return 200 JSON `{ "ok": true }`

---

## Phase 5 — n8n integration workflows (Day 5–6)

### Backend workflow: `trigger_royalty_summary`

Triggered by button on admin author detail.

**Inputs:** `author` (Author), `admin_user` (User)

Steps:

1. **Check idempotency** — Search Notification Log:first item where author = Input author AND status = Pending AND triggered_at > Current date/time - minutes:5  
   → If exists: show alert "Already processing", stop

2. **Create Notification Log**
   - author = Input author
   - triggered_by = Current User
   - status = Pending
   - triggered_at = now
   - idempotency_key = Input author's author_id & "-" & Current date/time:formatted as ISO

3. **API Connector** (or HTTP request plugin) — POST to `n8n_webhook_url`
   ```json
   {
     "author_id": "<author's author_id>",
     "notification_log_id": "<Result of step 2's unique id>",
     "idempotency_key": "<same as log>",
     "secret": "<App setting webhook_secret>"
   }
   ```

4. **Only when HTTP status is not 200** (or on error):
   - Make changes to Notification Log: status = Failed, error_message = "Webhook unreachable"

5. Show message: "Royalty summary started — check Notification Log"

### Bulk trigger workflow

On admin list button:

1. `Search for Authors` → `:filtered` (has at least one book with royalty_pending > 0 and Published)
2. **Schedule API workflow** on list `trigger_royalty_summary` for each item (or recursive backend workflow with `:each item`)

Add 1–2 second delay between calls if using a loop to avoid rate limits.

---

## Phase 6 — Polish (Day 7)

- [ ] Hide admin nav from authors and vice versa
- [ ] Log out button on all pages
- [ ] Loading states on trigger buttons (disable while Pending log exists)
- [ ] Record Loom walkthrough
- [ ] Add BookLeaf collaborator email in Bubble

---

## Checklist before submission

- [ ] 10 authors + 18 books imported and linked
- [ ] Privacy rules verified with 2+ author logins
- [ ] Royalty badges match `ROYALTY_STATUS_LOGIC.md`
- [ ] Single + bulk trigger work
- [ ] Notification log updates from n8n callback
- [ ] n8n workflow JSON exported to `n8n/`
- [ ] README updated with live URLs and credentials
