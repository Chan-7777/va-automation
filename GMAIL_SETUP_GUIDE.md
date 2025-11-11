# Gmail SMTP Setup Guide

## Quick Setup (5 minutes)

### Step 1: Enable 2-Factor Authentication
1. Go to https://myaccount.google.com/security
2. Click "2-Step Verification"
3. Follow steps to enable (if not already enabled)

### Step 2: Create App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select app: "Mail"
3. Select device: "Other (Custom name)" → Type "VA Agency Bot"
4. Click "Generate"
5. **Copy the 16-character password** (example: `abcd efgh ijkl mnop`)

### Step 3: Add to Your .env File
```bash
# Remove spaces from the password
GMAIL_APP_PASSWORD=abcdefghijklmnop
```

### Step 4: Update Railway Environment Variables
1. Go to https://railway.app
2. Open your project → Settings → Variables
3. Add new variable:
   - Key: `GMAIL_APP_PASSWORD`
   - Value: Your 16-character app password (no spaces)
4. Remove old variable: `RESEND_API_KEY` (not needed anymore)

### Step 5: Restart Your Backend
```bash
# Local: Stop server (Ctrl+C) and restart
npm start

# Railway: Automatic restart after adding env variable
```

## Limits
- Gmail SMTP allows 500 emails/day (FREE)
- Perfect for your 47 prospects + daily outreach

## Troubleshooting
- **"Invalid login"**: Make sure 2FA is enabled first
- **"Password incorrect"**: Remove spaces from app password
- **"Less secure apps"**: Use App Password, NOT your regular Gmail password
