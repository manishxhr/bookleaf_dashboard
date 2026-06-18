# Approach Write-Up (Assignment 2)

Fill this in before submission. BookLeaf evaluates your learning process, especially if Bubble was new to you.

## What I prioritised

1. _(e.g. database design and privacy rules before UI polish)_
2. _(e.g. end-to-end n8n flow with callback to notification log)_
3. _(e.g. royalty badge logic tested against sample authors)_

## Technology choices

| Decision | Chosen | Why |
|----------|--------|-----|
| n8n data fetch | Bubble Data API vs full webhook payload | |
| AI model | gpt-4o-mini / other | |
| n8n hosting | Cloud vs self-hosted | |

## Integration approach

- Webhook security: _(how you implemented shared secret)_
- Idempotency: _(how duplicate clicks are handled)_
- Error propagation: _(Bubble UI + n8n failure branches)_

## Challenges & learning (Bubble)

### Day 1–2

_(what you tried, what confused you, what helped)_

### Privacy rules

_(how you tested author isolation)_

### API workflows

_(callback workflow setup)_

## AI prompt strategy

Reference: `prompts/royalty-summary-system.md` and `docs/KNOWLEDGE_BASE.md`

_(how you handle overdue authors, in-production books, minimum payout rollover)_

## If I had more time

1. SSE instead of polling on notification log
2. Real SMTP email from n8n
3. _(your ideas)_
