# Quick Start (5 Minutes)

## What This Does

100% automated VA agency:
1. Finds wholesalers on LinkedIn/Facebook
2. Sends outreach emails
3. Claude AI handles all replies
4. Stripe processes payments
5. APIs deliver services daily
6. Emails reports to clients

Zero manual work after setup.

## Immediate Setup

```bash
# 1. Install
npm install

# 2. Get Claude API key
# Visit: https://console.anthropic.com/
# Copy key → Add to .env

# 3. Get SendGrid key
# Visit: https://sendgrid.com/
# Copy key → Add to .env

# 4. Start
npm run db:migrate
npm start
```

## Test It

```bash
# Backend running?
curl http://localhost:3000/api/status

# Should show: {"status":"ok","aiEnabled":true}
```

## Add First API Keys

Edit `.env`:
```
ANTHROPIC_API_KEY=sk-ant-your_key_here
SENDGRID_API_KEY=SG.your_key_here
YOUR_EMAIL=your@email.com
```

## Next Steps

1. Get Stripe payment link
2. Setup SendGrid inbound webhook
3. Deploy to Heroku
4. Let it run!

See [DEPLOYMENT.md](DEPLOYMENT.md) for full guide.
