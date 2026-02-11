import React, { useEffect, useState } from 'react';
import { campaignsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Campaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    provider: '',
    search: '',
    sortBy: 'sendTime',
    sortOrder: 'DESC',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchCampaigns();
  }, [filters, pagination.page]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await campaignsAPI.getCampaigns({
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
      });

      setCampaigns(response.data.campaigns);
      setPagination((prev) => ({
        ...prev,
        ...response.data.pagination,
      }));
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await campaignsAPI.exportCampaigns(filters);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `campaigns-export-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Failed to export campaigns:', error);
      alert('Failed to export campaigns');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return;

    try {
      await campaignsAPI.deleteCampaign(id);
      fetchCampaigns();
    } catch (error) {
      console.error('Failed to delete campaign:', error);
      alert('Failed to delete campaign');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-black">Campaigns</h1>
          <p className="text-gray-600 mt-1">View and manage email campaigns</p>
        </div>
        <button onClick={handleExport} className="btn btn-yellow">
          📥 Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Search</label>
            <input
              type="text"
              className="input"
              placeholder="Search subject or sender..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
            />
          </div>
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
            <label className="label">Sort By</label>
            <select
              className="input"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters({ ...filters, sortBy: e.target.value })
              }
            >
              <option value="sendTime">Send Time</option>
              <option value="openRate">Open Rate</option>
              <option value="clickRate">Click Rate</option>
              <option value="recipients">Recipients</option>
            </select>
          </div>
          <div>
            <label className="label">Order</label>
            <select
              className="input"
              value={filters.sortOrder}
              onChange={(e) =>
                setFilters({ ...filters, sortOrder: e.target.value })
              }
            >
              <option value="DESC">Descending</option>
              <option value="ASC">Ascending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="card">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-black mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading campaigns...</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No campaigns found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">Subject</th>
                    <th className="table-header-cell">Provider</th>
                    <th className="table-header-cell">From</th>
                    <th className="table-header-cell">Send Date</th>
                    <th className="table-header-cell">Recipients</th>
                    <th className="table-header-cell">Opens</th>
                    <th className="table-header-cell">Clicks</th>
                    <th className="table-header-cell">Open Rate</th>
                    <th className="table-header-cell">Click Rate</th>
                    {isAdmin && <th className="table-header-cell">Actions</th>}
                  </tr>
                </thead>
                <tbody className="table-body">
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-gray-50">
                      <td className="table-cell max-w-xs">
                        <div className="font-medium truncate">{campaign.subject}</div>
                      </td>
                      <td className="table-cell">
                        <span
                          className={`badge ${
                            campaign.provider === 'mailchimp'
                              ? 'badge-warning'
                              : 'badge-danger'
                          }`}
                        >
                          {campaign.provider}
                        </span>
                      </td>
                      <td className="table-cell">{campaign.fromName}</td>
                      <td className="table-cell">
                        {new Date(campaign.sendTime).toLocaleDateString()}
                      </td>
                      <td className="table-cell">{campaign.recipients.toLocaleString()}</td>
                      <td className="table-cell">
                        {campaign.uniqueOpens.toLocaleString()}
                      </td>
                      <td className="table-cell">
                        {campaign.uniqueClicks.toLocaleString()}
                      </td>
                      <td className="table-cell">
                        <span className="font-bold text-accent-yellow">
                          {campaign.openRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="font-bold text-accent-red">
                          {campaign.clickRate.toFixed(1)}%
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="table-cell">
                          <button
                            onClick={() => handleDelete(campaign.id)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between border-t pt-4">
              <div className="text-sm text-gray-600">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} campaigns
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() =>
                    setPagination({ ...pagination, page: pagination.page - 1 })
                  }
                  disabled={pagination.page === 1}
                  className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    setPagination({ ...pagination, page: pagination.page + 1 })
                  }
                  disabled={pagination.page >= pagination.pages}
                  className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Campaigns;
