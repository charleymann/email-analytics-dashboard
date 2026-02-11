import React, { useEffect, useState } from 'react';
import { integrationsAPI } from '../services/api';

const Integrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    provider: '',
    apiKey: '',
    apiUrl: '',
    serverPrefix: '',
    syncFrequency: 3600,
  });

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      setLoading(true);
      const response = await integrationsAPI.getIntegrations();
      setIntegrations(response.data.integrations);
    } catch (error) {
      console.error('Failed to fetch integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await integrationsAPI.createIntegration(formData);
      setShowForm(false);
      setFormData({
        provider: '',
        apiKey: '',
        apiUrl: '',
        serverPrefix: '',
        syncFrequency: 3600,
      });
      fetchIntegrations();
      alert('Integration added successfully!');
    } catch (error) {
      console.error('Failed to create integration:', error);
      alert('Failed to create integration');
    }
  };

  const handleTest = async (provider: string) => {
    try {
      const response = await integrationsAPI.testConnection(provider);
      if (response.data.success) {
        alert('Connection successful!');
      } else {
        alert(`Connection failed: ${response.data.message}`);
      }
    } catch (error) {
      console.error('Connection test failed:', error);
      alert('Connection test failed');
    }
  };

  const handleSync = async (provider: string) => {
    try {
      const response = await integrationsAPI.syncIntegration(provider, { limit: 100 });
      alert(`Synced ${response.data.count} campaigns successfully!`);
    } catch (error) {
      console.error('Sync failed:', error);
      alert('Sync failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this integration?')) return;

    try {
      await integrationsAPI.deleteIntegration(id);
      fetchIntegrations();
    } catch (error) {
      console.error('Failed to delete integration:', error);
      alert('Failed to delete integration');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading integrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-black">Integrations</h1>
          <p className="text-gray-600 mt-1">Manage email service provider connections</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-yellow">
          {showForm ? 'Cancel' : '+ Add Integration'}
        </button>
      </div>

      {/* Add Integration Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-bold mb-4">Add New Integration</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Provider</label>
              <select
                className="input"
                value={formData.provider}
                onChange={(e) =>
                  setFormData({ ...formData, provider: e.target.value })
                }
                required
              >
                <option value="">Select Provider</option>
                <option value="mailchimp">MailChimp</option>
                <option value="activecampaign">ActiveCampaign</option>
              </select>
            </div>
            <div>
              <label className="label">API Key</label>
              <input
                type="text"
                className="input"
                value={formData.apiKey}
                onChange={(e) =>
                  setFormData({ ...formData, apiKey: e.target.value })
                }
                required
              />
            </div>
            {formData.provider === 'mailchimp' && (
              <div>
                <label className="label">Server Prefix (e.g., us1)</label>
                <input
                  type="text"
                  className="input"
                  value={formData.serverPrefix}
                  onChange={(e) =>
                    setFormData({ ...formData, serverPrefix: e.target.value })
                  }
                  placeholder="us1"
                />
              </div>
            )}
            {formData.provider === 'activecampaign' && (
              <div>
                <label className="label">API URL</label>
                <input
                  type="url"
                  className="input"
                  value={formData.apiUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, apiUrl: e.target.value })
                  }
                  placeholder="https://youraccount.api-us1.com"
                />
              </div>
            )}
            <div>
              <label className="label">Sync Frequency (seconds)</label>
              <input
                type="number"
                className="input"
                value={formData.syncFrequency}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    syncFrequency: parseInt(e.target.value),
                  })
                }
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Add Integration
            </button>
          </form>
        </div>
      )}

      {/* Integrations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integration) => (
          <div key={integration.id} className="card">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold capitalize">{integration.provider}</h3>
                <p className="text-sm text-gray-600">
                  API Key: {integration.apiKey}
                </p>
                {integration.lastSyncAt && (
                  <p className="text-sm text-gray-600">
                    Last Synced:{' '}
                    {new Date(integration.lastSyncAt).toLocaleString()}
                  </p>
                )}
              </div>
              <span
                className={`badge ${
                  integration.isActive ? 'badge-success' : 'badge-danger'
                }`}
              >
                {integration.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleTest(integration.provider)}
                className="btn btn-secondary flex-1 text-sm"
              >
                Test
              </button>
              <button
                onClick={() => handleSync(integration.provider)}
                className="btn btn-yellow flex-1 text-sm"
              >
                Sync
              </button>
              <button
                onClick={() => handleDelete(integration.id)}
                className="btn btn-red text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {integrations.length === 0 && !showForm && (
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">No integrations configured</p>
          <button onClick={() => setShowForm(true)} className="btn btn-yellow">
            Add Your First Integration
          </button>
        </div>
      )}
    </div>
  );
};

export default Integrations;
