import React, { useEffect, useState } from 'react';
import { campaignsAPI } from '../services/api';
import { Bar } from 'react-chartjs-2';

const Analytics: React.FC = () => {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    provider: '',
    dateFrom: '',
    dateTo: '',
  });

  useEffect(() => {
    fetchAnalysis();
  }, [filters]);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      const response = await campaignsAPI.analyzeCampaigns(filters);
      setAnalysis(response.data.analysis);
    } catch (error) {
      console.error('Failed to fetch analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Analyzing campaigns...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return <div>No analysis data available</div>;
  }

  const dayOfWeekData = {
    labels: Object.keys(analysis.bestSendTimes?.byDayOfWeek || {}),
    datasets: [
      {
        label: 'Avg Open Rate %',
        data: Object.values(analysis.bestSendTimes?.byDayOfWeek || {}).map(
          (d: any) => d.avgOpenRate
        ),
        backgroundColor: '#FFD700',
      },
      {
        label: 'Avg Click Rate %',
        data: Object.values(analysis.bestSendTimes?.byDayOfWeek || {}).map(
          (d: any) => d.avgClickRate
        ),
        backgroundColor: '#FF0000',
      },
    ],
  };

  const hourOfDayData = {
    labels: Object.keys(analysis.bestSendTimes?.byHourOfDay || {}).map(
      (h) => `${h}:00`
    ),
    datasets: [
      {
        label: 'Avg Open Rate %',
        data: Object.values(analysis.bestSendTimes?.byHourOfDay || {}).map(
          (d: any) => d.avgOpenRate
        ),
        backgroundColor: '#FFD700',
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-black">Analytics</h1>
        <p className="text-gray-600 mt-1">
          Deep insights into email performance patterns
        </p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Provider</label>
            <select
              className="input"
              value={filters.provider}
              onChange={(e) =>
                setFilters({ ...filters, provider: e.target.value })
              }
            >
              <option value="">All Providers</option>
              <option value="mailchimp">MailChimp</option>
              <option value="activecampaign">ActiveCampaign</option>
            </select>
          </div>
          <div>
            <label className="label">Date From</label>
            <input
              type="date"
              className="input"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters({ ...filters, dateFrom: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label">Date To</label>
            <input
              type="date"
              className="input"
              value={filters.dateTo}
              onChange={(e) =>
                setFilters({ ...filters, dateTo: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* Overall Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card border-l-4 border-black">
          <p className="stat-label">Total Campaigns</p>
          <p className="stat-value">
            {analysis.overallMetrics.totalCampaigns.toLocaleString()}
          </p>
        </div>
        <div className="stat-card border-l-4 border-accent-yellow">
          <p className="stat-label">Total Recipients</p>
          <p className="stat-value">
            {analysis.overallMetrics.totalRecipients.toLocaleString()}
          </p>
        </div>
        <div className="stat-card border-l-4 border-accent-red">
          <p className="stat-label">Avg Open Rate</p>
          <p className="stat-value">
            {analysis.overallMetrics.avgOpenRate.toFixed(1)}%
          </p>
        </div>
        <div className="stat-card border-l-4 border-gray-600">
          <p className="stat-label">Avg Click Rate</p>
          <p className="stat-value">
            {analysis.overallMetrics.avgClickRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="card bg-accent-yellow bg-opacity-10 border-l-4 border-accent-yellow">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <span className="text-2xl mr-2">💡</span>
          Key Recommendations
        </h2>
        <ul className="space-y-3">
          {analysis.recommendations.map((rec: string, index: number) => (
            <li key={index} className="flex items-start">
              <span className="text-accent-red mr-2 font-bold">•</span>
              <span className="text-gray-800">{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Best Send Times */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-bold mb-4">Best Day of Week</h3>
          <Bar
            data={dayOfWeekData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top',
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
          {analysis.bestSendTimes?.bestDay && (
            <div className="mt-4 p-4 bg-gray-50 rounded">
              <p className="font-semibold">
                Best Day: {analysis.bestSendTimes.bestDay.day}
              </p>
              <p className="text-sm text-gray-600">
                Open Rate: {analysis.bestSendTimes.bestDay.avgOpenRate.toFixed(1)}% |
                Click Rate: {analysis.bestSendTimes.bestDay.avgClickRate.toFixed(1)}%
              </p>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-bold mb-4">Best Hour of Day</h3>
          <Bar
            data={hourOfDayData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  display: false,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
          {analysis.bestSendTimes?.bestHour && (
            <div className="mt-4 p-4 bg-gray-50 rounded">
              <p className="font-semibold">
                Best Hour: {analysis.bestSendTimes.bestHour.hour}:00
              </p>
              <p className="text-sm text-gray-600">
                Open Rate: {analysis.bestSendTimes.bestHour.avgOpenRate.toFixed(1)}% |
                Click Rate: {analysis.bestSendTimes.bestHour.avgClickRate.toFixed(1)}%
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Subject Line Patterns */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Subject Line Patterns</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">Average Length</h4>
            <p className="text-2xl font-bold">
              {Math.round(analysis.subjectPatterns.averageLength)} chars
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">With Emojis</h4>
            <p className="text-2xl font-bold">
              {analysis.subjectPatterns.emojiUsage.count} campaigns
            </p>
            <p className="text-sm text-gray-600">
              Avg Open: {analysis.subjectPatterns.emojiUsage.avgOpenRate.toFixed(1)}%
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">With Questions</h4>
            <p className="text-2xl font-bold">
              {analysis.subjectPatterns.questionMarks.count} campaigns
            </p>
            <p className="text-sm text-gray-600">
              Avg Open: {analysis.subjectPatterns.questionMarks.avgOpenRate.toFixed(1)}%
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">With Numbers</h4>
            <p className="text-2xl font-bold">
              {analysis.subjectPatterns.numbers.count} campaigns
            </p>
            <p className="text-sm text-gray-600">
              Avg Open: {analysis.subjectPatterns.numbers.avgOpenRate.toFixed(1)}%
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">Urgency Words</h4>
            <p className="text-2xl font-bold">
              {analysis.subjectPatterns.urgencyWords.count} campaigns
            </p>
            <p className="text-sm text-gray-600">
              Avg Open: {analysis.subjectPatterns.urgencyWords.avgOpenRate.toFixed(1)}%
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">Personalization</h4>
            <p className="text-2xl font-bold">
              {analysis.subjectPatterns.personalizedTerms.count} campaigns
            </p>
            <p className="text-sm text-gray-600">
              Avg Open: {analysis.subjectPatterns.personalizedTerms.avgOpenRate.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Common Words */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Most Common Words in Subjects</h2>
        <div className="flex flex-wrap gap-2">
          {analysis.subjectPatterns.commonWords
            .slice(0, 30)
            .map((word: any, index: number) => (
              <div
                key={index}
                className="px-3 py-2 bg-gray-100 rounded-full text-sm"
              >
                <span className="font-semibold">{word.word}</span>
                <span className="text-gray-600 ml-1">({word.count})</span>
              </div>
            ))}
        </div>
      </div>

      {/* Top Performing Campaigns */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Top Performing Campaigns</h2>
        <div className="space-y-3">
          {analysis.topPerformingSubjects.map((campaign: any, index: number) => (
            <div
              key={campaign.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-4 flex-1">
                <div className="w-10 h-10 bg-accent-yellow rounded-full flex items-center justify-center font-bold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{campaign.subject}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(campaign.sendTime).toLocaleDateString()} •{' '}
                    <span className="badge badge-warning">{campaign.provider}</span>
                  </p>
                </div>
              </div>
              <div className="flex space-x-6 text-center">
                <div>
                  <p className="text-xs text-gray-600">Open Rate</p>
                  <p className="font-bold text-lg text-accent-yellow">
                    {campaign.openRate.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Click Rate</p>
                  <p className="font-bold text-lg text-accent-red">
                    {campaign.clickRate.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Score</p>
                  <p className="font-bold text-lg">{campaign.combinedScore.toFixed(1)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
