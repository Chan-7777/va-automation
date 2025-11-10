---
name: full-automation
description: Complete automation workflow for VA agency using Claude AI
---

# Full Automation Workflow

## Architecture

```
Prospect Finding (Every 2hrs)
→ LinkedIn/Facebook scrape
→ Save to DB
→ Send automated outreach email

Email Reply (Webhook)
→ Claude analyzes intent
→ Auto-generate reply
→ Send response
→ Update prospect status

Payment (Stripe Webhook)
→ Create client record
→ Activate daily service

Daily Service (Every morning)
→ PropStream API (property data)
→ Skip trace API (contacts)
→ Claude AI (deal analysis)
→ Email report to client
```

## Zero Human Work

- Acquisition: Automated scraping + email
- Conversation: Claude handles all replies
- Onboarding: Stripe webhook → auto-activate
- Delivery: API calls only
- Reporting: Auto-generated + emailed

## Manual Intervention

Only when Claude flags for review:
- Unusual prospect questions
- Complex deal analysis
- Payment issues

Review queue accessible at `/api/review-queue`
