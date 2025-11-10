---
name: free-bootstrap
description: Bootstrap VA agency with $0 investment using free tiers and open source tools
---

# Free Bootstrap Strategy

## Free Tools Built-In

**Web Scraping (Puppeteer/Cheerio)**
- LinkedIn prospect search
- Facebook group scraping
- Zillow property data
- Public records search

**Free API Tiers**
- Claude: $5 free credits
- SendGrid: 100 emails/day FREE
- Stripe: Free (only transaction fees)

**Free Hosting**
- Backend: Railway/Render free tier
- Frontend: Vercel free
- Database: Supabase 500MB free

## Implementation

```javascript
// Use free scrapers instead of paid APIs
const freeScrapers = require('./utils/free-scrapers');

// Get property data (free)
const property = await freeScrapers.scrapeZillow(address);

// Find owner info (free public records)
const owner = await freeScrapers.freeSkipTrace(address);

// Validate email (free)
const isValid = await freeScrapers.freeEmailValidation(email);
```

## Upgrade Path

1. **Start**: 100% free
2. **First client ($500)**: Still use free tier
3. **3 clients ($1,500)**: Upgrade to paid APIs ($200/mo)
4. **10 clients ($8,000)**: Full premium stack ($300/mo)

**Profit at every stage.**
