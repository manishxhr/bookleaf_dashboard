# Royalty Status Logic

Document this logic in your submission — reviewers will test with authors who have overdue, pending, and in-production books.

## Per-book badge

Evaluate in order (first match wins):

| Badge | Color | Condition |
|-------|-------|-----------|
| **In Production** | Gray | `status` contains `In Production` |
| **Paid Up** | Green | `royalty_pending` = 0 AND published |
| **Overdue** | Red | See overdue rules below |
| **Pending** | Yellow | `royalty_pending` > 0 AND not overdue |

### Overdue (Red)

A **published** book is overdue when `royalty_pending` > 0 AND either:

1. `last_royalty_payout_date` is empty AND `publication_date` is more than **90 days** before today, OR
2. `last_royalty_payout_date` is more than **90 days** before today

### Bubble expression (per book)

Use a **dynamic text** or **conditional** on the badge element:

**Is In Production:**
```
This Book's status:contains "In Production"
```

**Is Paid Up:**
```
This Book's royalty_pending = 0 and This Book's status:contains "Published"
```

**Is Overdue** (published, pending > 0):
```
This Book's royalty_pending > 0
and This Book's status:contains "Published"
and (
  (This Book's last_royalty_payout_date is empty and This Book's publication_date < Current date/time - days:90)
  or
  (This Book's last_royalty_payout_date < Current date/time - days:90)
)
```

**Is Pending (yellow):** pending > 0, published, not overdue.

## Author-level payout status (admin filter)

Worst status across **published** books with royalty data:

| Filter value | Rule |
|--------------|------|
| **Fully Paid** | No published book has `royalty_pending` > 0 |
| **Overdue** | At least one published book is Overdue (red) |
| **Pending** | At least one pending book, none overdue |

Implementation options in Bubble:
- Repeating group over author’s books → custom state `worst_status`
- Backend workflow on page load that sets a field on Author (heavier)

## Expected test cases (mid-2026)

| Author | Book | Expected badge |
|--------|------|----------------|
| Ananya Reddy | BK005 | **Overdue** — never paid, pub Jul 2024 |
| Arjun Malhotra | BK010 | **Overdue** — never paid, pub Sep 2024 |
| Kavita Deshmukh | BK016 | **Overdue** — never paid, pub Nov 2024 |
| Diya Chatterjee | BK018 | **Overdue** — never paid, pub Jan 2025 |
| Rohit Kapoor | BK003 | **Overdue** — pending, last payout Sep 2025 |
| Priya Sharma | BK001 | **Pending** — pending ₹3,570, recent payout |
| Priya Sharma | BK002 | **Paid Up** |
| Sneha Kulkarni | BK013 | **In Production** — gray, no royalty figures |
| Farhan Sheikh | BK014 | **Paid Up** |

## Consolidated royalty summary (author portal)

Across all **published** books for the logged-in author:

```
Total Earned  = sum(Book's total_royalty_earned) where Published
Total Paid    = sum(Book's royalty_paid) where Published
Total Pending = sum(Book's royalty_pending) where Published
```

Bubble: use `:filtered` on the author’s books repeating group source, then `:each item's field:sum`.

## Bulk trigger eligibility

Authors with **pending royalties** for bulk “Generate & Send”:

```
Search for Authors where Author's Books:filtered (royalty_pending > 0, Published):count > 0
```

Or loop all authors in a backend workflow and filter in the loop.
