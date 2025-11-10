---
name: email-automation
description: Automates email outreach and responses using Claude AI for VA agency client acquisition
---

# Email Automation Skill

## Workflow

**Outreach:**
1. Find prospects from LinkedIn/Facebook
2. Generate personalized email using templates
3. Send via SendGrid
4. Track in Outreach table

**Inbound (Webhook):**
1. SendGrid webhook receives reply
2. Claude analyzes intent (interested/questions/not_interested)
3. Generate appropriate response
4. Send automated reply
5. Update prospect status

**Conversion:**
- Interested → Send Stripe payment link
- Questions → Answer + follow-up
- Not interested → 30-day nurture sequence

## Key Functions

```javascript
// Analyze incoming email
const intent = await claude.analyzeEmail(from, subject, body);

// Generate reply
const reply = await claude.generateReply(email, message, intent);

// Send via SendGrid
await sendEmail(to, subject, reply);
```

## Database Updates

```javascript
// Track conversation
await Outreach.create({
  prospectId,
  channel: 'email',
  message: reply,
  aiGenerated: true,
  status: 'sent'
});

// Update prospect
await Prospect.update({
  status: intent === 'interested' ? 'hot' : 'contacted',
  lastContactedAt: new Date()
}, { where: { id: prospectId }});
```
