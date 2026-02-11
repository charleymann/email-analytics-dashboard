import OpenAI from 'openai';
import Campaign from '../models/Campaign';
import { Op } from 'sequelize';

class OpenAIService {
  private client: OpenAI | null = null;
  private isConfigured = false;

  constructor() {
    this.configure();
  }

  configure() {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      console.log('OpenAI API key not configured');
      return false;
    }

    this.client = new OpenAI({
      apiKey: apiKey,
    });

    this.isConfigured = true;
    return true;
  }

  async generateEmailIdeas(options: {
    topic?: string;
    audience?: string;
    count?: number;
    basedOnTopPerformers?: boolean;
  }) {
    if (!this.isConfigured || !this.client) {
      throw new Error('OpenAI not configured. Please add OPENAI_API_KEY to environment variables.');
    }

    const { topic, audience, count = 5, basedOnTopPerformers = true } = options;

    let context = '';

    if (basedOnTopPerformers) {
      // Get top performing campaigns for context
      const topCampaigns = await Campaign.findAll({
        order: [
          ['openRate', 'DESC'],
          ['clickRate', 'DESC'],
        ],
        limit: 10,
      });

      if (topCampaigns.length > 0) {
        const subjects = topCampaigns.map(c => c.subject).join('\n- ');
        context = `\n\nHere are some of our top-performing email subject lines for reference:\n- ${subjects}`;
      }
    }

    const prompt = `You are an expert email marketing strategist. Generate ${count} creative and compelling email campaign ideas.

${topic ? `Topic/Theme: ${topic}` : ''}
${audience ? `Target Audience: ${audience}` : ''}
${context}

For each idea, provide:
1. A catchy subject line (40-60 characters)
2. A brief preview text (50-100 characters)
3. Main content outline (3-5 bullet points)
4. Recommended call-to-action
5. Best time to send (day and time)

Format each idea clearly with these sections. Make the subject lines attention-grabbing and optimized for high open rates based on best practices.`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are an expert email marketing strategist with deep knowledge of high-performing email campaigns. You analyze data and create compelling email content that drives engagement.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 2000,
    });

    return {
      ideas: response.choices[0].message.content,
      usage: response.usage,
    };
  }

  async generateSubjectLines(options: {
    topic: string;
    count?: number;
    style?: 'professional' | 'casual' | 'urgent' | 'personalized';
  }) {
    if (!this.isConfigured || !this.client) {
      throw new Error('OpenAI not configured');
    }

    const { topic, count = 10, style = 'professional' } = options;

    // Get top performing campaigns for pattern learning
    const topCampaigns = await Campaign.findAll({
      order: [['openRate', 'DESC']],
      limit: 20,
    });

    const topSubjects = topCampaigns.map(c =>
      `"${c.subject}" (Open Rate: ${c.openRate.toFixed(1)}%)`
    ).join('\n');

    const styleGuides = {
      professional: 'Professional, clear, and value-focused',
      casual: 'Friendly, conversational, and approachable',
      urgent: 'Time-sensitive with urgency and FOMO (fear of missing out)',
      personalized: 'Personal, using "you" and direct address',
    };

    const prompt = `Generate ${count} compelling email subject lines about: ${topic}

Style: ${styleGuides[style]}

Here are some of our top-performing subject lines for reference:
${topSubjects}

Requirements:
- Keep between 40-60 characters
- Use proven patterns from the top performers
- Make them attention-grabbing
- Optimize for mobile display
- Include power words when appropriate
- Avoid spam trigger words

Provide only the subject lines, one per line, numbered.`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are an expert email marketing copywriter specializing in high-converting subject lines.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.9,
      max_tokens: 800,
    });

    return {
      subjectLines: response.choices[0].message.content,
      usage: response.usage,
    };
  }

  async generateEmailContent(options: {
    subject: string;
    goal: string;
    audience: string;
    tone?: string;
    length?: 'short' | 'medium' | 'long';
  }) {
    if (!this.isConfigured || !this.client) {
      throw new Error('OpenAI not configured');
    }

    const { subject, goal, audience, tone = 'professional', length = 'medium' } = options;

    const lengthGuides = {
      short: '150-250 words',
      medium: '300-500 words',
      long: '600-800 words',
    };

    const prompt = `Write a compelling email campaign with the following details:

Subject Line: ${subject}
Campaign Goal: ${goal}
Target Audience: ${audience}
Tone: ${tone}
Length: ${lengthGuides[length]}

Create a complete email including:
1. Pre-header text (engaging preview)
2. Opening line (hook the reader)
3. Body content (value proposition and benefits)
4. Call-to-action (clear and compelling)
5. Closing

Make it engaging, scannable, and optimized for conversions. Use short paragraphs and include where bullet points would be effective.`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are an expert email marketing copywriter who creates high-converting email campaigns.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return {
      content: response.choices[0].message.content,
      usage: response.usage,
    };
  }

  async improveCampaign(campaignId: number) {
    if (!this.isConfigured || !this.client) {
      throw new Error('OpenAI not configured');
    }

    const campaign = await Campaign.findByPk(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    // Get top performers for comparison
    const topPerformers = await Campaign.findAll({
      where: {
        openRate: { [Op.gt]: campaign.openRate },
      },
      order: [['openRate', 'DESC']],
      limit: 5,
    });

    const topSubjects = topPerformers.map(c => c.subject).join('\n- ');

    const prompt = `Analyze this email campaign and provide specific improvement suggestions:

Current Subject Line: ${campaign.subject}
Open Rate: ${campaign.openRate.toFixed(1)}%
Click Rate: ${campaign.clickRate.toFixed(1)}%

Top performing subject lines in our database:
- ${topSubjects}

Provide:
1. 3 alternative subject line options that would likely perform better
2. Analysis of what might be limiting current performance
3. Specific recommendations for improvement
4. Best practices this campaign should follow
5. A/B testing suggestions

Be specific and actionable.`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are an expert email marketing analyst who provides data-driven recommendations to improve campaign performance.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1200,
    });

    return {
      recommendations: response.choices[0].message.content,
      originalCampaign: {
        subject: campaign.subject,
        openRate: campaign.openRate,
        clickRate: campaign.clickRate,
      },
      usage: response.usage,
    };
  }

  async generateFromWinningPatterns(options: {
    count?: number;
    minOpenRate?: number;
  }) {
    if (!this.isConfigured || !this.client) {
      throw new Error('OpenAI not configured');
    }

    const { count = 5, minOpenRate = 25 } = options;

    // Get winning campaigns
    const winningCampaigns = await Campaign.findAll({
      where: {
        openRate: { [Op.gte]: minOpenRate },
      },
      order: [
        ['openRate', 'DESC'],
        ['clickRate', 'DESC'],
      ],
      limit: 20,
    });

    if (winningCampaigns.length === 0) {
      throw new Error('No campaigns meet the minimum performance threshold');
    }

    const patterns = winningCampaigns.map((c, i) =>
      `${i + 1}. "${c.subject}" - Open: ${c.openRate.toFixed(1)}%, Click: ${c.clickRate.toFixed(1)}%`
    ).join('\n');

    const prompt = `Analyze these high-performing email campaigns and identify the winning patterns:

${patterns}

Based on these patterns, generate ${count} new email campaign ideas that:
1. Follow the successful patterns identified
2. Use similar language and structure
3. Are fresh and original (not copies)
4. Are optimized for the same audience

For each idea provide:
- Subject line
- Preview text
- Main message theme
- Why it follows the winning pattern

Explain what patterns you identified (e.g., question format, urgency, personalization, specific word choices, length, etc.).`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at analyzing email marketing data and identifying patterns that drive high engagement.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 2000,
    });

    return {
      analysis: response.choices[0].message.content,
      basedOnCampaigns: winningCampaigns.length,
      usage: response.usage,
    };
  }
}

export default new OpenAIService();
