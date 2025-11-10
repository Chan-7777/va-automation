---
name: service-automation
description: Fully automated service delivery using APIs and Claude AI for deal analysis
---

# Service Automation Skill

## Daily Workflow (Cron)

For each active client:
1. Get task requirements from database
2. Call APIs (no human):
   - PropStream → Property data
   - Skip trace → Owner contacts
   - Claude → Analyze deals
3. Format results
4. Email report to client
5. Update database

## Implementation Pattern

```javascript
async function deliverService(client) {
  const properties = await propstreamAPI.search(client.criteria);
  const contacts = await skipTraceAPI.lookup(properties);
  const analysis = await claude.analyzeDeal(properties[0]);

  const report = formatReport({ properties, contacts, analysis });
  await sendEmail(client.email, 'Daily Report', report);

  await Task.create({
    clientId: client.id,
    title: 'Daily research',
    status: 'completed',
    completedAt: new Date()
  });
}
```

## No Manual Work

- Property research → PropStream API
- Skip tracing → Skip trace API
- Deal analysis → Claude AI
- Reporting → Automated email
- Quality check → Claude reviews, flags issues
