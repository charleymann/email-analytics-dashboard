import axios, { AxiosInstance } from 'axios';
import Campaign from '../models/Campaign';
import Integration from '../models/Integration';

class ActiveCampaignService {
  private client: AxiosInstance | null = null;
  private isConfigured = false;

  async configure() {
    try {
      const integration = await Integration.findOne({
        where: { provider: 'activecampaign', isActive: true }
      });

      if (!integration) {
        console.log('ActiveCampaign integration not found or inactive');
        return false;
      }

      this.client = axios.create({
        baseURL: integration.apiUrl,
        headers: {
          'Api-Token': integration.apiKey,
          'Content-Type': 'application/json'
        }
      });

      this.isConfigured = true;
      return true;
    } catch (error) {
      console.error('Failed to configure ActiveCampaign:', error);
      return false;
    }
  }

  async syncCampaigns(limit = 100) {
    if (!this.isConfigured) {
      await this.configure();
    }

    if (!this.isConfigured || !this.client) {
      throw new Error('ActiveCampaign not configured');
    }

    try {
      // Get campaigns
      const campaignsResponse = await this.client.get('/api/3/campaigns', {
        params: {
          'filters[status]': 1, // sent campaigns
          limit: limit,
          orders: { sdate: 'DESC' }
        }
      });

      const campaigns = [];

      for (const campaign of campaignsResponse.data.campaigns || []) {
        // Get campaign details
        const detailsResponse = await this.client.get(`/api/3/campaigns/${campaign.id}`);
        const campaignDetails = detailsResponse.data.campaign;

        // Get campaign links (for click tracking)
        let links = [];
        try {
          const linksResponse = await this.client.get('/api/3/links', {
            params: {
              'filters[campaignid]': campaign.id
            }
          });
          links = linksResponse.data.links || [];
        } catch (error) {
          console.error(`Failed to get links for campaign ${campaign.id}`);
        }

        // Calculate metrics
        const recipients = parseInt(campaignDetails.total_recipients || '0');
        const opens = parseInt(campaignDetails.opens || '0');
        const uniqueOpens = parseInt(campaignDetails.uniqueopens || '0');
        const clicks = links.reduce((sum: number, link: any) => sum + parseInt(link.clicks || '0'), 0);
        const uniqueClicks = links.reduce((sum: number, link: any) => sum + parseInt(link.uniqueClicks || '0'), 0);
        const bounces = parseInt(campaignDetails.hardbounces || '0') + parseInt(campaignDetails.softbounces || '0');
        const unsubscribes = parseInt(campaignDetails.unsubscribes || '0');

        const campaignData = {
          externalId: `ac_${campaign.id}`,
          provider: 'activecampaign' as const,
          subject: campaign.subject || 'No Subject',
          previewText: campaign.preheader_text || '',
          fromName: campaign.fromname || '',
          fromEmail: campaign.fromemail || '',
          sendTime: campaign.sdate ? new Date(campaign.sdate) : new Date(),
          recipients: recipients,
          opens: opens,
          uniqueOpens: uniqueOpens,
          clicks: clicks,
          uniqueClicks: uniqueClicks,
          bounces: bounces,
          unsubscribes: unsubscribes,
          openRate: recipients > 0 ? (uniqueOpens / recipients) * 100 : 0,
          clickRate: recipients > 0 ? (uniqueClicks / recipients) * 100 : 0,
          bounceRate: recipients > 0 ? (bounces / recipients) * 100 : 0,
          unsubscribeRate: recipients > 0 ? (unsubscribes / recipients) * 100 : 0,
          emailHtml: campaign.html || '',
          emailText: campaign.text || '',
          listName: campaign.name || '',
        };

        const [dbCampaign] = await Campaign.upsert(campaignData, {
          conflictFields: ['externalId']
        });

        campaigns.push(dbCampaign);
      }

      await Integration.update(
        { lastSyncAt: new Date() },
        { where: { provider: 'activecampaign' } }
      );

      return campaigns;
    } catch (error) {
      console.error('Failed to sync ActiveCampaign campaigns:', error);
      throw error;
    }
  }

  async getCampaignById(campaignId: string) {
    if (!this.isConfigured || !this.client) {
      await this.configure();
    }

    if (!this.client) {
      throw new Error('ActiveCampaign not configured');
    }

    try {
      const response = await this.client.get(`/api/3/campaigns/${campaignId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get ActiveCampaign campaign:', error);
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
      const response = await this.client.get('/api/3/users/me');
      return { success: true, message: 'Connection successful', data: response.data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export default new ActiveCampaignService();
