# Deployment Guide

## API Keys Required

1. **Claude AI** (required)
   - Get: https://console.anthropic.com/
   - Add to .env: `ANTHROPIC_API_KEY=sk-ant-xxx`

2. **SendGrid** (required)
   - Get: https://sendgrid.com/
   - Add to .env: `SENDGRID_API_KEY=SG.xxx`
   - Setup inbound webhook: Point to `https://yourdomain.com/api/webhook/email`

3. **Stripe** (for payments)
   - Get: https://stripe.com/
   - Create payment link
   - Add to .env: `STRIPE_PAYMENT_LINK=https://buy.stripe.com/xxx`

4. **PropStream** (for property data)
   - Get: https://www.propstreampro.com/
   - Add to .env: `PROPSTREAM_API_KEY=xxx`

5. **Skip Trace** (for contact info)
   - Options: BatchSkipTracing, IDI Data, etc.
   - Add to .env: `SKIP_TRACE_API_KEY=xxx`

## Setup Steps

```bash
# 1. Install dependencies
npm install
cd frontend && npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your API keys

# 3. Initialize database
npm run db:migrate

# 4. Test locally
npm run dev:server  # Terminal 1
npm run dev:frontend  # Terminal 2

# 5. Deploy backend
# Heroku example:
heroku create your-va-agency
heroku addons:create heroku-postgresql
git push heroku main

# 6. Deploy frontend
# Vercel example:
cd frontend
vercel deploy

# 7. Configure SendGrid webhook
# Point to: https://your-backend.herokuapp.com/api/webhook/email
```

## Production Checklist

- [ ] All API keys added
- [ ] SendGrid webhook configured
- [ ] Stripe payment link created
- [ ] Database migrated
- [ ] Backend deployed & running
- [ ] Frontend deployed & connected
- [ ] Test email flow end-to-end
- [ ] Monitor first few automated conversations

## Costs

- Claude API: ~$10-30/month (based on usage)
- SendGrid: Free (100 emails/day)
- Heroku: $7/month (Eco plan)
- Vercel: Free
- PropStream: $97/month
- Skip Trace: $50-100/month

**Total: ~$164-227/month to run**
**Revenue: $500-1000/month per client**
**Break-even: 1 client**
