import { Request, Response } from 'express';
import Integration from '../models/Integration';
import mailchimpService from '../services/mailchimp.service';
import activecampaignService from '../services/activecampaign.service';
import keapService from '../services/keap.service';
import lawmaticsService from '../services/lawmatics.service';

class IntegrationsController {
  async getIntegrations(req: Request, res: Response) {
    try {
      const integrations = await Integration.findAll();

      // Hide API keys in response
      const sanitizedIntegrations = integrations.map(integration => {
        const data = integration.toJSON();
        data.apiKey = '***' + data.apiKey.slice(-4);
        return data;
      });

      res.json({ integrations: sanitizedIntegrations });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async getIntegrationById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const integration = await Integration.findByPk(id);

      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }

      const data = integration.toJSON();
      data.apiKey = '***' + data.apiKey.slice(-4);

      res.json({ integration: data });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async createIntegration(req: Request, res: Response) {
    try {
      const { provider, apiKey, apiUrl, serverPrefix, syncFrequency } = req.body;

      if (!provider || !apiKey) {
        return res.status(400).json({ message: 'Provider and API key are required' });
      }

      const existingIntegration = await Integration.findOne({ where: { provider } });
      if (existingIntegration) {
        return res.status(400).json({ message: 'Integration already exists for this provider' });
      }

      const integration = await Integration.create({
        provider,
        apiKey,
        apiUrl,
        serverPrefix,
        syncFrequency: syncFrequency || 3600,
        isActive: true
      });

      const data = integration.toJSON();
      data.apiKey = '***' + data.apiKey.slice(-4);

      res.status(201).json({
        message: 'Integration created successfully',
        integration: data
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async updateIntegration(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { apiKey, apiUrl, serverPrefix, isActive, syncFrequency } = req.body;

      const integration = await Integration.findByPk(id);
      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }

      const updateData: any = {};
      if (apiKey) updateData.apiKey = apiKey;
      if (apiUrl) updateData.apiUrl = apiUrl;
      if (serverPrefix) updateData.serverPrefix = serverPrefix;
      if (isActive !== undefined) updateData.isActive = isActive;
      if (syncFrequency) updateData.syncFrequency = syncFrequency;

      await integration.update(updateData);

      const data = integration.toJSON();
      data.apiKey = '***' + data.apiKey.slice(-4);

      res.json({
        message: 'Integration updated successfully',
        integration: data
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async deleteIntegration(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const integration = await Integration.findByPk(id);

      if (!integration) {
        return res.status(404).json({ message: 'Integration not found' });
      }

      await integration.destroy();

      res.json({ message: 'Integration deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async testConnection(req: Request, res: Response) {
    try {
      const { provider } = req.params;

      let result;
      if (provider === 'mailchimp') {
        result = await mailchimpService.testConnection();
      } else if (provider === 'activecampaign') {
        result = await activecampaignService.testConnection();
      } else if (provider === 'keap') {
        result = await keapService.testConnection();
      } else if (provider === 'lawmatics') {
        result = await lawmaticsService.testConnection();
      } else {
        return res.status(400).json({ message: 'Invalid provider' });
      }

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async syncIntegration(req: Request, res: Response) {
    try {
      const { provider } = req.params;
      const { limit = 100 } = req.body;

      let result;
      if (provider === 'mailchimp') {
        const campaigns = await mailchimpService.syncCampaigns(limit);
        result = { success: true, count: campaigns.length, campaigns };
      } else if (provider === 'activecampaign') {
        const campaigns = await activecampaignService.syncCampaigns(limit);
        result = { success: true, count: campaigns.length, campaigns };
      } else if (provider === 'keap') {
        const campaigns = await keapService.syncCampaigns(limit);
        result = { success: true, count: campaigns.length, campaigns };
      } else if (provider === 'lawmatics') {
        const campaigns = await lawmaticsService.syncCampaigns(limit);
        result = { success: true, count: campaigns.length, campaigns };
      } else {
        return res.status(400).json({ message: 'Invalid provider' });
      }

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

export default new IntegrationsController();
