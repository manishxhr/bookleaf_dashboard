# Bubble ↔ n8n Integration

## Architecture

```
┌─────────────────┐     webhook + secret      ┌─────────────────┐
│  Bubble Admin   │ ─────────────────────────► │  n8n Webhook    │
│  (button click) │     author_id, log_id      │                 │
└────────┬────────┘                            └────────┬────────┘
         │ creates Pending log                          │
         │                                              ▼
         │                                    ┌─────────────────┐
         │                                    │ Fetch Bubble    │
         │                                    │ Data API        │
         │                                    └────────┬────────┘
         │                                              │
         │                                              ▼
         │                                    ┌─────────────────┐
         │                                    │ OpenAI          │
         │                                    │ royalty email   │
         │                                    └────────┬────────┘
         │                                              │
         │         callback + secret                    │
         │ ◄────────────────────────────────────────────┘
         │   PATCH notification log (Success / Failed)
         ▼
┌─────────────────┐
│ Notification    │
│ Log (Bubble)    │
└─────────────────┘
```

## Design choice: n8n fetches from Bubble Data API

**Why not send full payload in webhook?**

| Approach | Verdict |
|----------|---------|
| Full payload in webhook | Fewer moving parts, but large JSON in Bubble workflows is awkward |
| **n8n fetches via Bubble API** | Cleaner Bubble workflow; n8n always gets fresh data; easier to explain in docs |

Bubble sends only: `author_id`, `notification_log_id`, `idempotency_key`, `secret`.

## Webhook security

1. Generate a long random `BOOKLEAF_WEBHOOK_SECRET` (32+ chars).
2. Store in Bubble App settings and n8n environment / workflow static data.
3. Bubble POST includes header `X-BookLeaf-Secret` or body field `secret`.
4. n8n **IF** node: reject with HTTP 401 if mismatch.

## Bubble → n8n request

```http
POST https://YOUR.app.n8n.cloud/webhook/bookleaf-royalty-summary
Content-Type: application/json
X-BookLeaf-Secret: <shared-secret>

{
  "author_id": "AUTH003",
  "notification_log_id": "1234567890",
  "idempotency_key": "AUTH003-2026-06-18T10:00"
}
```

## n8n → Bubble Data API

Fetch author:

```http
GET https://YOUR-APP.bubbleapps.io/version-test/api/1.1/obj/author?constraints=[{"key":"author_id","constraint_type":"equals","value":"AUTH003"}]
Authorization: Bearer <BUBBLE_API_TOKEN>
```

Fetch books (constraint on author link — use author's Bubble unique id from first response):

```http
GET .../api/1.1/obj/book?constraints=[{"key":"author","constraint_type":"equals","value":"<author-bubble-id>"}]
```

## n8n → Bubble callback

```http
POST https://YOUR-APP.bubbleapps.io/version-test/api/1.1/wf/royalty-summary-callback
Content-Type: application/json

{
  "secret": "<shared-secret>",
  "notification_log_id": "1234567890",
  "status": "Success",
  "email_subject": "Your BookLeaf Royalty Summary — June 2026",
  "email_body": "Dear Ananya,\n\n...",
  "error_message": ""
}
```

## Error handling

### n8n

| Failure | Action |
|---------|--------|
| Invalid secret | Respond 401; no callback |
| Bubble API unreachable | Callback `Failed`, error_message = API error |
| OpenAI fails | Use template fallback email; callback `Success` with `ai_failed` note OR `Failed` — document choice |
| Callback fails | n8n error workflow logs execution; retry once optional |

Use **Error Trigger** workflow or connect error outputs on HTTP / OpenAI nodes.

### Bubble

| Failure | Action |
|---------|--------|
| Webhook timeout / non-200 | Set log to `Failed` immediately |
| Long-running n8n | Admin sees Pending; poll notification log every 5s |
| Double click | Idempotency: block if Pending log in last 5 min |

## Idempotency

1. Bubble creates log with unique `idempotency_key` before calling n8n.
2. n8n checks Bubble for existing `Success` log with same key (optional extra node).
3. Button disabled while `Pending` exists for that author.

## Local testing

1. Import `n8n/royalty-summary-workflow.json` into n8n Cloud.
2. Set credentials: OpenAI, HTTP Header Auth for Bubble.
3. Activate workflow; copy webhook URL to Bubble app setting.
4. Test with curl:

```bash
curl -X POST "$N8N_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -H "X-BookLeaf-Secret: $BOOKLEAF_WEBHOOK_SECRET" \
  -d '{"author_id":"AUTH003","notification_log_id":"test-1","idempotency_key":"AUTH003-test"}'
```

5. Or: `npm run generate:payload AUTH003` for sample author JSON reference.

## Optional: real email (bonus)

Add **Send Email** node (Gmail SMTP or SendGrid) after OpenAI, before callback. Still **required** to write `email_body` to Notification Log via callback.
