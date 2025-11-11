# Getting LinkedIn Session Cookie for Profile Enrichment

## What is this for?

The LinkedIn session cookie allows your VA agency system to enrich prospect data by scraping their LinkedIn profiles. This adds valuable information like:
- Full work history
- Education details
- Skills & endorsements
- Volunteer experience

## Important Notes

⚠️ **Use a Separate LinkedIn Account**
- Create a throwaway LinkedIn account for scraping
- Don't use your personal or business account
- LinkedIn may ban accounts for scraping

⚠️ **Enrichment is Optional**
- Your system works perfectly without it
- Apollo.io data is usually enough
- Only add enrichment if you need detailed profiles

---

## How to Get Your LinkedIn Session Cookie

### Step 1: Create Throwaway LinkedIn Account

1. Go to **https://linkedin.com**
2. Click **Sign Up**
3. Use a temporary email (e.g., from temp-mail.org)
4. Create account with fake name/details
5. Complete basic profile (add fake job, education)

### Step 2: Login and Extract Cookie

**Method A: Using Browser DevTools (Chrome/Edge)**

1. Login to LinkedIn with your throwaway account
2. Press **F12** to open DevTools
3. Go to **Application** tab
4. On left sidebar, expand **Cookies**
5. Click **https://www.linkedin.com**
6. Find cookie named **`li_at`**
7. Double-click the **Value** column to select
8. Copy the value (long string like `AQEDATg...`)

**Method B: Using Cookie Editor Extension**

1. Install "EditThisCookie" extension
2. Login to LinkedIn
3. Click extension icon
4. Find cookie **`li_at`**
5. Copy the value

---

## Adding Cookie to Your System

### For Local Development:

1. Open your `.env` file in the project root
2. Add this line:
```
LINKEDIN_SESSION_COOKIE=paste_your_cookie_value_here
```
3. Restart your backend server: `npm start`

### For Railway (Production):

1. Go to **Railway Dashboard**
2. Click your **va-automation** project
3. Go to **Variables** tab
4. Click **New Variable**
5. Name: `LINKEDIN_SESSION_COOKIE`
6. Value: Your cookie value
7. Click **Save**
8. Railway will redeploy automatically

---

## Testing Enrichment

### Test with Your Dashboard:

1. Import prospects from Apollo.io CSV
2. Go to **Prospects** page
3. Find prospects with LinkedIn URLs
4. Click **"Enrich"** button next to them
5. Wait 5-10 seconds (scraping takes time)
6. Should show "Enriched ✓" when done

### Test with API:

```bash
curl -X POST https://va-automation-production.up.railway.app/api/prospects/1/enrich
```

---

## When Cookie Expires

LinkedIn session cookies expire after **~1 month**.

**Signs of Expired Cookie:**
- Enrich button shows errors
- "Failed to authenticate" in logs

**To Fix:**
1. Login to LinkedIn with throwaway account
2. Extract new `li_at` cookie value
3. Update in Railway/local `.env`
4. Restart server (Railway does this automatically)

---

## Rate Limiting

To avoid getting banned:

- **5 second delay** between enrichments (built into system)
- **Max 50 enrichments per day** (recommended)
- **Don't enrich all prospects at once**

The system automatically waits 5 seconds between requests.

---

## If You Get Banned

1. Create new throwaway LinkedIn account
2. Get new session cookie
3. Update environment variables
4. Resume enrichment

**Pro Tip:** Keep 2-3 throwaway accounts ready as backups!

---

## Do I Really Need This?

**You CAN hit $10K without LinkedIn enrichment!**

Apollo.io already gives you:
- Name
- Email
- Title
- Company
- Location

**Add enrichment later if:**
- You want deeper personalization
- You're targeting high-value clients ($5K+ deals)
- You have time to manage cookie refreshes

**For now:** Focus on uploading Apollo prospects and sending emails!
