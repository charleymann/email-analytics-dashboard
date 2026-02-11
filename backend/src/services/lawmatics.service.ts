import axios, { AxiosInstance } from 'axios';
import Campaign from '../models/Campaign';
import Integration from '../models/Integration';

class LawmaticsService {
  private client: AxiosInstance | null = null;
  private isConfigured = false;

  async configure() {
    try {
      const integration = await Integration.findOne({
        where: { provider: 'lawmatics', isActive: true }
      });

      if (!integration) {
        console.log('Lawmatics integration not found or inactive');
        return false;
      }

      this.client = axios.create({
        baseURL: integration.apiUrl || 'https://api.lawmatics.com/v1',
        headers: {
          'Authorization': `Bearer ${integration.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      this.isConfigured = true;
      return true;
    } catch (error) {
      console.error('Failed to configure Lawmatics:', error);
      return false;
    }
  }

  async syncCampaigns(limit = 100) {
    if (!this.isConfigured) {
      await this.configure();
    }

    if (!this.isConfigured || !this.client) {
      throw new Error('Lawmatics not configured');
    }

    try {
      // Get email campaigns from Lawmatics
      const response = await this.client.get('/email-campaigns', {
        params: {
          limit: limit,
          sort: '-sent_at'
        }
      });

      const campaigns = [];

      for (const campaign of response.data.data || []) {
        // Get campaign statistics
        let stats: any = {};
        try {
          const statsResponse = await this.client.get(`/email-campaigns/${campaign.id}/stats`);
          stats = statsResponse.data;
        } catch (error) {
          console.error(`Failed to get stats for campaign ${campaign.id}`);
        }

        const recipients = stats.total_sent || campaign.sent_count || 0;
        const opens = stats.unique_opens || 0;
        const clicks = stats.unique_clicks || 0;
        const bounces = stats.bounced || 0;
        const unsubscribes = stats.unsubscribed || 0;

        const campaignData = {
          externalId: `lawmatics_${campaign.id}`,
          provider: 'lawmatics' as const,
          subject: campaign.subject || 'No Subject',
          previewText: campaign.preview_text || '',
          fromName: campaign.from_name || '',
          fromEmail: campaign.from_email || '',
          sendTime: campaign.sent_at ? new Date(campaign.sent_at) : new Date(),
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
          emailHtml: campaign.html_body || '',
          emailText: campaign.text_body || '',
        };

        const [dbCampaign] = await Campaign.upsert(campaignData, {
          conflictFields: ['externalId']
        });

        campaigns.push(dbCampaign);
      }

      await Integration.update(
        { lastSyncAt: new Date() },
        { where: { provider: 'lawmatics' } }
      );

      return campaigns;
    } catch (error) {
      console.error('Failed to sync Lawmatics campaigns:', error);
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
      const response = await this.client.get('/account');
      return { success: true, message: 'Connection successful', data: response.data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export default new LawmaticsService();
