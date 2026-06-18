# n8n Workflow Setup

Import `royalty-summary-workflow.json` into n8n, then complete these steps.

## After import

1. **Replace credential placeholders** — OpenAI and Bubble HTTP Header Auth nodes reference `REPLACE_WITH_CREDENTIAL_ID`. Re-select your credentials in the editor.

2. **Environment variables** (n8n Settings → Variables):

   | Variable | Example |
   |----------|---------|
   | `BOOKLEAF_WEBHOOK_SECRET` | same as Bubble app setting |
   | `BUBBLE_API_BASE_URL` | `https://your-app.bubbleapps.io/version-test/api/1.1` |
   | `BUBBLE_CALLBACK_URL` | `https://your-app.bubbleapps.io/version-test/api/1.1/wf/royalty-summary-callback` |

3. **Activate** the workflow and copy the production webhook URL.

4. **Bubble credential** — HTTP Header Auth:
   - Header name: `Authorization`
   - Value: `Bearer YOUR_BUBBLE_API_TOKEN`

## Node flow

```
Webhook → Validate Secret → Fetch Author → Fetch Books → Build Prompt
    → OpenAI → Parse AI Response → Callback Bubble → Respond 200

Error branches → Format Failure → Callback Bubble
Invalid secret → Respond 401
```

## OpenAI node alternative

If the LangChain OpenAI node fails on import, replace with **HTTP Request** to `https://api.openai.com/v1/chat/completions` using your OpenAI credential, or use the classic **OpenAI** node (`n8n-nodes-base.openAi`).

## Export for submission

After final testing: workflow menu → **Download** → save over `royalty-summary-workflow.json` in this folder.

## Test webhook

```powershell
$body = @{
  author_id = "AUTH003"
  notification_log_id = "test-log-id"
  idempotency_key = "AUTH003-test"
  secret = "your-secret"
} | ConvertTo-Json

Invoke-RestMethod -Method POST -Uri "YOUR_N8N_WEBHOOK_URL" -Body $body -ContentType "application/json"
```
