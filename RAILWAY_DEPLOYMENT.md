# Railway.app Deployment Guide - 24/7 Automation

## Quick Start (5 Minutes to Deploy)

Your system needs to run 24/7 for automation to work:
- 9 AM daily: Find prospects and send emails
- 2 PM daily: Send follow-ups
- All day: Respond to incoming emails

**Railway makes this happen for FREE ($5 credit/month included)**

---

## Step 1: Push to GitHub

```bash
# If not already initialized:
git init
git add .
git commit -m "Initial commit - VA automation"

# Create repo on GitHub (github.com), then:
git remote add origin https://github.com/YOUR_USERNAME/hedgefunds.git
git branch -M main
git push -u origin main
```

**IMPORTANT:** Check `.gitignore` includes `.env` (your API keys must NOT be pushed!)

---

## Step 2: Deploy to Railway

1. Go to **https://railway.app**
2. Click **Login** � Sign in with GitHub
3. Click **New Project**
4. Choose **Deploy from GitHub repo**
5. Select your `hedgefunds` repository
6. Railway auto-detects Node.js and starts building

**That's it!** Railway will build and deploy automatically.

---

## Step 3: Add Environment Variables (CRITICAL)

1. Click on your project in Railway dashboard
2. Go to **Variables** tab
3. Click **Raw Editor**
4. Paste this (with YOUR actual keys):

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
RESEND_API_KEY=your_resend_api_key_here
PAYPAL_CLIENT_ID=your_paypal_client_id_here
YOUR_NAME=Your Name
YOUR_EMAIL=your.email@gmail.com
PAYPAL_EMAIL=your.paypal@gmail.com
YOUR_TIMEZONE=Asia/Kolkata
TARGET_MARKET=US
PAYMENT_METHOD=paypal
USE_FREE_SCRAPERS=true
```

**NOTE:** Copy your actual API keys from your local `.env` file and paste them here in Railway.

5. Click **Save**
6. Railway will redeploy automatically (takes 1 minute)

---

## Step 4: Enable Persistent Storage (CRITICAL FOR DATABASE)

**Without this, your database resets on every deploy!**

1. In Railway dashboard, click your service
2. Go to **Settings** � **Volumes**
3. Click **Add Volume**
4. Mount path: `/app/mcp-server/data`
5. Size: **1GB**
6. Click **Add**

This saves your prospects, clients, and emails permanently.

---

## Step 5: Get Your Live URL

1. Go to **Settings** � **Networking**
2. Click **Generate Domain**
3. Copy the URL: `https://your-app.up.railway.app`

**Your backend is now live 24/7!**

---

## Step 6: Test Your Deployment

Open terminal and test:

```bash
# Replace with your Railway URL
curl https://your-app.up.railway.app/api/status
```

Should return:
```json
{
  "status": "ok",
  "aiEnabled": true
}
```

**Test automation stats:**
```bash
curl https://your-app.up.railway.app/api/automation/stats
```

---

## Step 7: Deploy Frontend (Optional Dashboard)

**Option A: Vercel (Recommended - FREE & Fast)**

1. Go to **https://vercel.com**
2. Login with GitHub
3. Click **New Project**
4. Select `hedgefunds` repo
5. Settings:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Add Environment Variable:
   - `VITE_API_URL` = `https://your-app.up.railway.app`
7. Click **Deploy**

**Done!** Your dashboard is now live at: `https://your-app.vercel.app`

**Option B: Access Locally**

You can still access the dashboard from your laptop:
1. Update frontend API URL to your Railway URL
2. Run `npm run dev` in frontend folder
3. Open http://localhost:5173

---

## Step 8: Verify Automation is Running

**Check Tomorrow Morning (9:30 AM):**

Railway Dashboard � Your Service � Logs

Look for:
```
[CRON] Running daily outreach campaign...
Found 20 prospects
Sent 20 emails successfully
```

**Check Tomorrow Afternoon (2:30 PM):**

Look for:
```
[CRON] Running automated follow-ups...
Sent 5 follow-ups
```

---

## Monitoring & Maintenance

### Daily (2 minutes):

**Morning:** Check your email for prospect responses
**Evening:**
```bash
curl https://your-app.up.railway.app/api/automation/stats
```
Verify emails were sent today

### Weekly (5 minutes):

1. Railway Dashboard � Check usage (~$0.80/week)
2. View logs for any errors
3. Upload more Apollo.io prospects if needed

---

## Costs

**Monthly Breakdown:**
- Railway Backend: **~$4/month** (within $5 free credit)
- Vercel Frontend: **$0/month** (unlimited free)
- Total: **$0-4/month**

**When making $5K/month:**
- Upgrade Railway to $5/month (1GB RAM, better performance)
- Still incredibly cheap for a business making $60K/year!

---

## Troubleshooting

### "Build Failed"
**Fix:** Check Railway logs for error. Usually missing dependencies:
```bash
git add .
git commit -m "Fix dependencies"
git push
```

### "Server Crashed"
**Check:** Railway Dashboard � Logs
- Missing environment variable? Add it in Variables tab
- Volume not mounted? Check Settings � Volumes

### "Cron Jobs Not Running"
**Check:**
1. Logs at 9 AM and 2 PM - see any output?
2. Timezone correct? Should be `Asia/Kolkata`
3. Check `mcp-server/index.js` cron expressions

---

## Next Steps

### 1. Import Your Apollo.io Prospects

Go to your live dashboard:
- `https://your-frontend.vercel.app/automation`
- Click **Upload CSV**
- Select Apollo.io file
- Watch prospects import into Railway database

### 2. Automation Runs Automatically

**Tomorrow 9 AM:** System sends 20 emails
**Tomorrow 2 PM:** System sends follow-ups
**You:** Just check email for responses!

### 3. Scale When Ready

Week 1: 20 emails/day (testing)
Week 2: 50 emails/day (proven)
Week 3: 100 emails/day (scaling)

Edit environment variables on Railway to increase limits.

---

## You're Live! =�

Your VA agency now runs 24/7 without your laptop:
-  Finds prospects automatically
-  Sends outreach (9 AM daily)
-  Sends follow-ups (2 PM daily)
-  Never goes offline
-  Database persists forever

**Focus on:** Responding to interested prospects and closing deals!

**Goal:** $10,000 by Dec 31st, 2025 =�
