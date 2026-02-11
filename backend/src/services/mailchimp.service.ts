import mailchimp from '@mailchimp/mailchimp_marketing';
import Campaign from '../models/Campaign';
import Integration from '../models/Integration';

class MailchimpService {
  private isConfigured = false;

  async configure() {
    try {
      const integration = await Integration.findOne({
        where: { provider: 'mailchimp', isActive: true }
      });

      if (!integration) {
        console.log('MailChimp integration not found or inactive');
        return false;
      }

      mailchimp.setConfig({
        apiKey: integration.apiKey,
        server: integration.serverPrefix || 'us1',
      });

      this.isConfigured = true;
      return true;
    } catch (error) {
      console.error('Failed to configure MailChimp:', error);
      return false;
    }
  }

  async syncCampaigns(limit = 100) {
    if (!this.isConfigured) {
      await this.configure();
    }

    if (!this.isConfigured) {
      throw new Error('MailChimp not configured');
    }

    try {
      const response = await mailchimp.campaigns.list({
        count: limit,
        status: 'sent',
        sort_field: 'send_time',
        sort_dir: 'DESC'
      });

      const campaigns = [];

      for (const campaign of response.campaigns) {
        const report = await mailchimp.reports.getCampaignReport(campaign.id);

        const campaignData = {
          externalId: campaign.id,
          provider: 'mailchimp' as const,
          subject: campaign.settings.subject_line || 'No Subject',
          previewText: campaign.settings.preview_text || '',
          fromName: campaign.settings.from_name || '',
          fromEmail: campaign.settings.reply_to || '',
          sendTime: new Date(campaign.send_time),
          recipients: report.emails_sent || 0,
          opens: report.opens?.opens_total || 0,
          uniqueOpens: report.opens?.unique_opens || 0,
          clicks: report.clicks?.clicks_total || 0,
          uniqueClicks: report.clicks?.unique_clicks || 0,
          bounces: (report.bounces?.hard_bounces || 0) + (report.bounces?.soft_bounces || 0),
          unsubscribes: report.unsubscribed || 0,
          openRate: report.opens?.open_rate || 0,
          clickRate: report.clicks?.click_rate || 0,
          bounceRate: ((report.bounces?.hard_bounces || 0) + (report.bounces?.soft_bounces || 0)) / (report.emails_sent || 1),
          unsubscribeRate: (report.unsubscribed || 0) / (report.emails_sent || 1),
          listName: campaign.settings.title || '',
        };

        try {
          const content = await mailchimp.campaigns.getContent(campaign.id);
          Object.assign(campaignData, {
            emailHtml: content.html || '',
            emailText: content.plain_text || '',
          });
        } catch (error) {
          console.error(`Failed to get content for campaign ${campaign.id}:`, error);
        }

        const [dbCampaign] = await Campaign.upsert(campaignData, {
          conflictFields: ['externalId']
        });

        campaigns.push(dbCampaign);
      }

      await Integration.update(
        { lastSyncAt: new Date() },
        { where: { provider: 'mailchimp' } }
      );

      return campaigns;
    } catch (error) {
      console.error('Failed to sync MailChimp campaigns:', error);
      throw error;
    }
  }

  async getCampaignById(campaignId: string) {
    if (!this.isConfigured) {
      await this.configure();
    }

    try {
      const campaign = await mailchimp.campaigns.get(campaignId);
      const report = await mailchimp.reports.getCampaignReport(campaignId);
      const content = await mailchimp.campaigns.getContent(campaignId);

      return {
        campaign,
        report,
        content
      };
    } catch (error) {
      console.error('Failed to get MailChimp campaign:', error);
      throw error;
    }
  }

  async testConnection() {
    if (!this.isConfigured) {
      await this.configure();
    }

    try {
      const response = await mailchimp.ping.get();
      return { success: true, message: response };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export default new MailchimpService();
