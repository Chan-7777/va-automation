# Get Free API Keys (Follow Step-by-Step)

## 1. Claude AI - $5 Free Credits ⚡

**Steps:**
1. Open: https://console.anthropic.com/settings/keys
2. Click "Sign Up" (or "Login" if you have account)
3. Use Google/Email to sign up
4. Verify email
5. Go to "API Keys" section
6. Click "Create Key"
7. Copy the key (starts with `sk-ant-api...`)
8. Paste in .env file:
   ```
   ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
   ```

**You get:** $5 free credits = ~500 AI responses

---

## 2. SendGrid - 100 Free Emails/Day 📧

**Steps:**
1. Open: https://signup.sendgrid.com/
2. Fill form:
   - Email: your@email.com
   - Password: (create one)
   - Company: VA Agency
3. Click "Create Account"
4. Verify email (check inbox)
5. Skip tutorial/onboarding
6. Go to Settings → API Keys
7. Click "Create API Key"
8. Name: "VA Agency"
9. Permissions: "Full Access"
10. Click "Create & View"
11. Copy key (starts with `SG.`)
12. Paste in .env:
    ```
    SENDGRID_API_KEY=SG.xxxxx
    ```

**Setup Email Webhook:**
13. Go to Settings → Inbound Parse
14. Add domain (or use SendGrid subdomain)
15. Destination URL: `https://your-domain.com/api/webhook/email`
    (Do this after deployment)

**You get:** 100 emails/day FREE FOREVER

---

## 3. Stripe - Payment Processing 💳

**Steps:**
1. Open: https://dashboard.stripe.com/register
2. Sign up with email
3. Fill business info (can use personal for now)
4. Skip bank setup (do later)
5. Stay in **TEST MODE** (toggle top-right)
6. Go to Developers → API Keys
7. Copy "Publishable key" (pk_test_...)
8. Copy "Secret key" (sk_test_...)
9. Paste in .env:
   ```
   STRIPE_API_KEY=sk_test_xxxxx
   ```

**Create Payment Link:**
10. Go to Products → Add Product
11. Name: "VA Service - Monthly"
12. Price: $500/month (or your price)
13. Click "Save"
14. Click "Create payment link"
15. Copy link
16. Paste in .env:
    ```
    STRIPE_PAYMENT_LINK=https://buy.stripe.com/test_xxxxx
    ```

**You get:** FREE forever, only pay 2.9% + 30¢ per transaction

---

## 4. Update .env File

After getting all keys, your .env should look like:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=sqlite:./data/database.sqlite

# Your API keys (replace with real ones)
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
SENDGRID_API_KEY=SG.xxxxx
STRIPE_API_KEY=sk_test_xxxxx
STRIPE_PAYMENT_LINK=https://buy.stripe.com/test_xxxxx

USE_FREE_SCRAPERS=true

YOUR_NAME=Chand
YOUR_EMAIL=your-real-email@gmail.com
YOUR_TIMEZONE=Asia/Kolkata
TARGET_MARKET=US
```

---

## 5. Test It Works

```bash
# Restart server
npm start

# Test in browser
curl http://localhost:3000/api/status

# Should show: {"status":"ok","aiEnabled":true}
```

---

## Total Time: ~15 minutes
## Total Cost: $0

**Once done, tell me and I'll help test the integrations!**
