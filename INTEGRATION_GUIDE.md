# Kraken Data - Complete Integration Guide

This comprehensive guide will walk you through setting up all available integrations for Kraken Data, including detailed instructions for MailChimp, ActiveCampaign, Keap (Infusionsoft), Lawmatics, and Zapier.

## Table of Contents
1. [MailChimp Integration](#mailchimp-integration)
2. [ActiveCampaign Integration](#activecampaign-integration)
3. [Keap (Infusionsoft) Integration](#keap-integration)
4. [Lawmatics Integration](#lawmatics-integration)
5. [Zapier Integration](#zapier-integration)
6. [OpenAI Integration (AI Generation)](#openai-integration)
7. [Troubleshooting](#troubleshooting)

---

## MailChimp Integration

MailChimp integration allows you to pull campaign data, analyze performance, and generate insights from your MailChimp email marketing campaigns.

### Step 1: Get Your MailChimp API Key

1. Log in to your MailChimp account
2. Navigate to **Account → Extras → API keys** (https://admin.mailchimp.com/account/api/)
3. Click **Create A Key**
4. Copy the generated API key (you won't be able to see it again!)
5. Note your **Server Prefix** (e.g., `us1`, `us2`, `us10`) - this is in the API key itself or visible in your browser URL

**Example API Key Format:**
```
a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6-us1
                                    ^^^
                               Server Prefix
```

### Step 2: Configure in Kraken Data

1. Log into Kraken Data as an **Admin**
2. Go to **Integrations** page
3. Click **+ Add Integration**
4. Fill in the form:
   - **Provider**: MailChimp
   - **API Key**: Paste your full API key
   - **Server Prefix**: Enter your server prefix (e.g., `us1`)
   - **Sync Frequency**: 3600 seconds (1 hour) or your preferred interval
5. Click **Add Integration**
6. Click **Test** to verify the connection
7. Once successful, click **Sync** to pull your campaigns

### What Data is Pulled from MailChimp

- Campaign subject lines
- Send dates and times
- Recipient counts
- Open rates (total and unique opens)
- Click rates (total and unique clicks)
- Bounce rates (hard and soft bounces)
- Unsubscribe rates
- Email HTML and text content
- Campaign metadata

### MailChimp Data Sync

The sync process:
- Pulls the most recent 100 campaigns (configurable)
- Fetches detailed statistics for each campaign
- Retrieves email content (HTML and plain text)
- Stores all data for analysis
- Can be run manually or on a schedule

---

## ActiveCampaign Integration

ActiveCampaign integration provides comprehensive data from your automation-focused email campaigns.

### Step 1: Get Your ActiveCampaign Credentials

1. Log in to your ActiveCampaign account
2. Go to **Settings → Developer**
3. Copy your **API URL** (e.g., `https://youraccountname.api-us1.com`)
4. Copy your **API Key**

**Important:** Your API URL must include the full URL with protocol (https://)

### Step 2: Configure in Kraken Data

1. Log into Kraken Data as an **Admin**
2. Go to **Integrations** page
3. Click **+ Add Integration**
4. Fill in the form:
   - **Provider**: ActiveCampaign
   - **API Key**: Paste your API key
   - **API URL**: Paste your full API URL
   - **Sync Frequency**: 3600 seconds or preferred interval
5. Click **Add Integration**
6. Click **Test** to verify connection
7. Click **Sync** to pull campaigns

### What Data is Pulled from ActiveCampaign

- Campaign details and settings
- Send statistics
- Link click tracking
- Open and engagement metrics
- Bounce and unsubscribe data
- Campaign content
- Automation trigger data

---

## Keap Integration

Keap (formerly Infusionsoft) integration enables you to analyze email campaigns from your CRM and marketing automation platform.

### Step 1: Get Your Keap API Key

1. Log in to your Keap account
2. Navigate to **Admin → Settings → Application Settings**
3. Click on **API** in the left menu
4. Click **New Key** or **Generate API Key**
5. Copy your API Key
6. Note: Keap uses the base URL `https://api.infusionsoft.com/crm/rest/v1`

### Step 2: Configure in Kraken Data

1. Log into Kraken Data as an **Admin**
2. Go to **Integrations** page
3. Click **+ Add Integration**
4. Fill in the form:
   - **Provider**: Keap
   - **API Key**: Paste your Keap API key
   - **API URL**: `https://api.infusionsoft.com/crm/rest/v1` (default)
   - **Sync Frequency**: 3600 seconds or preferred interval
5. Click **Add Integration**
6. Click **Test** to verify connection
7. Click **Sync** to pull campaigns

### What Data is Pulled from Keap

- Email broadcast details
- Send statistics and metrics
- Recipient engagement data
- Open and click tracking
- Bounce information
- Email content (HTML and text)
- Tag and segment information

### Keap Specific Notes

- Keap's API has rate limits - sync frequency of 1 hour recommended
- Email broadcasts only (automated sequences are not currently synced)
- Requires valid API key with email read permissions

---

## Lawmatics Integration

Lawmatics integration is specifically designed for law firms to analyze their client communication campaigns.

### Step 1: Get Your Lawmatics API Credentials

1. Log in to your Lawmatics account
2. Go to **Settings → Integrations → API**
3. Click **Generate API Key**
4. Copy your API Key
5. Your API URL is: `https://api.lawmatics.com/v1`

### Step 2: Configure in Kraken Data

1. Log into Kraken Data as an **Admin**
2. Go to **Integrations** page
3. Click **+ Add Integration**
4. Fill in the form:
   - **Provider**: Lawmatics
   - **API Key**: Paste your Lawmatics API key (Bearer token)
   - **API URL**: `https://api.lawmatics.com/v1` (default)
   - **Sync Frequency**: 3600 seconds or preferred interval
5. Click **Add Integration**
6. Click **Test** to verify connection
7. Click **Sync** to pull campaigns

### What Data is Pulled from Lawmatics

- Email campaign details
- Client engagement metrics
- Open and click rates
- Matter-specific email performance
- Bounce and delivery statistics
- Email templates and content
- Practice area segmentation data

### Lawmatics Specific Notes

- Integration includes client communication tracking
- Respects Lawmatics privacy and confidentiality settings
- Campaign data only (individual client emails excluded)
- Best for analyzing mass communication effectiveness

---

## Zapier Integration

Zapier integration allows you to create automated workflows that pull data from platforms not directly integrated, or trigger actions based on Kraken Data insights.

### Use Cases for Zapier

1. **Pull data from other email platforms** (Constant Contact, SendGrid, etc.)
2. **Sync data to Google Sheets** for additional analysis
3. **Send notifications** when campaigns perform exceptionally well/poor
4. **Trigger follow-up actions** based on campaign performance

### Setting Up Zapier Webhooks

#### Method 1: Pull Data INTO Kraken Data

1. **Create a Zap** in Zapier
2. **Trigger**: Choose your email platform (e.g., "New Campaign Sent in Constant Contact")
3. **Action**: Choose "Webhooks by Zapier"
4. **Action Event**: POST
5. **URL**: `https://your-kraken-data-url.com/api/zapier/webhook`
6. **Data**: Map the following fields:
   ```json
   {
     "externalId": "campaign_id_from_source",
     "subject": "Email Subject",
     "sendTime": "2024-01-15T10:00:00Z",
     "recipients": 1000,
     "opens": 250,
     "uniqueOpens": 200,
     "clicks": 50,
     "uniqueClicks": 45,
     "bounces": 10,
     "unsubscribes": 5,
     "fromName": "Your Company",
     "fromEmail": "hello@yourcompany.com",
     "provider": "zapier"
   }
   ```
7. **Test** your Zap
8. **Turn on** your Zap

#### Method 2: Push Data FROM Kraken Data

1. Add webhook URL in Kraken Data environment variables:
   ```env
   ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/your-webhook-id/
   ```
2. Configure triggers in code or use the webhook endpoint

### Common Zapier Workflows

#### Workflow 1: Constant Contact → Kraken Data
```
Trigger: New Campaign Sent (Constant Contact)
Action: Send Campaign Data to Webhook (Kraken Data)
```

#### Workflow 2: SendGrid → Kraken Data
```
Trigger: New Campaign Stats Available (SendGrid)
Action: POST to Webhook (Kraken Data)
```

#### Workflow 3: Kraken Data → Google Sheets
```
Trigger: Webhook (from Kraken Data)
Action: Add Row to Google Sheet
```

#### Workflow 4: Kraken Data → Slack
```
Trigger: Webhook (High Performing Campaign)
Action: Send Channel Message (Slack)
```

### Example Zap Configuration for SendGrid

1. **Trigger**: SendGrid - "New Email Activity"
2. **Filter**: Only continue if activity type = "Sent"
3. **Action**: Webhooks by Zapier - POST
4. **URL**: `https://your-domain.com/api/zapier/webhook`
5. **Payload Type**: JSON
6. **Data**:
   ```json
   {
     "externalId": "sendgrid_{{campaign_id}}",
     "subject": "{{subject}}",
     "sendTime": "{{timestamp}}",
     "recipients": "{{stats__delivered}}",
     "opens": "{{stats__opens}}",
     "uniqueOpens": "{{stats__unique_opens}}",
     "clicks": "{{stats__clicks}}",
     "uniqueClicks": "{{stats__unique_clicks}}",
     "bounces": "{{stats__bounces}}",
     "provider": "zapier"
   }
   ```

---

## OpenAI Integration

OpenAI integration powers AI-driven email generation and optimization features.

### Step 1: Get Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign in or create an account
3. Navigate to **API Keys** (https://platform.openai.com/api-keys)
4. Click **Create new secret key**
5. Give it a name (e.g., "Kraken Data")
6. Copy the key immediately (you won't see it again!)

### Step 2: Configure in Environment

Add to your backend `.env` file:
```env
OPENAI_API_KEY=sk-proj-...your-key-here...
```

### Step 3: Verify Configuration

1. Restart your backend server
2. Log into Kraken Data
3. Go to **Dashboard**
4. Look for AI generation features (they'll be visible if configured correctly)

### AI Features Enabled

Once OpenAI is configured, you'll have access to:

1. **Generate Email Ideas**
   - Create campaign concepts based on your top performers
   - Get subject line suggestions
   - Receive content outlines

2. **Generate Subject Lines**
   - AI-powered subject line generation
   - Based on your winning patterns
   - Multiple style options

3. **Generate Email Content**
   - Full email body generation
   - Tailored to your audience
   - Optimized for engagement

4. **Improve Campaigns**
   - Get AI recommendations for underperforming campaigns
   - Alternative subject lines
   - A/B testing suggestions

5. **Pattern-Based Generation**
   - Analyze your top campaigns
   - Generate new campaigns following successful patterns
   - Learn what works for your audience

### Usage and Costs

- OpenAI charges per token used
- GPT-4 Turbo is used for best results
- Estimated cost: $0.01-0.05 per generation
- Monitor usage in OpenAI dashboard
- Set usage limits to control costs

---

## Data Sync Best Practices

### Frequency Recommendations

- **Small lists (<10,000)**: Every hour (3600 seconds)
- **Medium lists (10,000-50,000)**: Every 3 hours (10,800 seconds)
- **Large lists (>50,000)**: Every 6-12 hours (21,600-43,200 seconds)

### Initial Sync

The first sync may take longer:
- Pulls up to 100 most recent campaigns
- Retrieves full campaign details
- Downloads content and statistics
- May take 5-15 minutes depending on volume

### Ongoing Syncs

Subsequent syncs are faster:
- Only pulls new campaigns
- Updates existing campaign stats
- Typically completes in 1-3 minutes

### Manual vs Automatic Sync

**Manual Sync:**
- Click "Sync" button in Integrations page
- Use for immediate updates
- Run after sending important campaigns

**Automatic Sync:**
- Runs based on sync frequency setting
- Happens in background
- Requires no user action

---

## Troubleshooting

### MailChimp Issues

**Error: "Invalid API Key"**
- Verify API key is copied completely
- Check for extra spaces
- Regenerate key if necessary

**Error: "Invalid Server Prefix"**
- Server prefix should match your API key
- Check your MailChimp URL for the prefix
- Common prefixes: us1, us2, us3, us10, us19

**No campaigns syncing:**
- Ensure campaigns are "sent" status
- Check that campaigns exist in the time range
- Verify API key has campaign read permissions

### ActiveCampaign Issues

**Error: "Cannot connect to API"**
- Verify API URL includes https://
- Check that account name is correct in URL
- Ensure API key has necessary permissions

**Missing campaign data:**
- Check if campaigns are fully sent
- Verify automation emails are set to track
- Ensure campaigns aren't in draft status

### Keap Issues

**Authentication failed:**
- Regenerate API key in Keap
- Verify key has email read permissions
- Check account is active

**Rate limit errors:**
- Increase sync frequency interval
- Keap has strict rate limits
- Wait before retrying

### Lawmatics Issues

**Connection timeout:**
- Verify API key is current
- Check Lawmatics account status
- Contact Lawmatics support if persistent

**Missing campaigns:**
- Check campaign status in Lawmatics
- Verify campaigns are "sent" not "draft"
- Ensure API permissions include email access

### General Issues

**Slow sync times:**
- Reduce number of campaigns pulled
- Increase sync frequency interval
- Check network connection
- Verify server resources

**Data not appearing:**
- Wait for sync to complete
- Check browser cache (hard refresh)
- Verify integration is active
- Check application logs for errors

**Test connection fails:**
- Verify API credentials
- Check network/firewall settings
- Ensure platform API is operational
- Try regenerating API keys

---

## Getting Help

### Support Resources

1. **Documentation**: Check README.md and SETUP_GUIDE.md
2. **API Docs**: Review specific platform API documentation
3. **Logs**: Check backend logs for detailed error messages
4. **GitHub Issues**: Report bugs or request features

### Before Contacting Support

Gather this information:
- Integration provider name
- Error messages (exact text)
- Steps to reproduce issue
- Recent changes to configuration
- Backend logs (if accessible)

### Email Platform Support

- **MailChimp**: https://mailchimp.com/contact/
- **ActiveCampaign**: https://help.activecampaign.com/
- **Keap**: https://help.keap.com/
- **Lawmatics**: https://www.lawmatics.com/support/

---

## Security Notes

### API Key Security

- **Never commit API keys to git**
- Store in environment variables only
- Use `.env` files (excluded by `.gitignore`)
- Regenerate keys if exposed
- Use different keys for dev/production

### Data Privacy

- Campaign data is stored in your database
- Email content may contain sensitive information
- Ensure database is properly secured
- Follow GDPR/privacy regulations
- Consider data retention policies

### Access Control

- Only admins can configure integrations
- Analysts can view but not modify
- Use strong passwords
- Enable 2FA on email platforms
- Regularly audit user access

---

## Advanced Configuration

### Custom Sync Schedules

Edit integration sync frequency:
```sql
UPDATE integrations
SET sync_frequency = 7200  -- 2 hours
WHERE provider = 'mailchimp';
```

### Webhook Endpoints

Create custom webhook receivers:
```typescript
// backend/src/routes/webhook.routes.ts
router.post('/zapier/webhook', async (req, res) => {
  // Process incoming webhook data
});
```

### Selective Data Sync

Modify service files to filter campaigns:
```typescript
// Sync only campaigns from last 30 days
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

// Add to sync query
since_send_time: thirtyDaysAgo.toISOString()
```

---

## Next Steps

1. ✅ Set up your primary email platform integration
2. ✅ Run initial sync
3. ✅ Configure OpenAI for AI features
4. ✅ Set up Zapier for additional platforms
5. ✅ Configure sync schedules
6. ✅ Test all connections
7. ✅ Train team on using the platform

Happy analyzing! 🐙
