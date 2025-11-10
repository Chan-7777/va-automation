# Easiest Setup (No SendGrid/Stripe Needed)

## 1. Gmail SMTP (2 minutes) ✅

**Use your existing Gmail!**

1. Go to your Google Account: https://myaccount.google.com/
2. Click "Security" (left sidebar)
3. Enable "2-Step Verification" (if not already)
4. Click "App passwords"
5. Select app: "Mail"
6. Select device: "Other" → Type "VA Agency"
7. Click "Generate"
8. Copy the 16-character password
9. Add to .env:
   ```
   GMAIL_USER=your-email@gmail.com
   GMAIL_APP_PASSWORD=abcd efgh ijkl mnop
   ```

**Done! 500 emails/day FREE**

---

## 2. PayPal Payments (5 minutes) ✅

**You already have PayPal!**

### Option A: Simple Payment Links (Easiest)
1. Go to https://www.paypal.com/businessmanage/account/createpaymentlink
2. Create link: "$500/month VA Service"
3. Copy link
4. Add to .env:
   ```
   PAYMENT_METHOD=paypal
   PAYPAL_PAYMENT_LINK=https://paypal.me/yourlink
   ```

### Option B: PayPal API (For automation)
1. Go to https://developer.paypal.com/dashboard/
2. Login with PayPal
3. Create app
4. Copy Client ID
5. Add to .env:
   ```
   PAYPAL_CLIENT_ID=your_client_id
   PAYPAL_SECRET=your_secret
   ```

### Option C: Manual (Start Today)
1. Client pays you via PayPal/UPI
2. You manually add them to dashboard
3. No API needed!

---

## 3. Alternative: Resend Email (If Gmail doesn't work)

**Easier than SendGrid:**

1. Visit: https://resend.com/signup
2. Sign up with GitHub/Google
3. Verify email
4. Get API key
5. Add to .env:
   ```
   RESEND_API_KEY=re_xxxxx
   ```

**100 emails/day FREE**

---

## Your .env Should Look Like:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=sqlite:./data/database.sqlite

# Claude AI (Working ✓)
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx

# Email - Gmail SMTP
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=abcd efgh ijkl mnop

# Payments - PayPal
PAYMENT_METHOD=paypal
PAYPAL_PAYMENT_LINK=https://paypal.me/yourlink

YOUR_NAME=Chand
YOUR_EMAIL=your-email@gmail.com
YOUR_TIMEZONE=Asia/Kolkata
TARGET_MARKET=US
```

---

## Total Time: 7 minutes
## Total Cost: $0
## Zero signups needed (using existing accounts)

**Ready to test?**
