import { Request, Response } from 'express';
import openaiService from '../services/openai.service';

class AIController {
  async generateIdeas(req: Request, res: Response) {
    try {
      const { topic, audience, count, basedOnTopPerformers } = req.body;

      const result = await openaiService.generateEmailIdeas({
        topic,
        audience,
        count: count || 5,
        basedOnTopPerformers: basedOnTopPerformers !== false,
      });

      res.json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate ideas',
      });
    }
  }

  async generateSubjectLines(req: Request, res: Response) {
    try {
      const { topic, count, style } = req.body;

      if (!topic) {
        return res.status(400).json({
          success: false,
          message: 'Topic is required',
        });
      }

      const result = await openaiService.generateSubjectLines({
        topic,
        count: count || 10,
        style: style || 'professional',
      });

      res.json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate subject lines',
      });
    }
  }

  async generateContent(req: Request, res: Response) {
    try {
      const { subject, goal, audience, tone, length } = req.body;

      if (!subject || !goal || !audience) {
        return res.status(400).json({
          success: false,
          message: 'Subject, goal, and audience are required',
        });
      }

      const result = await openaiService.generateEmailContent({
        subject,
        goal,
        audience,
        tone: tone || 'professional',
        length: length || 'medium',
      });

      res.json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate content',
      });
    }
  }

  async improveCampaign(req: Request, res: Response) {
    try {
      const { campaignId } = req.params;

      if (!campaignId) {
        return res.status(400).json({
          success: false,
          message: 'Campaign ID is required',
        });
      }

      const result = await openaiService.improveCampaign(parseInt(campaignId));

      res.json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate improvements',
      });
    }
  }

  async generateFromPatterns(req: Request, res: Response) {
    try {
      const { count, minOpenRate } = req.body;

      const result = await openaiService.generateFromWinningPatterns({
        count: count || 5,
        minOpenRate: minOpenRate || 25,
      });

      res.json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate from patterns',
      });
    }
  }
}

export default new AIController();
