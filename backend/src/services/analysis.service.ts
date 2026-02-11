import Campaign from '../models/Campaign';
import { Op } from 'sequelize';
import natural from 'natural';

const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

interface AnalysisResult {
  topPerformingSubjects: any[];
  subjectPatterns: any;
  bestSendTimes: any;
  contentPatterns: any;
  recommendations: string[];
  overallMetrics: any;
}

class AnalysisService {
  /**
   * Analyze all campaigns and extract performance patterns
   */
  async analyzeCampaigns(filters: any = {}): Promise<AnalysisResult> {
    const whereClause: any = {};

    if (filters.provider) {
      whereClause.provider = filters.provider;
    }

    if (filters.dateFrom) {
      whereClause.sendTime = { [Op.gte]: new Date(filters.dateFrom) };
    }

    if (filters.dateTo) {
      whereClause.sendTime = {
        ...whereClause.sendTime,
        [Op.lte]: new Date(filters.dateTo)
      };
    }

    const campaigns = await Campaign.findAll({
      where: whereClause,
      order: [['sendTime', 'DESC']]
    });

    if (campaigns.length === 0) {
      return {
        topPerformingSubjects: [],
        subjectPatterns: {},
        bestSendTimes: {},
        contentPatterns: {},
        recommendations: ['Not enough data to generate recommendations'],
        overallMetrics: {}
      };
    }

    // Analyze top performing campaigns
    const topPerformingSubjects = this.getTopPerformingCampaigns(campaigns);

    // Analyze subject line patterns
    const subjectPatterns = this.analyzeSubjectPatterns(campaigns);

    // Analyze send time patterns
    const bestSendTimes = this.analyzeSendTimes(campaigns);

    // Analyze content patterns
    const contentPatterns = this.analyzeContent(campaigns);

    // Generate recommendations
    const recommendations = this.generateRecommendations(
      campaigns,
      topPerformingSubjects,
      subjectPatterns,
      bestSendTimes,
      contentPatterns
    );

    // Calculate overall metrics
    const overallMetrics = this.calculateOverallMetrics(campaigns);

    return {
      topPerformingSubjects,
      subjectPatterns,
      bestSendTimes,
      contentPatterns,
      recommendations,
      overallMetrics
    };
  }

  private getTopPerformingCampaigns(campaigns: Campaign[], limit = 10) {
    return campaigns
      .sort((a, b) => {
        const scoreA = (a.openRate * 0.5) + (a.clickRate * 0.5);
        const scoreB = (b.openRate * 0.5) + (b.clickRate * 0.5);
        return scoreB - scoreA;
      })
      .slice(0, limit)
      .map(c => ({
        id: c.id,
        subject: c.subject,
        openRate: c.openRate,
        clickRate: c.clickRate,
        sendTime: c.sendTime,
        provider: c.provider,
        combinedScore: (c.openRate * 0.5) + (c.clickRate * 0.5)
      }));
  }

  private analyzeSubjectPatterns(campaigns: Campaign[]) {
    const patterns = {
      averageLength: 0,
      commonWords: [] as any[],
      emojiUsage: { count: 0, avgOpenRate: 0, avgClickRate: 0 },
      questionMarks: { count: 0, avgOpenRate: 0, avgClickRate: 0 },
      exclamationMarks: { count: 0, avgOpenRate: 0, avgClickRate: 0 },
      personalizedTerms: { count: 0, avgOpenRate: 0, avgClickRate: 0 },
      numbers: { count: 0, avgOpenRate: 0, avgClickRate: 0 },
      urgencyWords: { count: 0, avgOpenRate: 0, avgClickRate: 0 }
    };

    const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu;
    const urgencyWords = ['limited', 'urgent', 'hurry', 'now', 'today', 'last chance', 'ending soon', 'deadline'];
    const personalizedWords = ['you', 'your', 'personalized', 'exclusive'];

    const wordFrequency: { [key: string]: number } = {};
    let totalLength = 0;

    campaigns.forEach(campaign => {
      const subject = campaign.subject.toLowerCase();
      totalLength += subject.length;

      // Tokenize and count words
      const tokens = tokenizer.tokenize(subject) || [];
      tokens.forEach(word => {
        if (word.length > 3) {
          wordFrequency[word] = (wordFrequency[word] || 0) + 1;
        }
      });

      // Check for emojis
      if (emojiRegex.test(campaign.subject)) {
        patterns.emojiUsage.count++;
        patterns.emojiUsage.avgOpenRate += campaign.openRate;
        patterns.emojiUsage.avgClickRate += campaign.clickRate;
      }

      // Check for question marks
      if (campaign.subject.includes('?')) {
        patterns.questionMarks.count++;
        patterns.questionMarks.avgOpenRate += campaign.openRate;
        patterns.questionMarks.avgClickRate += campaign.clickRate;
      }

      // Check for exclamation marks
      if (campaign.subject.includes('!')) {
        patterns.exclamationMarks.count++;
        patterns.exclamationMarks.avgOpenRate += campaign.openRate;
        patterns.exclamationMarks.avgClickRate += campaign.clickRate;
      }

      // Check for numbers
      if (/\d/.test(campaign.subject)) {
        patterns.numbers.count++;
        patterns.numbers.avgOpenRate += campaign.openRate;
        patterns.numbers.avgClickRate += campaign.clickRate;
      }

      // Check for urgency words
      if (urgencyWords.some(word => subject.includes(word))) {
        patterns.urgencyWords.count++;
        patterns.urgencyWords.avgOpenRate += campaign.openRate;
        patterns.urgencyWords.avgClickRate += campaign.clickRate;
      }

      // Check for personalized terms
      if (personalizedWords.some(word => subject.includes(word))) {
        patterns.personalizedTerms.count++;
        patterns.personalizedTerms.avgOpenRate += campaign.openRate;
        patterns.personalizedTerms.avgClickRate += campaign.clickRate;
      }
    });

    // Calculate averages
    patterns.averageLength = totalLength / campaigns.length;

    if (patterns.emojiUsage.count > 0) {
      patterns.emojiUsage.avgOpenRate /= patterns.emojiUsage.count;
      patterns.emojiUsage.avgClickRate /= patterns.emojiUsage.count;
    }

    if (patterns.questionMarks.count > 0) {
      patterns.questionMarks.avgOpenRate /= patterns.questionMarks.count;
      patterns.questionMarks.avgClickRate /= patterns.questionMarks.count;
    }

    if (patterns.exclamationMarks.count > 0) {
      patterns.exclamationMarks.avgOpenRate /= patterns.exclamationMarks.count;
      patterns.exclamationMarks.avgClickRate /= patterns.exclamationMarks.count;
    }

    if (patterns.numbers.count > 0) {
      patterns.numbers.avgOpenRate /= patterns.numbers.count;
      patterns.numbers.avgClickRate /= patterns.numbers.count;
    }

    if (patterns.urgencyWords.count > 0) {
      patterns.urgencyWords.avgOpenRate /= patterns.urgencyWords.count;
      patterns.urgencyWords.avgClickRate /= patterns.urgencyWords.count;
    }

    if (patterns.personalizedTerms.count > 0) {
      patterns.personalizedTerms.avgOpenRate /= patterns.personalizedTerms.count;
      patterns.personalizedTerms.avgClickRate /= patterns.personalizedTerms.count;
    }

    // Get top 20 most common words
    patterns.commonWords = Object.entries(wordFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([word, count]) => ({ word, count }));

    return patterns;
  }

  private analyzeSendTimes(campaigns: Campaign[]) {
    const dayOfWeek: { [key: string]: { count: number; avgOpenRate: number; avgClickRate: number } } = {};
    const hourOfDay: { [key: number]: { count: number; avgOpenRate: number; avgClickRate: number } } = {};
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    campaigns.forEach(campaign => {
      const sendDate = new Date(campaign.sendTime);
      const day = days[sendDate.getDay()];
      const hour = sendDate.getHours();

      if (!dayOfWeek[day]) {
        dayOfWeek[day] = { count: 0, avgOpenRate: 0, avgClickRate: 0 };
      }
      dayOfWeek[day].count++;
      dayOfWeek[day].avgOpenRate += campaign.openRate;
      dayOfWeek[day].avgClickRate += campaign.clickRate;

      if (!hourOfDay[hour]) {
        hourOfDay[hour] = { count: 0, avgOpenRate: 0, avgClickRate: 0 };
      }
      hourOfDay[hour].count++;
      hourOfDay[hour].avgOpenRate += campaign.openRate;
      hourOfDay[hour].avgClickRate += campaign.clickRate;
    });

    // Calculate averages
    Object.keys(dayOfWeek).forEach(day => {
      dayOfWeek[day].avgOpenRate /= dayOfWeek[day].count;
      dayOfWeek[day].avgClickRate /= dayOfWeek[day].count;
    });

    Object.keys(hourOfDay).forEach(hour => {
      hourOfDay[hour].avgOpenRate /= hourOfDay[hour].count;
      hourOfDay[hour].avgClickRate /= hourOfDay[hour].count;
    });

    // Find best times
    const bestDay = Object.entries(dayOfWeek).sort((a, b) =>
      ((b[1].avgOpenRate + b[1].avgClickRate) / 2) - ((a[1].avgOpenRate + a[1].avgClickRate) / 2)
    )[0];

    const bestHour = Object.entries(hourOfDay).sort((a, b) =>
      ((b[1].avgOpenRate + b[1].avgClickRate) / 2) - ((a[1].avgOpenRate + a[1].avgClickRate) / 2)
    )[0];

    return {
      byDayOfWeek: dayOfWeek,
      byHourOfDay: hourOfDay,
      bestDay: bestDay ? { day: bestDay[0], ...bestDay[1] } : null,
      bestHour: bestHour ? { hour: parseInt(bestHour[0]), ...bestHour[1] } : null
    };
  }

  private analyzeContent(campaigns: Campaign[]) {
    const patterns = {
      averageWordCount: 0,
      commonTopics: [] as any[],
      linkDensity: { avg: 0, correlation: 0 }
    };

    const campaignsWithText = campaigns.filter(c => c.emailText);

    if (campaignsWithText.length === 0) {
      return patterns;
    }

    let totalWords = 0;
    const tfidf = new TfIdf();

    campaignsWithText.forEach(campaign => {
      const text = campaign.emailText || '';
      const words = tokenizer.tokenize(text.toLowerCase()) || [];
      totalWords += words.length;
      tfidf.addDocument(text);
    });

    patterns.averageWordCount = totalWords / campaignsWithText.length;

    // Get important terms across all campaigns
    const terms: { [key: string]: number } = {};
    campaignsWithText.forEach((campaign, index) => {
      const topTerms = tfidf.listTerms(index).slice(0, 10);
      topTerms.forEach(term => {
        terms[term.term] = (terms[term.term] || 0) + term.tfidf;
      });
    });

    patterns.commonTopics = Object.entries(terms)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([term, score]) => ({ term, score }));

    return patterns;
  }

  private generateRecommendations(
    campaigns: Campaign[],
    topPerforming: any[],
    subjectPatterns: any,
    sendTimes: any,
    contentPatterns: any
  ): string[] {
    const recommendations: string[] = [];

    // Subject line length recommendation
    if (subjectPatterns.averageLength) {
      if (subjectPatterns.averageLength > 60) {
        recommendations.push(`Consider shorter subject lines. Your average is ${Math.round(subjectPatterns.averageLength)} characters. Aim for 40-50 characters for better mobile display.`);
      } else if (subjectPatterns.averageLength < 20) {
        recommendations.push(`Your subject lines average ${Math.round(subjectPatterns.averageLength)} characters. Consider adding more context to improve engagement.`);
      }
    }

    // Emoji recommendation
    const avgOpenRate = campaigns.reduce((sum, c) => sum + c.openRate, 0) / campaigns.length;
    if (subjectPatterns.emojiUsage.count > 0 && subjectPatterns.emojiUsage.avgOpenRate > avgOpenRate * 1.1) {
      recommendations.push(`Emails with emojis in subject lines show ${((subjectPatterns.emojiUsage.avgOpenRate / avgOpenRate - 1) * 100).toFixed(1)}% better open rates. Consider using them strategically.`);
    }

    // Question mark recommendation
    if (subjectPatterns.questionMarks.count > 0 && subjectPatterns.questionMarks.avgOpenRate > avgOpenRate * 1.1) {
      recommendations.push(`Subject lines with questions perform ${((subjectPatterns.questionMarks.avgOpenRate / avgOpenRate - 1) * 100).toFixed(1)}% better. Try posing questions to your audience.`);
    }

    // Personalization recommendation
    if (subjectPatterns.personalizedTerms.count > 0 && subjectPatterns.personalizedTerms.avgOpenRate > avgOpenRate * 1.1) {
      recommendations.push(`Personalized subject lines show ${((subjectPatterns.personalizedTerms.avgOpenRate / avgOpenRate - 1) * 100).toFixed(1)}% better engagement. Use terms like "you" and "your" more often.`);
    }

    // Send time recommendations
    if (sendTimes.bestDay) {
      recommendations.push(`${sendTimes.bestDay.day} shows the best performance with ${sendTimes.bestDay.avgOpenRate.toFixed(1)}% open rate and ${sendTimes.bestDay.avgClickRate.toFixed(1)}% click rate.`);
    }

    if (sendTimes.bestHour) {
      const hour = sendTimes.bestHour.hour;
      const timeString = hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`;
      recommendations.push(`Sending around ${timeString} shows the best engagement with ${sendTimes.bestHour.avgOpenRate.toFixed(1)}% open rate.`);
    }

    // Urgency recommendation
    if (subjectPatterns.urgencyWords.avgOpenRate > avgOpenRate * 1.15) {
      recommendations.push(`Urgency-based subject lines show strong performance (+${((subjectPatterns.urgencyWords.avgOpenRate / avgOpenRate - 1) * 100).toFixed(1)}%). Use time-sensitive language when appropriate.`);
    }

    // Numbers recommendation
    if (subjectPatterns.numbers.avgOpenRate > avgOpenRate * 1.1) {
      recommendations.push(`Subject lines with numbers perform ${((subjectPatterns.numbers.avgOpenRate / avgOpenRate - 1) * 100).toFixed(1)}% better. Consider using specific figures and lists.`);
    }

    if (recommendations.length === 0) {
      recommendations.push('Continue monitoring campaign performance to generate actionable insights.');
    }

    return recommendations;
  }

  private calculateOverallMetrics(campaigns: Campaign[]) {
    const total = campaigns.length;
    const totalRecipients = campaigns.reduce((sum, c) => sum + c.recipients, 0);
    const avgOpenRate = campaigns.reduce((sum, c) => sum + c.openRate, 0) / total;
    const avgClickRate = campaigns.reduce((sum, c) => sum + c.clickRate, 0) / total;
    const avgBounceRate = campaigns.reduce((sum, c) => sum + c.bounceRate, 0) / total;
    const avgUnsubscribeRate = campaigns.reduce((sum, c) => sum + c.unsubscribeRate, 0) / total;

    return {
      totalCampaigns: total,
      totalRecipients,
      avgOpenRate,
      avgClickRate,
      avgBounceRate,
      avgUnsubscribeRate,
      dateRange: {
        from: campaigns.length > 0 ? campaigns[campaigns.length - 1].sendTime : null,
        to: campaigns.length > 0 ? campaigns[0].sendTime : null
      }
    };
  }

  /**
   * Score an individual campaign based on performance metrics
   */
  async scoreCampaign(campaignId: number): Promise<number> {
    const campaign = await Campaign.findByPk(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    // Weighted scoring
    const openScore = campaign.openRate * 0.4;
    const clickScore = campaign.clickRate * 0.4;
    const bounceScore = (100 - campaign.bounceRate) * 0.1;
    const unsubscribeScore = (100 - campaign.unsubscribeRate) * 0.1;

    const totalScore = openScore + clickScore + bounceScore + unsubscribeScore;

    // Update campaign with analysis score
    await campaign.update({
      analysisScore: totalScore
    });

    return totalScore;
  }
}

export default new AnalysisService();
