import { Request, Response } from 'express';
import { Op } from 'sequelize';
import Campaign from '../models/Campaign';
import mailchimpService from '../services/mailchimp.service';
import activecampaignService from '../services/activecampaign.service';
import analysisService from '../services/analysis.service';

class CampaignsController {
  async getCampaigns(req: Request, res: Response) {
    try {
      const {
        page = 1,
        limit = 20,
        provider,
        sortBy = 'sendTime',
        sortOrder = 'DESC',
        dateFrom,
        dateTo,
        search
      } = req.query;

      const offset = (Number(page) - 1) * Number(limit);
      const whereClause: any = {};

      if (provider) {
        whereClause.provider = provider;
      }

      if (dateFrom || dateTo) {
        whereClause.sendTime = {};
        if (dateFrom) {
          whereClause.sendTime[Op.gte] = new Date(dateFrom as string);
        }
        if (dateTo) {
          whereClause.sendTime[Op.lte] = new Date(dateTo as string);
        }
      }

      if (search) {
        whereClause[Op.or] = [
          { subject: { [Op.iLike]: `%${search}%` } },
          { fromName: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { rows: campaigns, count } = await Campaign.findAndCountAll({
        where: whereClause,
        limit: Number(limit),
        offset: offset,
        order: [[sortBy as string, sortOrder as string]]
      });

      res.json({
        campaigns,
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(count / Number(limit))
        }
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async getCampaignById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const campaign = await Campaign.findByPk(id);

      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found' });
      }

      res.json({ campaign });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async syncCampaigns(req: Request, res: Response) {
    try {
      const { provider, limit = 100 } = req.body;

      let results: any = {};

      if (!provider || provider === 'mailchimp') {
        try {
          const mailchimpCampaigns = await mailchimpService.syncCampaigns(limit);
          results.mailchimp = {
            success: true,
            count: mailchimpCampaigns.length
          };
        } catch (error: any) {
          results.mailchimp = {
            success: false,
            error: error.message
          };
        }
      }

      if (!provider || provider === 'activecampaign') {
        try {
          const activecampaignCampaigns = await activecampaignService.syncCampaigns(limit);
          results.activecampaign = {
            success: true,
            count: activecampaignCampaigns.length
          };
        } catch (error: any) {
          results.activecampaign = {
            success: false,
            error: error.message
          };
        }
      }

      res.json({
        message: 'Sync completed',
        results
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async getStats(req: Request, res: Response) {
    try {
      const { provider, dateFrom, dateTo } = req.query;
      const whereClause: any = {};

      if (provider) {
        whereClause.provider = provider;
      }

      if (dateFrom || dateTo) {
        whereClause.sendTime = {};
        if (dateFrom) {
          whereClause.sendTime[Op.gte] = new Date(dateFrom as string);
        }
        if (dateTo) {
          whereClause.sendTime[Op.lte] = new Date(dateTo as string);
        }
      }

      const campaigns = await Campaign.findAll({ where: whereClause });

      const stats = {
        totalCampaigns: campaigns.length,
        totalRecipients: campaigns.reduce((sum, c) => sum + c.recipients, 0),
        totalOpens: campaigns.reduce((sum, c) => sum + c.opens, 0),
        totalClicks: campaigns.reduce((sum, c) => sum + c.clicks, 0),
        avgOpenRate: campaigns.reduce((sum, c) => sum + c.openRate, 0) / (campaigns.length || 1),
        avgClickRate: campaigns.reduce((sum, c) => sum + c.clickRate, 0) / (campaigns.length || 1),
        avgBounceRate: campaigns.reduce((sum, c) => sum + c.bounceRate, 0) / (campaigns.length || 1),
        avgUnsubscribeRate: campaigns.reduce((sum, c) => sum + c.unsubscribeRate, 0) / (campaigns.length || 1),
        topPerforming: campaigns
          .sort((a, b) => (b.openRate + b.clickRate) - (a.openRate + a.clickRate))
          .slice(0, 5)
          .map(c => ({
            id: c.id,
            subject: c.subject,
            openRate: c.openRate,
            clickRate: c.clickRate
          }))
      };

      res.json({ stats });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async analyzeCampaigns(req: Request, res: Response) {
    try {
      const filters = req.query;
      const analysis = await analysisService.analyzeCampaigns(filters);

      res.json({ analysis });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async exportCampaigns(req: Request, res: Response) {
    try {
      const { provider, dateFrom, dateTo } = req.query;
      const whereClause: any = {};

      if (provider) {
        whereClause.provider = provider;
      }

      if (dateFrom || dateTo) {
        whereClause.sendTime = {};
        if (dateFrom) {
          whereClause.sendTime[Op.gte] = new Date(dateFrom as string);
        }
        if (dateTo) {
          whereClause.sendTime[Op.lte] = new Date(dateTo as string);
        }
      }

      const campaigns = await Campaign.findAll({
        where: whereClause,
        order: [['sendTime', 'DESC']]
      });

      // Create CSV
      const headers = [
        'ID',
        'Provider',
        'Subject',
        'From Name',
        'Send Time',
        'Recipients',
        'Opens',
        'Unique Opens',
        'Clicks',
        'Unique Clicks',
        'Open Rate %',
        'Click Rate %',
        'Bounce Rate %',
        'Unsubscribe Rate %'
      ];

      const rows = campaigns.map(c => [
        c.id,
        c.provider,
        `"${c.subject.replace(/"/g, '""')}"`,
        `"${c.fromName.replace(/"/g, '""')}"`,
        c.sendTime.toISOString(),
        c.recipients,
        c.opens,
        c.uniqueOpens,
        c.clicks,
        c.uniqueClicks,
        c.openRate.toFixed(2),
        c.clickRate.toFixed(2),
        c.bounceRate.toFixed(2),
        c.unsubscribeRate.toFixed(2)
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=campaigns-export-${Date.now()}.csv`);
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async deleteCampaign(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const campaign = await Campaign.findByPk(id);

      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found' });
      }

      await campaign.destroy();

      res.json({ message: 'Campaign deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

export default new CampaignsController();
