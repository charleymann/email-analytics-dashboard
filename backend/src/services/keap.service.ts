import axios, { AxiosInstance } from 'axios';
import Campaign from '../models/Campaign';
import Integration from '../models/Integration';

class KeapService {
  private client: AxiosInstance | null = null;
  private isConfigured = false;

  async configure() {
    try {
      const integration = await Integration.findOne({
        where: { provider: 'keap', isActive: true }
      });

      if (!integration) {
        console.log('Keap integration not found or inactive');
        return false;
      }

      this.client = axios.create({
        baseURL: integration.apiUrl || 'https://api.infusionsoft.com/crm/rest/v1',
        headers: {
          'X-Keap-API-Key': integration.apiKey,
          'Content-Type': 'application/json'
        }
      });

      this.isConfigured = true;
      return true;
    } catch (error) {
      console.error('Failed to configure Keap:', error);
      return false;
    }
  }

  async syncCampaigns(limit = 100) {
    if (!this.isConfigured) {
      await this.configure();
    }

    if (!this.isConfigured || !this.client) {
      throw new Error('Keap not configured');
    }

    try {
      // Get email campaigns from Keap
      const response = await this.client.get('/emails', {
        params: {
          limit: limit,
          order: 'date_sent',
          order_direction: 'descending'
        }
      });

      const campaigns = [];

      for (const email of response.data.emails || []) {
        // Get detailed stats for each email
        let stats: any = {};
        try {
          const statsResponse = await this.client.get(`/emails/${email.id}/stats`);
          stats = statsResponse.data;
        } catch (error) {
          console.error(`Failed to get stats for email ${email.id}`);
        }

        const recipients = stats.sent_count || 0;
        const opens = stats.unique_opens || 0;
        const clicks = stats.unique_clicks || 0;
        const bounces = stats.bounced || 0;
        const unsubscribes = stats.unsubscribed || 0;

        const campaignData = {
          externalId: `keap_${email.id}`,
          provider: 'keap' as const,
          subject: email.subject || 'No Subject',
          previewText: email.preview_text || '',
          fromName: email.from_name || '',
          fromEmail: email.from_email || '',
          sendTime: email.date_sent ? new Date(email.date_sent) : new Date(),
          recipients: recipients,
          opens: stats.total_opens || 0,
          uniqueOpens: opens,
          clicks: stats.total_clicks || 0,
          uniqueClicks: clicks,
          bounces: bounces,
          unsubscribes: unsubscribes,
          openRate: recipients > 0 ? (opens / recipients) * 100 : 0,
          clickRate: recipients > 0 ? (clicks / recipients) * 100 : 0,
          bounceRate: recipients > 0 ? (bounces / recipients) * 100 : 0,
          unsubscribeRate: recipients > 0 ? (unsubscribes / recipients) * 100 : 0,
          emailHtml: email.html_content || '',
          emailText: email.plain_text || '',
        };

        const [dbCampaign] = await Campaign.upsert(campaignData, {
          conflictFields: ['externalId']
        });

        campaigns.push(dbCampaign);
      }

      await Integration.update(
        { lastSyncAt: new Date() },
        { where: { provider: 'keap' } }
      );

      return campaigns;
    } catch (error) {
      console.error('Failed to sync Keap campaigns:', error);
      throw error;
    }
  }

  async testConnection() {
    if (!this.isConfigured) {
      await this.configure();
    }

    if (!this.client) {
      return { success: false, message: 'Client not configured' };
    }

    try {
      const response = await this.client.get('/account/profile');
      return { success: true, message: 'Connection successful', data: response.data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export default new KeapService();
