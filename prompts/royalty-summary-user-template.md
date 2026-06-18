Generate a royalty summary email for this author.

## Author
- Name: {{author.name}}
- Email: {{author.email}}
- City: {{author.city}}
- Member since: {{author.joined_date}}

## Consolidated totals (published books only)
- Total royalty earned: ₹{{summary.earned}}
- Total royalty paid: ₹{{summary.paid}}
- Total royalty pending: ₹{{summary.pending}}

## Books
{{#each books}}
---
Title: {{title}}
Status: {{status}}
ISBN: {{isbn}}
Publication date: {{publication_date}}
Copies sold: {{total_copies_sold}}
Royalty earned: ₹{{total_royalty_earned}}
Royalty paid: ₹{{royalty_paid}}
Royalty pending: ₹{{royalty_pending}}
Last payout date: {{last_royalty_payout_date}}
Print partner: {{print_partner}}
Available on: {{available_on}}
{{/each}}

## Flags
- Has overdue royalties: {{has_overdue}}
- Has books in production: {{has_in_production}}
- Today's date: {{today}}

Write the JSON email (subject + body).
