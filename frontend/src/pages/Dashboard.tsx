import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { campaignsAPI } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useAuth } from '../contexts/AuthContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface Stats {
  totalCampaigns: number;
  totalRecipients: number;
  avgOpenRate: number;
  avgClickRate: number;
  avgBounceRate: number;
  avgUnsubscribeRate: number;
  topPerforming: any[];
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsResponse, campaignsResponse] = await Promise.all([
        campaignsAPI.getStats(),
        campaignsAPI.getCampaigns({ limit: 10 }),
      ]);

      setStats(statsResponse.data.stats);
      setCampaigns(campaignsResponse.data.campaigns);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await campaignsAPI.syncCampaigns();
      await fetchData();
      alert('Campaigns synced successfully!');
    } catch (error) {
      console.error('Failed to sync campaigns:', error);
      alert('Failed to sync campaigns. Please check your integrations.');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const lineChartData = {
    labels: campaigns.slice(0, 10).reverse().map(c =>
      new Date(c.sendTime).toLocaleDateString()
    ),
    datasets: [
      {
        label: 'Open Rate %',
        data: campaigns.slice(0, 10).reverse().map(c => c.openRate),
        borderColor: '#FFD700',
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Click Rate %',
        data: campaigns.slice(0, 10).reverse().map(c => c.clickRate),
        borderColor: '#FF0000',
        backgroundColor: 'rgba(255, 0, 0, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const barChartData = {
    labels: ['Open Rate', 'Click Rate', 'Bounce Rate', 'Unsubscribe Rate'],
    datasets: [
      {
        label: 'Average Rates (%)',
        data: [
          stats?.avgOpenRate || 0,
          stats?.avgClickRate || 0,
          stats?.avgBounceRate || 0,
          stats?.avgUnsubscribeRate || 0,
        ],
        backgroundColor: ['#FFD700', '#FF0000', '#000000', '#666666'],
      },
    ],
  };

  const doughnutData = {
    labels: ['MailChimp', 'ActiveCampaign'],
    datasets: [
      {
        data: [
          campaigns.filter(c => c.provider === 'mailchimp').length,
          campaigns.filter(c => c.provider === 'activecampaign').length,
        ],
        backgroundColor: ['#FFD700', '#FF0000'],
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-black">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of your email campaign performance</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleSync}
            disabled={syncing}
            className="btn btn-yellow disabled:opacity-50"
          >
            {syncing ? 'Syncing...' : '🔄 Sync Campaigns'}
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card border-l-4 border-black">
          <p className="stat-label">Total Campaigns</p>
          <p className="stat-value">{stats?.totalCampaigns.toLocaleString()}</p>
        </div>
        <div className="stat-card border-l-4 border-accent-yellow">
          <p className="stat-label">Total Recipients</p>
          <p className="stat-value">{stats?.totalRecipients.toLocaleString()}</p>
        </div>
        <div className="stat-card border-l-4 border-accent-red">
          <p className="stat-label">Avg Open Rate</p>
          <p className="stat-value">{stats?.avgOpenRate.toFixed(1)}%</p>
        </div>
        <div className="stat-card border-l-4 border-gray-600">
          <p className="stat-label">Avg Click Rate</p>
          <p className="stat-value">{stats?.avgClickRate.toFixed(1)}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Trends */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4">Performance Trends</h3>
          <Line
            data={lineChartData}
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
        </div>

        {/* Average Metrics */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4">Average Metrics</h3>
          <Bar
            data={barChartData}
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
        </div>
      </div>

      {/* Provider Distribution and Top Campaigns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Provider Distribution */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4">Provider Distribution</h3>
          <Doughnut
            data={doughnutData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                },
              },
            }}
          />
        </div>

        {/* Top Performing Campaigns */}
        <div className="card lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Top Performing Campaigns</h3>
            <Link to="/campaigns" className="text-sm text-black hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {stats?.topPerforming.slice(0, 5).map((campaign, index) => (
              <div
                key={campaign.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <div className="w-8 h-8 bg-accent-yellow rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{campaign.subject}</p>
                  </div>
                </div>
                <div className="flex space-x-4 text-sm">
                  <div className="text-center">
                    <p className="text-gray-600">Open</p>
                    <p className="font-bold text-accent-yellow">{campaign.openRate.toFixed(1)}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600">Click</p>
                    <p className="font-bold text-accent-red">{campaign.clickRate.toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Campaigns */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Recent Campaigns</h3>
          <Link to="/campaigns" className="text-sm text-black hover:underline">
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">Subject</th>
                <th className="table-header-cell">Provider</th>
                <th className="table-header-cell">Send Date</th>
                <th className="table-header-cell">Recipients</th>
                <th className="table-header-cell">Open Rate</th>
                <th className="table-header-cell">Click Rate</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {campaigns.slice(0, 5).map((campaign) => (
                <tr key={campaign.id}>
                  <td className="table-cell font-medium">{campaign.subject}</td>
                  <td className="table-cell">
                    <span className={`badge ${campaign.provider === 'mailchimp' ? 'badge-warning' : 'badge-danger'}`}>
                      {campaign.provider}
                    </span>
                  </td>
                  <td className="table-cell">
                    {new Date(campaign.sendTime).toLocaleDateString()}
                  </td>
                  <td className="table-cell">{campaign.recipients.toLocaleString()}</td>
                  <td className="table-cell font-bold text-accent-yellow">
                    {campaign.openRate.toFixed(1)}%
                  </td>
                  <td className="table-cell font-bold text-accent-red">
                    {campaign.clickRate.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
